import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Mail, Lock, ArrowRight, Eye, EyeOff } from 'lucide-react'
import Logo from '../components/Logo'
import ThemeToggle from '../components/ThemeToggle'
import { useAuth } from '../contexts/AuthContext'
import { APP_TAGLINE } from '../lib/constants'

export default function Login() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [verSenha, setVerSenha] = useState(false)
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setErro('')
    if (!email.trim() || !senha.trim()) {
      setErro('Preencha o e-mail e a senha.')
      return
    }
    setCarregando(true)
    const res = await signIn({ email: email.trim(), senha })
    setCarregando(false)
    if (!res.ok) {
      setErro(res.error)
      return
    }
    toast.success('Bem-vindo de volta!')
    navigate('/', { replace: true })
  }

  return (
    <AuthShell>
      <h2 className="text-xl font-bold">Entrar</h2>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        Acesse sua conta para continuar precificando.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <Campo
          id="email"
          label="E-mail"
          icon={Mail}
          type="email"
          placeholder="voce@email.com"
          value={email}
          onChange={setEmail}
          autoComplete="email"
        />

        <div>
          <div className="flex items-center justify-between">
            <label className="pc-label" htmlFor="senha">
              Senha
            </label>
            <Link to="/recuperar-senha" className="text-xs font-medium text-brand-blue hover:underline">
              Esqueci minha senha
            </Link>
          </div>
          <div className="relative">
            <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              id="senha"
              type={verSenha ? 'text' : 'password'}
              className="pc-input pl-10 pr-10"
              placeholder="••••••••"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setVerSenha((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              aria-label={verSenha ? 'Ocultar senha' : 'Mostrar senha'}
            >
              {verSenha ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {erro && <MensagemErro>{erro}</MensagemErro>}

        <button type="submit" disabled={carregando} className="pc-btn-primary w-full">
          {carregando ? 'Entrando…' : 'Entrar'}
          {!carregando && <ArrowRight size={18} />}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
        Ainda não tem conta?{' '}
        <Link to="/cadastro" className="font-semibold text-brand-blue hover:underline">
          Criar conta
        </Link>
      </p>
    </AuthShell>
  )
}

/* ───────────────────── Componentes compartilhados das telas de auth ───────────────────── */

export function AuthShell({ children }) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-light-bg px-4 py-10 dark:bg-dark-bg">
      <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-brand-blue/20 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-80 w-80 rounded-full bg-brand-green/20 blur-[120px]" />

      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>

      <div className="z-10 w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <Logo size={52} showText={false} />
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight">
            Preço<span className="text-brand-blue">Certo</span>
          </h1>
          <p className="mt-2 max-w-xs text-sm text-gray-500 dark:text-gray-400">{APP_TAGLINE}</p>
        </div>
        <div className="pc-card p-6 sm:p-8">{children}</div>
      </div>
    </div>
  )
}

export function Campo({ id, label, icon: Icon, type = 'text', value, onChange, ...rest }) {
  return (
    <div>
      <label className="pc-label" htmlFor={id}>
        {label}
      </label>
      <div className="relative">
        <Icon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          id={id}
          type={type}
          className="pc-input pl-10"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          {...rest}
        />
      </div>
    </div>
  )
}

export function MensagemErro({ children }) {
  return (
    <div className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">
      {children}
    </div>
  )
}
