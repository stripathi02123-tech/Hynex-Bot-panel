import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type ProxyOptions } from 'vite'
import { panelOrigin, previewSessionCookies } from './preview-proxy.ts'

const apiProxy: ProxyOptions = {
  target: 'http://127.0.0.1:8080',
  changeOrigin: true,
  configure(proxy) {
    proxy.on('proxyReq', (proxyReq, req) => {
      const origin = panelOrigin(req.headers)
      if (origin) proxyReq.setHeader('Origin', origin)
    })
    proxy.on('proxyRes', (proxyRes, req) => {
      const cookies = previewSessionCookies(req.headers, proxyRes.headers['set-cookie'])
      if (cookies) proxyRes.headers['set-cookie'] = cookies
    })
  },
}

// In dev the panel runs on :8080 and Vite proxies the API to it. Start the panel with
// HYNEXCLOUD_PUBLIC_URL=http://localhost:5173 so the origin check matches the browser.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, './src') },
  },
  server: {
    host: '0.0.0.0',
    allowedHosts: ['.e2b.app'],
    proxy: { '/api': apiProxy },
  },
  preview: { host: '0.0.0.0', allowedHosts: ['.e2b.app'], proxy: { '/api': apiProxy } },
  build: {
    // The Go binary embeds dist/; keep the placeholder so `go build` works without a web build.
    emptyOutDir: true,
  },
})
