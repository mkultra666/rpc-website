import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'

/**
 * Las imágenes y videos viven en /assets (raíz del proyecto).
 * En dev se sirven en /rpc-assets/ con este middleware; en el build se
 * copian a dist/assets/ (ver copyAssets).
 */
const ASSETS_DIR = path.resolve(import.meta.dirname, 'assets')
const MIME: Record<string, string> = {
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
  '.mp4': 'video/mp4', '.webp': 'image/webp', '.svg': 'image/svg+xml',
}

function repoAssets(): Plugin {
  const handler = (req: any, res: any, next: any) => {
    if (!req.url?.startsWith('/rpc-assets/')) return next()
    const rel = decodeURIComponent(req.url.slice('/rpc-assets/'.length).split('?')[0])
    const file = path.join(ASSETS_DIR, rel)
    if (!file.startsWith(ASSETS_DIR) || !fs.existsSync(file)) { res.statusCode = 404; return res.end() }
    const stat = fs.statSync(file)
    const type = MIME[path.extname(file).toLowerCase()] ?? 'application/octet-stream'
    const range = req.headers.range as string | undefined
    if (range) {
      // los videos necesitan rangos para poder adelantar
      const [s, e] = range.replace('bytes=', '').split('-')
      const start = Number(s), end = e ? Number(e) : stat.size - 1
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${stat.size}`,
        'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1, 'Content-Type': type,
      })
      return fs.createReadStream(file, { start, end }).pipe(res)
    }
    res.writeHead(200, { 'Content-Length': stat.size, 'Content-Type': type, 'Accept-Ranges': 'bytes' })
    fs.createReadStream(file).pipe(res)
  }
  return {
    name: 'rpc-repo-assets',
    configureServer(server) { server.middlewares.use(handler) },
    configurePreviewServer(server) { server.middlewares.use(handler) },
  }
}

/** Copia /assets a dist/assets en el build (sin los másters pesados ni los scripts de trabajo). */
function copyAssets(): Plugin {
  const skip = (rel: string, size: number) => rel.split(path.sep).includes('_build') || size > 90 * 1024 * 1024 || rel.endsWith('.DS_Store')
  const walk = (dir: string, out: string) => {
    for (const name of fs.readdirSync(dir)) {
      const src = path.join(dir, name), rel = path.relative(ASSETS_DIR, src), dst = path.join(out, name)
      const st = fs.statSync(src)
      if (skip(rel, st.size)) continue
      if (st.isDirectory()) { fs.mkdirSync(dst, { recursive: true }); walk(src, dst) } else fs.copyFileSync(src, dst)
    }
  }
  return {
    name: 'rpc-copy-assets',
    apply: 'build',
    closeBundle() { const out = path.resolve(import.meta.dirname, 'dist/assets'); fs.mkdirSync(out, { recursive: true }); walk(ASSETS_DIR, out) },
  }
}

/**
 * Cada build lleva un sello propio en los nombres de archivo. Así, aunque la
 * caché de GitHub Pages se quede con una copia vieja (o vacía) de un deploy
 * anterior, la versión nueva siempre pide archivos con nombres que nunca
 * existieron antes.
 */
const BUILD = Date.now().toString(36)

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), repoAssets(), copyAssets()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    assetsDir: 'app',
    rollupOptions: {
      // dos páginas: el sitio público y la app del equipo
      input: { main: path.resolve(import.meta.dirname, 'index.html'), staff: path.resolve(import.meta.dirname, 'staff/index.html') },
      output: {
        entryFileNames: `app/[name]-[hash]-${BUILD}.js`,
        chunkFileNames: `app/[name]-[hash]-${BUILD}.js`,
        assetFileNames: `app/[name]-[hash]-${BUILD}[extname]`,
      },
    },
    chunkSizeWarningLimit: 1500,
  },
  server: { port: 5185 },
  preview: { port: 5186 },
})
