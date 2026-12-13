/**
 * Ruta a un archivo de /assets (carpeta compartida con la V4).
 * - build publicado (/v5/): ../assets/archivo
 * - npm run dev / preview: /rpc-assets/archivo (middleware de vite.config.ts)
 */
const BASE = import.meta.env.DEV ? '/rpc-assets/' : '../assets/'

export function asset(file: string): string {
  return BASE + encodeURIComponent(file).replace(/%2F/g, '/')
}

/** Para usar en `background-image`. */
export function bg(file: string): string {
  return `url("${asset(file)}")`
}
