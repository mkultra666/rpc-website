/**
 * EL EQUIPO — las cuatro personas que manejan RPC desde la app interna.
 * No hay roles: los cuatro ven y tocan todo. (El tipo se sigue llamando
 * `Role` por compatibilidad con el resto del código: es la persona.)
 * TODO PRODUCCIÓN: Supabase Auth + tabla `team`.
 */
export type Role = 'javi' | 'caro' | 'isa' | 'jimmy'
export type Module = 'inicio' | 'ventas' | 'produccion' | 'finanzas' | 'ezpost' | 'puerta' | 'envivo' | 'actividad'

export interface Admin { role: Role; name: string; title: string; initials: string; color: string; phone: string }

export const ADMINS: Admin[] = [
  { role: 'javi', name: 'Javi', title: 'Equipo RPC', initials: 'JA', color: '#4C9DFF', phone: '5491100000001' },
  { role: 'caro', name: 'Caro', title: 'Equipo RPC', initials: 'CA', color: '#E879C6', phone: '5491100000002' },
  { role: 'isa', name: 'Isa', title: 'Equipo RPC', initials: 'IS', color: '#7FD6A4', phone: '5491100000003' },
  { role: 'jimmy', name: 'Jimmy', title: 'Equipo RPC', initials: 'JI', color: '#F2B84B', phone: '5491100000004' },
]

export const ALL_MODULES: Module[] = ['inicio', 'ventas', 'produccion', 'finanzas', 'ezpost', 'puerta', 'envivo', 'actividad']

/** Los cuatro tienen acceso a todo. */
export const MODULES_BY_ROLE: Record<Role, Module[]> = { javi: ALL_MODULES, caro: ALL_MODULES, isa: ALL_MODULES, jimmy: ALL_MODULES }

export const adminByRole = (r: Role) => ADMINS.find((a) => a.role === r) ?? ADMINS[0]
