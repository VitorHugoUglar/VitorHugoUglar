import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
  RefreshCw,
  Copy,
  Trash2,
  Download,
  Package,
  Plus,
  SlidersHorizontal,
} from 'lucide-react'
import { useData } from '../context/DataContext'
import { PLATFORMS, REGIMES, getPlatform, getRegime } from '../lib/constants'
import { formatBRL, formatPct, formatDateTime } from '../lib/format'
import { exportarCSVHistorico } from '../lib/export'
import { Link } from 'react-router-dom'

const FAIXAS = [
  { id: 'todas', label: 'Todas as margens' },
  { id: 'neg', label: 'Negativa', test: (m) => m < 0 },
  { id: 'baixa', label: 'Abaixo de 10%', test: (m) => m >= 0 && m < 10 },
  { id: 'media', label: '10% a 30%', test: (m) => m >= 10 && m < 30 },
  { id: 'alta', label: 'Acima de 30%', test: (m) => m >= 30 },
]

export default function History() {
  const { products, duplicateProduct, removeProduct } = useData()
  const navigate = useNavigate()
  const [busca, setBusca] = useState('')
  const [fPlataforma, setFPlataforma] = useState('todas')
  const [fRegime, setFRegime] = useState('todos')
  const [fFaixa, setFFaixa] = useState('todas')
  const [confirmarId, setConfirmarId] = useState(null)

  const filtrados = useMemo(() => {
    const faixa = FAIXAS.find((f) => f.id === fFaixa)
    return products.filter((p) => {
      if (busca && !p.nome.toLowerCase().includes(busca.toLowerCase())) return false
      if (fPlataforma !== 'todas' && p.plataformaId !== fPlataforma) return false
      if (fRegime !== 'todos' && p.regimeId !== fRegime) return false
      if (faixa?.test && !faixa.test(p.resultado.breakdown.margemPct)) return false
      return true
    })
  }, [products, busca, fPlataforma, fRegime, fFaixa])

  function handleExcluir(id) {
    removeProduct(id)
    setConfirmarId(null)
  }

  if (products.length === 0) {
    return (
      <div className="mx-auto max-w-6xl">
        <Header />
        <div className="pc-card flex flex-col items-center gap-3 px-6 py-14 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-blue/10 text-brand-blue">
            <Package size={28} />
          </div>
          <h2 className="text-lg font-semibold">Histórico vazio</h2>
          <p className="max-w-sm text-sm text-gray-500 dark:text-gray-400">
            Os produtos que você salvar na calculadora aparecerão aqui.
          </p>
          <Link to="/calculadora" className="pc-btn-primary mt-2">
            <Plus size={18} /> Nova precificação
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl">
      <Header
        acao={
          <button
            onClick={() => exportarCSVHistorico(filtrados)}
            className="pc-btn-ghost"
          >
            <Download size={17} /> Exportar Excel
          </button>
        }
      />

      {/* Busca + filtros */}
      <div className="pc-card mb-4 p-4">
        <div className="relative mb-3">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="pc-input pl-10"
            placeholder="Buscar por nome do produto…"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1.5 text-xs font-medium text-gray-400">
            <SlidersHorizontal size={14} /> Filtros:
          </span>
          <Select value={fPlataforma} onChange={setFPlataforma}>
            <option value="todas">Todas as plataformas</option>
            {PLATFORMS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome}
              </option>
            ))}
          </Select>
          <Select value={fRegime} onChange={setFRegime}>
            <option value="todos">Todos os regimes</option>
            {REGIMES.map((r) => (
              <option key={r.id} value={r.id}>
                {r.nome}
              </option>
            ))}
          </Select>
          <Select value={fFaixa} onChange={setFFaixa}>
            {FAIXAS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <p className="mb-3 text-xs text-gray-400">
        {filtrados.length} de {products.length}{' '}
        {products.length === 1 ? 'produto' : 'produtos'}
      </p>

      {/* ---- Tabela (desktop) ---- */}
      <div className="pc-card hidden overflow-hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-light-border text-left text-xs uppercase tracking-wide text-gray-400 dark:border-dark-border">
                <th className="px-4 py-3 font-medium">Produto</th>
                <th className="px-4 py-3 font-medium">Plataforma</th>
                <th className="px-4 py-3 text-right font-medium">Custo</th>
                <th className="px-4 py-3 text-right font-medium">Preço sugerido</th>
                <th className="px-4 py-3 text-right font-medium">Margem</th>
                <th className="px-4 py-3 font-medium">Data</th>
                <th className="px-4 py-3 text-right font-medium">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.map((p) => {
                const margem = p.resultado.breakdown.margemPct
                return (
                  <tr
                    key={p.id}
                    className="border-b border-light-border last:border-0 transition hover:bg-gray-50 dark:border-dark-border dark:hover:bg-white/[0.03]"
                  >
                    <td className="px-4 py-3 font-medium">{p.nome}</td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400">
                      {getPlatform(p.plataformaId).nome}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {formatBRL(p.resultado.breakdown.custoFixo)}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums">
                      {formatBRL(p.resultado.precoSugerido)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <MargemBadge margem={margem} />
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-400">
                      {formatDateTime(p.criadoEm)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <IconBtn
                          title="Recalcular"
                          onClick={() => navigate(`/calculadora?id=${p.id}`)}
                        >
                          <RefreshCw size={16} />
                        </IconBtn>
                        <IconBtn title="Duplicar" onClick={() => duplicateProduct(p.id)}>
                          <Copy size={16} />
                        </IconBtn>
                        <IconBtn
                          title="Excluir"
                          danger
                          onClick={() => setConfirmarId(p.id)}
                        >
                          <Trash2 size={16} />
                        </IconBtn>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {filtrados.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-sm text-gray-400">
                    Nenhum produto encontrado com os filtros atuais.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ---- Cards (mobile) ---- */}
      <div className="space-y-3 md:hidden">
        {filtrados.map((p) => (
          <div key={p.id} className="pc-card p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-semibold">{p.nome}</div>
                <div className="text-xs text-gray-400">
                  {getPlatform(p.plataformaId).nome} • {getRegime(p.regimeId).nome}
                </div>
              </div>
              <MargemBadge margem={p.resultado.breakdown.margemPct} />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <div>
                <div className="text-xs text-gray-400">Custo</div>
                <div className="font-medium tabular-nums">
                  {formatBRL(p.resultado.breakdown.custoFixo)}
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-400">Preço sugerido</div>
                <div className="font-semibold tabular-nums">
                  {formatBRL(p.resultado.precoSugerido)}
                </div>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-gray-400">{formatDateTime(p.criadoEm)}</span>
              <div className="flex gap-1">
                <IconBtn title="Recalcular" onClick={() => navigate(`/calculadora?id=${p.id}`)}>
                  <RefreshCw size={16} />
                </IconBtn>
                <IconBtn title="Duplicar" onClick={() => duplicateProduct(p.id)}>
                  <Copy size={16} />
                </IconBtn>
                <IconBtn title="Excluir" danger onClick={() => setConfirmarId(p.id)}>
                  <Trash2 size={16} />
                </IconBtn>
              </div>
            </div>
          </div>
        ))}
        {filtrados.length === 0 && (
          <p className="py-8 text-center text-sm text-gray-400">
            Nenhum produto encontrado com os filtros atuais.
          </p>
        )}
      </div>

      {/* Confirmação de exclusão */}
      {confirmarId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setConfirmarId(null)}
          />
          <div className="pc-card relative z-10 w-full max-w-sm p-6 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500/10 text-red-500">
              <Trash2 size={22} />
            </div>
            <h3 className="text-lg font-semibold">Excluir produto?</h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Esta ação não pode ser desfeita.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <button className="pc-btn-ghost" onClick={() => setConfirmarId(null)}>
                Cancelar
              </button>
              <button
                className="pc-btn bg-red-500 text-white hover:bg-red-600"
                onClick={() => handleExcluir(confirmarId)}
              >
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/* --------------------------- Subcomponentes --------------------------- */

function Header({ acao }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Histórico de produtos</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Todos os produtos que você precificou.
        </p>
      </div>
      {acao}
    </header>
  )
}

function Select({ value, onChange, children }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-xl border border-light-border bg-white px-3 py-2 text-xs font-medium text-gray-700 focus:border-brand-blue focus:outline-none dark:border-dark-border dark:bg-[#15151f] dark:text-gray-200"
    >
      {children}
    </select>
  )
}

function MargemBadge({ margem }) {
  const negativa = margem < 0
  const baixa = margem >= 0 && margem < 10
  const cls = negativa
    ? 'bg-red-500/10 text-red-500'
    : baixa
    ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
    : 'bg-brand-green/10 text-brand-green'
  return (
    <span className={'pc-chip tabular-nums ' + cls}>
      {(baixa || negativa) && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {formatPct(margem)}
    </span>
  )
}

function IconBtn({ children, title, onClick, danger }) {
  return (
    <button
      title={title}
      onClick={onClick}
      className={
        'flex h-8 w-8 items-center justify-center rounded-lg border border-light-border transition hover:bg-gray-100 dark:border-dark-border dark:hover:bg-white/5 ' +
        (danger
          ? 'text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10'
          : 'text-gray-500 dark:text-gray-400')
      }
    >
      {children}
    </button>
  )
}
