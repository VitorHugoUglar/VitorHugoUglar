// Utilitários de formatação no padrão brasileiro (R$ 0.000,00)

const brl = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const num = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** Formata um número como moeda brasileira: 1234.5 -> "R$ 1.234,50" */
export function formatBRL(value) {
  const n = Number(value)
  if (!isFinite(n)) return 'R$ 0,00'
  return brl.format(n)
}

/** Formata percentual: 12.5 -> "12,50%" */
export function formatPct(value, casas = 2) {
  const n = Number(value)
  if (!isFinite(n)) return '0%'
  return (
    n.toLocaleString('pt-BR', {
      minimumFractionDigits: casas,
      maximumFractionDigits: casas,
    }) + '%'
  )
}

/** Formata número simples no padrão BR */
export function formatNumber(value) {
  const n = Number(value)
  if (!isFinite(n)) return '0,00'
  return num.format(n)
}

/**
 * Aplica máscara monetária a partir do que o usuário digitou.
 * Considera apenas dígitos e trata os 2 últimos como centavos.
 * Ex.: digitando "12345" -> "123,45" (e retorna número 123.45)
 */
export function maskCurrencyInput(raw) {
  const digits = String(raw).replace(/\D/g, '')
  if (digits === '') return { display: '', value: 0 }
  const cents = parseInt(digits, 10)
  const value = cents / 100
  const display = value.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  return { display, value }
}

/** Converte um número para a string de exibição da máscara (sem o "R$"). */
export function valueToCurrencyDisplay(value) {
  const n = Number(value)
  if (!isFinite(n) || n === 0) return ''
  return n.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

/** Máscara de percentual: aceita números com vírgula, até 2 casas. */
export function maskPercentInput(raw) {
  let s = String(raw).replace(/[^\d,.]/g, '').replace(/\./g, ',')
  const parts = s.split(',')
  if (parts.length > 2) s = parts[0] + ',' + parts.slice(1).join('')
  // limita a 2 casas decimais
  const [int, dec] = s.split(',')
  let display = int ?? ''
  if (dec !== undefined) display = int + ',' + dec.slice(0, 2)
  const value = parseFloat(display.replace(',', '.')) || 0
  return { display, value }
}

export function pctToDisplay(value) {
  const n = Number(value)
  if (!isFinite(n)) return ''
  return String(n).replace('.', ',')
}

/** Data legível: "23/06/2026 14:32" */
export function formatDateTime(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  return d.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatDate(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  return d.toLocaleDateString('pt-BR')
}
