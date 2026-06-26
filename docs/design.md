# Accentio — Dirección de diseño

Cómo se construye el sitio para cumplir el canon de marca. La historia y el "porqué"
viven en [`docs/brand/narrative.md`](./brand/narrative.md) (fuente única de verdad);
este documento es el "cómo".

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
   (HUD / telemetría en la cabina como hilo).
5. **El acento.** En cada titular, una palabra en **itálica**.
6. **Movimiento contenido.** Órbitas, paralaje, oclusión delante/detrás, conteos.
   Easing del DS (`--ease-standard`, 150/250/500ms). Sin animación de dibujos.

## El render 3D — stack instalado

**Instalado:** `three` 0.185 · `@react-three/fiber` v9 · `@react-three/drei` v10 ·
`leva` (panel de tuning). Compatibles con React 19 / Next 16.

- **Assets 3D:** `public/models/` → servidos en `/models/<archivo>`. Primer asset:
  **`accentio_rocket.glb`** (cohete).
- **Módulo 3D compartido:** `src/app/_three/` (carpeta privada, no es ruta).
  `rocket-model.tsx` carga el GLB, lo **centra en el origen** y cae a un cohete
  placeholder de primitivas si el archivo aún no existe.
- **Sandbox de tuning:** **`/debug/rocket`** — cohete centrado, fondo space-blue,
  panel leva (fondo, escala, auto-rotar, luces) + OrbitControls. `noindex`.
- **Estado del render:** por ahora el cohete se muestra **FLAT** (materiales propios
  del modelo / standard). El **toon shading aún NO se aplica** (decisión explícita).

### Cuando se active el toon (pendiente)

- La cabina (S1) es el **interior del cohete** — estamos dentro. HUD/telemetría =
  instrumentos premium de esa cabina.
- Planetas y cohete pasan a 3D toon: `MeshToonMaterial` (o equivalente) + gradient map
  para los escalones de luz + **contorno** (outline) para el look cel-shaded.
- Tech probable: **React Three Fiber** (`@react-three/fiber` + `@react-three/drei`).
  El `<Canvas>` 3D es **client-only** → vive en una **isla cliente** detrás del
  contenido; la copy de cada sección sigue siendo **server component (SSR)**. Respeta
  la arquitectura: nada de `'use client'` a nivel page/layout.
- Performance: una sola escena/canvas compartida tras el scroller (no 12 canvas);
  cámara/objetos reaccionan al progreso de scroll del viewmodel. Degradar con
  `prefers-reduced-motion`.
- Coherencia de marca: colores de planetas/cohete desde tokens Excelsior; el cohete
  usa el azul de marca (`--accentio-blue-variant #89D4F0`) / tech-green `#45D6CE`.

## Sistema visual — Excelsior

El sitio se construye sobre **Excelsior** (`src/excelsior/`, ver su `README.md`):

- **Tema oscuro (space-blue `#0E0B1E`) primario.** `<html class="dark">`.
- **Tokens semánticos** (`--primary`, `--card`, `--border`, `--muted-foreground`,
  glows `--glow-*`, motion `--ease-*`) en vez de hex sueltos cuando se pueda.
- **Tipografía:** Montserrat (titulares, itálica = acento) + Inter (cuerpo/UI).
- **Superficies / tarjetas:** material **Topaz/Crystal** (`<Material>`) para paneles
  de UI (testimonios, métricas) — frosted premium. Los **planetas/cohete NO** son
  tarjetas: son objetos 3D toon de la escena.
- **CTA:** `<Button variant="brand" pill>` (sin gradiente de relleno).
- **Iconos:** fuente `Excelsior-Icons` vía `<Icon name="…" />`.

## Upgrade path (2D placeholder → 3D toon)

La estructura de los 12 slides ya sigue el vuelo (narrative §4). El trabajo pendiente
es **subir la ejecución**, no cambiar el concepto:

| Hoy (placeholder 2D) | Destino 3D toon |
|---|---|
| Planeta = `<div>` círculo con `radial-gradient` | Esfera 3D toon (gradient map + outline) |
| Cohete/nave = `<svg>` de línea | Modelo de cohete 3D toon |
| Anillo de órbita = `border` + `@keyframes spinslow` | Órbita real de cámara/objeto 3D |
| Oclusión delante/detrás = orden en el DOM | Profundidad real en la escena 3D |
| Estrellas = `.stars` (radial-gradients) | Starfield/partículas en la escena (o se conserva) |

La copy, el HUD de telemetría, la cabina y las tarjetas Topaz/Crystal se conservan.

## Arquitectura de presentación (recordatorio)

Clean Architecture + MVVM (ver §Architecture en `AGENTS.md`):
`feature/core/home` (domain + data estática con la copy) → `bootstrap/di` →
`app/` (RSC: `page.tsx` → controller → usecase; secciones server SSR; interactividad
e isla 3D sólo en cliente + `vm/`). Animaciones 2D actuales en
`src/app/home/view/style/storyboard.css` (placeholder hasta el render 3D).

## Estado

- **Concepto y secuencia:** definidos y vigentes (planetas + cohete, vuelo completo).
- **Three.js:** instalado y listo. Sandbox `/debug/rocket` operativo (`next build` pasa).
  Falta soltar `public/models/accentio_rocket.glb` (mientras tanto, placeholder).
- **Render:** cohete **FLAT** por ahora (toon diferido). Storyboard del home aún en
  **2D placeholder** (`storyboard.css`).
- **Pendiente:** (1) toon shading 3D; (2) integrar la escena 3D al home (canvas único
  detrás del scroller, reaccionando al vuelo); (3) `git init`. No ejecutar (1)/(2)
  hasta acuerdo explícito; al hacerlo, mantener altímetro ascendente + acento itálico.
