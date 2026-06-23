import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { CheckCircle2, ArrowRight, Loader2 } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import Logo from '../components/Logo'

const DIA_MS = 24 * 60 * 60 * 1000

export default function PagamentoSucesso() {
  const { updateProfile, refreshProfile, isSupabaseConfigured } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [processando, setProcessando] = useState(true)

  useEffect(() => {
    const plano = params.get('plano')
    const demo = params.get('demo') === '1'

    async function ativar() {
      if (demo || !isSupabaseConfigured) {
        // Modo demonstração: ativa o plano localmente (sem webhook).
        const dias = plano === 'anual' ? 365 : 30
        await updateProfile({
          plano: plano || 'pro',
          status_assinatura: 'ativa',
          assinatura_expira_em: new Date(Date.now() + dias * DIA_MS).toISOString(),
        })
      } else {
        // Fluxo real: o webhook do MP já atualizou o banco; recarregamos o perfil.
        await refreshProfile()
      }
      setProcessando(false)
    }
    ativar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <Shell>
      {processando ? (
        <>
          <Loader2 size={40} className="animate-spin text-brand-blue" />
          <h1 className="mt-5 text-xl font-bold">Confirmando seu pagamento…</h1>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Só um instante enquanto ativamos o seu plano.
          </p>
        </>
      ) : (
        <>
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-green/10 text-brand-green">
            <CheckCircle2 size={34} />
          </div>
          <h1 className="mt-5 text-2xl font-bold">Pagamento confirmado!</h1>
          <p className="mt-2 max-w-sm text-sm text-gray-500 dark:text-gray-400">
            Seu plano foi ativado com sucesso. Agora é só aproveitar todos os recursos do
            PreçoCerto.
          </p>
          <button onClick={() => navigate('/', { replace: true })} className="pc-btn-primary mt-7">
            Ir para o Dashboard <ArrowRight size={18} />
          </button>
        </>
      )}
    </Shell>
  )
}

function Shell({ children }) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-light-bg px-4 text-center dark:bg-dark-bg">
      <div className="pointer-events-none absolute -bottom-32 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-brand-green/20 blur-[120px]" />
      <div className="absolute top-6">
        <Logo />
      </div>
      <div className="z-10 flex flex-col items-center">{children}</div>
    </div>
  )
}
