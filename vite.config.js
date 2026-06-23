import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// SINGLEFILE=1 gera um único index.html autossuficiente (JS/CSS embutidos),
// que abre direto pelo navegador (inclusive via file:// no celular).
const singlefile = process.env.SINGLEFILE === '1'

// https://vite.dev/config/
export default defineConfig({
  // Caminhos relativos para o build funcionar abrindo o arquivo localmente.
  base: singlefile ? './' : '/',
  plugins: [react(), ...(singlefile ? [viteSingleFile()] : [])],
  server: {
    host: true,
    port: 5173,
  },
})
