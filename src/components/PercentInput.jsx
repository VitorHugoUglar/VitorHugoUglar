import { useEffect, useState } from 'react'
import { maskPercentInput, pctToDisplay } from '../lib/format'

/** Campo de percentual com sufixo "%" e vírgula decimal. */
export default function PercentInput({ value, onChange, id, ...rest }) {
  const [display, setDisplay] = useState(pctToDisplay(value))

  useEffect(() => {
    setDisplay(pctToDisplay(value))
  }, [value])

  function handleChange(e) {
    const { display: d, value: v } = maskPercentInput(e.target.value)
    setDisplay(d)
    onChange(v)
  }

  return (
    <div className="relative">
      <input
        id={id}
        inputMode="decimal"
        className="pc-input pr-8 text-right tabular-nums"
        value={display}
        onChange={handleChange}
        placeholder="0"
        {...rest}
      />
      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-400">
        %
      </span>
    </div>
  )
}
