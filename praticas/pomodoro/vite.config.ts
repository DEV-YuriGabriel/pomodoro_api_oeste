import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    // 🛡️ A cura do bug: força o SWC e o React Router a usarem a MESMA cópia do React
    dedupe: ['react', 'react-dom'],
  },
})