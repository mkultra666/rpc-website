import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, CalendarDays, MapPin } from 'lucide-react'
import { Btn, Modal, RpcLogo } from './ui'
import { asset } from '../lib/assets'
import './get-out-hero.css'

const file = (name: string) => asset(`events/get-out-2027/${name}`)

/** Real announcement supplied by RPC; sales URL and remaining lineup pending. */
export default function GetOutHero() {
  const [flyerOpen, setFlyerOpen] = useState(false)
  return (
    <>
      <section className="getout-hero" aria-labelledby="getout-title">
        <div className="getout-signature">
          <RpcLogo />
          <p>No venimos del pasado.<br /><span>Nos adelantamos al futuro.</span></p>
          <span className="getout-season">RPC presenta <b>Temporada 2027</b></span>
        </div>
        <div className="getout-stage">
          <img className="getout-landscape" src={file('landscape.webp')} alt="" fetchPriority="high" />
          <div className="getout-shade" />
          <motion.div className="getout-copy" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7 }}>
            <div className="getout-edition">20 & 21 febrero <span>2027</span></div>
            <h1 id="getout-title"><img src={file('get-out-logo.png')} alt="Get Out! of the City" width={491} height={137} /></h1>
            <p className="getout-international">International Edition</p>
            <div className="getout-artist-name">
              <span className="getout-confirmed"><i /> Primer artista confirmado</span>
              <img src={file('blazy-logo.png')} alt="Blazy" width={975} height={194} />
              <p>El primer nombre de un fin de semana afuera de todo.</p>
            </div>
          </motion.div>
          <motion.img className="getout-portrait" src={file('blazy-cutout.webp')} alt="Blazy, primer artista confirmado de Get Out of the City 2027" width={1024} height={1536} fetchPriority="high" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .9 }} />
          <div className="getout-bottom-shade" />
          <span className="getout-more">Más artistas por anunciar</span>
          <div className="getout-details" data-tour="hero-cta">
            <div className="getout-date"><CalendarDays size={20} /><div><span>Guardá la fecha</span><strong>20 & 21 FEB <b>2027</b></strong></div></div>
            <div className="getout-venue"><MapPin size={20} /><div><strong>Estancia Shibumi</strong><span>Ruta 6 km 74 · San Vicente</span></div></div>
            <Btn size="lg" onClick={() => setFlyerOpen(true)} icon={<ArrowUpRight size={17} />}>Ver flyer del evento</Btn>
          </div>
        </div>
      </section>
      <Modal open={flyerOpen} onClose={() => setFlyerOpen(false)} title="Get Out of the City · 2027">
        <img src={file('flyer.webp')} alt="Flyer original: Get Out of the City International Edition, Blazy y más artistas por anunciar. 20 y 21 de febrero de 2027, Estancia Shibumi, Ruta 6 km 74, San Vicente." width={1080} height={1350} className="mx-auto max-h-[72svh] w-auto object-contain" />
      </Modal>
    </>
  )
}
