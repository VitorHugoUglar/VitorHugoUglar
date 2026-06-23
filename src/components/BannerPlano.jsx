import { Link } from 'react-router-dom'
import { Sparkles, ArrowRight } from 'lucide-react'
import { usePlano } from '../hooks/usePlano'

/**
 * Banner "Assine para salvar produtos", exibido para usuários free/trial.
 * Some automaticamente para quem já tem um plano que permite salvar.
 *
 * Basta inserir <BannerPlano /> no topo de uma tela existente, se desejar.
 */
export default function BannerPlano() {
  const { exibeBannerAssine } = usePlano()
  if (!exibeBannerAssine) return null

  return (
    <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-brand-blue/30 bg-brand-blue/5 px-4 py-3">
      <Sparkles size={18} className="text-brand-blue" />
      <p className="flex-1 text-sm text-gray-700 dark:text-gray-200">
        <strong>Assine para salvar produtos</strong> e exportar seus cálculos em PDF e Excel.
      </p>
      <Link to="/planos" className="pc-btn-primary !py-2 text-xs">
        Ver planos <ArrowRight size={15} />
      </Link>
    </div>
  )
}
