import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import {
  clearSession,
  findUser,
  getProfile,
  getSession,
  saveProfile,
  saveUser,
  setSession,
} from '../lib/storage'
import { REGIMES, PLATFORMS } from '../lib/constants'

const AuthContext = createContext()

// "Hash" simples — apenas para não guardar a senha em texto puro no localStorage.
// (Demonstração: não substitui hashing de servidor real.)
function pseudoHash(s) {
  let h = 0
  for (let i = 0; i < s.length; i++) {
    h = (h << 5) - h + s.charCodeAt(i)
    h |= 0
  }
  return String(h)
}

function defaultProfile(nome, email) {
  return {
    nome,
    email,
    foto: '', // dataURL opcional
    regimePadrao: REGIMES[0].id,
    plataformaPadrao: PLATFORMS[0].id,
    // Alíquotas personalizadas por regime (override dos padrões)
    aliquotasPersonalizadas: REGIMES.reduce((acc, r) => {
      acc[r.id] = r.aliquota
      return acc
    }, {}),
    // Taxas personalizadas por plataforma (override dos padrões)
    taxasPersonalizadas: PLATFORMS.reduce((acc, p) => {
      acc[p.id] = p.taxa
      return acc
    }, {}),
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const email = getSession()
    if (email) {
      const u = findUser(email)
      if (u) {
        setUser({ nome: u.nome, email: u.email })
        setProfile(getProfile(email) || defaultProfile(u.nome, email))
      }
    }
    setLoading(false)
  }, [])

  function register({ nome, email, senha }) {
    if (findUser(email)) {
      return { ok: false, error: 'Já existe uma conta com este e-mail.' }
    }
    const novo = { nome, email, senha: pseudoHash(senha) }
    saveUser(novo)
    const prof = defaultProfile(nome, email)
    saveProfile(email, prof)
    setSession(email)
    setUser({ nome, email })
    setProfile(prof)
    return { ok: true }
  }

  function login({ email, senha }) {
    const u = findUser(email)
    if (!u) return { ok: false, error: 'E-mail não encontrado. Crie uma conta.' }
    if (u.senha !== pseudoHash(senha)) {
      return { ok: false, error: 'Senha incorreta. Tente novamente.' }
    }
    setSession(email)
    setUser({ nome: u.nome, email: u.email })
    setProfile(getProfile(email) || defaultProfile(u.nome, email))
    return { ok: true }
  }

  function logout() {
    clearSession()
    setUser(null)
    setProfile(null)
  }

  function updateProfile(patch) {
    setProfile((prev) => {
      const next = { ...prev, ...patch }
      if (user) saveProfile(user.email, next)
      return next
    })
    if (patch.nome && user) setUser((u) => ({ ...u, nome: patch.nome }))
  }

  const value = useMemo(
    () => ({ user, profile, loading, register, login, logout, updateProfile }),
    [user, profile, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider')
  return ctx
}
