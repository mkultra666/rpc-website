/**
 * RUTAS DE ARCHIVOS
 * -----------------
 * El sitio tiene dos páginas: el sitio público (/) y la app del equipo
 * (/staff/). Las rutas se arman desde el código (que siempre vive en
 * /app/), así funcionan igual desde las dos.
 * - build publicado: /assets/ (se copia en el build)
 * - npm run dev: /rpc-assets/ (middleware de vite.config.ts)
 */
const fromCode = (rel: string) => new URL(rel, import.meta.url).href

const ASSETS = import.meta.env.DEV ? '/rpc-assets/' : fromCode('../assets/')
const ROOT = import.meta.env.DEV ? '/' : fromCode('../')

export function asset(file: string): string {
  return ASSETS + encodeURIComponent(file).replace(/%2F/g, '/')
}

/** Archivo de la carpeta public/ (íconos, service worker) */
export function rootFile(path: string): string {
  return ROOT + path
}

/** Para usar en `background-image`. */
export function bg(file: string): string {
  return `url("${asset(file)}")`
}
