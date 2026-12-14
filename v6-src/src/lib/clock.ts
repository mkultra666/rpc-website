/**
 * RELOJ DE LA DEMO
 * ----------------
 * Las fechas de la versión original (agosto–octubre 2026) ya pasaron. Para
 * que la demo las muestre como próximas, el "hoy" del sistema arranca en
 * HOY_DEMO y desde ahí corre normal (las cuentas regresivas se mueven).
 *
 * Poné `null` para usar la fecha real.
 * TODO PRODUCCIÓN: borrar este archivo y usar Date.now().
 */
export const HOY_DEMO: string | null = '2026-08-15T21:00:00-03:00'

const OFFSET = HOY_DEMO ? new Date(HOY_DEMO).getTime() - Date.now() : 0

export const now = () => Date.now() + OFFSET
