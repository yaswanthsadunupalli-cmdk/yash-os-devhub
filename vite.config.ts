import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Relative base ensures assets load both on localhost and GitHub Pages (/yash-os-devhub/)
  base: './',
  plugins: [react(), tailwindcss()],
})
