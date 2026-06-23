import { useNavigate } from 'react-router-dom'
import { XCircle, ArrowLeft, LayoutDashboard } from 'lucide-react'
import Logo from '../components/Logo'

export default function PagamentoCancelado() {
  const navigate = useNavigate()

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-light-bg px-4 text-center dark:bg-dark-bg">
      <div className="pointer-events-none absolute -bottom-32 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-brand-blue/20 blur-[120px]" />
      <div className="absolute top-6">
        <Logo />
      </div>

      <div className="z-10 flex flex-col items-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-500">
          <XCircle size={34} />
        </div>
        <h1 className="mt-5 text-2xl font-bold">Pagamento não concluído</h1>
        <p className="mt-2 max-w-sm text-sm text-gray-500 dark:text-gray-400">
          Tudo bem! Nenhuma cobrança foi feita. Você pode escolher um plano e tentar novamente
          quando quiser.
        </p>
        <div className="mt-7 flex flex-col gap-2 sm:flex-row">
          <button onClick={() => navigate('/planos', { replace: true })} className="pc-btn-primary">
            <ArrowLeft size={18} /> Voltar aos planos
          </button>
          <button onClick={() => navigate('/', { replace: true })} className="pc-btn-ghost">
            <LayoutDashboard size={18} /> Ir para o Dashboard
          </button>
        </div>
      </div>
    </div>
  )
}
