# Rave Parties Corp · sitio y apps

Sitio de **Rave Parties Corp** (Buenos Aires, since 1996). Demo navegable con
datos de ejemplo: todo es **referencial**.

- **Sitio público + cuenta del raver:** https://mkultra666.github.io/rpc-website/
- **App del equipo** (Javi, Caro, Isa y Jimmy, un solo panel sin roles): https://mkultra666.github.io/rpc-website/staff/

## Correrlo

```bash
npm install
npm run dev      # http://localhost:5185  ·  http://localhost:5185/staff/
npm run build    # genera dist/ (lo que se publica)
```

Cada push a `main` se publica solo en GitHub Pages (`.github/workflows/deploy.yml`).

## Estructura

| Carpeta | Qué tiene |
|---|---|
| `src/` | El código (Vite + React + TypeScript + Tailwind) |
| `src/data/` | Contenido de ejemplo: fechas, propuestas, equipo, radio, premios… |
| `src/lib/clock.ts` | El "hoy" de la demo (`HOY_DEMO`); `null` para usar la fecha real |
| `src/tour/steps.ts` | Los pasos de los dos tours |
| `index.html` · `src/main.tsx` | Sitio público |
| `staff/index.html` · `src/staff-main.tsx` | App del equipo (se instala aparte) |
| `public/` | Íconos, manifests, service worker, fuentes |
| `assets/` | Fotos, flyers, videos y merch (se copian al build) |
| `placas/` | Placas de Instagram y para presentar (Satori). Ver `placas/README.md` |
| `docs/` | Continuidad, criterio de diseño e instrucciones para Codex |

Lo que falta para producción está marcado en el código como `TODO PRODUCCIÓN`.

## Versiones anteriores

La V4, la V5 y la V6 tal como estaban quedaron guardadas en GitHub, en la rama
[`archivo`](https://github.com/mkultra666/rpc-website/tree/archivo) y en la
etiqueta `archivo-v4-v5-v6-2026-12-14`. Para verlas en local:

```bash
git worktree add ../rpc-archivo archivo
```
