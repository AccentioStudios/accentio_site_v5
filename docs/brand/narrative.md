# Accentio — Narrativa de marca (fuente única de verdad)

> Toda la web habla un solo idioma: **el ascenso**. El scroll del visitante es un
> vuelo — desde el pre-despegue hasta el aterrizaje — y ese aterrizaje cae justo
> donde empieza su proyecto.

Este documento es canon. Cualquier pantalla, copy, imagen o animación del sitio
se mide contra él.

## 1. El concepto

**Accentio es ascender.** El sitio convierte esa idea en experiencia: bajar por la
página es subir en altitud. El visitante despega en el hero, atraviesa las fases
del vuelo mientras conoce el estudio, y aterriza en el contacto — el punto donde
arranca su propia misión.

Dos lecturas del nombre sostienen todo:

- **Ascenso.** Un despegue es una subida. La métrica que sube, la sensación de
  elevarse, el lenguaje de misión.
- **Acento.** Acentuar es resaltar, hacer que una sílaba destaque. Accentio eleva
  el producto del cliente para que sobresalga. Por eso, **en cada titular una
  palabra va en itálica — esa palabra es el acento.**

Ambas apuntan hacia arriba. **Énfasis y altitud, la misma dirección.**

## 2. El vuelo — secuencia canónica

El sitio ES un vuelo continuo. La estructura de slides sigue este recorrido:

1. **Dentro del cohete (hero).** Empezamos en la **cabina**: estamos dentro de la
   nave. Encendido, y **salimos del planeta inicial**.
2. **Crucero entre planetas.** Pasamos varios planetas — unos **por delante**, otros
   **por detrás** (profundidad y oclusión: la nave delante/detrás de cada planeta).
3. **Órbita.** Orbitamos (giramos alrededor) mientras se cuentan los principios y
   capacidades del estudio.
4. **Aterrizaje (footer).** Al final **aterrizamos** — y el aterrizaje cae justo
   donde empieza el proyecto del visitante (contacto).

La **altitud** es el hilo: sube a medida que el visitante baja.

## 3. Regla madre — registro premium

**Premium, no caricatura.** El motivo es **espacial: planetas + cohete, y se
MANTIENEN** — son el lenguaje central de la marca. Lo que se jubila es la ejecución
de caricatura, no el motivo.

**Técnica acordada: 3D con _toon shading_** (3D estilizado / cel-shaded). Planetas y
cohete se renderizan en 3D toon — con volumen, luz y sombra estilizadas — no como
esferas planas de gradiente ni naves de línea simple.

- **Planetas + cohete:** se conservan; se elevan a **3D toon-shaded**.
- **Cabina / HUD / telemetría:** es el **interior del cohete** (estamos dentro). Los
  instrumentos son parte de la cabina premium — coherentes con el motivo, no lo
  contradicen.
- **Movimiento contenido:** órbitas, paralaje, oclusión delante/detrás, conteos. Con
  intención, no animación de dibujos.
- **El acento:** una palabra en **itálica** por titular. Se mantiene.

> "Se jubila" (mensaje original) = se jubila el **tier 2D plano de caricatura**, NO
> los planetas ni el cohete. Estos son canon.

## 4. Estado del build (auditoría)

Implementación actual del storyboard (`src/app/home/view/server/sections/`). La
**estructura ya sigue la secuencia canónica** (§2); lo que cambia es la **ejecución**:
los assets actuales son **2D plano (placeholder)** y deben subir a **3D toon-shaded**.

| Slide | Fase de vuelo | Hoy (placeholder 2D) | Destino |
|---|---|---|---|
| S1 · Cabina pre-despegue | Dentro del cohete, despegue | Cabina + HUD + telemetría + horizonte (2D) | Cabina premium; instrumentos 3D toon |
| S2 · Planeta por delante | Crucero, nave delante | Planeta gradiente + nave SVG | Planeta + cohete **3D toon** |
| S3 · Planeta por detrás | Crucero, nave detrás (oclusión) | Planeta + nave SVG | 3D toon |
| S4 · Tránsito / pregunta | Crucero | Cinturón + nave | 3D toon (reencuadrar como tránsito de vuelo) |
| S5 · Órbita · claridad | Órbita | Planeta + anillo + nave | Órbita 3D toon |
| S6 · Órbita · problema | Órbita | Planeta + anillo + nave | Órbita 3D toon |
| S7 · Servicios | Crucero (cohete fijo) | Cohete dibujado fijo (apunta abajo) | Cohete **3D toon** fijo |
| S8 · Accentio Labs | Sistema | Rueda de tarjetas sobre el planeta | Sin cambio |
| S9 · Proyectos | Planetas visitados | 4 planetas + nave | Planetas 3D toon |
| S10 · Números | — | Planeta con anillos (Saturno) | Planeta 3D toon |
| S11 · Clientes | — | Planeta tenue | Planeta 3D toon |
| S12 · Equipo | — | Planeta tenue | Planeta 3D toon |
| S13 · Contacto | **Aterrizaje** | Planeta de aterrizaje tenue | Aterrizaje 3D toon (planeta destino) |

**Cumple el motivo hoy:** todos (planetas + cohete presentes). **Pendiente:** subir
de 2D plano a **3D toon-shaded** premium. No es un cambio de concepto, es de calidad
de render.

## 5. Cómo se ejecuta

Ver [`docs/design.md`](../design.md) para la dirección de diseño: pipeline 3D toon,
mapeo a Excelsior (tema oscuro, tokens, materiales, tipografía) y notas técnicas.
