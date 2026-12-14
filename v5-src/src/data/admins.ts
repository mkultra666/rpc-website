/**
 * ADMINS DEL BACKSTAGE — 4 usuarios de ejemplo.
 * Cambiá los nombres acá (son ficticios). Cada rol ve solo sus módulos;
 * Dirección ve todo.
 * TODO PRODUCCIÓN: Supabase Auth + tabla `admins` con rol y políticas RLS por módulo.
 */
export type Role = 'direccion' | 'produccion' | 'comunicacion' | 'finanzas'
export type Module = 'inicio' | 'ventas' | 'produccion' | 'finanzas' | 'ezpost' | 'puerta' | 'envivo' | 'actividad'

export interface Admin { role: Role; name: string; title: string; initials: string; color: string; phone: string }

export const ADMINS: Admin[] = [
  { role: 'direccion', name: 'Lucía Benítez', title: 'Dirección', initials: 'LB', color: '#168BFF', phone: '5491100000001' },
  { role: 'produccion', name: 'Diego Ferraro', title: 'Producción', initials: 'DF', color: '#B6FF3B', phone: '5491100000002' },
  { role: 'comunicacion', name: 'Caro Méndez', title: 'Comunicación', initials: 'CM', color: '#F141D2', phone: '5491100000003' },
  { role: 'finanzas', name: 'Pablo Ibarra', title: 'Finanzas', initials: 'PI', color: '#FFB627', phone: '5491100000004' },
]

export const MODULES_BY_ROLE: Record<Role, Module[]> = {
  direccion: ['inicio', 'ventas', 'produccion', 'finanzas', 'ezpost', 'puerta', 'envivo', 'actividad'],
  produccion: ['inicio', 'produccion', 'puerta', 'envivo', 'actividad'],
  comunicacion: ['inicio', 'ventas', 'ezpost', 'envivo', 'actividad'],
  finanzas: ['inicio', 'ventas', 'finanzas', 'actividad'],
}

export const adminByRole = (r: Role) => ADMINS.find((a) => a.role === r)!
