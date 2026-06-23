// Camada de persistência local (localStorage). Tudo é isolado por usuário.
// Não há dados fictícios: o app começa vazio e é alimentado pelo uso real.

const K = {
  theme: 'pc_theme',
  users: 'pc_users',
  session: 'pc_session',
  productsPrefix: 'pc_products_',
  profilePrefix: 'pc_profile_',
}

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* ignore quota */
  }
}

/* ----------------------------- Usuários ----------------------------- */
export function getUsers() {
  return read(K.users, [])
}

export function saveUser(user) {
  const users = getUsers()
  users.push(user)
  write(K.users, users)
}

export function findUser(email) {
  return getUsers().find((u) => u.email.toLowerCase() === email.toLowerCase())
}

export function getSession() {
  return read(K.session, null)
}

export function setSession(email) {
  write(K.session, email)
}

export function clearSession() {
  localStorage.removeItem(K.session)
}

/* ------------------------------ Perfil ------------------------------ */
export function getProfile(email) {
  return read(K.profilePrefix + email, null)
}

export function saveProfile(email, profile) {
  write(K.profilePrefix + email, profile)
}

/* --------------------------- Produtos/Histórico --------------------- */
export function getProducts(email) {
  return read(K.productsPrefix + email, [])
}

export function saveProducts(email, products) {
  write(K.productsPrefix + email, products)
}

/* ------------------------------- Tema ------------------------------- */
export function getStoredTheme() {
  try {
    return localStorage.getItem(K.theme)
  } catch {
    return null
  }
}

export function storeTheme(theme) {
  try {
    localStorage.setItem(K.theme, theme)
  } catch {
    /* ignore */
  }
}

export function uid() {
  return (
    Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
  ).toUpperCase()
}
