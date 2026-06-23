import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

// Rotas que permanecem acessíveis mesmo quando o trial expirou e não há plano
// ativo (para o usuário conseguir assinar / concluir o pagamento).
const ROTAS_LIBERADAS = ['/planos', '/pagamento']

export default function ProtectedRoute({ children }) {
  const { user, loading, podeAcessar } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-gray-400">
        Carregando…
      </div>
    )
  }

  // Não autenticado → login
  if (!user) return <Navigate to="/login" replace />

  // Trial expirado e sem plano ativo → planos (exceto nas rotas liberadas)
  const liberada = ROTAS_LIBERADAS.some((r) => location.pathname.startsWith(r))
  if (!podeAcessar && !liberada) {
    return <Navigate to="/planos" replace />
  }

  return children
}
