/** PRNG con semilla (mulberry32): los datos simulados salen siempre iguales. */
export function rng(seed: number) {
  let a = seed >>> 0
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return {
    next,
    int: (min: number, max: number) => Math.floor(next() * (max - min + 1)) + min,
    pick: <T,>(arr: readonly T[]) => arr[Math.floor(next() * arr.length)],
    /** elige según pesos: [[valor, peso], …] */
    weighted: <T,>(pairs: readonly (readonly [T, number])[]) => {
      const total = pairs.reduce((s, p) => s + p[1], 0)
      let r = next() * total
      for (const [v, w] of pairs) { if ((r -= w) <= 0) return v }
      return pairs[pairs.length - 1][0]
    },
    chance: (p: number) => next() < p,
  }
}

/** Código de entrada con aspecto real: RPC-MAG-8F2C-A91D */
export function ticketCode(prefix: string): string {
  const h = () => Math.random().toString(16).slice(2, 6).toUpperCase().padEnd(4, '0')
  return `RPC-${prefix}-${h()}-${h()}`
}

export const uid = () => Math.random().toString(36).slice(2, 10)
