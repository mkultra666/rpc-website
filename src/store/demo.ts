import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { EVENTS, EVENT_CODE, type RpcEvent, type Tier } from '../data/events'
import { INITIAL_TASKS, type Task, type TaskStatus, CHECKLIST, LOGBOOK, type LogNote } from '../data/production'
import { WARMUP_CANDIDATES, DEMO_UNLOCK_STAMP, RAVER, type Stamp } from '../data/raver'
import { adminByRole, type Role } from '../data/admins'
import { LIVE_AREAS, type Channel } from '../data/audience'
import { RRPP } from '../data/rrpp'
import { pastById } from '../data/pastEvents'
import type { BrandSlug } from '../data/brands'
import { ticketCode, uid } from '../lib/rand'
import { now as clock } from '../lib/clock'

/**
 * ESTADO DE LA DEMO
 * -----------------
 * Todo lo que se puede tocar (stock, billetera, tareas, cola de ezpost,
 * escaneos, etc.) vive acá y se guarda en localStorage. `resetDemo()`
 * vuelve todo a los datos iniciales de /data.
 *
 * TODO PRODUCCIÓN: cada slice pasa a su tabla en Supabase; las compras
 * en vivo llegan por Supabase Realtime en vez de simularse.
 */

export interface Ticket {
  code: string
  eventId: string
  tierId: string
  tierName: string
  holder: string
  dni: string
  ts: number
  number?: number
  resale?: boolean
}

export interface Sale {
  id: string
  eventId: string
  tierId: string
  qty: number
  area: string
  channel: Channel
  rrpp?: string
  ts: number
  live: boolean
}

export interface ResaleListing { id: string; eventId: string; tierId: string; tierName: string; price: number; seller: string; code: string; mine?: boolean }

export interface Activity { id: string; ts: number; who: Role | 'sistema' | 'tribu'; text: string }
export interface Notice { id: string; ts: number; text: string; read: boolean; to?: string }

export type PieceStatus = 'borrador' | 'aprobado' | 'programado' | 'publicado'

export interface DoorLog { ts: number; verdict: 'ok' | 'dup' | 'bad'; code: string; name: string; tier: string }
export interface DoorState { entered: number; dup: number; bad: number; log: DoorLog[]; guestsIn: Record<string, number>; usedCodes: Record<string, number> }

/** Aviso que le llega al celular de Martina (la raver demo) */
export interface Push { id: string; ts: number; title: string; body: string; kind: 'premio' | 'aviso'; eventId: string; prize?: { item: string; emoji: string; where: string; code: string; redeemed?: number } }
/** Lo que mandó el backstage durante la noche */
export interface LiveSend { id: string; ts: number; eventId: string; kind: 'sorteo' | 'aviso'; title: string; audience: string; reach: number; winners?: string[] }

export interface DraftEvent { id: string; brand: BrandSlug; name: string; date: string; from: string; createdBy: Role }

