import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Mail, Lock, User, ArrowRight, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { AuthShell, Campo, MensagemErro } from './Login'

export default function Cadastro() {
  const { signUp } = useAuth()
  const navigate = useNavigate()
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [confirmar, setConfirmar] = useState('')
  const [aceito, setAceito] = useState(false)
  const [verSenha, setVerSenha] = useState(false)
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setErro('')

    if (!nome.trim() || !email.trim() || !senha || !confirmar) {
      setErro('Preencha todos os campos.')
      return
    }
    if (senha.length < 6) {
      setErro('A senha deve ter pelo menos 6 caracteres.')
      return
    }
    if (senha !== confirmar) {
      setErro('As senhas não conferem.')
      return
    }
    if (!aceito) {
      setErro('Você precisa aceitar os termos de uso.')
      return
    }

    setCarregando(true)
    const res = await signUp({ nome: nome.trim(), email: email.trim(), senha })
    setCarregando(false)

    if (!res.ok) {
      setErro(res.error)
      return
    }

    if (res.precisaConfirmarEmail) {
      toast.success('Conta criada! Confirme seu e-mail para ativar o acesso.')
      navigate('/login', { replace: true })
      return
    }

    toast.success('Conta criada! Você ganhou 14 dias grátis.')
    navigate('/planos', { replace: true })
  }

  return (
    <AuthShell>
      <h2 className="text-xl font-bold">Criar conta grátis</h2>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        Comece com 14 dias de teste, sem cartão de crédito.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <Campo
          id="nome"
          label="Nome completo"
          icon={User}
          placeholder="Seu nome"
          value={nome}
          onChange={setNome}
          autoComplete="name"
        />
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
          <label className="pc-label" htmlFor="senha">
            Senha
          </label>
          <div className="relative">
            <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              id="senha"
              type={verSenha ? 'text' : 'password'}
              className="pc-input pl-10 pr-10"
              placeholder="Mínimo de 6 caracteres"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              autoComplete="new-password"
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

        <Campo
          id="confirmar"
          label="Confirmar senha"
          icon={Lock}
          type={verSenha ? 'text' : 'password'}
          placeholder="Repita a senha"
          value={confirmar}
          onChange={setConfirmar}
          autoComplete="new-password"
        />

        <label className="flex cursor-pointer items-start gap-2.5 text-sm text-gray-600 dark:text-gray-300">
          <input
            type="checkbox"
            checked={aceito}
            onChange={(e) => setAceito(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-gray-300 text-brand-blue focus:ring-brand-blue"
          />
          <span>
            Li e aceito os{' '}
            <a href="#" className="font-medium text-brand-blue hover:underline">
              termos de uso
            </a>{' '}
            e a política de privacidade.
          </span>
        </label>

        {erro && <MensagemErro>{erro}</MensagemErro>}

        <button type="submit" disabled={carregando} className="pc-btn-primary w-full">
          {carregando ? 'Criando conta…' : 'Criar conta grátis'}
          {!carregando && <ArrowRight size={18} />}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
        Já tem uma conta?{' '}
        <Link to="/login" className="font-semibold text-brand-blue hover:underline">
          Entrar
        </Link>
      </p>
    </AuthShell>
  )
}
