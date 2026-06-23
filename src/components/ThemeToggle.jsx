import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'

export default function ThemeToggle({ className = '' }) {
  const { isDark, toggle } = useTheme()
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? 'Ativar tema claro' : 'Ativar tema escuro'}
      title={isDark ? 'Tema claro' : 'Tema escuro'}
      className={
        'relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-light-border ' +
        'text-gray-600 transition hover:bg-gray-100 dark:border-dark-border dark:text-gray-300 dark:hover:bg-white/5 ' +
        className
      }
    >
      {isDark ? <Sun size={18} className="text-yellow-400" /> : <Moon size={18} />}
    </button>
  )
}