interface State {
  // inventario
  tiers: Record<string, Tier[]>
  sales: Sale[]
  waitlist: { eventId: string; tierId: string; ts: number }[]
  // la tribu
  raverIn: boolean
  wallet: Ticket[]
  resale: ResaleListing[]
  follows: BrandSlug[]
  followArtists: string[]
  notifyBy: { whatsapp: boolean; mail: boolean; push: boolean }
  extraStamps: Stamp[]
  seenAchievements: string[]
  referrals: number
  votes: Record<string, number>
  myVote?: string
  survey?: { rating: number; best: string; improve: string }
  giftCards: { id: string; amount: number; to: string; code: string; ts: number }[]
  merchOrders: string[]
  photosOptIn: boolean
  route: string[]
  // backstage
  role: Role | null
  eventId: string
  tasks: Task[]
  drafts: DraftEvent[]
  campaigns: string[]
  pieces: Record<string, PieceStatus>
  activity: Activity[]
  notices: Notice[]
  door: Record<string, DoorState>
  logbook: LogNote[]
  remindersSent: string[]
  // la noche en vivo
  inbox: Push[]
  liveSends: LiveSend[]
  /** último aviso que llegó (no se guarda): dispara el banner */
  incoming: Push | null
  // presentación
  tour: number | null
  cursor: boolean
  // acciones
  buy: (eventId: string, tierId: string, holders: { name: string; dni: string }[], channel?: Channel, rrpp?: string) => Ticket[]
  simulateSale: () => Sale | null
  joinWaitlist: (eventId: string, tierId: string) => void
  setTierStatus: (eventId: string, tierId: string, status: Tier['status']) => void
  setTierPrice: (eventId: string, tierId: string, price: number) => void
  listResale: (code: string) => void
  buyResale: (id: string, holder: string) => Ticket | null
  loginRaver: () => void
  logoutRaver: () => void
  toggleFollow: (b: BrandSlug) => void
  toggleArtist: (id: string) => void
  setNotify: (k: 'whatsapp' | 'mail' | 'push', v: boolean) => void
  unlockDemoStamp: () => void
  markAchievement: (id: string) => void
  addReferral: () => void
  vote: (id: string) => void
  bumpVotes: () => void
  answerSurvey: (s: { rating: number; best: string; improve: string }) => void
  buyGift: (amount: number, to: string) => string
  orderMerch: (id: string) => void
  setPhotosOptIn: (v: boolean) => void
  toggleRoute: (k: string) => void
  loginAdmin: (r: Role) => void
  logoutAdmin: () => void
  setEvent: (id: string) => void
  setTask: (id: string, s: TaskStatus) => void
  pingTask: (id: string) => void
  cloneEvent: (pastId: string, date: string) => DraftEvent
  generateCampaign: (eventId: string) => void
  setPiece: (id: string, s: PieceStatus) => void
  scan: (eventId: string, verdict: DoorLog['verdict'], code?: string, name?: string, tier?: string) => void
  checkGuest: (eventId: string, guest: string, delta: number) => void
  addLog: (n: LogNote) => void
  sendReminder: (id: string) => void
  sendLive: (send: Omit<LiveSend, 'id' | 'ts'>, push?: Omit<Push, 'id' | 'ts'>) => void
  redeemPrize: (id: string) => void
  clearIncoming: () => void
  log: (who: Activity['who'], text: string) => void
  notify: (text: string, to?: string) => void
  readNotices: () => void
  setTour: (n: number | null) => void
  setCursor: (v: boolean) => void
  resetDemo: () => void
}

const cloneTiers = () => Object.fromEntries(EVENTS.map((e) => [e.id, e.tiers.map((t) => ({ ...t }))]))

const initialDoor = (): Record<string, DoorState> =>
  Object.fromEntries(EVENTS.map((e) => [e.id, { entered: 0, dup: 0, bad: 0, log: [], guestsIn: {}, usedCodes: {} }]))

const H = 3600_000
const seedActivity = (): Activity[] => {
  const now = clock()
  return [
    { id: uid(), ts: now - 0.4 * H, who: 'caro', text: 'Caro aprobó la historia de cuenta regresiva de Año Nuevo con Javier Bússola' },
    { id: uid(), ts: now - 2.1 * H, who: 'jimmy', text: 'Jimmy cargó la promo 4×3 de Año Nuevo en Passline' },
    { id: uid(), ts: now - 5 * H, who: 'isa', text: 'Isa marcó como hecho "Recibir rider técnico" de Get Out of the City' },
    { id: uid(), ts: now - 9 * H, who: 'javi', text: 'Javi confirmó el vuelo de Blazy (GRU → EZE, 19 feb)' },
    { id: uid(), ts: now - 26 * H, who: 'sistema', text: 'ezpost publicó el anuncio de Blazy en el feed' },
  ]
}

const seedNotices = (): Notice[] => {
  const now = clock()
  return [
    { id: uid(), ts: now - 0.2 * H, text: 'Año Nuevo: la General 1ª tanda pasó el 50 %', read: false },
    { id: uid(), ts: now - 3 * H, text: 'Contrato de Javier Bússola para Get Out enviado, falta firma', read: false },
    { id: uid(), ts: now - 20 * H, text: 'Nueva sugerencia de ezpost para Get Out of the City', read: true },
  ]
}

