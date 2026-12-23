# Accentio — Dirección de la escena 3D

Este documento cubre la escena: planetas, cohete, sol, cámara y vuelo. La interfaz
(color, tipografía, superficies y componentes de Excelsior) vive en
[`DESIGN.md`](../DESIGN.md), y la historia de marca en
[`docs/brand/narrative.md`](./brand/narrative.md), que es canon.

## Principios

1. **Motivo espacial premium: planetas + cohete se mantienen.** Es el lenguaje
   central. Se jubila solo la ejecución de caricatura (2D plano), no el motivo.
2. **Técnica: 3D con _toon shading_** (3D estilizado / cel-shaded). Planetas y cohete
   con volumen, luz y sombra estilizadas + contorno. Nada de esferas planas de
   gradiente ni naves de línea simple.
3. **El sitio es un vuelo** (ver narrative §2): dentro del cohete (hero) → salir del
   planeta inicial → pasar planetas por delante/por detrás → orbitar → **aterrizar en
   el footer**, donde está el visitante.
4. **Bajar = subir.** La **altitud** es la métrica narrativa y asciende con el scroll.
5. **El acento.** En cada titular, una palabra en **itálica**.
6. **Movimiento contenido.** Órbitas, paralaje, oclusión delante/detrás, conteos.
   Easing del DS (`--ease-standard`, 150/250/500ms). Sin animación de dibujos.

## El render 3D — stack instalado

**Instalado:** `three` 0.185 · `@react-three/fiber` v9 · `@react-three/drei` v10 ·
`leva` (panel de tuning). Compatibles con React 19 / Next 16.

- **Assets 3D:** `public/models/` → servidos en `/models/<archivo>`. Primer asset:
  **`accentio_rocket.glb`** (cohete).
- **Módulo 3D compartido:** `src/app/_three/` (carpeta privada, no es ruta).
  `rocket-model.tsx` carga el GLB y lo **centra en el origen**.
- **Sandbox de tuning:** **`/debug/rocket`** — cohete centrado, fondo space-blue,
  panel leva (fondo, escala, auto-rotar, luces) + OrbitControls. `noindex`.
- **Escena del home:** `src/app/home/view/client/space-canvas.client.tsx` monta un solo
  `<Canvas>` fijo detrás de las trece secciones, y el scroll mueve la cámara, el cohete,
  los planetas y el cielo.

### Toon shading

- La cabina (S1) es el **interior del cohete**: estamos dentro. No lleva
  lecturas ni instrumentos inventados.
- Los planetas usan `MeshToonMaterial` con un gradient map de 3 escalones de luz.
- En el cohete, el toon cubre solo el material `Cuerpo`. Los demás son
  `MeshStandardMaterial` o `MeshBasicMaterial`.
- El contorno (outline) del look cel-shaded sigue pendiente.
- El `<Canvas>` es **client-only** y vive en una **isla cliente** detrás del contenido.
  La copy de cada sección sigue siendo **server component (SSR)**: nada de
  `'use client'` a nivel page o layout.
- Una sola escena compartida tras el scroller, nunca un canvas por sección.
- Con `prefers-reduced-motion`, las luces del cielo, las llamas y el humo se quedan
  quietos. El vuelo, el sol y las estrellas todavía se mueven.
- Los colores de marca de la escena son `#89D4F0` y `#45D6CE`.

### Dos vuelos

`three/flight-keyframes.ts` guarda dos vuelos:

- **Pantalla ancha:** `TRACKS` y `CAM_TRACK`.
- **Pantalla más alta que ancha**, como un teléfono o una tableta en vertical:
  `PHONE_TRACKS` y `PHONE_CAM_TRACK`.

Los planetas están en el mismo sitio en los dos. La cámara y el cohete tienen posiciones
propias, para que cada toma quepa en la pantalla y deje libre el texto.

El editor del vuelo trabaja con el de la ventana abierta. Para editar el del teléfono, haz
la ventana más alta que ancha. Su botón `copy` copia los dos vuelos, y se pegan encima de
esos cuatro bloques.

Cada idioma parte los títulos en otro sitio. Si mueves el cohete, la cámara o una luz, mira
la toma en español, inglés y portugués.

### Propulsores y humo

`three/rocket-fire.tsx` dibuja las llamas de los tres motores, y `three/ground-smoke.tsx`,
el humo que levantan en el planeta azul al despegar y en el rojo al aterrizar.

