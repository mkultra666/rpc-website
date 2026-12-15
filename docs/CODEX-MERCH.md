# Tarea para Codex · imágenes del Merch Drop (RPC V6)

Todo es **referencial**: es una muestra de proyecto para Rave Parties Corp (RPC),
productora de fiestas electrónicas de Buenos Aires desde 1996.

## Dónde trabajar

- Repo: `rpc-website`. Trabajá **solo en la V6** (raíz del repo). Las versiones viejas ya no están
  acá (viven en la rama `archivo`): no las busques ni las restaures.
- Tocá **solo** estos archivos (hay otra persona trabajando en el resto de la V6):
  - `assets/merch/` (carpeta nueva, en la **raíz** del repo)
  - `src/data/raver.ts` → solo el array `MERCH`
  - `src/pages/pista/Extras.tsx` → solo la función `Merch()`
- Las imágenes de `/assets` se piden con `asset('merch/archivo.png')`
  (`src/lib/assets.ts`). No hace falta tocar nada para que funcione.

## Qué productos

Hacé una imagen por producto (8 a 12). Sugerencia:

| id | Producto | Marca / color |
|---|---|---|
| `remera-2027` | Remera negra "RPC 2027 · +30 años en la escena" | RPC · azul `#168BFF` + lima `#9DFF00` |
| `remera-temple` | Remera Psychedelic Temple | violeta `#B46CFF` / magenta `#F141D2`, mandala |
| `remera-resistance` | Remera Trance Resistance | rojo `#FF3B1F`, estética fotocopia |
| `buzo-rpc` | Buzo con capucha RPC (alien en el pecho) | negro + azul |
| `gorra-rpc` | Gorra negra con el alien bordado | negro |
| `llavero-alien` | Llavero metálico de la cabeza del alien (cromado) | plateado |
| `bandana-temple` | Bandana Psychedelic Temple | violeta, mandala |
| `tote-rpc` | Tote bag "No seguimos la escena. La hacemos." | crudo/negro |
| `pulsera-boiler` | Pulsera/lanyard Stage Boiler | negro + lima |
| `stickers` | Pack de stickers de las 5 fiestas | multicolor |
| `vaso-rpc` | Vaso reutilizable RPC | transparente/azul |
| `poster-magic` | Póster "Magic 2000 · Niceto Club" | dorado `#FFB627` |

## Cómo tienen que ser las imágenes

- **1200 × 1200 px, PNG** (y si podés también `.webp`), producto centrado, ocupa ~75 % del cuadro.
- **Fondo** liso oscuro `#07101D` con un brillo muy suave azul (`#168BFF`) detrás del producto.
  Todas iguales: misma luz de estudio, misma sombra suave abajo, mismo ángulo (de frente o 3/4).
- Estilo: foto de producto / mockup realista, limpio, premium. Nada de personas.
- **Logos reales, no inventados.** Los generadores de imágenes deforman logos y texto.
  Generá el producto **liso** (sin estampa) y después **componé encima** los PNG reales con
  `sharp`, ImageMagick o Pillow, siguiendo la forma de la prenda:
  - Alien + "RAVE PARTIES CORP since 1996": `assets/RPC LOGO BLANCO.png`, `assets/LOGO RPC.png`, `assets/RPC.png`
  - Psychedelic Temple: `assets/psychedelic temple.png`
  - Magic: `assets/Magic logo.png`
  - Get Out of the City: `assets/get out of the city logo.png`
  - Javier Bússola: `assets/JBwhite.png`
  - Trance Resistance **no tiene logo**: tipográfico, "TRANCE" en blanco y "RESISTANCE" en rojo `#FF3B1F`, fuente bold condensada.
- Textos cortos y en mayúscula: "RPC 2027", "+30 AÑOS EN LA ESCENA", "SINCE 1996", "NO SEGUIMOS LA ESCENA. LA HACEMOS."
- **No uses "30 años" solo**: siempre "+30 años en la escena". La página es para la temporada 2027.
- **Sin marcas de terceros** (nada de Nike, Adidas, etc.).
- Guardá el script que compone las imágenes en `assets/merch/_build/` para poder rehacerlas.

## Qué cambiar en el código

1. En `src/data/raver.ts`, reemplazá `MERCH` por los productos nuevos, con esta forma:
   ```ts
   { id: 'remera-2027', name: 'Remera RPC 2027', price: 28000, img: 'merch/remera-2027.png', tag: '+30 años en la escena' }
   ```
   Precios en pesos, de ejemplo (remera 28.000 · buzo 52.000 · gorra 22.000 · llavero 9.000 ·
   bandana 14.000 · tote 16.000 · pulsera 6.000 · stickers 5.000 · vaso 7.000 · póster 18.000).
2. En `Merch()` (`src/pages/pista/Extras.tsx`) ajustá solo lo visual si hace falta para
   que las fotos se vean bien (por ejemplo, sacar el `p-6` si la imagen ya trae aire).
   **No cambies la lógica** (reservar, bloqueo sin entrada, toasts).
   Importante: los pedidos y premios **se retiran en el puesto de merch** de la fiesta. Nada de QR.

## Cómo probarlo

```bash
cd rpc-website
npm install        # si no está instalado
npm run dev        # abrí http://localhost:5185/#/merch
```
- El drop está bloqueado si no hay sesión: entrá en `#/tribu` → "Entrar como raver demo" y volvé a `#/merch`.
- Revisá en compu (1440 px) y celu (390 px), sin errores en la consola.
- `npm run build` tiene que terminar sin errores (genera `dist/`, que no se sube: GitHub publica solo).

## Al terminar

- Hacé commit **solo** de `assets/merch/`, `src/data/raver.ts`, `src/pages/pista/Extras.tsx`
  (nunca `dist/`). Mensaje sugerido: `V6: imágenes del merch drop`.
- **No hagas push**: avisá y lo publicamos.
- Las imágenes pesan: mantené cada PNG por debajo de ~400 KB (comprimí o usá `.webp`).
