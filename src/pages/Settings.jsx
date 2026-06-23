import { useRef, useState } from 'react'
import {
  User,
  Camera,
  Check,
  Sun,
  Moon,
  CreditCard,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import Avatar from '../components/Avatar'
import PercentInput from '../components/PercentInput'
import { PLATFORMS, REGIMES } from '../lib/constants'
import { formatPct } from '../lib/format'

export default function Settings() {
  const { user, profile, updateProfile } = useAuth()
  const { theme, setTheme } = useTheme()
  const fileRef = useRef(null)
  const [nome, setNome] = useState(profile?.nome || '')
  const [salvouNome, setSalvouNome] = useState(false)

  if (!profile) return null

  function handleFoto(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => updateProfile({ foto: reader.result })
    reader.readAsDataURL(file)
  }

  function salvarNome() {
    updateProfile({ nome: nome.trim() || profile.nome })
    setSalvouNome(true)
    setTimeout(() => setSalvouNome(false), 1500)
  }

  function setAliquota(regimeId, valor) {
    updateProfile({
      aliquotasPersonalizadas: { ...profile.aliquotasPersonalizadas, [regimeId]: valor },
    })
  }

  function setTaxa(platId, valor) {
    updateProfile({
      taxasPersonalizadas: { ...profile.taxasPersonalizadas, [platId]: valor },
    })
  }

  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Configurações</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Personalize seu perfil e os padrões da calculadora.
        </p>
      </header>

      {/* Perfil */}
      <Secao titulo="Perfil" icon={User}>
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
          <div className="relative">
            <Avatar nome={profile.nome} foto={profile.foto} size={80} />
            <button
              onClick={() => fileRef.current?.click()}
              className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-brand-blue text-white shadow-lg transition hover:bg-blue-600"
              title="Alterar foto"
            >
              <Camera size={15} />
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFoto}
            />
            {profile.foto && (
              <button
                onClick={() => updateProfile({ foto: '' })}
                className="mt-2 flex items-center gap-1 text-xs text-red-500 hover:underline"
              >
                <Trash2 size={12} /> Remover
              </button>
            )}
          </div>

          <div className="w-full flex-1 space-y-4">
            <div>
              <label className="pc-label">Nome</label>
              <div className="flex gap-2">
                <input
                  className="pc-input"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                />
                <button onClick={salvarNome} className="pc-btn-primary shrink-0">
                  {salvouNome ? <Check size={18} /> : 'Salvar'}
                </button>
              </div>
            </div>
            <div>
              <label className="pc-label">E-mail</label>
              <input
                className="pc-input opacity-70"
                value={user?.email || ''}
                disabled
                readOnly
              />
            </div>
          </div>
        </div>
      </Secao>

      {/* Padrões da calculadora */}
      <Secao titulo="Padrões da calculadora" icon={Sparkles}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="pc-label">Regime tributário padrão</label>
            <select
              className="pc-input"
              value={profile.regimePadrao}
              onChange={(e) => updateProfile({ regimePadrao: e.target.value })}
            >
              {REGIMES.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.nome}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="pc-label">Plataforma favorita padrão</label>
            <select
              className="pc-input"
              value={profile.plataformaPadrao}
              onChange={(e) => updateProfile({ plataformaPadrao: e.target.value })}
            >
              {PLATFORMS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome}
                </option>
              ))}
            </select>
          </div>
        </div>
        <p className="mt-3 text-xs text-gray-400">
          Esses valores já vêm preenchidos ao abrir uma nova precificação.
        </p>
      </Secao>

      {/* Alíquotas personalizadas */}
      <Secao titulo="Alíquotas por regime" icon={CreditCard}>
        <p className="mb-3 text-xs text-gray-400">
          Ajuste a alíquota de imposto (%) usada como padrão para cada regime.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {REGIMES.map((r) => (
            <div key={r.id} className="flex items-center justify-between gap-3">
              <span className="text-sm font-medium">{r.nome}</span>
              <div className="w-28">
                <PercentInput
                  value={profile.aliquotasPersonalizadas[r.id]}
                  onChange={(v) => setAliquota(r.id, v)}
                />
              </div>
            </div>
          ))}
        </div>
      </Secao>

      {/* Taxas por plataforma */}
      <Secao titulo="Taxas por plataforma" icon={CreditCard}>
        <p className="mb-3 text-xs text-gray-400">
          Ajuste a taxa (%) usada como padrão para cada plataforma de venda.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {PLATFORMS.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-3">
              <span className="text-sm font-medium">{p.nome}</span>
              <div className="w-28">
                <PercentInput
                  value={profile.taxasPersonalizadas[p.id]}
                  onChange={(v) => setTaxa(p.id, v)}
                />
              </div>
            </div>
          ))}
        </div>
      </Secao>

      {/* Aparência */}
      <Secao titulo="Aparência" icon={theme === 'dark' ? Moon : Sun}>
        <div className="grid grid-cols-2 gap-3">
          {[
            { id: 'light', label: 'Claro', icon: Sun },
            { id: 'dark', label: 'Escuro', icon: Moon },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTheme(t.id)}
              className={
                'flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ' +
                (theme === t.id
                  ? 'border-brand-blue bg-brand-blue/10 text-brand-blue'
                  : 'border-light-border text-gray-600 dark:border-dark-border dark:text-gray-300')
              }
            >
              <t.icon size={17} /> {t.label}
              {theme === t.id && <Check size={15} />}
            </button>
          ))}
        </div>
      </Secao>

      {/* Assinatura (futuro) */}
      <Secao titulo="Plano e cobrança" icon={CreditCard}>
        <div className="flex flex-col items-start gap-3 rounded-xl border border-dashed border-light-border p-4 dark:border-dark-border sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold">Plano Gratuito</span>
              <span className="pc-chip bg-brand-green/10 text-brand-green">Ativo</span>
            </div>
            <p className="mt-1 text-xs text-gray-400">
              Planos com produtos ilimitados e recursos extras chegam em breve.
            </p>
          </div>
          <button
            disabled
            className="pc-btn-ghost cursor-not-allowed opacity-60"
            title="Disponível em breve"
          >
            Assinar — em breve
          </button>
        </div>
      </Secao>
    </div>
  )
}

function Secao({ titulo, icon: Icon, children }) {
  return (
    <section className="pc-card mb-5 p-5 sm:p-6">
      <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold">
        <Icon size={17} className="text-brand-blue" /> {titulo}
      </h2>
      {children}
    </section>
  )
}
