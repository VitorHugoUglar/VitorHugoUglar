import { useState } from 'react'
import toast from 'react-hot-toast'
import { Check, Star, Sparkles, Clock, Loader2 } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import {
  criarAssinaturaStarter,
  criarAssinaturaPro,
  criarAssinaturaAnual,
} from '../services/mercadopago'

const PLANOS = [
  {
    id: 'starter',
    nome: 'Starter',
    preco: 'R$ 29',
    periodo: '/mês',
    descricao: 'Para quem está começando a vender.',
    recursos: [
      'Até 20 produtos salvos',
      'Todas as plataformas',
      'Exportação em PDF',
      'Suporte por e-mail',
    ],
    botao: 'Assinar Starter',
    checkout: criarAssinaturaStarter,
  },
  {
    id: 'pro',
    nome: 'Pro',
    preco: 'R$ 49',
    periodo: '/mês',
    descricao: 'Para revendedores que querem escalar.',
    destaque: true,
    recursos: [
      'Produtos ilimitados',
      'Todas as plataformas',
      'Exportação em PDF + Excel',
      'Histórico completo',
      'Suporte prioritário',
    ],
    botao: 'Assinar Pro',
    checkout: criarAssinaturaPro,
  },
  {
    id: 'anual',
    nome: 'Anual Pro',
    preco: 'R$ 399',
    periodo: '/ano',
    descricao: 'O melhor custo-benefício do ano.',
    badge: '2 meses grátis',
    recursos: ['Tudo do plano Pro', 'Economia de R$ 189 por ano', 'Pagamento único anual'],
    botao: 'Assinar Anual',
    checkout: criarAssinaturaAnual,
  },
]

export default function Planos() {
  const { user, profile, trialAtivo, diasRestantesTrial, planoAtivo } = useAuth()
  const [carregando, setCarregando] = useState(null)

  async function assinar(plano) {
    if (!user) return
    setCarregando(plano.id)
    try {
      await plano.checkout(user.id, user.email)
      // Em fluxo real há redirecionamento; só chega aqui se algo der errado.
    } catch (e) {
      toast.error('Não foi possível abrir o checkout. Tente novamente em instantes.')
      setCarregando(null)
    }
  }

  return (
    <div className="mx-auto max-w-5xl">
      <header className="mb-8 text-center">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Escolha o seu plano</h1>
        <p className="mx-auto mt-2 max-w-lg text-sm text-gray-500 dark:text-gray-400">
          Cancele quando quiser. Todos os planos incluem cálculos ilimitados de precificação.
        </p>

        {trialAtivo && (
          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-blue/10 px-4 py-1.5 text-sm font-semibold text-brand-blue">
            <Clock size={15} />
            Trial ativo — {diasRestantesTrial}{' '}
            {diasRestantesTrial === 1 ? 'dia restante' : 'dias restantes'}
          </div>
        )}
        {planoAtivo && (
          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-green/10 px-4 py-1.5 text-sm font-semibold text-brand-green">
            <Sparkles size={15} />
            Plano {profile?.plano} ativo
          </div>
        )}
      </header>

      <div className="grid gap-5 md:grid-cols-3">
        {PLANOS.map((plano) => {
          const atual = planoAtivo && profile?.plano === plano.id
          const ocupado = carregando === plano.id
          return (
            <div
              key={plano.id}
              className={
                'pc-card relative flex flex-col p-6 ' +
                (plano.destaque ? 'ring-2 ring-brand-blue md:-mt-3 md:mb-3' : '')
              }
            >
              {plano.destaque && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-blue px-3 py-1 text-xs font-bold text-white shadow-lg">
                    <Star size={12} className="fill-white" /> Mais popular
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold">{plano.nome}</h3>
                {plano.badge && (
                  <span className="rounded-full bg-brand-green/10 px-2.5 py-1 text-[11px] font-bold text-brand-green">
                    {plano.badge}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{plano.descricao}</p>

              <div className="mt-4 flex items-end gap-1">
                <span className="text-3xl font-extrabold tracking-tight">{plano.preco}</span>
                <span className="mb-1 text-sm text-gray-400">{plano.periodo}</span>
              </div>

              <ul className="mt-5 flex-1 space-y-2.5">
                {plano.recursos.map((r) => (
                  <li key={r} className="flex items-start gap-2 text-sm">
                    <Check size={17} className="mt-0.5 shrink-0 text-brand-green" />
                    <span className="text-gray-600 dark:text-gray-300">{r}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => assinar(plano)}
                disabled={ocupado || atual}
                className={
                  'mt-6 w-full ' +
                  (plano.destaque ? 'pc-btn-primary' : 'pc-btn-ghost') +
                  (atual ? ' cursor-default opacity-70' : '')
                }
              >
                {atual ? (
                  'Plano atual'
                ) : ocupado ? (
                  <>
                    <Loader2 size={18} className="animate-spin" /> Abrindo checkout…
                  </>
                ) : (
                  plano.botao
                )}
              </button>
            </div>
          )
        })}
      </div>

      <p className="mt-8 text-center text-xs text-gray-400">
        Pagamento processado com segurança pelo Mercado Pago. Você pode cancelar a qualquer
        momento pelo seu painel.
      </p>
    </div>
  )
}
