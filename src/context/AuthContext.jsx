// Compatibilidade: o provedor de autenticação foi migrado para o Supabase em
// `src/contexts/AuthContext.jsx`. Este arquivo apenas reexporta a nova
// implementação para que as telas existentes (que importam de `../context/AuthContext`)
// continuem funcionando sem alterações.
export { AuthProvider, useAuth, calcularAcesso } from '../contexts/AuthContext'
