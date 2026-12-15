import { NavLink, Navigate, useParams } from 'react-router'
import { Camera, Disc3, Play, Radio as RadioIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { shuffleRadio, useRadioRPC } from '../../components/RadioRPC'
import { IgHandle } from '../../components/Instagram'
import { YouTubeGallery } from '../../components/YouTubeGallery'

/**
 * RPC HQ — arranca con lo audiovisual: los videos del canal de YouTube de RPC.
 * /hq (videos) · /hq/radio · /hq/sets · /hq/fotos
 */
const TABS = [
  { id: 'videos', label: 'Videos', to: '/hq' },
  { id: 'sets', label: 'Sets', to: '/hq/sets' },
  { id: 'fotos', label: 'Fotos', to: '/hq/fotos' },
]

/** Pestaña que todavía no está: "Muy pronto" + qué hacer mientras tanto. */
function ComingSoon({ icon, label, text, children }: { icon: ReactNode; label: string; text: string; children: ReactNode }) {
  return (
    <section className="mx-auto max-w-[1400px] px-[clamp(16px,4vw,56px)] py-16">
      <div className="relative isolate grid min-h-[360px] place-items-center overflow-hidden border border-line-2 px-6 py-16 text-center">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_0%,rgba(var(--acc-rgb),.18),transparent_60%)]" />
        <div>
          <span className="label mx-auto flex w-fit items-center gap-2 border border-acc px-2.5 py-1 text-[10px]! text-acc">{icon} {label}</span>
          <h2 className="display mt-6 text-[clamp(40px,7vw,96px)]">Muy pronto</h2>
          <p className="mx-auto mt-4 max-w-[48ch] text-lg text-[#C2D2E2]">{text}</p>
          <div className="mt-8 flex justify-center">{children}</div>
        </div>
      </div>
    </section>
  )
}

export default function HQ() {
  const { tab = 'videos' } = useParams()
  if (!TABS.some((t) => t.id === tab)) return <Navigate to="/hq" replace />
  return (
    <div>
      <section className="mx-auto max-w-[1400px] px-[clamp(16px,4vw,56px)] pt-14 md:pt-20">
        <span className="label flex w-fit items-center gap-2 border border-acc px-2.5 py-1 text-[10px]! text-acc"><RadioIcon size={12} /> Videos · Sets · Fotos</span>
        <h1 className="display mt-5 text-[clamp(56px,10vw,150px)]">RPC <span className="chrome-text">HQ</span></h1>
        <p className="mt-4 max-w-[52ch] text-lg text-[#C2D2E2]">Todo lo que suena y se vive en RPC, en un solo lugar: sets en video, docus y las fotos.</p>
        <nav className="no-scrollbar mt-8 flex gap-1 overflow-x-auto border-b border-line">
          {TABS.map((t) => (
            <NavLink key={t.id} to={t.to} end className={({ isActive }) => `label shrink-0 border-b-2 px-4 py-3 text-[11px]! ${isActive ? 'border-acc text-paper' : 'border-transparent text-muted hover:text-paper'}`}>{t.label}</NavLink>
          ))}
        </nav>
      </section>
      <div className={tab === 'radio' || tab === 'videos' ? 'mx-auto max-w-[1400px] px-[clamp(16px,4vw,56px)] py-10' : ''}>
        {/* Radio RPC en pausa hasta definir cómo se reproduce (SoundCloud de Javier Bússola) */}
        {tab === 'sets' && (
          <ComingSoon icon={<Disc3 size={12} />} label="Sets" text="Estamos armando la biblioteca de sets de RPC. Mientras tanto, escuchá Radio RPC: todos los sets de Javier Bússola en modo random.">
            <button onClick={() => { useRadioRPC.getState().set({ open: true }); shuffleRadio() }} className="label clip-cut flex items-center gap-2 bg-acc px-5 py-3.5 text-[11px]! font-bold text-ink shadow-[0_0_30px_rgba(var(--acc-rgb),.45)] hover:brightness-110">
              <Play size={15} fill="currentColor" /> Escuchar Radio RPC
            </button>
          </ComingSoon>
        )}
        {tab === 'videos' && <YouTubeGallery />}
        {tab === 'fotos' && (
          <ComingSoon icon={<Camera size={12} />} label="Fotos" text="Estamos armando el archivo de fotos de RPC. Mientras tanto, mirá las noches en nuestro Instagram.">
            <IgHandle className="text-lg text-paper" size={20} />
          </ComingSoon>
        )}
      </div>
    </div>
  )
}
