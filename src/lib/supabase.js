import { createClient } from '@supabase/supabase-js'

// Lê as credenciais das variáveis de ambiente (Vite expõe apenas as VITE_*).
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

/**
 * Indica se o Supabase está configurado. Quando as variáveis de ambiente não
 * estão presentes, o app continua funcionando em "modo demonstração" (dados
 * salvos apenas no navegador), sem quebrar nenhuma tela.
 */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

if (!isSupabaseConfigured && import.meta.env.DEV) {
  // Aviso amigável no console do desenvolvedor.
  console.warn(
    '[PreçoCerto] Supabase não configurado — rodando em modo demonstração. ' +
      'Defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no arquivo .env para ativar o backend real.',
  )
}

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null
