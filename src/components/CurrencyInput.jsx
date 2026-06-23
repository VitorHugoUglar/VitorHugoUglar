import { useEffect, useState } from 'react'
import { maskCurrencyInput, valueToCurrencyDisplay } from '../lib/format'

/**
 * Campo com máscara monetária brasileira (R$ 0.000,00).
 * Mantém o valor numérico no estado do pai via onChange(number).
 */
export default function CurrencyInput({ value, onChange, placeholder = '0,00', id, ...rest }) {
  const [display, setDisplay] = useState(valueToCurrencyDisplay(value))

  // Sincroniza quando o valor externo muda (ex.: limpar, recalcular)
  useEffect(() => {
    setDisplay(valueToCurrencyDisplay(value))
  }, [value])

  function handleChange(e) {
    const { display: d, value: v } = maskCurrencyInput(e.target.value)
    setDisplay(d)
    onChange(v)
  }

  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-400">
        R$
      </span>
      <input
        id={id}
        inputMode="numeric"
        className="pc-input pl-9 text-right tabular-nums"
        value={display}
        onChange={handleChange}
        placeholder={placeholder}
        {...rest}
      />
    </div>
  )
}
