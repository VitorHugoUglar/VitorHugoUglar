/**
 * Núcleo de cálculo de precificação do PreçoCerto.
 *
 * Modelo adotado (padrão de mercado entre revendedores brasileiros):
 *  - A taxa da plataforma e o imposto incidem sobre o PREÇO DE VENDA.
 *  - A margem de lucro desejada é calculada SOBRE O PREÇO DE VENDA
 *    (margem de contribuição), usando o método do divisor (markup).
 *
 * Custos fixos (não dependem do preço de venda):
 *   custoFixo = custo + freteEntrada + embalagem + freteSaida
 *
 * Para um preço de venda P:
 *   impostoR$        = P * (aliquota/100)
 *   taxaPlataformaR$ = P * (taxaPlataforma/100)
 *   lucroR$          = P - custoFixo - impostoR$ - taxaPlataformaR$
 *
 * PREÇO MÍNIMO  -> lucro = 0      => P = custoFixo / (1 - (taxa+imposto)/100)
 * PREÇO SUGERIDO-> lucro = margem%=> P = custoFixo / (1 - (taxa+imposto+margem)/100)
 */

export function calcularPrecificacao(entrada) {
  const custo = num(entrada.custo)
  const freteEntrada = num(entrada.freteEntrada)
  const embalagem = num(entrada.embalagem)
  const freteSaida = num(entrada.freteSaida)
  const taxaPlataforma = num(entrada.taxaPlataforma)
  const aliquota = num(entrada.aliquota)
  const margemDesejada = num(entrada.margemDesejada)
  const precoConcorrente = num(entrada.precoConcorrente)

  const custoFixo = custo + freteEntrada + embalagem + freteSaida

  // Percentuais que incidem sobre o preço de venda
  const pctCustosVenda = (taxaPlataforma + aliquota) / 100
  const pctComMargem = (taxaPlataforma + aliquota + margemDesejada) / 100

  // ---- PREÇO MÍNIMO (cobre custos, lucro zero) ----
  let precoMinimo = 0
  let minimoInviavel = false
  if (pctCustosVenda >= 1) {
    minimoInviavel = true
  } else {
    precoMinimo = custoFixo / (1 - pctCustosVenda)
  }

  // ---- PREÇO SUGERIDO (custos + margem desejada) ----
  let precoSugerido = 0
  let sugeridoInviavel = false
  if (pctComMargem >= 1) {
    sugeridoInviavel = true
  } else {
    precoSugerido = custoFixo / (1 - pctComMargem)
  }

  // Breakdown calculado sobre o PREÇO SUGERIDO
  const breakdown = detalhar(precoSugerido, {
    custoFixo,
    taxaPlataforma,
    aliquota,
  })

  // ---- PREÇO COMPETITIVO (baseado no concorrente) ----
  let competitivo = null
  if (precoConcorrente > 0) {
    const det = detalhar(precoConcorrente, { custoFixo, taxaPlataforma, aliquota })
    const margemReal = det.margemPct
    competitivo = {
      preco: precoConcorrente,
      ...det,
      // Viável se a margem real no preço do concorrente alcança a desejada
      atingeMargem: margemReal >= margemDesejada,
      lucrativo: det.lucroReais > 0,
      // Diferença frente ao sugerido (positivo = concorrente mais caro que o sugerido)
      diffParaSugerido: precoConcorrente - precoSugerido,
    }
  }

  const margemSugerida = breakdown.margemPct

  return {
    custoFixo,
    precoMinimo,
    minimoInviavel,
    precoSugerido,
    sugeridoInviavel,
    margemSugerida,
    breakdown,
    competitivo,
    // Flags de alerta para o preço sugerido
    margemNegativa: !sugeridoInviavel && margemSugerida < 0,
    margemBaixa: !sugeridoInviavel && margemSugerida >= 0 && margemSugerida < 10,
    inputs: {
      custo,
      freteEntrada,
      embalagem,
      freteSaida,
      taxaPlataforma,
      aliquota,
      margemDesejada,
      precoConcorrente,
    },
  }
}

/** Detalha a composição de um preço de venda P. */
function detalhar(preco, { custoFixo, taxaPlataforma, aliquota }) {
  const p = num(preco)
  const impostoReais = p * (aliquota / 100)
  const taxaPlataformaReais = p * (taxaPlataforma / 100)
  const custosVariaveis = impostoReais + taxaPlataformaReais
  const custoTotal = custoFixo + custosVariaveis
  const lucroReais = p - custoTotal
  const margemPct = p > 0 ? (lucroReais / p) * 100 : 0
  const markupPct = custoFixo > 0 ? (lucroReais / custoFixo) * 100 : 0
  return {
    preco: p,
    custoFixo,
    impostoReais,
    taxaPlataformaReais,
    custosVariaveis,
    custoTotal,
    lucroReais,
    margemPct,
    markupPct,
  }
}

function num(v) {
  const n = Number(v)
  return isFinite(n) ? n : 0
}
