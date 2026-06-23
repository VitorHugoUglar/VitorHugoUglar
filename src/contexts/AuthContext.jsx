import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { PLATFORMS, REGIMES } from '../lib/constants'

const AuthContext = createContext()

const TRIAL_DIAS = 14
const DIA_MS = 24 * 60 * 60 * 1000

/* ───────────────────────── Preferências da calculadora ─────────────────────────
 * Mantidas no navegador (não fazem parte da tabela profiles), para que as telas
 * de Configurações e Calculadora continuem funcionando sem alterações.
 */
function prefsKey(email) {
  return 'pc_prefs_' + (email || 'anon')
}

function defaultPrefs() {
  return {
    foto: '',
    regimePadrao: REGIMES[0].id,
    plataformaPadrao: PLATFORMS[0].id,
    aliquotasPersonalizadas: REGIMES.reduce((acc, r) => ((acc[r.id] = r.aliquota), acc), {}),
    taxasPersonalizadas: PLATFORMS.reduce((acc, p) => ((acc[p.id] = p.taxa), acc), {}),
  }
}

function loadPrefs(email) {
  try {
    const raw = localStorage.getItem(prefsKey(email))
    return raw ? { ...defaultPrefs(), ...JSON.parse(raw) } : defaultPrefs()
  } catch {
    return defaultPrefs()
  }
}

function savePrefs(email, prefs) {
  const limpo = {
    foto: prefs.foto || '',
    regimePadrao: prefs.regimePadrao,
    plataformaPadrao: prefs.plataformaPadrao,
    aliquotasPersonalizadas: prefs.aliquotasPersonalizadas,
    taxasPersonalizadas: prefs.taxasPersonalizadas,
  }
  try {
    localStorage.setItem(prefsKey(email), JSON.stringify(limpo))
  } catch {
    /* ignore */
  }
}

const PREF_FIELDS = [
  'foto',
  'regimePadrao',
  'plataformaPadrao',
  'aliquotasPersonalizadas',
  'taxasPersonalizadas',
]

/* ───────────────────────── Cálculo de acesso (trial/plano) ───────────────────────── */
export function calcularAcesso(profile) {
  if (!profile) {
    return { trialAtivo: false, diasRestantesTrial: 0, planoAtivo: false, podeAcessar: false }
  }
  const agora = Date.now()
  const fimTrial = profile.trial_expira_em ? new Date(profile.trial_expira_em).getTime() : 0
  const trialAtivo = profile.status_assinatura === 'trial' && fimTrial > agora
  const diasRestantesTrial = trialAtivo ? Math.max(0, Math.ceil((fimTrial - agora) / DIA_MS)) : 0

  const planoPago = ['starter', 'pro', 'anual'].includes(profile.plano)
  const fimAssinatura = profile.assinatura_expira_em
    ? new Date(profile.assinatura_expira_em).getTime()
    : Infinity
  const planoAtivo = planoPago && profile.status_assinatura === 'ativa' && fimAssinatura > agora

  return {
    trialAtivo,
    diasRestantesTrial,
    planoAtivo,
    podeAcessar: trialAtivo || planoAtivo,
  }
}

/* ───────────────────────── Modo demonstração (sem Supabase) ───────────────────────── */
function pseudoHash(s) {
  let h = 0
  for (let i = 0; i < s.length; i++) {
    h = (h << 5) - h + s.charCodeAt(i)
    h |= 0
  }
  return String(h)
}
const demoUsersKey = 'pc_demo_users'
const demoSessionKey = 'pc_demo_session'
function demoReadUsers() {
  try {
    return JSON.parse(localStorage.getItem(demoUsersKey) || '[]')
  } catch {
    return []
  }
}
function demoWriteUsers(u) {
  localStorage.setItem(demoUsersKey, JSON.stringify(u))
}

