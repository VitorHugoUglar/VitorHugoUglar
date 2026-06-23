import { useNavigate } from 'react-router-dom'
import { Rocket, X } from 'lucide-react'

/**
 * Modal "Faça upgrade para continuar".
 * Use junto do hook usePlano():
 *
 *   const { atingiuLimite } = usePlano()
 *   const [mostrar, setMostrar] = useState(false)
 *   ...
 *   {mostrar && <ModalUpgrade mensagem="..." onFechar={() => setMostrar(false)} />}
 */
export default function ModalUpgrade({ mensagem, onFechar }) {
  const navigate = useNavigate()
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onFechar} />
      <div className="pc-card relative z-10 w-full max-w-sm p-6 text-center">
        <button
          onClick={onFechar}
          className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          aria-label="Fechar"
        >
          <X size={18} />
        </button>
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-blue/10 text-brand-blue">
          <Rocket size={26} />
        </div>
        <h3 className="text-lg font-bold">Faça upgrade para continuar</h3>
        <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">
          {mensagem || 'Este recurso faz parte de um plano superior.'}
        </p>
        <div className="mt-6 grid gap-2">
          <button
            onClick={() => {
              onFechar?.()
              navigate('/planos')
            }}
            className="pc-btn-primary w-full"
          >
            Ver planos
          </button>
          <button onClick={onFechar} className="pc-btn-ghost w-full">
            Agora não
          </button>
        </div>
      </div>
    </div>
  )
}
