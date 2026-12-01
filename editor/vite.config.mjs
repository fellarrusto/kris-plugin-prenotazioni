import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Il modulo delle schermate (docs/2.0/plugin.md, 6): vue e @kris/editor li dà l'editor (import map)
export default defineConfig({
  plugins: [vue()],
  build: {
    outDir: '../plugin/public/editor',
    emptyOutDir: true,
    minify: true,
    lib: { entry: 'src/index.js', formats: ['es'], fileName: () => 'index.js', cssFileName: 'style' },
    rollupOptions: { external: ['vue', '@kris/editor'] },
  },
})
