# Placas RPC (1080 × 1350)

Generadas con [Satori](https://github.com/vercel/satori) (HTML/CSS → SVG) + resvg (SVG → PNG).
Todo es referencial: la app de RPC todavía no está en las tiendas (por eso la última dice "Muy pronto").

- `instagram/` → carrusel de 10 placas explicando la app de RPC.
- `jefe/` → 5 placas: por qué la app va a levantar las ventas.

## Regenerarlas

```bash
cd placas
npm install
node build.mjs            # todas
node build.mjs instagram  # solo el carrusel
node build.mjs jefe       # solo las 5 para presentar
```

Textos, colores y orden están en `build.mjs` (arrays `IG` y `BOSS`).
Tipografía: Montserrat (reemplazo de Gotham) e IBM Plex Mono, en `fonts/`.
Imágenes: se toman de `/assets` (logo, alien, flyers) y del ícono de la app de la V6.

## Lanzamiento de la web (10 placas)

`node build.mjs web` → `web/rpc-web-01.png` … `rpc-web-10.png` (1080×1350).

- Usan capturas reales del sitio en celular (`capturas/*.jpg`, 390 px de ancho ×3). Si el sitio cambia, hay que volver a sacarlas.
- El dominio está en la constante `DOMAIN` de `build.mjs` (por ahora `ravepartiescorp.com.ar`, tentativo).
- La app se muestra sin contar qué hace (pedido de RPC: no avisarle a la competencia).
