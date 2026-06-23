import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  Save,
  FileText,
  Sheet,
  Eraser,
  AlertTriangle,
  TrendingUp,
  Info,
  CheckCircle2,
  XCircle,
} from 'lucide-react'
import CurrencyInput from '../components/CurrencyInput'
import PercentInput from '../components/PercentInput'
import { PLATFORMS, REGIMES, getPlatform, getRegime } from '../lib/constants'
import { calcularPrecificacao } from '../lib/pricing'
import { formatBRL, formatPct } from '../lib/format'
import { exportarPDF, exportarCSVProduto } from '../lib/export'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'

const ENTRADA_VAZIA = {
  nome: '',
  plataformaId: '',
  variacao: 0,
  regimeId: '',
  custo: 0,
  freteEntrada: 0,
  embalagem: 0,
  taxaPlataforma: 0,
  aliquota: 0,
  freteSaida: 0,
  margemDesejada: 30,
  precoConcorrente: 0,
}

export default function Calculator() {
  const { profile } = useAuth()
  const { addProduct, updateProduct, getProduct } = useData()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const editId = params.get('id')

  const [form, setForm] = useState(() => initialForm(profile))
  const [editandoTaxa, setEditandoTaxa] = useState(false)
  const [editandoAliquota, setEditandoAliquota] = useState(false)
  const [salvo, setSalvo] = useState(false)

  // Carrega produto existente para recálculo/edição
  useEffect(() => {
    if (editId) {
      const p = getProduct(editId)
      if (p) {
        setForm({
          nome: p.nome,
          plataformaId: p.plataformaId,
          variacao: p.variacao || 0,
          regimeId: p.regimeId,
          ...p.inputs,
        })
        setEditandoTaxa(true)
        setEditandoAliquota(true)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editId])

  function set(campo, valor) {
    setForm((f) => ({ ...f, [campo]: valor }))
    setSalvo(false)
  }

  // Troca de plataforma → preenche a taxa automaticamente (se não editada manualmente)
  function onPlataforma(id) {
    const plat = getPlatform(id)
    const taxaBase = profile?.taxasPersonalizadas?.[id] ?? plat.taxa
    setForm((f) => ({
      ...f,
      plataformaId: id,
      variacao: 0,
      taxaPlataforma: editandoTaxa ? f.taxaPlataforma : taxaBase,
    }))
    setSalvo(false)
  }

  function onVariacao(idx) {
    const plat = getPlatform(form.plataformaId)
    const taxa = plat.variacoes?.[idx]?.taxa ?? form.taxaPlataforma
    setForm((f) => ({ ...f, variacao: idx, taxaPlataforma: taxa }))
    setEditandoTaxa(false)
    setSalvo(false)
  }

  // Troca de regime → preenche a alíquota automaticamente (se não editada manualmente)
  function onRegime(id) {
    const reg = getRegime(id)
    const aliqBase = profile?.aliquotasPersonalizadas?.[id] ?? reg.aliquota
    setForm((f) => ({
      ...f,
      regimeId: id,
      aliquota: editandoAliquota ? f.aliquota : aliqBase,
    }))
    setSalvo(false)
  }

  const resultado = useMemo(
    () =>
      calcularPrecificacao({
        custo: form.custo,
        freteEntrada: form.freteEntrada,
        embalagem: form.embalagem,
        freteSaida: form.freteSaida,
        taxaPlataforma: form.taxaPlataforma,
        aliquota: form.aliquota,
        margemDesejada: form.margemDesejada,
        precoConcorrente: form.precoConcorrente,
      }),
    [form],
  )

  const temCustos = form.custo > 0 || form.freteEntrada > 0 || form.embalagem > 0
  const plataformaSel = form.plataformaId ? getPlatform(form.plataformaId) : null

  function montarProduto() {
    return {
      nome: form.nome.trim() || 'Produto sem nome',
      plataformaId: form.plataformaId || PLATFORMS[0].id,
      regimeId: form.regimeId || REGIMES[0].id,
      variacao: form.variacao,
      inputs: resultado.inputs,
      resultado,
    }
  }

  function handleSalvar() {
    const produto = montarProduto()
    if (editId && getProduct(editId)) {
      updateProduct(editId, produto)
    } else {
      addProduct(produto)
    }
    setSalvo(true)
    setTimeout(() => navigate('/historico'), 700)
  }

  function handleLimpar() {
    setForm(initialForm(profile, true))
    setEditandoTaxa(false)
    setEditandoAliquota(false)
    setSalvo(false)
  }

  function handlePDF() {
    exportarPDF({
      nome: form.nome.trim() || 'Produto sem nome',
      plataformaId: form.plataformaId || PLATFORMS[0].id,
      regimeId: form.regimeId || REGIMES[0].id,
      resultado,
    })
  }

  function handleExcel() {
    exportarCSVProduto({
      nome: form.nome.trim() || 'Produto sem nome',
      plataformaId: form.plataformaId || PLATFORMS[0].id,
      regimeId: form.regimeId || REGIMES[0].id,
      resultado,
    })
  }

  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">
          {editId ? 'Recalcular produto' : 'Nova precificação'}
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Preencha os campos e veja os preços calculados em tempo real.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* ---------------- Formulário ---------------- */}
        <section className="lg:col-span-3">
          <div className="pc-card space-y-5 p-5 sm:p-6">
            <Field label="Nome do produto" htmlFor="nome">
              <input
                id="nome"
                className="pc-input"
                placeholder="Ex.: Fone Bluetooth XYZ"
                value={form.nome}
                onChange={(e) => set('nome', e.target.value)}
              />
            </Field>

            <Field label="Plataforma de venda">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {PLATFORMS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onPlataforma(p.id)}
                    className={
                      'rounded-xl border px-2 py-2.5 text-xs font-semibold transition ' +
                      (form.plataformaId === p.id
                        ? 'border-brand-blue bg-brand-blue/10 text-brand-blue'
                        : 'border-light-border text-gray-600 hover:border-brand-blue/40 dark:border-dark-border dark:text-gray-300')
                    }
                  >
                    {p.nome}
                  </button>
                ))}
              </div>
              {plataformaSel?.variacoes && (
                <div className="mt-2 flex gap-2">
                  {plataformaSel.variacoes.map((v, i) => (
                    <button
                      key={v.rotulo}
                      type="button"
                      onClick={() => onVariacao(i)}
                      className={
                        'flex-1 rounded-lg border px-2 py-1.5 text-xs font-medium transition ' +
                        (form.variacao === i
                          ? 'border-brand-green bg-brand-green/10 text-brand-green'
                          : 'border-light-border text-gray-500 dark:border-dark-border dark:text-gray-400')
                      }
                    >
                      {v.rotulo} ({formatPct(v.taxa, 0)})
                    </button>
                  ))}
                </div>
              )}
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Custo do produto" htmlFor="custo">
                <CurrencyInput id="custo" value={form.custo} onChange={(v) => set('custo', v)} />
              </Field>
              <Field label="Frete de entrada / aquisição" htmlFor="freteEntrada">
                <CurrencyInput
                  id="freteEntrada"
                  value={form.freteEntrada}
                  onChange={(v) => set('freteEntrada', v)}
                />
              </Field>
              <Field label="Custo de embalagem" htmlFor="embalagem">
                <CurrencyInput
                  id="embalagem"
                  value={form.embalagem}
                  onChange={(v) => set('embalagem', v)}
                />
              </Field>
              <Field label="Frete de saída / envio" htmlFor="freteSaida">
                <CurrencyInput
                  id="freteSaida"
                  value={form.freteSaida}
                  onChange={(v) => set('freteSaida', v)}
                />
              </Field>
            </div>

            <Field
              label="Taxa da plataforma"
              htmlFor="taxa"
              hint="Preenchida automaticamente — pode editar"
            >
              <PercentInput
                id="taxa"
                value={form.taxaPlataforma}
                onChange={(v) => {
                  set('taxaPlataforma', v)
                  setEditandoTaxa(true)
                }}
              />
            </Field>

            <Field label="Regime tributário">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {REGIMES.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => onRegime(r.id)}
                    className={
                      'rounded-xl border px-2 py-2.5 text-xs font-semibold transition ' +
                      (form.regimeId === r.id
                        ? 'border-brand-blue bg-brand-blue/10 text-brand-blue'
                        : 'border-light-border text-gray-600 hover:border-brand-blue/40 dark:border-dark-border dark:text-gray-300')
                    }
                  >
                    {r.nome}
                  </button>
                ))}
              </div>
              {form.regimeId && (
                <p className="mt-2 flex items-start gap-1.5 text-xs text-gray-400">
                  <Info size={13} className="mt-0.5 shrink-0" /> {getRegime(form.regimeId).ajuda}
                </p>
              )}
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Alíquota de imposto"
                htmlFor="aliquota"
                hint="Preenchida por regime — editável"
              >
                <PercentInput
                  id="aliquota"
                  value={form.aliquota}
                  onChange={(v) => {
                    set('aliquota', v)
                    setEditandoAliquota(true)
                  }}
                />
              </Field>
              <Field label="Margem de lucro desejada" htmlFor="margem">
                <PercentInput
                  id="margem"
                  value={form.margemDesejada}
                  onChange={(v) => set('margemDesejada', v)}
                />
              </Field>
            </div>

            <Field
              label="Preço do concorrente"
              htmlFor="concorrente"
              hint="Opcional — para o preço competitivo"
            >
              <CurrencyInput
                id="concorrente"
                value={form.precoConcorrente}
                onChange={(v) => set('precoConcorrente', v)}
              />
            </Field>
          </div>
        </section>

        {/* ---------------- Resultados ---------------- */}
        <section className="lg:col-span-2">
          <div className="space-y-4 lg:sticky lg:top-20">
            {/* 3 cards de preço */}
            <PriceCard
              cor="amber"
              emoji="🟡"
              titulo="Preço mínimo"
              subtitulo="Cobre todos os custos, sem lucro"
              valor={resultado.minimoInviavel ? '—' : formatBRL(resultado.precoMinimo)}
              inviavel={resultado.minimoInviavel}
            />
            <PriceCard
              cor="green"
              emoji="🟢"
              titulo="Preço sugerido"
              subtitulo={`Custos + ${formatPct(form.margemDesejada, 0)} de margem`}
              valor={resultado.sugeridoInviavel ? '—' : formatBRL(resultado.precoSugerido)}
              destaque
              inviavel={resultado.sugeridoInviavel}
            />
            <CompetitiveCard resultado={resultado} margemDesejada={form.margemDesejada} />

            {/* Alertas */}
            {resultado.sugeridoInviavel && (
              <Alerta tipo="erro">
                A soma de taxa + imposto + margem ultrapassa 100%. Reduza algum percentual.
              </Alerta>
            )}
            {resultado.margemNegativa && (
              <Alerta tipo="erro">Margem negativa — você teria prejuízo neste preço.</Alerta>
            )}
            {resultado.margemBaixa && (
              <Alerta tipo="aviso">
                Margem abaixo de 10% ({formatPct(resultado.margemSugerida)}). Atenção ao lucro.
              </Alerta>
            )}

            {/* Breakdown */}
            {temCustos && !resultado.sugeridoInviavel && (
              <div className="pc-card p-5">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                  <TrendingUp size={16} className="text-brand-blue" /> Breakdown detalhado
                </h3>
                <dl className="space-y-2 text-sm">
                  <Linha rotulo="Custo total" valor={formatBRL(resultado.breakdown.custoFixo)} />
                  <Linha
                    rotulo="Impostos"
                    valor={formatBRL(resultado.breakdown.impostoReais)}
                  />
                  <Linha
                    rotulo="Taxa da plataforma"
                    valor={formatBRL(resultado.breakdown.taxaPlataformaReais)}
                  />
                  <div className="my-2 h-px bg-light-border dark:bg-dark-border" />
                  <Linha
                    rotulo="Lucro (R$)"
                    valor={formatBRL(resultado.breakdown.lucroReais)}
                    destaque={resultado.breakdown.lucroReais >= 0 ? 'verde' : 'vermelho'}
                  />
                  <Linha
                    rotulo="Lucro / Margem (%)"
                    valor={formatPct(resultado.breakdown.margemPct)}
                    destaque={
                      resultado.breakdown.margemPct < 10
                        ? 'vermelho'
                        : 'verde'
                    }
                  />
                </dl>
              </div>
            )}

            {/* Ações */}
            <div className="grid grid-cols-2 gap-2">
              <button onClick={handleSalvar} className="pc-btn-success col-span-2">
                <Save size={18} /> {salvo ? 'Salvo!' : 'Salvar produto'}
              </button>
              <button onClick={handlePDF} className="pc-btn-ghost">
                <FileText size={17} /> PDF
              </button>
              <button onClick={handleExcel} className="pc-btn-ghost">
                <Sheet size={17} /> Excel
              </button>
              <button onClick={handleLimpar} className="pc-btn-ghost col-span-2">
                <Eraser size={17} /> Limpar
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

