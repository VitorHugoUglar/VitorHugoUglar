// ─────────────────────────────────────────────────────────────────────────────
// Supabase Edge Function: mp-webhook
// Recebe as notificações (webhooks) do Mercado Pago sobre assinaturas e pagamentos
// e atualiza as tabelas `profiles` e `pagamentos`.
//
// URL para configurar no painel do Mercado Pago:
//   https://[SEU_PROJETO].supabase.co/functions/v1/mp-webhook
//
// Segredos necessários (supabase secrets set ...):
//   MP_ACCESS_TOKEN, MP_WEBHOOK_SECRET
// (SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY já são injetados automaticamente.)
// ─────────────────────────────────────────────────────────────────────────────
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { createHmac } from 'node:crypto'

const MP_ACCESS_TOKEN = Deno.env.get('MP_ACCESS_TOKEN') ?? ''
const MP_WEBHOOK_SECRET = Deno.env.get('MP_WEBHOOK_SECRET') ?? ''
const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? ''
const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''

const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY)

const MP_API = 'https://api.mercadopago.com'

/** Valida o header x-signature do Mercado Pago. */
function validarAssinatura(req: Request, dataId: string): boolean {
  if (!MP_WEBHOOK_SECRET) return true // sem segredo configurado, não bloqueia (dev)
  const xSignature = req.headers.get('x-signature') ?? ''
  const xRequestId = req.headers.get('x-request-id') ?? ''

  const partes: Record<string, string> = {}
  for (const item of xSignature.split(',')) {
    const [chave, valor] = item.split('=').map((s) => s.trim())
    if (chave && valor) partes[chave] = valor
  }
  const ts = partes['ts']
  const v1 = partes['v1']
  if (!ts || !v1) return false

  const manifest = `id:${dataId};request-id:${xRequestId};ts:${ts};`
  const hmac = createHmac('sha256', MP_WEBHOOK_SECRET).update(manifest).digest('hex')
  return hmac === v1
}

async function mpGet(path: string) {
  const res = await fetch(`${MP_API}${path}`, {
    headers: { Authorization: `Bearer ${MP_ACCESS_TOKEN}` },
  })
  if (!res.ok) throw new Error(`Mercado Pago ${path} → ${res.status}`)
  return res.json()
}

/** Mapeia o status do MP para o status da assinatura no nosso banco. */
function mapStatusAssinatura(statusMp: string): string | null {
  switch (statusMp) {
    case 'authorized':
      return 'ativa'
    case 'cancelled':
      return 'cancelada'
    case 'paused':
      return 'expirada'
    default:
      return null
  }
}

async function atualizarAssinatura(preapprovalId: string) {
  const sub = await mpGet(`/preapproval/${preapprovalId}`)
  const novoStatus = mapStatusAssinatura(sub.status)
  const userId = sub.external_reference // definido na criação da assinatura
  if (!userId) return

  const patch: Record<string, unknown> = {
    assinatura_id_mp: preapprovalId,
  }
  if (novoStatus) patch.status_assinatura = novoStatus

  if (sub.status === 'authorized') {
    // Próxima data de cobrança = validade do acesso
    const proxima = sub.next_payment_date || sub.auto_recurring?.end_date
    if (proxima) patch.assinatura_expira_em = proxima
    // Define o plano a partir do reason/valor, quando possível
    const valor = sub.auto_recurring?.transaction_amount
    if (valor) {
      patch.plano = valor >= 399 ? 'anual' : valor >= 49 ? 'pro' : 'starter'
    }
  }

  await admin.from('profiles').update(patch).eq('id', userId)
}

async function registrarPagamento(paymentId: string) {
  const pay = await mpGet(`/v1/payments/${paymentId}`)
  const userId = pay.external_reference || pay.metadata?.user_id || null

  await admin.from('pagamentos').insert({
    user_id: userId,
    mp_payment_id: String(pay.id),
    mp_subscription_id: pay.metadata?.preapproval_id ?? null,
    plano: pay.metadata?.plano ?? null,
    valor: pay.transaction_amount ?? null,
    status: pay.status ?? null,
  })
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 })
  }

  try {
    const url = new URL(req.url)
    const body = await req.json().catch(() => ({}))

    // O id do recurso pode vir na query (?data.id=) ou no corpo (data.id).
    const dataId =
      url.searchParams.get('data.id') ?? body?.data?.id?.toString() ?? ''
    const tipo = body?.type ?? url.searchParams.get('type') ?? ''

    // Validação de segurança da notificação
    if (!validarAssinatura(req, dataId)) {
      return new Response('Assinatura inválida', { status: 401 })
    }

    switch (tipo) {
      case 'subscription_preapproval':
      case 'preapproval':
        await atualizarAssinatura(dataId)
        break
      case 'subscription_authorized_payment':
      case 'payment':
        await registrarPagamento(dataId)
        break
      default:
        // Tipo não tratado — responde 200 para o MP não reenviar.
        break
    }

    return new Response(JSON.stringify({ recebido: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (e) {
    console.error('Erro no webhook:', e)
    // Responde 200 para evitar reentregas infinitas; o erro fica logado.
    return new Response(JSON.stringify({ erro: String(e) }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  }
})
