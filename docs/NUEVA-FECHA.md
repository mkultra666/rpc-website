# Cómo se suma una fecha nueva (real)

Cada fecha real tiene, sin excepción:

1. **Su slide en el hero de la portada**. Las fechas pasan solas cada 7 s, en orden cronológico.
2. **Su landing** en `/#/evento/<id>`: hero, experiencia, artistas, cómo llegar, entradas con precios, RRPP con Random RRPP y preguntas.
3. **Su lugar en la agenda**: la tarjeta se despliega con todos los precios y un botón de compra, y abajo va el link a la landing.
4. **"Lo que viene" y la cinta naranja** de fechas, en la portada.
5. **La app del equipo**: Ventas, Finanzas, Producción, Puerta, etc.

Las fechas reales van siempre primero. Las de ejemplo de la demo van después y se van a sacar.
El botón **Entradas** del menú siempre lleva a la agenda, nunca a la ticketera.

## Qué manda RPC

- El **flyer original**. No se modifica nunca.
- El **fondo** sin textos, el más grande que haya.
- Los **logos sueltos** en PNG transparente o SVG: fiesta, artista y marcas.
- Si hay **foto del artista recortada**, el hero lleva retrato como Get Out. Si no, va la foto de fondo con el texto a la derecha, como Año Nuevo.
- El **copy** del posteo, el **link de venta** y los **precios**.
- Los RRPP son siempre los mismos, salvo que se diga otra cosa.

## Pasos

1. **Material.** Creá la carpeta `assets/events/<carpeta>/` y poné ahí:
   - `flyer.*`, tal cual llegó.
   - `fondo.webp`, de 2600 px de ancho como máximo.
   - Los logos.
   - Los scripts y originales grandes van en `_build/`, que no se publica.

   - **Logos que se repiten** (fiestas, artistas, marcas, venues) van a la biblioteca compartida `assets/logos/`:
     - `fiestas/psychedelic-temple.png`
     - `artistas/javier-bussola.png`
     - `marcas/happy-new-year.png`, `marcas/boiler-psy.png`, `marcas/himnos-del-psytrance.png`
     - `marcas/rpc-30.png`: se usó por última vez en Año Nuevo (31/12/2026). No va en fechas posteriores.
     - `venues/groove.png`

     Antes de pedir un logo, fijate si ya está. En los datos se usan con su ruta (`logos/artistas/…`); sin carpeta, se buscan en la carpeta de la fecha.
   - **Videos:** la landing los muestra si la fecha tiene `landing.videos`. Los de Javi están en `assets/web/`.
2. **Datos.** En `src/data/realEvents.ts`:
   - Copiá un objeto `RealEvent` (`GET_OUT_2027` o `JB_NY_2027`) y completalo: textos, precios, `theme`, que son los colores sacados del flyer, y `hero`, que es el armado.
   - Sumalo a `REAL_EVENTS`.
3. **Equipo.** Agregá un presupuesto de ejemplo en `src/data/finance.ts` (`BUDGETS`) y un código corto en `EVENT_CODE` (`src/data/events.ts`).
4. **Verificación.**
   - `npm run build`.
   - Mirá la portada, la landing y la agenda en compu (1440 px) y celu (390 px).
   - Hacé los dos tours.
5. **Publicación.** Al subir el cambio a `main`, se publica solo.

Los precios se toman de la ticketera. Si la página no se puede leer (Passline tiene verificación anti-robots), se usan los del posteo y se anota la fecha en `pricesChecked`.
