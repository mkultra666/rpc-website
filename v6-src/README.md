# RPC · V6 (demo navegable)

Todo es **referencial**: datos, nombres y montos son de ejemplo. Lo que importa
es la arquitectura. La V4 (`rpc-web-v4.html`) y la V5 (`/v5`) no se tocan.

- Sitio público + cuenta del raver: https://mkultra666.github.io/rpc-website/v6/
- App del equipo (Javi, Caro, Isa y Jimmy): https://mkultra666.github.io/rpc-website/v6/staff/

## Qué cambió respecto de la V5

- Estética de la V4: Gotham (o Montserrat si no está instalada), el fondo animado
  de grilla cromada, el cursor y los botones con corte en diagonal.
- Landing nueva: la próxima fecha a pantalla completa, cinta con las fechas,
  flyers de lo que viene, video de la pista, las cinco fiestas y la app.
- La portada es siempre la **próxima fecha con su flyer**.
- Las fechas son las cuatro de la versión original (V4): Infected Mushroom,
  Trance Resistance, Javier Bússola Birthday y Ace Ventura. Como ya pasaron,
  la demo usa un "hoy" fijo en `src/lib/clock.ts` (`HOY_DEMO`, 15 ago 2026).
- "¿Primera vez?" pasó a ser secundario (un link al pie de la portada y en el footer).
- El panel interno es **una app aparte**, sin roles: los cuatro ven y manejan todo.
  Se instala por separado (tiene su propio ícono y manifest).
- Si el sitio y la app del equipo están abiertos en dos pestañas, comparten los
  datos: un sorteo mandado desde el equipo le llega al raver en la otra pestaña.

## Correrlo

```bash
cd v6-src
npm install
npm run dev        # http://localhost:5185  y  http://localhost:5185/staff/
npm run build      # publica en /v6 (sitio en /v6, equipo en /v6/staff)
```

## Dónde se cambian las cosas

| Archivo | Qué tiene |
|---|---|
| `src/data/events.ts` | Las cuatro fechas, lineup, horarios y tandas |
| `src/data/admins.ts` | El equipo: Javi, Caro, Isa y Jimmy |
| `src/lib/clock.ts` | El "hoy" de la demo (poné `null` para usar la fecha real) |
| `src/tour/steps.ts` | Los pasos de los dos tours |
| `src/data/live.ts` | Premios y avisos de la noche |
| `src/index.css` | Colores y tipografía |
| `src/pages/pista/Home.tsx` | La landing |
| `public/fonts/gotham.css` | Gotham: si tienen los archivos, se activan ahí |

Lo que falta para producción está marcado en el código como `TODO PRODUCCIÓN`.
