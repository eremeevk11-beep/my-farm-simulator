import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    watch: {
      // Проект лежит в OneDrive, где нативные события файловой системы иногда
      // теряются и dev-сервер отдаёт устаревшие модули. Polling надёжнее.
      usePolling: true,
      interval: 300,
    },
  },
})
