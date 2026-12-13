import { BRANDS, PARTY_BRANDS } from '../data/brands'
import { EVENTS } from '../data/events'
import { BrandMark, BrandScope, BrandTexture } from '../components/brand'
import { Flyer } from '../components/Flyer'
import { Badge, Btn, SectionHead, Stat } from '../components/ui'
import { Countdown, QR, Wave } from '../components/widgets'

/**
 * Manual de marca / sistema de diseño. Se ve en /sistema y dentro de ezpost.
 * `compact` lo muestra sin el encabezado grande (para el backstage).
 */
export function BrandManual({ compact = false }: { compact?: boolean }) {
  return (
    <div className="space-y-14">
      <section>
        {!compact && <SectionHead n="01" title="Base" eyebrow="Lo que no cambia" />}
        {compact && <h3 className="eyebrow mb-4">Base</h3>}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[['#02040A', 'Fondo · ink'], ['#F7FBFF', 'Papel · logos'], ['#168BFF', 'Azul RPC'], ['#9DFF00', 'Lima detalles']].map(([c, l]) => (
            <div key={c} className="border border-line">
              <div className="h-20" style={{ background: c }} />
              <div className="p-3"><div className="mono text-xs">{c}</div><div className="eyebrow mt-1">{l}</div></div>
            </div>
          ))}
        </div>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="border border-line p-5">
            <div className="eyebrow mb-3">Titulares · Gotham 900 (fallback Montserrat)</div>
            <div className="display text-5xl">No seguimos<br />la escena.</div>
          </div>
          <div className="border border-line p-5">
            <div className="eyebrow mb-3">Datos · IBM Plex Mono</div>
            <div className="mono text-sm tracking-[.18em] uppercase">Sáb 16 ene · Groove · 23:59 — 06:00</div>
            <ul className="mt-4 space-y-1.5 text-sm text-muted">
              <li>· Logos siempre en blanco sobre #02040A.</li>
              <li>· El logo RPC a su tamaño nativo (220×118). No se amplía.</li>
              <li>· Los flyers son 4:5 y nunca se recortan.</li>
              <li>· Voseo, tono manifiesto. "Tocá", "seguí", "comprá".</li>
            </ul>
          </div>
        </div>
      </section>

      <section>
        {!compact && <SectionHead n="02" title="Cinco mundos" eyebrow="Acento + textura por fiesta" />}
        {compact && <h3 className="eyebrow mb-4">Acento y textura por fiesta</h3>}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {PARTY_BRANDS.map((b) => (
            <BrandScope key={b.slug} brand={b.slug} className="relative isolate flex aspect-[3/4] flex-col justify-between overflow-hidden border border-line p-4 glow-hover">
              <BrandTexture texture={b.texture} />
              <BrandMark brand={b} size="sm" className="relative" />
              <div className="relative">
                <div className="flex gap-1.5"><span className="size-6" style={{ background: b.c }} /><span className="size-6" style={{ background: b.c2 }} /></div>
                <div className="mono mt-2 text-[11px]">{b.c} · {b.c2}</div>
                <div className="eyebrow mt-1">Textura: {b.texture}</div>
              </div>
            </BrandScope>
          ))}
        </div>
      </section>

      <section>
        {!compact && <SectionHead n="03" title="Plantillas de flyer" eyebrow="ezpost las usa siempre" />}
        {compact && <h3 className="eyebrow mb-4">Plantillas de flyer</h3>}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {EVENTS.map((e) => <Flyer key={e.id} event={e} />)}
        </div>
      </section>

      {!compact && (
        <section>
          <SectionHead n="04" title="Componentes" eyebrow="Base de toda la interfaz" />
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-4 border border-line p-5">
              <div className="flex flex-wrap gap-3"><Btn>Comprá tu entrada</Btn><Btn variant="ghost">Ver la agenda</Btn><Btn variant="subtle">Secundario</Btn></div>
              <div className="flex flex-wrap gap-2"><Badge>Activa</Badge><Badge tone="ok">Válida</Badge><Badge tone="warn">Quedan 37</Badge><Badge tone="bad">Agotada</Badge><Badge tone="demo">Demo</Badge></div>
              <Countdown target={new Date(EVENTS[0].date)} />
              <Wave playing />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Stat label="Entradas vendidas" value="1.182" sub="+46 últimas 24 h" accent />
              <Stat label="Aforo" value="79%" sub="de 1.500" />
              <div className="col-span-2 flex items-center gap-5 border border-line p-4"><QR value="RPC-DEMO-0000-0000" size={96} /><div className="mono text-xs text-muted">QR nominal · fondo blanco siempre para que la cámara lo lea</div></div>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}

export default function Sistema() {
  return (
    <div className="mx-auto max-w-[1400px] px-[clamp(14px,4vw,56px)] py-16">
      <span className="eyebrow">RPC OS v5 · sistema de diseño</span>
      <h1 className="display mt-3 mb-14 text-[clamp(48px,9vw,120px)]">Manual<br /><span className="chrome-text">de marca</span></h1>
      <BrandManual />
      <p className="mono mt-10 text-[11px] text-muted">{BRANDS.length} marcas configuradas en src/data/brands.ts</p>
    </div>
  )
}