/* ----------------------- Subcomponentes ----------------------- */

function initialForm(profile, forcarLimpo = false) {
  return {
    ...ENTRADA_VAZIA,
    plataformaId: profile?.plataformaPadrao ?? '',
    regimeId: profile?.regimePadrao ?? '',
    taxaPlataforma: profile?.plataformaPadrao
      ? profile.taxasPersonalizadas?.[profile.plataformaPadrao] ??
        getPlatform(profile.plataformaPadrao).taxa
      : 0,
    aliquota: profile?.regimePadrao
      ? profile.aliquotasPersonalizadas?.[profile.regimePadrao] ??
        getRegime(profile.regimePadrao).aliquota
      : 0,
    margemDesejada: forcarLimpo ? 30 : 30,
  }
}

function Field({ label, hint, htmlFor, children }) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label className="pc-label" htmlFor={htmlFor}>
          {label}
        </label>
        {hint && <span className="text-[11px] text-gray-400">{hint}</span>}
      </div>
      {children}
    </div>
  )
}

function Linha({ rotulo, valor, destaque }) {
  const cor =
    destaque === 'verde'
      ? 'text-brand-green'
      : destaque === 'vermelho'
      ? 'text-red-500'
      : ''
  return (
    <div className="flex items-center justify-between">
      <dt className="text-gray-500 dark:text-gray-400">{rotulo}</dt>
      <dd className={'font-semibold tabular-nums ' + cor}>{valor}</dd>
    </div>
  )
}

