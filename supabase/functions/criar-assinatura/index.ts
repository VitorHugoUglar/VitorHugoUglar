// ─────────────────────────────────────────────────────────────────────────────
// Supabase Edge Function: criar-assinatura
// Cria uma assinatura (preapproval) no Mercado Pago e devolve o init_point
// (URL do checkout). Mantém o MP_ACCESS_TOKEN seguro no servidor.
//
// Chamada pelo frontend em src/services/mercadopago.js.
//
// Segredos necessários: MP_ACCESS_TOKEN
// ─────────────────────────────────────────────────────────────────────────────
const MP_ACCESS_TOKEN = Deno.env.get('MP_ACCESS_TOKEN') ?? ''
const MP_API = 'https://api.mercadopago.com'

// Valores dos planos (em R$) — usados quando não há plan_id pré-cadastrado no MP.
const VALORES: Record<string, { valor: number; frequencia: number; tipo: string; titulo: string }> = {
  starter: { valor: 29, frequencia: 1, tipo: 'months', titulo: 'PreçoCerto Starter' },
  pro: { valor: 49, frequencia: 1, tipo: 'months', titulo: 'PreçoCerto Pro' },
  anual: { valor: 399, frequencia: 12, tipo: 'months', titulo: 'PreçoCerto Anual Pro' },
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405, headers: corsHeaders })
  }

  try {
    const { plano, planIdMp, userId, email, backUrlSucesso } = await req.json()
    const cfg = VALORES[plano]
    if (!cfg) {
      return json({ erro: 'Plano inválido.' }, 400)
    }

    // Corpo da assinatura (preapproval). Se houver um preapproval_plan_id
    // cadastrado no MP, ele é usado; caso contrário criamos uma assinatura avulsa.
    const corpo: Record<string, unknown> = {
      reason: cfg.titulo,
      external_reference: userId, // usado pelo webhook para identificar o usuário
      payer_email: email,
      back_url: backUrlSucesso,
      status: 'pending',
      auto_recurring: {
        frequency: cfg.frequencia,
        frequency_type: cfg.tipo,
        transaction_amount: cfg.valor,
        currency_id: 'BRL',
      },
    }
    if (planIdMp) corpo.preapproval_plan_id = planIdMp

    const res = await fetch(`${MP_API}/preapproval`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${MP_ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(corpo),
    })
    const data = await res.json()

    if (!res.ok) {
      console.error('Erro MP preapproval:', data)
      return json({ erro: 'Falha ao criar assinatura no Mercado Pago.', detalhe: data }, 502)
    }

    return json({
      init_point: data.init_point ?? data.sandbox_init_point,
      preapproval_id: data.id,
    })
  } catch (e) {
    console.error(e)
    return json({ erro: String(e) }, 500)
  }
})

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}