/** Ventas de base (antes de abrir la demo), para el ritmo de 24 h y el feed */
const seedSales = (): Sale[] => {
  const out: Sale[] = []
  const now = clock()
  let k = 0
  for (const e of EVENTS) {
    const n = e.id === 'happy-new-year-2027-javier-bussola' ? 34 : 22
    for (let i = 0; i < n; i++) {
      k++
      const ch: Channel[] = ['instagram', 'historias', 'rrpp', 'tiktok', 'qr', 'directo']
      out.push({
        id: 's' + k, eventId: e.id, tierId: e.tiers[i % 4 === 0 && e.tiers[1] ? 1 : 0].id, qty: 1 + (k % 3),
        area: LIVE_AREAS[(k * 7) % LIVE_AREAS.length], channel: ch[k % 6],
        rrpp: k % 6 === 2 ? RRPP[k % RRPP.length].code : undefined,
        ts: now - ((k * 37) % 1440) * 60_000, live: false,
      })
    }
  }
  return out
}

/** Entrada que Martina ya tiene comprada (para el hero "Tu próxima fecha") */
const seedWallet = (): Ticket[] => [
  { code: 'RPC-NY-7A3F-C21B', eventId: 'happy-new-year-2027-javier-bussola', tierId: 'gral-1', tierName: 'General · 1ª tanda', holder: RAVER.name, dni: RAVER.dni, ts: clock() - 6 * 86400000 },
]

const seedResale = (): ResaleListing[] => [
  { id: 'r1', eventId: 'happy-new-year-2027-javier-bussola', tierId: 'aa-1', tierName: 'All Access · 1ª tanda', price: 30000, seller: 'Nico F.', code: 'RPC-NY-1B9E-44D0' },
  { id: 'r2', eventId: 'happy-new-year-2027-javier-bussola', tierId: 'boiler', tierName: 'Stage (Boiler) · 1ª tanda', price: 50000, seller: 'Cami R.', code: 'RPC-NY-93AC-0E7F' },
  { id: 'r3', eventId: 'get-out-of-the-city-2027', tierId: 'pre-gral', tierName: 'Preventa · Entrada general', price: 60000, seller: 'Joaco S.', code: 'RPC-GO-5D12-AA8C' },
]

const initial = () => ({
  tiers: cloneTiers(),
  sales: seedSales(),
  waitlist: [],
  raverIn: false,
  wallet: seedWallet(),
  resale: seedResale(),
  follows: ['trance', 'magic'] as BrandSlug[],
  followArtists: ['javier-bussola', 'korrosiv'],
  notifyBy: { whatsapp: true, mail: true, push: false },
  extraStamps: [] as Stamp[],
  seenAchievements: ['founder'],
  referrals: 1,
  votes: Object.fromEntries(WARMUP_CANDIDATES.map((c) => [c.id, c.base])),
  myVote: undefined,
  survey: undefined,
  giftCards: [],
  merchOrders: [],
  photosOptIn: false,
  route: [],
  role: null,
  eventId: 'happy-new-year-2027-javier-bussola',
  tasks: INITIAL_TASKS.map((t) => ({ ...t })),
  drafts: [],
  campaigns: ['happy-new-year-2027-javier-bussola'],
  pieces: {},
  activity: seedActivity(),
  notices: seedNotices(),
  door: initialDoor(),
  logbook: [...LOGBOOK],
  remindersSent: [],
  inbox: [] as Push[],
  liveSends: [] as LiveSend[],
  incoming: null as Push | null,
  tour: null,
  cursor: true,
})

const ROLE_NAME = (r: Role) => adminByRole(r).name

/** Cuando una tanda se agota, se abre la siguiente del mismo tipo. */
function advanceTiers(tiers: Tier[]): Tier[] {
  const out = tiers.map((t) => ({ ...t }))
  for (const t of out) {
    if (t.status === 'active' && t.sold >= t.stock) {
      t.status = 'soldout'
      const next = out.find((n) => n.kind === t.kind && n.phase === t.phase + 1 && n.status === 'next')
      if (next) next.status = 'active'
    }
  }
  return out
}

