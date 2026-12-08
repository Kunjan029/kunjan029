import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      // The blog is plain HTML pages (good for Google), built next to the main site
      input: {
        main: resolve(__dirname, 'index.html'),
        blog: resolve(__dirname, 'blog/index.html'),
        'blog-judge-designer': resolve(__dirname, 'blog/how-to-judge-a-graphic-designer/index.html'),
        'blog-cheap-design': resolve(__dirname, 'blog/why-cheap-design-costs-brands-more/index.html'),
      },
    },
  },
})
