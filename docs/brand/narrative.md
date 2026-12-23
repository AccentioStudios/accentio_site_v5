# Accentio — Narrativa de marca (fuente única de verdad)

> Toda la web habla un solo idioma: **el ascenso**. El scroll del visitante es un
> vuelo — desde el pre-despegue hasta el aterrizaje — y ese aterrizaje cae justo
> donde está esa persona.

Este documento es canon. Cualquier pantalla, copy, imagen o animación del sitio
se mide contra él.

## Qué es Accentio

Accentio es un **laboratorio de UX**. Dos ideas sostienen todo lo que hace:

- **Tecnología de los grandes para todos.** Accentio democratiza la tecnología: la
  lleva a negocios pequeños y a personas comunes.
- **Las cosas no tienen por qué ser complicadas.** Eso es el UX que aplica Accentio.

Hace esto:

- **Crea y opera productos propios**, los de Accentio Labs. Los investiga, los diseña y
  los lanza.
- **Mantiene** apps que ya existen: corrige errores y las cuida. Es el único servicio
  para terceros.

Accentio dejó de vender desarrollo a medida y staff augmentation. El sitio habla de lo
que Accentio crea y de la gente que lo usa. Evita el lenguaje de agencia: «tu
proyecto», «tu equipo», «qué quieres lograr», presupuestos. Los trabajos anteriores se
cuentan en pasado, como trayectoria, y los clientes anteriores son aliados.

## 1. El concepto

**Accentio es ascender.** El sitio convierte esa idea en experiencia: bajar por la
página es subir en altitud. El visitante despega en el hero, atraviesa las fases
del vuelo mientras conoce el laboratorio, y aterriza en el contacto, el punto
donde está esa persona.

Dos lecturas del nombre sostienen todo:

- **Ascenso.** Un despegue es una subida. La métrica que sube, la sensación de
  elevarse, el lenguaje de misión.
- **Acento.** Acentuar es resaltar, hacer que una sílaba destaque. Accentio resalta
  lo que importa y quita el resto. Por eso, **en cada titular una
  palabra va en itálica — esa palabra es el acento.**

Ambas apuntan hacia arriba. **Énfasis y altitud, la misma dirección.**

## 2. El vuelo — secuencia canónica

El sitio ES un vuelo continuo. La estructura de slides sigue este recorrido:

1. **Dentro del cohete (hero).** Empezamos en la **cabina**: estamos dentro de la
   nave. Encendido, y **salimos del planeta inicial**.
2. **Crucero entre planetas.** Pasamos varios planetas — unos **por delante**, otros
   **por detrás** (profundidad y oclusión: la nave delante/detrás de cada planeta).
3. **Órbita.** Una sonda gira alrededor del cohete mientras el laboratorio cuenta
   cómo investiga, qué encontró y qué productos salieron de ahí.
4. **Aterrizaje (footer).** Al final **aterrizamos** — y el aterrizaje cae justo
   donde está el visitante (contacto).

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

## 4. Las trece secciones

Cada sección tiene su archivo en `src/app/home/view/server/sections/`. Detrás de todas
va una sola escena 3D con los planetas, el sol y el cohete.
[`docs/design.md`](../design.md) lista lo que falta para completar el 3D toon.

| Sección | Fase de vuelo | Qué cuenta |
|---|---|---|
| S1 · Cabina | Dentro del cohete, despegue | Qué es Accentio y quiénes son sus aliados |
| S2 · Planeta por delante | Crucero | El mundo cambia sin parar |
| S3 · Planeta por detrás | Crucero, con oclusión | Solo los grandes tienen la tecnología de punta |
| S4 · Cinturón | Crucero | Accentio la pone en la órbita del visitante |
| S5 · Pregunta | Órbita | De la pregunta al producto, dibujado como una ruta de vuelo |
| S6 · Método | Órbita | Pensar, hacer y comprobar, con una sonda que da la vuelta al cohete |
| S7 · Investigación | Órbita | Tres preguntas, lo que el laboratorio sabe hasta ahora y el artículo que lo explica |
| S8 · Accentio Labs | Sistema | Los productos propios, en una rueda de tarjetas |
| S9 · Aliados | Planetas visitados | Cuatro preguntas resueltas con aliados, cada una con su resultado |
| S10 · Testimonio | — | Lo que dice un aliado |
| S11 · Tripulación | — | Las personas del laboratorio y sus redes |
| S12 · Bitácora | — | Tres artículos del blog |
| S13 · Contacto | **Aterrizaje** | El formulario y el pie |

S5, S6 y S7 cuentan cómo investiga el laboratorio: la pregunta, el método y los
hallazgos. Cada pregunta de S7 enlaza el artículo del blog que la responde.

## 5. Cómo se ejecuta

Ver [`docs/design.md`](../design.md) para la dirección de diseño: pipeline 3D toon,
mapeo a Excelsior (tema oscuro, tokens, materiales, tipografía) y notas técnicas.
