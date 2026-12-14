# RPC OS v5 — demo navegable

Nueva versión del sitio de Rave Parties Corp en tres capas sobre los mismos
datos: **La Pista** (sitio público), **La Tribu** (cuenta del raver) y
**El Backstage** (panel interno de los 4 socios).

Es una **demo**: funciona entera en el navegador con datos de ejemplo. No
cobra, no manda mails ni guarda nada fuera de tu navegador.

- Online: https://mkultra666.github.io/rpc-website/v5/
- La V4 sigue publicada aparte: https://mkultra666.github.io/rpc-website/

## Correrlo en tu compu

Necesitás Node 20.19 o más nuevo.

```bash
cd v5-src
npm install
npm run dev        # http://localhost:5175
```

`npm run dev` sirve también las imágenes y videos de `/assets` (la carpeta
de la raíz del repo, compartida con la V4).

## Publicarlo

```bash
cd v5-src
npm run build      # genera ../v5 (el sitio listo para servir)
cd ..
git add v5 v5-src
git commit -m "Actualizar V5"
git push
```

GitHub Pages publica la rama `main` desde la raíz, así que la carpeta `/v5`
queda online en uno o dos minutos. La app usa `HashRouter` (`#/ruta`), así
que no hace falta configurar nada en el servidor.

Para Hostinger: subí la carpeta `v5/` y la carpeta `assets/` respetando la
misma estructura (el sitio pide las imágenes en `../assets/`).

## Cómo mostrarla

Tocá **Tour guiado** (abajo a la derecha; la primera vez aparece una invitación). Son 15 pasos que navegan solos,
preparan cada pantalla y resaltan lo importante. Arranca sin sesión: en "Entrá a la tribu" y "Entrá al backstage" se toca el botón de login resaltado y el tour sigue solo. Se maneja con las flechas
del teclado; `Esc` lo cierra.

Atajos útiles:

| Dónde | Qué |
|---|---|
| `#/backstage` | Login con 4 botones (Dirección, Producción, Comunicación, Finanzas) |
| Arriba en el backstage | Selector de evento y de rol para saltar rápido |
| `Cmd/Ctrl + K` | Buscador global en el backstage |
| Menú del usuario (arriba a la derecha) | **Resetear demo**: vuelve todo a los datos iniciales |
| `#/backstage/pantalla` | Modo pantalla del venue (Esc para salir) |
| `#/sistema` | Manual de marca / sistema de diseño |
| `#/backstage/envivo` | **La noche en vivo**: sorteos y avisos al celu de los que ya entraron |

## Como app (instalable)

La V5 se puede instalar en el celular como app (PWA): desde Safari, Compartir →
**Agregar a inicio**; en Android, el menú del navegador → **Instalar app**. Queda
con el ícono de RPC, abre a pantalla completa en La Tribu y el QR funciona sin
señal. En la billetera hay una tarjeta "Tené RPC como app" con el botón de
instalar y el de **Activar avisos**.

Con los avisos activados, los sorteos de "La noche en vivo" llegan como
notificación real del sistema. En la demo se mandan desde la misma página, así
que solo llegan al dispositivo donde está abierta; en producción los manda el
servidor (Web Push) y llegan con la app cerrada. En iPhone las notificaciones
funcionan solo con la app instalada (iOS 16.4 o más nuevo).

Archivos: `public/manifest.webmanifest`, `public/sw.js`, `public/icons/`,
`src/lib/app.ts`, `src/components/AppBits.tsx`, `src/data/live.ts`.

## Dónde se cambian los datos

Todo el contenido de ejemplo está en `src/data/`, separado y comentado:

| Archivo | Qué tiene |
|---|---|
| `brands.ts` | Las 5 fiestas: colores, textura, manifiesto, fotos, hashtags |
| `events.ts` | Próximas fechas, artistas, lineup, timetable y tandas |
| `pastEvents.ts` | Ediciones 2023–2026 con asistencia, ingresos y costos |
| `audience.ts` | ~2.000 compradores simulados (barrio, edad, canal) |
| `rrpp.ts` · `admins.ts` | RRPP y usuarios del backstage (nombres ficticios) |
| `raver.ts` | La cuenta demo de La Tribu, niveles, logros, merch |
| `live.ts` | Premios, públicos y avisos rápidos de "La noche en vivo" |
| `production.ts` · `finance.ts` | Checklist, booking, staff, bóveda, presupuestos, sponsors |
| `sets.ts` · `gallery.ts` · `timeline.ts` | Sets, archivo visual y línea de tiempo (de la V4) |

Lo que cambia mientras se usa la demo (stock, compras, tareas, cola de
ezpost, escaneos) vive en `src/store/demo.ts` y se guarda en `localStorage`.

## Stack

Vite · React · TypeScript · Tailwind CSS · react-router (HashRouter) ·
framer-motion · recharts · qrcode.react · lucide-react · zustand.

Tipografía: Gotham si está instalada; si no, Montserrat. Para usar los
archivos de Gotham ver `public/fonts/gotham.css`.

## Qué falta para producción

Buscá `TODO PRODUCCIÓN` en el código: cada simulación tiene anotado qué
servicio va ahí.

- **Base de datos y login:** Supabase (Auth con link mágico, Google y código
  por WhatsApp; tablas para fechas, tandas, órdenes, tareas; RLS por rol).
- **Stock en vivo:** Supabase Realtime en lugar de la simulación de compras.
- **Pagos:** Mercado Pago Checkout, con los QR emitidos recién con el
  webhook de pago aprobado (QR firmados para validar sin conexión).
- **Mails:** Resend (entradas, link mágico, recordatorios).
- **WhatsApp:** WhatsApp Business API (avisos, lista de espera, OTP).
- **ezpost:** conectar con su API real para renderizar y programar piezas.
- **Mis fotos:** reconocimiento facial con consentimiento explícito y borrado.
- **Analítica:** eventos de visita/checkout para el embudo y UTM por orden.
