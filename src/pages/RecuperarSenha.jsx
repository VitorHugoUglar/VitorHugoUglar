import { useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Mail, ArrowLeft, MailCheck } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { AuthShell, Campo, MensagemErro } from './Login'

export default function RecuperarSenha() {
  const { resetPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [erro, setErro] = useState('')
  const [enviado, setEnviado] = useState(false)
  const [carregando, setCarregando] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setErro('')
    if (!email.trim()) {
      setErro('Informe o seu e-mail.')
      return
    }
    setCarregando(true)
    const res = await resetPassword(email.trim())
    setCarregando(false)
    if (!res.ok) {
      setErro(res.error)
      return
    }
    setEnviado(true)
    toast.success('Link de recuperação enviado!')
  }

  if (enviado) {
    return (
      <AuthShell>
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-green/10 text-brand-green">
            <MailCheck size={26} />
          </div>
          <h2 className="mt-4 text-xl font-bold">Verifique seu e-mail</h2>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Se existir uma conta para <strong>{email}</strong>, enviamos um link para você
            redefinir a sua senha. Confira também a caixa de spam.
          </p>
          <Link to="/login" className="pc-btn-primary mt-6 w-full">
            Voltar para o login
          </Link>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell>
      <h2 className="text-xl font-bold">Recuperar senha</h2>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        Informe o e-mail da sua conta e enviaremos um link para criar uma nova senha.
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

        {erro && <MensagemErro>{erro}</MensagemErro>}

        <button type="submit" disabled={carregando} className="pc-btn-primary w-full">
          {carregando ? 'Enviando…' : 'Enviar link de recuperação'}
        </button>
      </form>

      <Link
        to="/login"
        className="mt-6 flex items-center justify-center gap-1.5 text-sm font-medium text-gray-500 hover:text-brand-blue dark:text-gray-400"
      >
        <ArrowLeft size={16} /> Voltar para o login
      </Link>
    </AuthShell>
  )
}
