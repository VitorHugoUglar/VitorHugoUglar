import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { getProducts, saveProducts, uid } from '../lib/storage'
import { useAuth } from './AuthContext'

const DataContext = createContext()

export function DataProvider({ children }) {
  const { user } = useAuth()
  const [products, setProducts] = useState([])

  useEffect(() => {
    if (user) setProducts(getProducts(user.email))
    else setProducts([])
  }, [user])

  function persist(next) {
    setProducts(next)
    if (user) saveProducts(user.email, next)
  }

  // Adiciona um novo produto ao histórico
  function addProduct(produto) {
    const registro = {
      id: uid(),
      criadoEm: new Date().toISOString(),
      ...produto,
    }
    persist([registro, ...products])
    return registro
  }

  // Atualiza um produto existente (recálculo/edição)
  function updateProduct(id, patch) {
    persist(
      products.map((p) =>
        p.id === id ? { ...p, ...patch, atualizadoEm: new Date().toISOString() } : p,
      ),
    )
  }

  function duplicateProduct(id) {
    const original = products.find((p) => p.id === id)
    if (!original) return
    const copia = {
      ...original,
      id: uid(),
      nome: `${original.nome} (cópia)`,
      criadoEm: new Date().toISOString(),
      atualizadoEm: undefined,
    }
    persist([copia, ...products])
  }

  function removeProduct(id) {
    persist(products.filter((p) => p.id !== id))
  }

  function getProduct(id) {
    return products.find((p) => p.id === id)
  }

  const value = useMemo(
    () => ({
      products,
      addProduct,
      updateProduct,
      duplicateProduct,
      removeProduct,
      getProduct,
    }),
    [products],
  )

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData() {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData deve ser usado dentro de DataProvider')
  return ctx
}