/* ───────────────────────────────── Provider ───────────────────────────────── */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  // Monta o objeto de perfil combinando dados do backend + preferências locais.
  const montarProfile = useCallback((base, email) => {
    return { ...defaultPrefs(), ...loadPrefs(email), ...base }
  }, [])

  /* ---------- Carregar perfil do Supabase ---------- */
  const carregarPerfilSupabase = useCallback(
    async (sessionUser) => {
      const email = sessionUser.email
      const nomeMeta = sessionUser.user_metadata?.nome || sessionUser.user_metadata?.full_name || ''
      let base = {
        id: sessionUser.id,
        nome: nomeMeta,
        email,
        plano: 'free',
        status_assinatura: 'trial',
        trial_expira_em: new Date(Date.now() + TRIAL_DIAS * DIA_MS).toISOString(),
        assinatura_id_mp: null,
        assinatura_expira_em: null,
      }
      try {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', sessionUser.id)
          .single()
        if (data) base = { ...base, ...data, nome: data.nome || nomeMeta }
      } catch {
        /* perfil ainda não criado pelo trigger — usa o base */
      }
      return montarProfile(base, email)
    },
    [montarProfile],
  )

  /* ---------- Inicialização ---------- */
  useEffect(() => {
    let ativo = true

    if (isSupabaseConfigured) {
      supabase.auth.getSession().then(async ({ data: { session } }) => {
        if (!ativo) return
        if (session?.user) {
          setUser({ id: session.user.id, nome: session.user.user_metadata?.nome, email: session.user.email })
          setProfile(await carregarPerfilSupabase(session.user))
        }
        setLoading(false)
      })

      const { data: sub } = supabase.auth.onAuthStateChange(async (_event, session) => {
        if (!ativo) return
        if (session?.user) {
          setUser({ id: session.user.id, nome: session.user.user_metadata?.nome, email: session.user.email })
          setProfile(await carregarPerfilSupabase(session.user))
        } else {
          setUser(null)
          setProfile(null)
        }
      })
      return () => {
        ativo = false
        sub?.subscription?.unsubscribe()
      }
    }

    // Modo demonstração
    const email = localStorage.getItem(demoSessionKey)
    if (email) {
      const u = demoReadUsers().find((x) => x.email === email)
      if (u) {
        setUser({ id: u.id, nome: u.nome, email: u.email })
        setProfile(montarProfile(u.profile, email))
      }
    }
    setLoading(false)
    return () => {
      ativo = false
    }
  }, [carregarPerfilSupabase, montarProfile])

  /* ---------- Cadastro ---------- */
  const signUp = useCallback(
    async ({ nome, email, senha }) => {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password: senha,
          options: { data: { nome } },
        })
        if (error) return { ok: false, error: traduzErro(error.message) }
        savePrefs(email, defaultPrefs())
        // Se a confirmação de e-mail estiver desativada, já vem sessão.
        if (data.session) return { ok: true, precisaConfirmarEmail: false }
        return { ok: true, precisaConfirmarEmail: true }
      }

      // Demo
      const users = demoReadUsers()
      if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
        return { ok: false, error: 'Já existe uma conta com este e-mail.' }
      }
      const novoId = 'demo_' + Date.now()
      const novo = {
        id: novoId,
        nome,
        email,
        senha: pseudoHash(senha),
        profile: {
          id: novoId,
          nome,
          email,
          plano: 'free',
          status_assinatura: 'trial',
          trial_expira_em: new Date(Date.now() + TRIAL_DIAS * DIA_MS).toISOString(),
          assinatura_id_mp: null,
          assinatura_expira_em: null,
        },
      }
      users.push(novo)
      demoWriteUsers(users)
      savePrefs(email, defaultPrefs())
      localStorage.setItem(demoSessionKey, email)
      setUser({ id: novo.id, nome, email })
      setProfile(montarProfile(novo.profile, email))
      return { ok: true, precisaConfirmarEmail: false }
    },
    [montarProfile],
  )

  /* ---------- Login ---------- */
  const signIn = useCallback(
    async ({ email, senha }) => {
      if (isSupabaseConfigured) {
        const { error } = await supabase.auth.signInWithPassword({ email, password: senha })
        if (error) return { ok: false, error: traduzErro(error.message) }
        return { ok: true }
      }
      // Demo
      const u = demoReadUsers().find((x) => x.email.toLowerCase() === email.toLowerCase())
      if (!u) return { ok: false, error: 'E-mail não encontrado. Crie uma conta.' }
      if (u.senha !== pseudoHash(senha)) return { ok: false, error: 'Senha incorreta. Tente novamente.' }
      localStorage.setItem(demoSessionKey, email)
      setUser({ id: u.id, nome: u.nome, email })
      setProfile(montarProfile(u.profile, email))
      return { ok: true }
    },
    [montarProfile],
  )

  /* ---------- Sair ---------- */
  const signOut = useCallback(async () => {
    if (isSupabaseConfigured) await supabase.auth.signOut()
    localStorage.removeItem(demoSessionKey)
    setUser(null)
    setProfile(null)
  }, [])

  /* ---------- Recuperar senha ---------- */
  const resetPassword = useCallback(async (email) => {
    if (isSupabaseConfigured) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + '/#/login',
      })
      if (error) return { ok: false, error: traduzErro(error.message) }
      return { ok: true }
    }
    // Demo: apenas simula o envio
    const existe = demoReadUsers().some((u) => u.email.toLowerCase() === email.toLowerCase())
    if (!existe) return { ok: false, error: 'E-mail não encontrado.' }
    return { ok: true }
  }, [])

  /* ---------- Atualizar perfil (preferências + dados do plano/nome) ---------- */
  const updateProfile = useCallback(
    async (patch) => {
      const emailAtual = user?.email
      setProfile((prev) => {
        if (!prev) return prev
        const next = { ...prev, ...patch }
        savePrefs(next.email || emailAtual, next)
        return next
      })

      // Campos que pertencem à tabela profiles (não as preferências locais)
      const camposBackend = {}
      for (const k of ['nome', 'plano', 'status_assinatura', 'assinatura_id_mp', 'assinatura_expira_em', 'trial_expira_em']) {
        if (k in patch) camposBackend[k] = patch[k]
      }

      if (isSupabaseConfigured && user?.id && Object.keys(camposBackend).length) {
        try {
          await supabase.from('profiles').update(camposBackend).eq('id', user.id)
        } catch {
          /* silencioso — UI já foi atualizada */
        }
      } else if (!isSupabaseConfigured && Object.keys(camposBackend).length) {
        // Demo: persiste no "usuário" local
        const users = demoReadUsers()
        const idx = users.findIndex((u) => u.email === emailAtual)
        if (idx >= 0) {
          users[idx].profile = { ...users[idx].profile, ...camposBackend }
          if (camposBackend.nome) users[idx].nome = camposBackend.nome
          demoWriteUsers(users)
        }
      }

      if (patch.nome && user) setUser((u) => ({ ...u, nome: patch.nome }))
    },
    [user],
  )

  /* ---------- Recarregar perfil (após pagamento, por ex.) ---------- */
  const refreshProfile = useCallback(async () => {
    if (isSupabaseConfigured) {
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.user) setProfile(await carregarPerfilSupabase(session.user))
    } else {
      const email = localStorage.getItem(demoSessionKey)
      if (email) {
        const u = demoReadUsers().find((x) => x.email === email)
        if (u) setProfile(montarProfile(u.profile, email))
      }
    }
  }, [carregarPerfilSupabase, montarProfile])

  const acesso = useMemo(() => calcularAcesso(profile), [profile])

  const value = useMemo(
    () => ({
      user,
      profile,
      loading,
      ...acesso,
      signIn,
      signUp,
      signOut,
      resetPassword,
      updateProfile,
      refreshProfile,
      // Aliases de compatibilidade com telas já existentes
      logout: signOut,
      login: signIn,
      register: signUp,
      isSupabaseConfigured,
    }),
    [user, profile, loading, acesso, signIn, signUp, signOut, resetPassword, updateProfile, refreshProfile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider')
  return ctx
}

/* ───────────────────────── Mensagens de erro amigáveis ───────────────────────── */
function traduzErro(msg = '') {
  const m = msg.toLowerCase()
  if (m.includes('invalid login credentials')) return 'E-mail ou senha incorretos.'
  if (m.includes('user already registered') || m.includes('already been registered'))
    return 'Já existe uma conta com este e-mail.'
  if (m.includes('password should be at least')) return 'A senha deve ter pelo menos 6 caracteres.'
  if (m.includes('unable to validate email') || m.includes('invalid email'))
    return 'E-mail inválido. Verifique e tente novamente.'
  if (m.includes('email not confirmed')) return 'Confirme seu e-mail antes de entrar.'
  if (m.includes('rate limit') || m.includes('too many'))
    return 'Muitas tentativas. Aguarde um momento e tente novamente.'
  return 'Algo deu errado. Tente novamente em instantes.'
}