function PriceCard({ emoji, titulo, subtitulo, valor, cor, destaque, inviavel }) {
  const ring =
    cor === 'amber'
      ? 'before:bg-amber-400'
      : cor === 'green'
      ? 'before:bg-brand-green'
      : 'before:bg-brand-blue'
  return (
    <div
      className={
        'pc-card relative overflow-hidden p-5 ' +
        'before:absolute before:inset-y-0 before:left-0 before:w-1.5 ' +
        ring +
        (destaque ? ' ring-1 ring-brand-green/40' : '')
      }
    >
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
        <span>{emoji}</span> {titulo}
      </div>
      <div
        className={
          'mt-1.5 text-3xl font-extrabold tabular-nums ' +
          (inviavel ? 'text-gray-400' : '')
        }
      >
        {valor}
      </div>
      <p className="mt-1 text-xs text-gray-400">{subtitulo}</p>
    </div>
  )
}

function CompetitiveCard({ resultado, margemDesejada }) {
  const c = resultado.competitivo
  return (
    <div className="pc-card relative overflow-hidden p-5 before:absolute before:inset-y-0 before:left-0 before:w-1.5 before:bg-brand-blue">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
        <span>🔵</span> Preço competitivo
      </div>
      {!c ? (
        <>
          <div className="mt-1.5 text-3xl font-extrabold text-gray-400">—</div>
          <p className="mt-1 text-xs text-gray-400">
            Informe o preço do concorrente para a análise.
          </p>
        </>
      ) : (
        <>
          <div className="mt-1.5 text-3xl font-extrabold tabular-nums">{formatBRL(c.preco)}</div>
          <div className="mt-2 flex items-start gap-1.5 text-xs">
            {c.atingeMargem ? (
              <>
                <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-brand-green" />
                <span className="text-gray-500 dark:text-gray-400">
                  Margem de {formatPct(c.margemPct)} — viável manter sua margem de{' '}
                  {formatPct(margemDesejada, 0)}.
                </span>
              </>
            ) : c.lucrativo ? (
              <>
                <AlertTriangle size={15} className="mt-0.5 shrink-0 text-amber-500" />
                <span className="text-gray-500 dark:text-gray-400">
                  Lucrativo, mas a margem cai para {formatPct(c.margemPct)} (abaixo da desejada).
                </span>
              </>
            ) : (
              <>
                <XCircle size={15} className="mt-0.5 shrink-0 text-red-500" />
                <span className="text-gray-500 dark:text-gray-400">
                  Inviável: a esse preço haveria prejuízo (margem {formatPct(c.margemPct)}).
                </span>
              </>
            )}
          </div>
        </>
      )}
    </div>
  )
}

function Alerta({ tipo, children }) {
  const estilo =
    tipo === 'erro'
      ? 'bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400'
      : 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400'
  return (
    <div className={'flex items-start gap-2 rounded-xl px-3.5 py-3 text-sm ' + estilo}>
      <AlertTriangle size={17} className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </div>
  )
}