export const useDemo = create<State>()(
  persist(
    (set, get) => ({
      ...initial(),

      buy: (eventId, tierId, holders, channel = 'directo', rrpp) => {
        const ev = EVENTS.find((e) => e.id === eventId)!
        const tiers = get().tiers[eventId]
        const tier = tiers.find((t) => t.id === tierId)!
        const qty = holders.length
        const tickets: Ticket[] = holders.map((h, i) => ({
          code: ticketCode(EVENT_CODE[eventId] ?? 'EV'),
          eventId, tierId, tierName: tier.name, holder: h.name, dni: h.dni, ts: clock(),
          number: tier.kind === 'collect' ? tier.sold + i + 1 : undefined,
        }))
        const next = advanceTiers(tiers.map((t) => (t.id === tierId ? { ...t, sold: Math.min(t.stock, t.sold + qty) } : t)))
        const soldOut = next.find((t) => t.id === tierId)!.status === 'soldout'
        set((s) => ({
          tiers: { ...s.tiers, [eventId]: next },
          wallet: [...s.wallet, ...tickets],
          sales: [...s.sales, { id: uid(), eventId, tierId, qty, area: 'Villa Crespo', channel, rrpp, ts: clock(), live: true }],
          activity: [{ id: uid(), ts: clock(), who: 'tribu' as const, text: `${holders[0].name} compró ${qty} × ${tier.name} para ${ev.name}` }, ...s.activity].slice(0, 80),
        }))
        if (soldOut) get().notify(`SOLD OUT · ${tier.name} de ${ev.name}`)
        return tickets
      },

      simulateSale: () => {
        const s = get()
        const candidates = EVENTS.flatMap((e) => s.tiers[e.id].filter((t) => t.status === 'active' && t.sold < t.stock).map((t) => ({ e, t })))
        if (!candidates.length) return null
        // las fechas más cercanas venden más
        const weights = candidates.map(({ e, t }) => (e.id === 'happy-new-year-2027-javier-bussola' ? 5 : 3) * (t.kind === 'general' ? 3 : 1))
        let r = Math.random() * weights.reduce((a, b) => a + b, 0)
        let pick = candidates[0]
        for (let i = 0; i < candidates.length; i++) { if ((r -= weights[i]) <= 0) { pick = candidates[i]; break } }
        const qty = Math.min(pick.t.stock - pick.t.sold, [1, 2, 2, 2, 3, 4][Math.floor(Math.random() * 6)])
        const channels: Channel[] = ['instagram', 'historias', 'historias', 'rrpp', 'rrpp', 'tiktok', 'qr', 'directo']
        const channel = channels[Math.floor(Math.random() * channels.length)]
        const sale: Sale = {
          id: uid(), eventId: pick.e.id, tierId: pick.t.id, qty,
          area: LIVE_AREAS[Math.floor(Math.random() * LIVE_AREAS.length)],
          channel, rrpp: channel === 'rrpp' ? RRPP[Math.floor(Math.random() * RRPP.length)].code : undefined,
          ts: clock(), live: true,
        }
        const next = advanceTiers(s.tiers[pick.e.id].map((t) => (t.id === pick.t.id ? { ...t, sold: t.sold + qty } : t)))
        const soldOut = next.find((t) => t.id === pick.t.id)!.status === 'soldout'
        set((st) => ({ tiers: { ...st.tiers, [pick.e.id]: next }, sales: [...st.sales, sale].slice(-600) }))
        if (soldOut) {
          get().notify(`SOLD OUT · ${pick.t.name} de ${pick.e.name}`)
          get().log('sistema', `Se agotó ${pick.t.name} de ${pick.e.name}. Se abrió la tanda siguiente.`)
        }
        return sale
      },

      joinWaitlist: (eventId, tierId) => set((s) => ({ waitlist: [...s.waitlist, { eventId, tierId, ts: clock() }] })),

      setTierStatus: (eventId, tierId, status) => {
        const r = get().role ?? 'javi'
        const ev = EVENTS.find((e) => e.id === eventId)!
        const tier = get().tiers[eventId].find((t) => t.id === tierId)!
        set((s) => ({ tiers: { ...s.tiers, [eventId]: s.tiers[eventId].map((t) => (t.id === tierId ? { ...t, status } : t)) } }))
        get().log(r, `${ROLE_NAME(r)} ${status === 'active' ? 'abrió' : 'cerró'} ${tier.name} de ${ev.name}`)
      },

      setTierPrice: (eventId, tierId, price) => {
        const r = get().role ?? 'javi'
        const ev = EVENTS.find((e) => e.id === eventId)!
        const tier = get().tiers[eventId].find((t) => t.id === tierId)!
        set((s) => ({ tiers: { ...s.tiers, [eventId]: s.tiers[eventId].map((t) => (t.id === tierId ? { ...t, price } : t)) } }))
        get().log(r, `${ROLE_NAME(r)} cambió el precio de ${tier.name} (${ev.name}) a $${price.toLocaleString('es-AR')}`)
      },

      listResale: (code) => {
        const t = get().wallet.find((w) => w.code === code)
        if (!t) return
        const tier = get().tiers[t.eventId]?.find((x) => x.id === t.tierId)
        set((s) => ({
          wallet: s.wallet.map((w) => (w.code === code ? { ...w, resale: true } : w)),
          resale: [{ id: uid(), eventId: t.eventId, tierId: t.tierId, tierName: t.tierName, price: tier?.price ?? 45000, seller: RAVER.first, code, mine: true }, ...s.resale],
        }))
      },

      buyResale: (id, holder) => {
        const l = get().resale.find((x) => x.id === id)
        if (!l) return null
        // el QR viejo queda anulado y se emite uno nuevo a nombre del comprador
        const ticket: Ticket = { code: ticketCode(EVENT_CODE[l.eventId] ?? 'EV'), eventId: l.eventId, tierId: l.tierId, tierName: l.tierName, holder, dni: RAVER.dni, ts: clock() }
        set((s) => ({
          resale: s.resale.filter((x) => x.id !== id),
          wallet: [...s.wallet.filter((w) => w.code !== l.code), ...(l.mine ? [] : [ticket])],
          activity: [{ id: uid(), ts: clock(), who: 'tribu' as const, text: `Reventa oficial: ${l.tierName} reasignada (QR ${l.code} anulado)` }, ...s.activity],
        }))
        return ticket
      },

      loginRaver: () => set({ raverIn: true }),
      logoutRaver: () => set({ raverIn: false }),
      toggleFollow: (b) => set((s) => ({ follows: s.follows.includes(b) ? s.follows.filter((x) => x !== b) : [...s.follows, b] })),
      toggleArtist: (id) => set((s) => ({ followArtists: s.followArtists.includes(id) ? s.followArtists.filter((x) => x !== id) : [...s.followArtists, id] })),
      setNotify: (k, v) => set((s) => ({ notifyBy: { ...s.notifyBy, [k]: v } })),
      unlockDemoStamp: () => set((s) => (s.extraStamps.some((x) => x.id === DEMO_UNLOCK_STAMP.id) ? s : { extraStamps: [...s.extraStamps, DEMO_UNLOCK_STAMP] })),
      markAchievement: (id) => set((s) => ({ seenAchievements: [...new Set([...s.seenAchievements, id])] })),
      addReferral: () => set((s) => ({ referrals: Math.min(3, s.referrals + 1) })),
      vote: (id) => set((s) => (s.myVote ? s : { myVote: id, votes: { ...s.votes, [id]: (s.votes[id] ?? 0) + 1 } })),
      bumpVotes: () => set((s) => {
        const ids = Object.keys(s.votes)
        const id = ids[Math.floor(Math.random() * ids.length)]
        return { votes: { ...s.votes, [id]: s.votes[id] + 1 } }
      }),
      answerSurvey: (survey) => set({ survey }),
      buyGift: (amount, to) => {
        const code = 'GIFT-' + Math.random().toString(36).slice(2, 6).toUpperCase() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase()
        set((s) => ({ giftCards: [...s.giftCards, { id: uid(), amount, to, code, ts: clock() }] }))
        return code
      },
      orderMerch: (id) => set((s) => ({ merchOrders: [...s.merchOrders, id] })),
      setPhotosOptIn: (v) => set({ photosOptIn: v }),
      toggleRoute: (k) => set((s) => ({ route: s.route.includes(k) ? s.route.filter((x) => x !== k) : [...s.route, k] })),

      loginAdmin: (role) => {
        set({ role })
        get().log(role, `${adminByRole(role).name} entró a la app del equipo`)
      },
      logoutAdmin: () => set({ role: null }),
      setEvent: (eventId) => set({ eventId }),

      setTask: (id, status) => {
        const r = get().role ?? 'javi'
        const t = get().tasks.find((x) => x.id === id)
        set((s) => ({ tasks: s.tasks.map((x) => (x.id === id ? { ...x, status } : x)) }))
        if (t && status === 'hecho') {
          const ev = EVENTS.find((e) => e.id === t.eventId) ?? get().drafts.find((d) => d.id === t.eventId)
          get().log(r, `${ROLE_NAME(r)} marcó como hecho "${t.title}" de ${ev?.name ?? 'la fecha'}`)
        }
      },
      pingTask: (id) => {
        const t = get().tasks.find((x) => x.id === id)
        if (!t) return
        get().log(get().role ?? 'javi', `Aviso por WhatsApp a ${adminByRole(t.owner).name}: "${t.title}" está atrasada`)
      },

      cloneEvent: (pastId, date) => {
        const p = pastById(pastId)!
        const r = get().role ?? 'javi'
        const draft: DraftEvent = { id: 'draft-' + uid(), brand: p.brand, name: `${p.name} · nueva fecha`, date, from: pastId, createdBy: r }
        const d = new Date(date).getTime()
        const tasks: Task[] = CHECKLIST.map((t) => ({ ...t, id: `${draft.id}-${t.key}`, eventId: draft.id, due: new Date(d - t.offset * 86400000).toISOString(), status: 'pendiente' }))
        set((s) => ({ drafts: [...s.drafts, draft], tasks: [...s.tasks, ...tasks] }))
        get().log(r, `${ROLE_NAME(r)} creó "${draft.name}" desde la plantilla de ${p.name} ${new Date(p.date).getFullYear()}`)
        return draft
      },

      generateCampaign: (eventId) => {
        if (get().campaigns.includes(eventId)) return
        set((s) => ({ campaigns: [...s.campaigns, eventId] }))
        const ev = EVENTS.find((e) => e.id === eventId)
        get().log('sistema', `ezpost generó la campaña completa de ${ev?.name ?? 'la fecha'} (6 piezas)`)
      },
      setPiece: (id, status) => {
        set((s) => ({ pieces: { ...s.pieces, [id]: status } }))
        const r = get().role ?? 'caro'
        if (status === 'aprobado') get().log(r, `${ROLE_NAME(r)} aprobó una pieza de ezpost`)
      },

      scan: (eventId, verdict, code = '', name = '', tier = '') => set((s) => {
        const d = s.door[eventId] ?? { entered: 0, dup: 0, bad: 0, log: [], guestsIn: {}, usedCodes: {} }
        const nd: DoorState = {
          ...d,
          entered: d.entered + (verdict === 'ok' ? 1 : 0),
          dup: d.dup + (verdict === 'dup' ? 1 : 0),
          bad: d.bad + (verdict === 'bad' ? 1 : 0),
          log: [{ ts: clock(), verdict, code, name, tier }, ...d.log].slice(0, 40),
          usedCodes: verdict === 'ok' && code ? { ...d.usedCodes, [code]: clock() } : d.usedCodes,
        }
        return { door: { ...s.door, [eventId]: nd } }
      }),
      checkGuest: (eventId, guest, delta) => set((s) => {
        const d = s.door[eventId]
        const cur = d.guestsIn[guest] ?? 0
        return { door: { ...s.door, [eventId]: { ...d, guestsIn: { ...d.guestsIn, [guest]: Math.max(0, cur + delta) } } } }
      }),
      addLog: (n) => set((s) => ({ logbook: [n, ...s.logbook] })),
      sendReminder: (id) => set((s) => ({ remindersSent: [...s.remindersSent, id] })),

      sendLive: (send, push) => {
        const now = clock()
        const p: Push | null = push ? { ...push, id: uid(), ts: now } : null
        set((s) => ({
          liveSends: [{ ...send, id: uid(), ts: now }, ...s.liveSends].slice(0, 30),
          inbox: p ? [p, ...s.inbox].slice(0, 30) : s.inbox,
          incoming: p ?? s.incoming,
        }))
        const r = get().role ?? 'javi'
        get().log(r, send.kind === 'sorteo'
          ? `${ROLE_NAME(r)} sorteó "${send.title}" entre ${send.audience.toLowerCase()} · ganaron ${send.winners?.length ?? 1}`
          : `${ROLE_NAME(r)} mandó "${send.title}" a ${send.reach.toLocaleString('es-AR')} celulares`)
      },
      redeemPrize: (id) => set((s) => ({ inbox: s.inbox.map((x) => (x.id === id && x.prize ? { ...x, prize: { ...x.prize, redeemed: clock() } } : x)) })),
      clearIncoming: () => set({ incoming: null }),

      log: (who, text) => set((s) => ({ activity: [{ id: uid(), ts: clock(), who, text }, ...s.activity].slice(0, 80) })),
      notify: (text, to) => set((s) => ({ notices: [{ id: uid(), ts: clock(), text, read: false, to }, ...s.notices].slice(0, 30) })),
      readNotices: () => set((s) => ({ notices: s.notices.map((n) => ({ ...n, read: true })) })),

      setTour: (tour) => set({ tour }),
      setCursor: (cursor) => set({ cursor }),
      resetDemo: () => set({ ...initial() }),
    }),
    {
      name: 'rpc-os-v6',
      // v2: se fueron las fechas de ejemplo; el estado guardado de antes se descarta
      version: 2,
      migrate: (persisted, version) => (version < 2 ? {} : persisted) as never,
      // fechas nuevas: el estado guardado no las tiene, se completan con sus valores iniciales
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<typeof current>
        return { ...current, ...p, tiers: { ...cloneTiers(), ...p.tiers }, door: { ...initialDoor(), ...p.door } }
      },
      partialize: (s) => {
        const { tour: _t, incoming: _i, ...rest } = s
        return rest
      },
    },
  ),
)

