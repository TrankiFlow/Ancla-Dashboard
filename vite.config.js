import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite' // <-- Tiene que estar este import
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(),
    tailwindcss(),
  ],
  
})
