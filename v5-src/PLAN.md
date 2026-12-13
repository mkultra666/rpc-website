# RPC OS v5 — Plan

Demo navegable para presentar a los socios. Funciona 100 % en el navegador
con datos de ejemplo. La V4 (`rpc-web-v4.html`) no se toca y sigue publicada.

## Dónde vive

| Qué | Dónde |
|---|---|
| Código fuente | `/v5-src` (Vite + React + TS + Tailwind) |
| Build publicado | `/v5` → https://mkultra666.github.io/rpc-website/v5/ |
| Imágenes y videos | `/assets` de la raíz del repo, **compartidos con la V4** (no se duplican) |

Las imágenes se piden con `asset('archivo.jpg')`. En el build apunta a
`../assets/`; en `npm run dev` un middleware de Vite sirve esa misma carpeta en
`/rpc-assets/`. Así los 130 MB de video no se copian dos veces.

## Stack

- Vite 7 · React 19 · TypeScript · Tailwind CSS 4 (`@tailwindcss/vite`)
- `react-router` con **HashRouter** (GitHub Pages sin configuración)
- `framer-motion` · `recharts` · `qrcode.react` · `lucide-react` · `zustand` (persistido en `localStorage`)
- `base: './'`, `build.outDir: '../v5'`

## Arquitectura

```
src/
  data/        datos de ejemplo, separados y comentados (se reemplazan por Supabase)
    brands.ts  events.ts  pastEvents.ts  audience.ts  rrpp.ts  admins.ts
    sets.ts  gallery.ts  timeline.ts  production.ts  finance.ts  raver.ts
  store/       zustand: estado mutable de la demo (stock, billetera, tareas, cola
               de ezpost, escaneos, registro de actividad…) + resetDemo()
  lib/         formato, PRNG con semilla, fechas, links de WhatsApp, códigos
  components/  sistema de diseño (botones, badges, texturas por fiesta, QR,
               reproductor con onda, mock de teléfono, toasts, modal, cmd+K)
  pages/
    pista/     sitio público
    tribu/     cuenta del raver
    backstage/ panel interno
  tour/        modo presentación
```

**Simulación en vivo:** un "motor" corre mientras la demo está abierta: cada
15–25 s alguien compra 1–4 entradas en una fecha con tanda activa. Baja el
stock, aparece un toast en la ficha del evento y en el backstage se mueven los
KPIs, el ranking de RRPP y el registro de actividad.

**Público simulado:** ~2.000 compradores generados con PRNG con semilla fija
(siempre los mismos) — no se guardan, se derivan. Alimentan gráficos, mapa,
embudo, canales y segmentos.

## Rutas

### La Pista (público)
| Ruta | Qué |
|---|---|
| `/` | Home: hero "Treinta años de pista" (o "Tu próxima fecha" si estás logueado), countdown, stats, agenda, fiestas, archivo, accesos |
| `/agenda` | Fechas con filtro por marca |
| `/fiesta/:slug` | Perfil de marca: color y textura propios, manifiesto, historia, fechas, fotos, sets, seguir |
| `/evento/:id` | Ficha: lineup con preview, tandas en vivo, timetable, lista de espera, Stage Boiler, mapa |
| `/checkout/:id` | Checkout 2 pasos → pago aprobado → éxito con QR + WhatsApp |
| `/reventa` | Reventa oficial al mismo precio |
| `/gift` | Gift cards |
| `/sets` `/archivo` `/historia` | Traídos de la V4 y mejorados (Open to Close va en historia) |
| `/accesos` | Accesos, RRPP, booking y prensa |
| `/merch` | Drop exclusivo para quienes tienen entrada |
| (fijo) | RPC Radio, mini reproductor abajo |

### La Tribu (`/tribu`)
login demo · billetera · pasaporte y nivel · invitaciones · mis fotos ·
preferencias · contenido exclusivo · votación del warm-up · encuesta

### El Backstage (`/backstage`)
login por rol · inicio por rol · ventas y crecimiento · producción (kanban,
línea de tiempo, plantilla, calendario, booking, staff, bitácora, bóveda) ·
finanzas y sponsors · ezpost · puerta · pantalla del venue · actividad ·
Cmd/Ctrl+K · campanita · "Resetear demo"

| Rol | Ve |
|---|---|
| Dirección | todo |
| Producción | inicio, producción, puerta, actividad |
| Comunicación | inicio, ventas, ezpost, actividad |
| Finanzas | inicio, ventas, finanzas, actividad |

## Decisiones (cambios respecto de la V4)

1. **Colores por fiesta:** sigo los del brief v5, no los de la V4
   (Temple pasa de turquesa a violeta/magenta, Get Out of the City de naranja a
   verde ácido, Open to Close de lila a blanco y rojo). Base #02040A igual.
2. **Librerías:** la V4 no usaba ninguna; el brief v5 las pide. El fondo WebGL
   y el cursor de la V4 se portan a React como componentes (el cursor es
   opcional y se puede apagar).
3. **Gotham:** no hay archivos de la fuente en el repo. Se usa Montserrat de
   fallback y queda el `@font-face` preparado en `public/fonts/`.
4. **Fechas de ejemplo:** enero–abril 2027. Las de la V4 ya pasaron y pasan a
   "ediciones anteriores" para el archivo y las comparaciones.
5. **Artistas ficticios** marcados como tales (Psychedelic Temple, warm-ups,
   staff, RRPP, admins). Los reales (Javier Bússola, Emiliano Pavón, Korrosiv)
   son los que ya aparecían en la V4.
6. **Sin marcas de terceros:** el pago se describe como "pago online",
   "billetera del celu", etc.

## Etapas (un commit por etapa)

1. Scaffolding, sistema de diseño, datos de ejemplo
2. La Pista completa con checkout y QR
3. La Tribu
4. Backstage: Ventas y Crecimiento + Puerta
5. Backstage: Producción + Finanzas
6. ezpost
7. Modo presentación, pulido, responsive, accesibilidad
8. Build a `/v5`, revisión final, README

Después de cada etapa: `npm run build` sin errores y control visual en 390 px y
1440 px con Chromium headless.
