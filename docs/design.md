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
   el footer**, donde empieza el proyecto del visitante.
4. **Bajar = subir.** La **altitud** es la métrica narrativa y asciende con el scroll
   (el altímetro de la cabecera la muestra, de 0 a 400 km).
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
  `<Canvas>` fijo detrás de las trece secciones, y el scroll mueve la cámara, el cohete
  y los planetas.

### Toon shading

- La cabina (S1) es el **interior del cohete**: estamos dentro. El único
  instrumento es el altímetro, y marca el avance real del scroll.
- Los planetas usan `MeshToonMaterial` con un gradient map de 3 escalones de luz.
- En el cohete, el toon cubre solo el material `Cuerpo`. Los demás son
  `MeshStandardMaterial` o `MeshBasicMaterial`.
- El contorno (outline) del look cel-shaded sigue pendiente.
- El `<Canvas>` es **client-only** y vive en una **isla cliente** detrás del contenido.
  La copy de cada sección sigue siendo **server component (SSR)**: nada de
  `'use client'` a nivel page o layout.
- Una sola escena compartida tras el scroller, nunca un canvas por sección.
- La escena todavía no respeta `prefers-reduced-motion`.
- Los colores de marca de la escena son `#89D4F0` y `#45D6CE`.

## Upgrade path (2D → 3D toon)

| Pieza | Estado | Falta |
|---|---|---|
| Planetas de la escena | 3D toon de 3 escalones | Contorno |
| Cohete | 3D, con toon en `Cuerpo` | Toon en los demás materiales y contorno |
| Estrellas | Partículas en la escena | |
| Planetas propios de Proyectos (S9) | Sin planeta: lista de texto | Esferas 3D toon |

La copy, el altímetro y la cabina se conservan.

## Arquitectura de presentación (recordatorio)

Clean Architecture + MVVM (ver §Architecture en `AGENTS.md`):
`feature/core/home` (domain + data estática con la copy) → `bootstrap/di` →
`app/` (RSC: `page.tsx` → controller → usecase; secciones server SSR; interactividad
e isla 3D solo en cliente + `vm/`). Las animaciones 2D que quedan están en
`src/app/home/view/style/storyboard.css`.

## Estado

- **Concepto y secuencia:** definidos y vigentes (planetas + cohete, vuelo completo).
- **Escena 3D:** integrada al home. El sandbox `/debug/rocket` sigue disponible.
- **Pendiente:** el contorno, el toon completo del cohete, los planetas de Proyectos, y una versión quieta con `prefers-reduced-motion`. No empezar el trabajo
  visual en 3D sin acuerdo explícito.
