import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { createAdminApi } from './server/adminApi.js'

const adminApi = {
  name: 'cfi-admin-api',
  configureServer(server) {
    server.middlewares.use(createAdminApi())
  },
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''))
  const repositoryName = process.env.GITHUB_REPOSITORY?.split('/')[1]
  const isUserSite = repositoryName?.endsWith('.github.io')
  const base = process.env.GITHUB_ACTIONS === 'true' && repositoryName && !isUserSite ? `/${repositoryName}/` : '/'
  return { base, plugins: [react(), adminApi] }
})
