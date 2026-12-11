import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')
  const requiredVariables = ['VITE_API_BASE_URL', 'VITE_SOCKET_URL']
  const missingVariables = requiredVariables.filter((name) => !env[name]?.trim())

  if (missingVariables.length) {
    throw new Error(
      `Missing required Vite environment variables: ${missingVariables.join(', ')}`,
    )
  }

  return {
    devtools: {
      // Remove this `apply` property to enable devtools for build as well
      apply: 'serve',
    },
    plugins: [react()],
  }
})
