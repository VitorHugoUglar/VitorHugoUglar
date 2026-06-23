// Identidade do produto
export const APP_NAME = 'PreçoCerto'
export const APP_TAGLINE = 'Precificação inteligente para revendedores brasileiros'

// Plataformas de venda e suas taxas padrão (%) — editáveis pelo usuário.
// Algumas plataformas possuem variações de plano.
export const PLATFORMS = [
  {
    id: 'mercado_livre',
    nome: 'Mercado Livre',
    taxa: 14,
    cor: '#FFE600',
    variacoes: [
      { rotulo: 'Clássico', taxa: 14 },
      { rotulo: 'Premium', taxa: 19 },
    ],
  },
  { id: 'shopee', nome: 'Shopee', taxa: 14, cor: '#EE4D2D' },
  { id: 'tiktok_shop', nome: 'TikTok Shop', taxa: 8, cor: '#000000' },
  { id: 'amazon', nome: 'Amazon', taxa: 15, cor: '#FF9900' },
  { id: 'kwai', nome: 'Kwai', taxa: 8, cor: '#FF6600' },
  { id: 'dafiti', nome: 'Dafiti', taxa: 20, cor: '#F5325B' },
  { id: 'loja_fisica', nome: 'Loja Física', taxa: 0, cor: '#10B981' },
]

// Regimes tributários e alíquotas padrão (%) — editáveis pelo usuário.
export const REGIMES = [
  {
    id: 'mei',
    nome: 'MEI',
    aliquota: 5,
    ajuda: 'MEI: ~5% (serviço) ou ISS isento conforme atividade.',
  },
  {
    id: 'simples',
    nome: 'Simples Nacional',
    aliquota: 6,
    ajuda: 'Simples Nacional: de 6% a 19% conforme a faixa de faturamento.',
  },
  {
    id: 'presumido',
    nome: 'Lucro Presumido',
    aliquota: 13.33,
    ajuda: 'Lucro Presumido: ~13,33% (IRPJ + CSLL + PIS + COFINS médio).',
  },
  {
    id: 'real',
    nome: 'Lucro Real',
    aliquota: 0,
    ajuda: 'Lucro Real: configure a alíquota manualmente conforme sua apuração.',
  },
  {
    id: 'pf',
    nome: 'Não optante (PF)',
    aliquota: 0,
    ajuda: 'Pessoa física sem CNPJ: sem alíquota de marketplace/imposto padrão.',
  },
]

export const MARGEM_MINIMA_ALERTA = 10 // % abaixo disso destaca em vermelho

export function getPlatform(id) {
  return PLATFORMS.find((p) => p.id === id) || PLATFORMS[0]
}

export function getRegime(id) {
  return REGIMES.find((r) => r.id === id) || REGIMES[0]
}