// ---------- selectores y cálculos ----------

export const soldOf = (tiers: Tier[]) => tiers.reduce((a, t) => a + t.sold, 0)
export const stockOf = (tiers: Tier[]) => tiers.filter((t) => t.status !== 'closed').reduce((a, t) => a + t.stock, 0)
export const revenueOf = (tiers: Tier[]) => tiers.reduce((a, t) => a + t.sold * t.price, 0)
export const activeTier = (tiers: Tier[]) => tiers.find((t) => t.status === 'active' && t.kind === 'general') ?? tiers.find((t) => t.status === 'active')
export const fromPrice = (tiers: Tier[]) => Math.min(...tiers.filter((t) => t.status === 'active').map((t) => t.price), Infinity)

export function useEventTiers(eventId: string): Tier[] {
  return useDemo((s) => s.tiers[eventId]) ?? []
}

const byDate = (a: RpcEvent, b: RpcEvent) => +new Date(a.date) - +new Date(b.date)
/** Orden público (agenda, Lo que viene, barra verde): primero las fechas reales, después las de ejemplo; cada grupo en orden cronológico. */
export const upcoming = (): RpcEvent[] => [...EVENTS].sort((a, b) => Number(!!b.real) - Number(!!a.real) || byDate(a, b))

/** La próxima fecha según el reloj de la demo (si ya pasaron todas, la última). */
export const nextEvent = (): RpcEvent => {
  const t = clock()
  const list = [...EVENTS].sort(byDate)
  return list.find((e) => +new Date(e.date) + 8 * 3600_000 > t) ?? list[list.length - 1]
}

/**
 * El sitio público y la app del equipo comparten los datos de la demo
 * (localStorage). Si están abiertos en dos pestañas, lo que pasa en una
 * aparece en la otra: un sorteo del equipo le llega al raver al instante.
 * TODO PRODUCCIÓN: Supabase Realtime.
 */
export function syncTabs() {
  addEventListener('storage', (e) => {
    if (e.key !== useDemo.persist.getOptions().name) return
    const before = useDemo.getState().inbox[0]?.id
    useDemo.persist.rehydrate()
    const after = useDemo.getState().inbox[0]
    if (after && after.id !== before) useDemo.setState({ incoming: after })
  })
}
