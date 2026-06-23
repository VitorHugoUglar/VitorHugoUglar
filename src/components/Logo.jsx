import { APP_NAME } from '../lib/constants'

/** Marca do PreçoCerto: "P" + seta, nas cores azul/verde. */
export default function Logo({ size = 36, showText = true, className = '' }) {
  return (
    <div className={'flex items-center gap-2.5 ' + className}>
      <svg width={size} height={size} viewBox="0 0 64 64" className="shrink-0">
        <rect width="64" height="64" rx="14" className="fill-dark-bg dark:fill-[#15151f]" />
        <path
          d="M20 44V20h10a8 8 0 0 1 0 16h-4"
          fill="none"
          stroke="#3B82F6"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M38 24l8 8-8 8"
          fill="none"
          stroke="#10B981"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {showText && (
        <span className="text-lg font-extrabold tracking-tight">
          Preço<span className="text-brand-blue">Certo</span>
        </span>
      )}
    </div>
  )
}

export { APP_NAME }
