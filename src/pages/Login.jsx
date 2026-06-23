import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Mail, Lock, User, ArrowRight, Eye, EyeOff } from 'lucide-react'
import Logo from '../components/Logo'
import ThemeToggle from '../components/ThemeToggle'
import { useAuth } from '../context/AuthContext'
import { APP_TAGLINE } from '../lib/constants'

export default function Login() {
  const { login, register } = useAuth()
  const navigate = useNavigate()
  const [modo, setModo] = useState('login') // 'login' | 'cadastro'
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [verSenha, setVerSenha] = useState(false)
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  function handleSubmit(e) {
    e.preventDefault()
    setErro('')
    if (!email.trim() || !senha.trim() || (modo === 'cadastro' && !nome.trim())) {
      setErro('Preencha todos os campos.')
      return
    }
    setCarregando(true)
    const res =
      modo === 'login'
        ? login({ email: email.trim(), senha })
        : register({ nome: nome.trim(), email: email.trim(), senha })
    setCarregando(false)
    if (!res.ok) {
      setErro(res.error)
      return
    }
    navigate('/', { replace: true })
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-light-bg px-4 dark:bg-dark-bg">
      {/* brilhos de fundo */}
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

        <div className="pc-card p-6 sm:p-8">
          <div className="mb-6 grid grid-cols-2 gap-1 rounded-xl bg-gray-100 p-1 dark:bg-white/5">
            {['login', 'cadastro'].map((m) => (
              <button
                key={m}
                onClick={() => {
                  setModo(m)
                  setErro('')
                }}
                className={
                  'rounded-lg py-2 text-sm font-semibold transition ' +
                  (modo === m
                    ? 'bg-white text-gray-900 shadow-sm dark:bg-dark-card dark:text-white'
                    : 'text-gray-500 dark:text-gray-400')
                }
              >
                {m === 'login' ? 'Entrar' : 'Criar conta'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {modo === 'cadastro' && (
              <div>
                <label className="pc-label" htmlFor="nome">
                  Nome
                </label>
                <div className="relative">
                  <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    id="nome"
                    type="text"
                    className="pc-input pl-10"
                    placeholder="Seu nome"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    autoComplete="name"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="pc-label" htmlFor="email">
                E-mail
              </label>
              <div className="relative">
                <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  id="email"
                  type="email"
                  className="pc-input pl-10"
                  placeholder="voce@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label className="pc-label" htmlFor="senha">
                Senha
              </label>
              <div className="relative">
                <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  id="senha"
                  type={verSenha ? 'text' : 'password'}
                  className="pc-input pl-10 pr-10"
                  placeholder="••••••••"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  autoComplete={modo === 'login' ? 'current-password' : 'new-password'}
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

            {erro && (
              <div className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">
                {erro}
              </div>
            )}

            <button type="submit" disabled={carregando} className="pc-btn-primary w-full">
              {modo === 'login' ? 'Entrar' : 'Criar conta'}
              <ArrowRight size={18} />
            </button>
          </form>

          {/* Login com Google (recurso futuro) */}
          <div className="my-5 flex items-center gap-3 text-xs text-gray-400">
            <span className="h-px flex-1 bg-light-border dark:bg-dark-border" />
            ou
            <span className="h-px flex-1 bg-light-border dark:bg-dark-border" />
          </div>
          <button
            type="button"
            disabled
            title="Disponível em breve"
            className="pc-btn-ghost w-full cursor-not-allowed opacity-60"
          >
            <GoogleIcon /> Entrar com Google
            <span className="ml-1 rounded-full bg-gray-200 px-2 py-0.5 text-[10px] font-semibold text-gray-500 dark:bg-white/10 dark:text-gray-400">
              em breve
            </span>
          </button>
        </div>

        <p className="mt-6 text-center text-xs text-gray-400">
          {modo === 'login' ? 'Ainda não tem conta? ' : 'Já tem uma conta? '}
          <button
            onClick={() => {
              setModo(modo === 'login' ? 'cadastro' : 'login')
              setErro('')
            }}
            className="font-semibold text-brand-blue hover:underline"
          >
            {modo === 'login' ? 'Criar conta' : 'Entrar'}
          </button>
        </p>
      </div>
    </div>
  )
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48">
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.7-6.1 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.6 6.1 29.6 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 16 19 13 24 13c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.6 6.1 29.6 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.5 0 10.5-2.1 14.3-5.6l-6.6-5.6C29.7 34.6 27 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.6 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.2 4.2-4.1 5.6l6.6 5.6C42 36.9 44 31 44 24c0-1.3-.1-2.3-.4-3.5z"
      />
    </svg>
  )
}
