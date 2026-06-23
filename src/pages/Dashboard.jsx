import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  CartesianGrid,
} from 'recharts'
import {
  Plus,
  History,
  Settings,
  Package,
  Percent,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Sparkles,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import { useTheme } from '../context/ThemeContext'
import { formatBRL, formatPct } from '../lib/format'
import { getPlatform } from '../lib/constants'

export default function Dashboard() {
  const { profile, user } = useAuth()
  const { products } = useData()
  const { isDark } = useTheme()
  const primeiroNome = (profile?.nome || user?.nome || '').split(' ')[0]

  const stats = useMemo(() => {
    if (products.length === 0) return null
    const margens = products.map((p) => p.resultado.breakdown.margemPct)
    const margemMedia = margens.reduce((a, b) => a + b, 0) / margens.length
    const maiorLucro = [...products].sort(
      (a, b) => b.resultado.breakdown.lucroReais - a.resultado.breakdown.lucroReais,
    )[0]
    const menorMargem = [...products].sort(
      (a, b) => a.resultado.breakdown.margemPct - b.resultado.breakdown.margemPct,
    )[0]
    return {
      total: products.length,
      margemMedia,
      maiorLucro,
      menorMargem,
      abaixo10: products.filter((p) => p.resultado.breakdown.margemPct < 10).length,
    }
  }, [products])

  // Gráfico: margem líquida dos últimos 10 produtos calculados
  const chartData = useMemo(
    () =>
      [...products]
        .slice(0, 10)
        .reverse()
        .map((p) => ({
          nome: p.nome.length > 12 ? p.nome.slice(0, 12) + '…' : p.nome,
          margem: Number(p.resultado.breakdown.margemPct.toFixed(1)),
        })),
    [products],
  )

  return (
    <div className="mx-auto max-w-6xl">
      {/* Boas-vindas */}
      <div className="mb-6 flex flex-col gap-1">
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <Sparkles size={22} className="text-brand-green" />
          Olá, {primeiroNome}! Vamos precificar?
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Aqui está o resumo da sua operação.
        </p>
      </div>

      {/* Atalhos */}
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <ShortcutCard
          to="/calculadora"
          icon={Plus}
          titulo="Nova precificação"
          descricao="Calcule o preço ideal"
          cor="blue"
        />
        <ShortcutCard
          to="/historico"
          icon={History}
          titulo="Ver histórico"
          descricao="Produtos calculados"
          cor="green"
        />
        <ShortcutCard
          to="/configuracoes"
          icon={Settings}
          titulo="Configurações"
          descricao="Perfil e padrões"
          cor="slate"
        />
      </div>

      {products.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          {/* Cards de resumo */}
          <div className="mb-6 grid gap-3 grid-cols-2 lg:grid-cols-4">
            <StatCard
              icon={Package}
              rotulo="Produtos cadastrados"
              valor={stats.total}
              cor="blue"
            />
            <StatCard
              icon={Percent}
              rotulo="Margem média"
              valor={formatPct(stats.margemMedia)}
              cor={stats.margemMedia < 10 ? 'red' : 'green'}
            />
            <StatCard
              icon={TrendingUp}
              rotulo="Maior lucro"
              valor={formatBRL(stats.maiorLucro.resultado.breakdown.lucroReais)}
              sub={stats.maiorLucro.nome}
              cor="green"
            />
            <StatCard
              icon={TrendingDown}
              rotulo="Menor margem"
              valor={formatPct(stats.menorMargem.resultado.breakdown.margemPct)}
              sub={stats.menorMargem.nome}
              cor={stats.menorMargem.resultado.breakdown.margemPct < 10 ? 'red' : 'amber'}
            />
          </div>

          {stats.abaixo10 > 0 && (
            <div className="mb-6 flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">
              <TrendingDown size={17} />
              <span>
                <strong>{stats.abaixo10}</strong>{' '}
                {stats.abaixo10 === 1 ? 'produto está' : 'produtos estão'} com margem abaixo de 10%.
              </span>
              <Link to="/historico" className="ml-auto font-semibold hover:underline">
                Ver
              </Link>
            </div>
          )}

          {/* Gráfico */}
          <div className="pc-card p-5">
            <h2 className="mb-4 text-sm font-semibold">
              Margem líquida — últimos {chartData.length} produtos
            </h2>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={isDark ? '#2A2A3C' : '#E5E7EB'}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="nome"
                    tick={{ fontSize: 11, fill: isDark ? '#9CA3AF' : '#6B7280' }}
                    interval={0}
                    angle={-20}
                    textAnchor="end"
                    height={50}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: isDark ? '#9CA3AF' : '#6B7280' }}
                    tickFormatter={(v) => v + '%'}
                  />
                  <Tooltip
                    cursor={{ fill: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)' }}
                    contentStyle={{
                      borderRadius: 12,
                      border: `1px solid ${isDark ? '#2A2A3C' : '#E5E7EB'}`,
                      background: isDark ? '#1E1E2E' : '#fff',
                      fontSize: 12,
                    }}
                    formatter={(v) => [formatPct(v), 'Margem']}
                  />
                  <Bar dataKey="margem" radius={[6, 6, 0, 0]} maxBarSize={48}>
                    {chartData.map((d, i) => (
                      <Cell key={i} fill={d.margem < 10 ? '#EF4444' : '#10B981'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-2 text-center text-xs text-gray-400">
              Barras em vermelho indicam margem abaixo de 10%.
            </p>
          </div>
        </>
      )}
    </div>
  )
}

/* --------------------------- Subcomponentes --------------------------- */

const CORES = {
  blue: 'text-brand-blue bg-brand-blue/10',
  green: 'text-brand-green bg-brand-green/10',
  red: 'text-red-500 bg-red-500/10',
  amber: 'text-amber-500 bg-amber-500/10',
  slate: 'text-gray-500 bg-gray-500/10',
}

function ShortcutCard({ to, icon: Icon, titulo, descricao, cor }) {
  return (
    <Link
      to={to}
      className="pc-card group flex items-center gap-3 p-4 transition hover:shadow-card hover:ring-1 hover:ring-brand-blue/30"
    >
      <div className={'flex h-11 w-11 items-center justify-center rounded-xl ' + CORES[cor]}>
        <Icon size={20} />
      </div>
      <div className="flex-1">
        <div className="text-sm font-semibold">{titulo}</div>
        <div className="text-xs text-gray-400">{descricao}</div>
      </div>
      <ArrowRight
        size={18}
        className="text-gray-300 transition group-hover:translate-x-0.5 group-hover:text-brand-blue"
      />
    </Link>
  )
}

function StatCard({ icon: Icon, rotulo, valor, sub, cor }) {
  return (
    <div className="pc-card p-4">
      <div className="flex items-center gap-2">
        <div className={'flex h-8 w-8 items-center justify-center rounded-lg ' + CORES[cor]}>
          <Icon size={16} />
        </div>
        <span className="text-xs text-gray-400">{rotulo}</span>
      </div>
      <div className="mt-2 text-xl font-bold tabular-nums">{valor}</div>
      {sub && <div className="truncate text-xs text-gray-400">{sub}</div>}
    </div>
  )
}

function EmptyState() {
  return (
    <div className="pc-card flex flex-col items-center gap-3 px-6 py-14 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-blue/10 text-brand-blue">
        <Package size={28} />
      </div>
      <h2 className="text-lg font-semibold">Nenhum produto ainda</h2>
      <p className="max-w-sm text-sm text-gray-500 dark:text-gray-400">
        Faça sua primeira precificação para ver o resumo, os indicadores e o gráfico de margens
        aqui.
      </p>
      <Link to="/calculadora" className="pc-btn-primary mt-2">
        <Plus size={18} /> Nova precificação
      </Link>
    </div>
  )
}
