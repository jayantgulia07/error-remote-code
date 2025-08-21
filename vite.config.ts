import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { federation } from '@module-federation/vite'

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'remoteApp',               
      filename: 'remoteEntry.js',        
      exposes: {
        './services': './src/services.ts', 
      },
      shared: ['react', 'react-dom'],   
    }),
  ],
  server: {
    port: 5050,          
    strictPort: true,    
  },
  build: {
    target: 'esnext',
    modulePreload: false,
    cssCodeSplit: true,
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: 'index.html', 
      },
      output: {
        format: 'esm',                       
        entryFileNames: `[name].js`,
        chunkFileNames: `[name].js`,
        assetFileNames: `[name].[ext]`,
      },
    },
  },
})
