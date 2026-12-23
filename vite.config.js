import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  define: { __BUILD_YEAR__: new Date().getFullYear() },
  build: {
    rollupOptions: {
      // The blog is plain HTML pages (good for Google), built next to the main site
      input: {
        main: resolve(__dirname, 'index.html'),
        blog: resolve(__dirname, 'blog/index.html'),
        'blog-judge-designer': resolve(__dirname, 'blog/how-to-judge-a-graphic-designer/index.html'),
        'blog-hiring-process': resolve(__dirname, 'blog/hiring-process-that-respects-candidates/index.html'),
        'graphic-designer-ahmedabad': resolve(__dirname, 'graphic-designer-ahmedabad/index.html'),
        'blog-cheap-design': resolve(__dirname, 'blog/why-cheap-design-costs-brands-more/index.html'),
      },
      output: {
        // Shared code must not be named after a module like "clarity": ad blockers block any file called clarity-*.js,
        // which left the whole site blank for visitors using one. Shared chunks get a neutral name instead.
        chunkFileNames: 'assets/shared-[hash].js',
        assetFileNames: (info) => (/clarity|track|analytics/i.test(info.names?.[0] || info.name || '') ? 'assets/shared-[hash][extname]' : 'assets/[name]-[hash][extname]'),
      },
    },
  },
})