- Los motores están encendidos en todo el vuelo, también con el cohete posado.
- `THRUST` dice el largo de la llama en cada momento, con un valor para la pantalla ancha y
  otro para el teléfono. En S4, S6 y S9 la cola queda debajo o detrás de un título y la
  llama es corta. Una llama corta es azul, sin centro blanco, y el texto blanco se lee
  encima.
- Cada sitio con humo es una fila de `PADS`: el planeta, los colores, el tamaño y cuánto
  humo hay con el cohete posado. El texto blanco tiene que leerse sobre los tres colores.
- La cantidad de humo depende de la distancia entre la cola y el suelo. Si cambias dónde
  despega o aterriza el cohete, el humo va con él.
- En el teléfono el cohete toca el suelo en 11.88, un poco antes que en la pantalla ancha,
  para que la nube se vea entera antes de que el formulario llegue a su altura.

### Cielo

`three/sky.tsx` dibuja todo lo lejano: las estrellas, unos destellos pequeños que aparecen
de vez en cuando y las luces de cada toma.

- Las luces están en `SKY_LIGHTS` (`three/sky-lights.ts`), una fila por luz: galaxia,
  nebulosa, Vía Láctea, estrella con rayos o cometa. La fila dice en qué toma va y dónde
  queda en la pantalla, en escritorio y en teléfono. Para sumar una luz, suma una fila.
- Cada toma tiene su propia combinación, lejos del texto. S8 y S9 no tienen luces propias,
  porque ahí van las tarjetas y la lista.
- Las luces están encendidas en todo el recorrido: laten, giran o se mueven despacio. Su
  brillo no depende del scroll.
- El cielo entero gira con el scroll, tantos grados por sección como dice `TURNS`. La
  cámara mira hacia el mismo lado de S6 a S7 y desde S9, y con ese giro cada sección ve
  otra parte del cielo.
- En escritorio, S2 y S13 comparten la Vía Láctea mientras los giros de S2 a S12 sumen
  315 grados.

### Dibujos 2D atados al vuelo

Tres secciones se mueven con el scroll usando solo CSS (`animation-timeline`), en
`src/app/home/view/style/storyboard.css`:

- **S5, la ruta:** una línea va de la palabra acentuada al resto del titular y una sonda
  la recorre.
- **S6, la órbita:** un SVG encima del canvas. La sonda da una vuelta al cohete y una
  máscara tapa la mitad de la línea que pasa por detrás.
- **S10, el testimonio:** las palabras se encienden a medida que el visitante baja.

Las tres muestran su estado final, y ninguna se queda fija en la pantalla, en estos
casos: sin soporte del navegador, con `prefers-reduced-motion` y con menos de 500px de
alto, como un teléfono en horizontal.

La órbita de S6 copia la posición del cohete, que en ese tramo es la misma en los dos
vuelos. Si cambias el tramo de 5 a 5.5 en `three/flight-keyframes.ts`, cámbialo en los dos,
mide el cohete otra vez y corrige `sb-orbit-drift`.

## Upgrade path (2D → 3D toon)

| Pieza | Estado | Falta |
|---|---|---|
| Planetas de la escena | 3D toon de 3 escalones | Contorno |
| Cohete | 3D, con toon en `Cuerpo` | Toon en los demás materiales y contorno |
| Llamas y humo | 3D toon | |
| Cielo | Estrellas, destellos y luces distintas en cada toma | |
| Planetas propios de los aliados (S9) | Sin planeta: lista de texto | Esferas 3D toon |

La copy y la cabina se conservan.

## Arquitectura de presentación (recordatorio)

Clean Architecture + MVVM (ver §Architecture en `AGENTS.md`):
`feature/core/home` (domain + data estática con la copy) y `feature/core/blog` (los
artículos, desde el RSS del blog) → `bootstrap/di` →
`app/` (RSC: `page.tsx` → controller → usecase; secciones server SSR; interactividad
e isla 3D solo en cliente + `vm/`). Las animaciones 2D que quedan están en
`src/app/home/view/style/storyboard.css`.

## Estado

- **Concepto y secuencia:** definidos y vigentes (planetas + cohete, vuelo completo).
- **Escena 3D:** integrada al home. El sandbox `/debug/rocket` sigue disponible.
- **Pendiente:** el contorno, el toon completo del cohete, los planetas de los aliados, y una versión quieta de la escena con `prefers-reduced-motion`. No empezar el trabajo
  visual en 3D sin acuerdo explícito.
