import axios from 'axios'

/**
 * Integração com a API de Assinaturas (Subscriptions) do Mercado Pago.
 *
 * IMPORTANTE: o MP_ACCESS_TOKEN é secreto e NUNCA fica no frontend.
 * A criação da assinatura é feita por uma Supabase Edge Function
 * (`criar-assinatura`), que detém o access token. Aqui no frontend apenas
 * chamamos essa função e redirecionamos o usuário para o checkout do MP.
 */

const FUNCTIONS_URL = import.meta.env.VITE_FUNCTIONS_URL
export const MP_PUBLIC_KEY = import.meta.env.VITE_MP_PUBLIC_KEY

// Catálogo de planos (preço apenas para exibição; o valor real é cobrado pelo MP).
export const PLANOS = {
  starter: {
    id: 'starter',
    nome: 'Starter',
    preco: 29,
    periodo: 'mês',
    planIdMp: import.meta.env.VITE_MP_PLAN_ID_STARTER,
  },
  pro: {
    id: 'pro',
    nome: 'Pro',
    preco: 49,
    periodo: 'mês',
    planIdMp: import.meta.env.VITE_MP_PLAN_ID_PRO,
  },
  anual: {
    id: 'anual',
    nome: 'Anual Pro',
    preco: 399,
    periodo: 'ano',
    planIdMp: import.meta.env.VITE_MP_PLAN_ID_ANUAL,
  },
}

function urlsRetorno() {
  const base = window.location.origin + window.location.pathname
  // HashRouter: as rotas ficam após o "#".
  return {
    sucesso: `${base}#/pagamento/sucesso`,
    cancelado: `${base}#/pagamento/cancelado`,
  }
}

/**
 * Cria a assinatura para um plano e redireciona ao checkout do Mercado Pago.
 * Em modo demonstração (sem Edge Function configurada), simula a aprovação
 * redirecionando direto para a tela de sucesso — assim o fluxo é testável.
 */
async function criarAssinatura(planoId, userId, email) {
  const plano = PLANOS[planoId]
  if (!plano) throw new Error('Plano inválido.')

  // Modo demonstração — sem backend configurado.
  if (!FUNCTIONS_URL) {
    console.warn(
      '[PreçoCerto] VITE_FUNCTIONS_URL não configurado — simulando checkout (modo demonstração).',
    )
    window.location.assign(`#/pagamento/sucesso?plano=${planoId}&demo=1`)
    return { demo: true }
  }

  const { sucesso, cancelado } = urlsRetorno()
  const { data } = await axios.post(`${FUNCTIONS_URL}/criar-assinatura`, {
    plano: planoId,
    planIdMp: plano.planIdMp,
    userId,
    email,
    backUrlSucesso: sucesso,
    backUrlCancelado: cancelado,
  })

  // A Edge Function devolve o init_point (URL do checkout do MP).
  if (data?.init_point) {
    window.location.assign(data.init_point)
    return data
  }
  throw new Error('Não foi possível iniciar o checkout. Tente novamente.')
}

export function criarAssinaturaStarter(userId, email) {
  return criarAssinatura('starter', userId, email)
}

export function criarAssinaturaPro(userId, email) {
  return criarAssinatura('pro', userId, email)
}

export function criarAssinaturaAnual(userId, email) {
  return criarAssinatura('anual', userId, email)
}
