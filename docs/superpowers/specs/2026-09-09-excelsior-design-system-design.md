# Excelsior — Sistema de diseño de Accentio Studios

**Estado:** diseño aprobado, pendiente de plan de implementación.
**Fecha:** 2026-09-09. **Revisión:** 2, tras verificación adversarial.
**Alcance:** extraer Excelsior a su propio repositorio y publicarlo como paquete
versionado, con ocho átomos, un Scaffold de paneles tipo VS Code y una superficie
de shaders.

Este documento es normativo. Todo dato técnico fue verificado contra la
documentación oficial, los metadatos de npm o el código publicado. Lo no verificado
aparece marcado como tal.

---

## 0. Día 1: forma del repositorio

Sin esta forma fijada, dos personas que arranquen con este documento producen dos
repositorios distintos, y el `@source` de §5.2 queda acoplado a una disposición en
disco que nadie escribió.

```
excelsior/                          # privado, npm workspaces, nunca se publica
├─ package.json                     # "private": true, workspaces: packages/*, apps/*, fixtures/*
├─ .npmrc                           # @accentio:registry=https://npm.pkg.github.com/
├─ .nvmrc  .editorconfig  tsconfig.base.json
├─ SEED.md                          # procedencia de la siembra (§6.1)
├─ packages/excelsior/              # el paquete publicado
│  ├─ package.json                  # §3.2
│  ├─ src/
│  │  ├─ atoms/                     # button, input, switch, checkbox, radio-group,
│  │  │                             #   badge, tooltip, label, icon, avatar, material
│  │  ├─ molecules/                 # field
│  │  ├─ organisms/
│  │  ├─ templates/                 # scaffold
│  │  └─ gpu/                       # shader-surface
│  ├─ styles/                       # theme.css, styles.css, scaffold.css, fonts/
│  └─ scripts/guards/               # §9.3, una guarda por archivo + run-all.mjs
├─ apps/lab/                        # Vite + React, banco de trabajo
└─ fixtures/                        # consumidores instalados (§9.4) + bad/<guarda>/
```

**Atomic design es la estructura real de carpetas, no una etiqueta.** El dueño lo
fijó como metodología del proyecto. Las subrutas públicas del paquete no siguen la
carpeta: el mapa de `exports` desacopla `src/atoms/button/button.tsx` de
`@accentio/excelsior/button`, así que mover una carpeta no rompe a ningún consumidor.

---

## 1. Qué es y qué no es

Excelsior es el sistema de diseño de Accentio Studios. Hoy vive dentro del sitio, en
`src/excelsior`, como seis componentes en CSS plano sobre una capa de tokens derivada
del manual de marca. El objetivo es sacarlo a un repositorio propio y publicarlo como
paquete, para que lo consuman el sitio y el resto de los productos.

**Objetivos.** Un paquete `@accentio/excelsior` versionado, instalable en cualquier
proyecto React 19. Ocho átomos sembrados de shadcn sobre primitivas de Base UI. Un
Scaffold que reproduce el comportamiento de paneles de VS Code. Una superficie de
shaders aislada con degradación obligatoria.

**No objetivos.**

- Excelsior no publica preset de Tailwind, ni `@plugin`, ni `@config`.
- Excelsior no monta un registry de shadcn. Ver §2.2.
- Excelsior no gobierna el enrutamiento. El Scaffold no lee ni escribe la URL.
- Excelsior no soporta Tailwind v3, ni el Play CDN, ni `@tailwindcss/browser`.
- Excelsior no soporta React 18. Ver §3.4.

---

## 2. Decisiones cerradas

| Decisión | Elegido | Razón |
|---|---|---|
| Ubicación | Repositorio propio, privado | Separación real del sitio |
| Distribución | Paquete npm en GitHub Packages | Ver §2.2 |
| Versión | `1.0.0`, una entrega | Decisión del dueño. No exime del orden de §10 |
| Motor de estilos | Tailwind CSS v4 | Dependencia de facto de shadcn, corre en cualquier proyecto React |
| Variantes | `class-variance-authority` | Lo usan Button y Badge. Los otros seis usan `cn()` solo |
| Fusión de clases | Paquete `cn` ^0.2.6 | Canónico desde el 2026-09-03: «Every shadcn component now imports `cn` from the `cn` package» |
| Primitivas | `@base-ui/react` ^1.8.0 | Base por defecto de shadcn desde el 2026-07-02 |
| Semilla | shadcn `base-nova`, JSON construido | Preset que resuelve `npx shadcn init -d` |
| Empaquetador | bunchee | Parte el grafo por frontera de directiva sin configuración. Ver §3.3 |
| Motor del Scaffold | `dockview-react` 8.2.0 | Es el código de VS Code porteado, con atribución en su fuente |
| Shaders | `vgpu`, fijado en 0.4.1 | Pre-1.0, minors rompientes cada dos a cuatro semanas |
| React | Solo 19 | Ver §3.4 |
| Radio de esquinas | Sin token propio en 1.0.0 | Ver §4.4 |
| Metodología | Atomic design, en carpetas | Requisito del dueño |

### 2.1 Correcciones de registro

Dos afirmaciones de la revisión 1 eran falsas y quedan corregidas.

La primera justificaba usar Radix diciendo que Base UI seguía en `1.0.0-rc.0`. El dato
venía de consultar `@base-ui-components/react`, que está deprecado en npm con el
mensaje «Package was renamed to @base-ui/react». El paquete vivo es `@base-ui/react`
y va por 1.8.0.

La segunda decía que los selectores `data-checked:` compilan a nada sin los bloques
de shadcn. Tailwind v4 sí trae una variante `data-*` genérica. La versión correcta
está en §5.3: los bloques de shadcn no son intercambiables con ella, y vendorizarlos
sigue siendo obligatorio, por una razón distinta a la que decía la revisión 1.

Las dos salieron de la misma causa: consultar npm y GitHub sin leer la documentación
del producto.

### 2.2 Por qué paquete y no registry

Shadcn se define como «how you build your component library», y su modelo es código
abierto copiado dentro de tu proyecto, distribuido por un registry. Excelsior aplica
esa metodología **hacia arriba**, para construirse: copia la fuente sembrada, es
dueño de ella, y los agentes la leen en el repo de Excelsior.

Hacia abajo el objetivo se invierte. Las cuatro apps de Accentio deben tener el mismo
botón, no cada una el suyo. El paquete versionado propaga un arreglo con un comando;
la copia obliga a recorrer app por app y a mezclar a mano lo que cada una hubiera
tocado. Con agentes editando, esa deriva se acelera.

El costo aceptado: un agente que trabaje **dentro de una app consumidora** abre
`node_modules` y encuentra JavaScript compilado. La respuesta a eso no es abrir la
fuente, es el **skill instalable de Claude** que documente convenciones, tokens y API
de Excelsior. Queda como entregable, con diseño diferido (§11).

No existe documentación oficial que compare registry contra npm para distribuir un
sistema de diseño propio. La documentación soporta dos formas, y la de Excelsior no es
ninguna de las dos: un paquete de workspace cuyos `exports` apuntan a fuente `.tsx`,
que sigue siendo el modelo de copia mudado de lugar, o un registry HTTP conforme al
esquema de ítems. Enviar `dist` compilado no está ni respaldado ni prohibido, sino sin
tratar. Esta decisión es criterio, no cita.

**Puerta de un solo sentido, declarada.** Publicar compilado deja a Excelsior
permanentemente fuera del alcance de la CLI de shadcn: ningún consumidor correrá nunca
`npx shadcn add @accentio/button`. La salida documentada tampoco sirve para un repo
privado, porque el propio FAQ dice que las direcciones de registry en GitHub no
soportan repositorios privados y remite a un espacio de nombres con URLs autenticadas.

---

## 3. Arquitectura del paquete

### 3.1 Entradas del paquete

Un solo paquete con subrutas por componente. El barril único queda prohibido: Base UI
pone `'use client'` solo en módulos hoja, así que un barril raíz arrastraría todas las
fronteras de cliente a cada consumidor. La medición descarta el argumento de tamaño,
porque el barril de Base UI poda igual de bien (6082 contra 6095 bytes gzip).

Esta tabla es la única fuente de verdad de las entradas, incluida la columna de
directivas.

| Subruta | Origen | `'use client'` |
|---|---|---|
| `./button` | shadcn `base-nova` | no |
| `./badge` | shadcn `base-nova` | no |
| `./input` | shadcn `base-nova` | no |
| `./checkbox` | shadcn `base-nova` | sí |
| `./label` | shadcn `base-nova` | sí |
| `./radio-group` | shadcn `base-nova` | sí |
| `./switch` | shadcn `base-nova` | sí |
| `./tooltip` | shadcn `base-nova` | sí |
| `./field` | shadcn `base-nova` | sí |
| `./card` | shadcn `base-nova` | no |
| `./material` | heredado de Excelsior | no |
| `./avatar` | heredado de Excelsior | no |
| `./icon` | heredado de Excelsior | no |
| `./scaffold` | propio | sí |
| `./gpu` | propio | sí |
| `./theme.css` `./styles.css` `./scaffold.css` `./package.json` | — | — |

`Radio` y `RadioGroup` salen los dos por `./radio-group`. No existe subruta `./radio`.

Exportar `./package.json` es obligatorio: lo necesitan la resolución de `@source` de
Tailwind v4 y la introspección de los empaquetadores.

### 3.2 Contrato del `package.json`

```jsonc
{
  "name": "@accentio/excelsior",
  "version": "1.0.0",
  "license": "UNLICENSED",
  "type": "module",
  "repository": { "type": "git", "url": "git+https://github.com/<org>/excelsior.git",
                  "directory": "packages/excelsior" },
  "publishConfig": { "registry": "https://npm.pkg.github.com", "access": "restricted" },
  "sideEffects": ["*.css", "**/*.css"],
  "files": ["dist", "styles"],
  "exports": {
    "./package.json": "./package.json",
    "./theme.css":    "./styles/theme.css",
    "./styles.css":   "./styles/styles.css",
    "./button": { "types": "./dist/button.d.ts",  "import": "./dist/button.mjs",
                  "require": "./dist/button.js" },
    "./gpu":    { "types": "./dist/gpu.d.ts",     "import": "./dist/gpu.mjs" }
  },
  "peerDependencies": {
    "react": "^19", "react-dom": "^19", "@base-ui/react": "^1.8.0",
    "dockview-react": "8.2.0", "vgpu": "0.4.1"
  },
  "peerDependenciesMeta": {
    "dockview-react": { "optional": true }, "vgpu": { "optional": true }
  },
  "dependencies": { "cn": "^0.2.6", "class-variance-authority": "^0.7.1" }
}
```

Reglas normativas.

- **`sideEffects` va en forma de arreglo, nunca `false`.** Base UI puede declarar
  `false` porque envía cero hojas de estilo. Excelsior envía CSS, y con `false` el
  empaquetador del consumidor la descarta.
- **`@base-ui/react` va en peers, jamás en dependencias.** En dependencias npm
  deduplica cuando los rangos son compatibles, así que una copia única es lo normal y
  el peligro no es automático. El riesgo aparece cuando el rango del consumidor y el
  de Excelsior no se cruzan: ahí npm anida una segunda copia. Declararlo en peers
  convierte ese mismo conflicto en un `ERESOLVE` que detiene la instalación, y ese es
  el motivo real: falla temprano y en voz alta. Peers tampoco garantiza copia única,
  porque `--legacy-peer-deps` baja el conflicto a advertencia, y por eso existe la
  guarda 8 de §9.3. Con dos copias conviviendo, `Field.Root` y `Field.Label` de
  instancias distintas dejan de compartir contexto y el `label[for]` no coincide con
  el `id`, que es una regresión de accesibilidad muda. Va también en
  `devDependencies` para compilar y tipar.
- **No redeclarar `date-fns`, `@date-fns/tz` ni `@types/react` como peers.** Base UI
  los marca opcionales y ninguno es alcanzable desde los átomos.
- **`publishConfig.registry` es obligatorio.** Sin él, `npm publish` apunta al registry
  público. El repo lleva además el `.npmrc` versionado de §0.
- **Cada subruta de JS declara `types`, `import` y `require`, en ese orden.** `./gpu`
  omite `require` porque vgpu es solo ESM.
- **Los `.d.ts` son por subruta y por formato.** Un archivo de tipos compartido entre
  ESM y CJS lo marca `attw --pack` como masquerading y falla el carril 3.
- **`engines` describe al consumidor, no al build.** El piso de Node de bunchee es una
  propiedad de la herramienta y no puede viajar en el manifiesto publicado.

### 3.3 Compilación

bunchee, con `package.json#exports` como única fuente de verdad de las entradas.

**Fusionar módulos en un chunk borra la directiva del módulo**, y casi toda
herramienta lo hace en silencio: verificado con código de salida 0 en esbuild
`--bundle`, tsdown en modo empaquetado, Vite 8 en modo librería y rslib con
`bundle: true`. rollup es la excepción, porque avisa con `MODULE_LEVEL_DIRECTIVE`. La
falla aparece después en el consumidor como `TypeError: c.useState is not a function`
durante el prerenderizado.

Las cuatro herramientas preservan la directiva por archivo cuando **no** empaquetan,
así que el argumento no es que bunchee sea la única capaz. Se elige porque parte el
grafo en chunks por frontera de directiva sin configuración, y es la única de las
evaluadas que la preserva mientras empaqueta.

- Salida dual ESM y CJS. Base UI mismo es CJS primero, así que un consumidor CJS es un
  camino soportado. Excepción: `./gpu`, solo ESM, porque vgpu lo es.
- Nada de modo empaquetado. Cambiar de herramienta obliga a re-verificar las directivas.
- La directiva va como primera cosa del archivo, encima de los imports, con comillas
  simples o dobles y nunca plantilla. Prohibidos los banners por archivo, que la
  desplazan.
- Salida sin minificar. Si se minifica, el minificador conserva directivas
  (`compress.directives: false` en terser).
- El paquete publica solo `dist` y `styles`. `exports` nunca apunta a `.ts` o `.tsx`, y
  al consumidor jamás se le pide `transpilePackages`.
- **El `package.json` publicado no declara campo `imports`, y el código publicado no
  usa especificadores `#...`.** Shadcn recomienda hoy los alias de paquete (`imports`)
  para el desarrollo, y su manifiesto de ejemplo lleva `imports` y `exports` juntos.
  Node resuelve `#...` contra el `package.json` más cercano, así que un `imports`
  publicado resolvería dentro del `node_modules` del consumidor hacia archivos `.tsx`
  que esta misma regla prohíbe enviar.
- `vgpu`, `dockview-react` y todo `@vgpu/*` van marcados como externos.

### 3.4 Matriz de soporte

| Eje | Requisito |
|---|---|
| React | Solo 19, en `peerDependencies` |
| Tailwind CSS | v4, mínimo 4.1, recomendado 4.3.1 o superior |
| Integraciones | `@tailwindcss/postcss`, `@tailwindcss/cli`, `@tailwindcss/vite` |
| TypeScript | `moduleResolution` en `bundler`, `node16` o `nodenext` |
| Empaquetadores | Vite, webpack 5, rspack, Turbopack, React Router 7, Astro |

Base UI soporta `^17 || ^18 || ^19` y mantiene React 17 de forma activa. La
restricción a 19 es de Excelsior y viene de la semilla: los componentes de shadcn son
funciones planas sin `forwardRef`, con la `ref` llegando por props. En React 18 eso
instala y tipa sin quejarse, y devuelve una `ref` nula.

### 3.5 `ExcelsiorProvider` y las cadenas de texto

**Las cadenas van por prop, no por diccionario.** Todo componente que tenga texto
propio, como el `aria-label` del botón de cerrar de un panel, trae un valor por
defecto **en inglés** y acepta una prop para sobrescribirlo por instancia. Es lo que
hacen Radix, Base UI y shadcn.

Esto sirve a una app en tres idiomas sin que Excelsior sepa nada de idiomas, y es
seguro con renderizado en servidor, porque no hay búsqueda en contexto ni detección
de idioma en el cliente: la cadena es la que pasó el consumidor o la que trae el
componente. Excelsior no envía diccionario ni depende de ninguna librería de i18n.

**El provider es opcional y tiene dos trabajos.**

```tsx
<ExcelsiorProvider theme="dark" tokens={{ primary: '#D81926' }}>
  <App />
</ExcelsiorProvider>
```

1. **Tema y sobrescritura de tokens.** Aplica la clase de tema y escribe los tokens
   recibidos como propiedades personalizadas en línea sobre su propio elemento. Todo
   lo de adentro las hereda por la cascada normal de CSS, así que un producto reseña
   la marca sin recompilar. El provider no gobierna las variables, solo abre la puerta
   de React a un mecanismo que es de CSS.
2. **Contenedor de portales.** Un tooltip se monta al final de `document.body`, donde
   se escapa de la clase de tema y, dentro de una ventana emergente de dockview, cae
   en el documento equivocado. El provider dice a qué contenedor ir.

**El provider es opcional y ningún componente lo exige.** El tema no viaja por React,
viaja por CSS: las propiedades personalizadas se heredan por el DOM solas, así que un
botón encuentra `var(--primary)` sin que haya un provider en toda la app. Obligarlo
tendría además un costo que no se paga solo: Button, Badge e Input dejarían de servir
como Server Components al pasar a leer contexto, y cada test, cada ruta del
laboratorio y cada fixture tendría que envolverse. Base UI tomó la misma decisión con
su propio provider de tooltip, que es opcional y no lanza.

**Red de seguridad, porque opcional no puede significar frágil.** El único caso que
rompe es un portal escapándose de una sección reteñida: si el provider sobrescribe
tokens en un subárbol, un tooltip montado en `document.body` sale con los colores de
afuera. Dos medidas lo cierran por diseño.

1. **Cuando el provider lleva `tokens`, el contenedor de portales apunta por defecto a
   su propio elemento.** Montarlo bien es automático y no hay nada que configurar.
2. **En desarrollo, aviso por consola** cuando un portal se montaría fuera del subárbol
   que lo reteñiría. Aviso, nunca excepción.

Con el tema global en `<html>`, que es como lo hace el sitio hoy, no hay nada que
cerrar: el portal en `document.body` hereda igual.

### 3.6 Dirección de escritura

**Derecha a izquierda es un no objetivo declarado.** Los tres idiomas del producto,
español, inglés y portugués, se leen de izquierda a derecha.

En consecuencia, las partes laterales del Scaffold se nombran `edge="left"` y
`edge="right"`, con vocabulario físico. `start` y `end` en CSS significan dirección
lógica, y usarlos mientras el CSS y dockview se comportan de forma física sería
prometer algo que no se cumple.

---

## 4. Capa de tokens

El punto de partida es bueno y no está listo. La capa actual ya usa los nombres del
contrato semántico de shadcn, con su alcance `.dark`. Quedan tres huecos y cuatro
defectos de valor o de significado, todos en §4.3.

El contrato vigente de shadcn son 32 propiedades en `:root` y 31 en `.dark`, que omite
`--radius`. `--destructive-foreground` ya no forma parte: el Button destructivo de
`base-nova` usa `bg-destructive/10 text-destructive`.

### 4.1 Forma en dos niveles

El nivel uno conserva las propiedades actuales sobre `:root` y `.dark`, dentro de
`@layer base`. El nivel dos las mapea a los espacios de nombres de Tailwind con
`@theme inline`.

```css
@layer base {
  :root { --primary: #3BAAE2; --border: #E4E0F5; }
  .dark { --primary: #89D4F0; --border: #262436; }
}

@theme inline {
  --color-primary: var(--primary);
  --color-border:  var(--border);
}
```

`inline` es la recomendación de shadcn y de Tailwind, y es obligatorio aquí. Con él
las utilidades compilan a la variable cruda, no se emite variable duplicada, y
sobrescribir la propiedad en un subárbol re-tematiza sin recompilar. Eso es cómo ya
funciona el alcance `.dark` de Excelsior.

`@theme` a secas queda para tokens de valor literal, y **poda** todo token que ninguna
utilidad ni CSS del grafo referencie. Para los que la hoja escrita a mano necesita
pero ninguna utilidad menciona, va `@theme static`.

### 4.2 La variante oscura

Nada conecta el alcance `.dark` de Excelsior con la variante `dark:` de Tailwind, cuya
definición nativa es `prefers-color-scheme`. Shadcn publica
`@custom-variant dark (&:is(.dark *));`, que no alcanza al elemento que lleva la clase.
Excelsior soporta además `[data-theme="dark"]`, así que declara la forma ancha:

```css
@custom-variant dark (&:where(.dark, .dark *, [data-theme="dark"], [data-theme="dark"] *));
```

### 4.3 Correcciones obligatorias antes de sembrar un solo átomo

| Token | Problema | Corrección |
|---|---|---|
| `--muted` | En Excelsior es tinta de texto; en el vocabulario sembrado es superficie | `--muted-background` pasa a `--muted`. La tinta canónica es `--muted-foreground`, nombre del contrato que traen las cadenas sembradas (`text-muted-foreground`). El `--muted` actual entra como alias unidireccional `--muted-ink`, que ningún componente lee |
| `--border`, `--input` | En oscuro usan alpha, y la utilidad de Tailwind asume que `/NN` es la única fuente de transparencia | Resolverlos a su valor compuesto sobre el fondo, opacos |
| `--ring` | Idéntico en claro y oscuro; sobre el fondo lavanda da 1.53:1, anillo invisible | Valor por tema: claro `#2E8AC0`, oscuro conserva `#89D4F0` |
| `--sidebar-primary`, `--sidebar-primary-foreground`, `--sidebar-ring` | Ausentes | Derivarlos de `--primary` y `--ring` |
| Rampa tipográfica | Tailwind aparea tamaño y altura de línea con doble guion | Renombrar a `--text-h1` con su `--text-h1--line-height` |

**Ningún nombre del contrato de shadcn se renombra, `--*-foreground` incluido.** Esta
sección corrige el **significado** de un nombre del contrato o **agrega** nombres
propios. Renombrar uno rompe las cadenas sembradas sin error de build.

**Regla de colisión.** La hoja solo agrega nombres a un espacio de Tailwind, nunca
redefine uno que Tailwind ya trae. Las rampas de marca entran como `--color-brand-50`
a `900`, jamás como `--color-blue-500`.

**Regla de capas.** Los tokens de rampa solo son legales dentro de las definiciones de
la capa semántica. Los componentes solo leen tokens semánticos. Ningún componente
escribe un color literal.

### 4.4 El radio no gobierna la geometría

`base-nova` fija la escala de radios a mano: `rounded-lg` en Button e Input,
`rounded-full` en Switch, `rounded-[4px]` en Checkbox. La única propiedad de radio
referenciada en los ocho átomos es `var(--radius-md)`, y solo en los tamaños `xs` y
`sm` de Button. `--radius-sm/md/lg/xl` no los define shadcn y caen a los valores por
defecto de Tailwind v4.

**Decisión: Excelsior no tokeniza la escala de radios en 1.0.0.** Publica `--radius`,
que sí es contrato semántico, y los átomos conservan las clases de `base-nova`.
Definir un `--radius-md` propio cambiaría el tamaño de Button `xs` y `sm` sin que
nadie lo pida. Tokenizar la escala es trabajo posterior que obliga a reescribir las
cadenas copiadas, y se documenta como desviación explícita del upstream.

---

## 5. Contrato de CSS del consumidor

Las tres fallas de esta sección compilan con código 0 y sin advertencia.

### 5.1 Lo que escribe el consumidor

```css
@import "tailwindcss";
@import "@accentio/excelsior/theme.css";
@import "@accentio/excelsior/styles.css";
```

Tres líneas, y una cuarta solo si el proyecto usa el Scaffold:

```css
@import "@accentio/excelsior/scaffold.css";
```

`scaffold.css` va siempre después de `styles.css` y vendoriza el `dockview.css`
fijado, así que el consumidor no importa nada de dockview por su cuenta.

**El consumidor nunca escribe un `@source` para Excelsior.**

El orden es normativo. Con los imports de Excelsior antes de `tailwindcss`, los tokens
escapan de `@layer theme` y ganan precedencia de cascada sobre las sobrescrituras del
propio consumidor. Los dos órdenes compilan sin error, así que la rotura es silenciosa.

**Reparto de hojas, normativo.** `theme.css` es la hoja que exige Tailwind: lleva el
`@source` autorreferencial, los dos niveles de tokens, la variante oscura, los
`@custom-variant` vendorizados y las reglas de `@layer base`. `styles.css` no lleva
ninguna at-rule de Tailwind: fuentes, font de iconos, materiales y movimiento, todo
CSS plano válido por sí solo.

### 5.2 Por qué el `@source` viaja dentro del paquete

`@source` es un glob de sistema de archivos que se resuelve contra el directorio de la
hoja que lo escribe, no por resolución de Node. Con el paquete izado a un
`node_modules` padre, que es lo normal en cualquier monorepo, un `@source` escrito por
el consumidor produce **cero utilidades de Excelsior**, sale con código 0 y no
advierte nada.

`theme.css` abre con su glob autorreferencial:

```css
@source "../dist/**/*.{js,mjs}";
```

Verificado en las tres disposiciones de instalación, bajo el complemento de PostCSS,
la CLI y el complemento de Vite. El glob está acoplado a la relación en disco entre
`styles/` y `dist/`: si uno se mueve, el glob se mueve con él.

### 5.3 La carga útil que el paquete debe llevar

El consumidor instala un paquete compilado y nunca corre `npx shadcn init`, así que
`theme.css` es dueña de todo el CSS que la CLI habría escrito.

| Grupo | Qué lleva | Falla si falta |
|---|---|---|
| `@custom-variant` de estado | `data-open`, `data-closed`, `data-checked`, `data-unchecked`, `data-indeterminate`, `data-selected`, `data-disabled`, `data-active`, `data-horizontal`, `data-vertical` | Los átomos con estado se ven rotos sin error de build |
| Animaciones | `animate-in`, `animate-out`, `fade-in-0`, `fade-out-0`, `zoom-in-95`, `zoom-out-95`, `slide-in-from-{top,bottom,left,right}-2` | Tooltip aparece sin transición |
| `@layer base` | `* { @apply border-border outline-ring/50 }`, `body { @apply bg-background text-foreground }` | Bordes y anillos por defecto ausentes |

**Los bloques de estado se vendorizan, literalmente.** Se copian al `theme.css` de
Excelsior bajo un comentario que registra origen y fecha, y la versión queda en
`SEED.md`.

**Por qué no alcanza la variante nativa de Tailwind, que sí existe.** Tailwind v4 trae
una variante `data-*` genérica desde 4.0, verificable en el compilador instalado, que
convierte `data-checked:` en `&[data-checked]`. Compila y emite CSS real. El problema
es la **especificidad**: la nativa produce `&[data-checked]`, que vale (0,2,0), y la
de shadcn envuelve en `:where()`, que vale (0,1,0). Las cadenas de clases de
`base-nova` están escritas contra esa cascada, donde `data-checked:` **pierde** contra
`hover:`. Con la nativa las dos empatan y decide el orden en el archivo. Sustituir una
por otra cambia qué utilidad gana sin tocar una sola clase, y §6.2 prohíbe editar esas
cadenas. La de shadcn además casa la forma de Radix `[data-state="open"]` y excluye el
valor `="false"`.

`@import "shadcn/tailwind.css"` queda prohibido: obligaría a que cada consumidor de
`@accentio/excelsior/theme.css` instale la CLI de shadcn, con su binario y su árbol de
dependencias, para obtener dos selectores. `npx shadcn@latest eject` es el mecanismo
que **produce** los cuerpos vendorizados textuales. Se corre una vez al sembrar, la
salida se commitea, y la versión de origen queda en `SEED.md`. Su irreversibilidad no
cuesta nada aquí, porque §6.1 ya fija la procedencia y re-siembra por diferencias
contra URLs exactas.

### 5.4 Lo que desactiva Excelsior en silencio

- Un `@source not "../node_modules";` del consumidor, medida de rendimiento
  documentada, mata todas las utilidades de Excelsior mientras las clases propias del
  consumidor siguen compilando. Las negaciones ganan.
- `@source "@accentio/excelsior";` con nombre de paquete desnudo no hace nada, sin
  error ni advertencia: el compilador guarda el patrón crudo y nunca resuelve por Node.
- Un consumidor en Tailwind v3 no recibe nada, porque `@source` no existe ahí.

### 5.5 Fuentes e iconos

Las `url()` relativas se reescriben contra el directorio de la hoja de entrada y
ninguna contra la ruta de salida, así que la CLI de Tailwind publica rutas como
`../../node_modules/...` y todo icono se ve como tofu. Las fuentes se mudan a
`styles/fonts/` y los `@font-face` apuntan a `./fonts/...`, para que una entrada de
`files` cubra hoja y recursos.

La hoja de iconos actual abre con `[class$="-icon"], [class*="-icon "]` y
`!important`, lo que pisa cualquier clase ajena terminada en `-icon`. Se reescribe con
un gancho propio, `.ex-icon`, aplicado por el componente, y `.ex-<nombre>-icon:before`
solo para el glifo.

---

## 6. Los ocho átomos

### 6.1 Procedimiento de siembra

La semilla es el **JSON construido del registry**, en
`https://ui.shadcn.com/r/styles/base-nova/<nombre>.json`, campo `files[0].content`.
No es un atajo: el propio skill `migrate-radix-to-base` de shadcn prescribe esa misma
técnica para comparar un archivo local contra su origen.

Queda prohibido copiar de `apps/v4/registry/bases/base/ui/*.tsx`. Esas fuentes usan
nombres de clase semánticos (`cn-button-variant-default`) definidos en
`registry/styles/style-nova.css`, una hoja de 75 KB que no se publica ni se sirve.
Copiadas, conservan las utilidades de disposición y pierden toda la capa de tema:
color, tamaño, radio, borde y anillos de foco.

**Estilo fijado: `base-nova`, para toda la librería.** Geometría: Button e Input en
`h-8`, `rounded-lg`, `text-sm`, `px-2.5`; pista del Switch de 18.4 por 32 píxeles.
Re-sembrar un solo átomo desde otra variante queda prohibido: las variantes difieren
en escala de radios, altura, escala tipográfica y ancho de anillo, y `sera` cambia la
estructura.

**Riesgo declarado: los ítems del registry no tienen campo de versión.** Fijar
`base-nova` fija un nombre, no una revisión, y el registry se construye de forma
continua. La mitigación es doble: `SEED.md` registra estilo, fecha, `shadcn@4.21.0`,
`@base-ui/react@1.8.0` y `cn@0.2.6`; y el flujo de re-siembra es
`shadcn add <item> --dry-run --diff`, que compara el JSON entrante contra el archivo
local. No existe comando `diff` independiente soportado.

**El campo `dependencies` del JSON por componente miente.** Dice `["cn"]` en los ocho y
omite `@base-ui/react` y `class-variance-authority` aunque los archivos los importan.
El conjunto real está en `/r/styles/base-nova/index.json` y se transcribe a mano.

**Checkbox necesita edición manual.** Su JSON trae
`import { IconPlaceholder } from "@/app/(create)/components/icon-placeholder"`, ruta
interna del sitio de shadcn que no resuelve fuera. Se reemplaza por un SVG en línea,
para que el paquete no cargue dependencia de iconos.

**Leer la documentación de shadcn con `.md`.** Cualquier URL de `/docs/*` con `.md` al
final devuelve el MDX crudo. El `llms.txt` está en la raíz del sitio, no bajo `/docs`.

### 6.2 Invariantes que la re-tokenización no puede tocar

1. **El expansor de área táctil.** `after:absolute after:-inset-x-3 after:-inset-y-2`
   en Switch, Checkbox y Radio. Los controles miden `size-4`, y ese pseudoelemento es
   lo único que los lleva sobre el piso de 24 píxeles de WCAG 2.2.
2. **El anillo de foco.** Todos traen `outline-none`, así que borrarlo deja al usuario
   de teclado sin señal. Se le cambia el color a un token de marca, nunca se elimina.
   El valor es «el que trae `base-nova`», no una constante del sistema.
3. **Los ganchos de estado.** Renombrarlos mata el estado visual en silencio mientras
   el aria sigue correcto.

### 6.3 Base UI no es Radix

**En el paquete no existe el atributo `data-state`.** Traducción obligatoria:

| Idioma Radix | Base UI |
|---|---|
| `data-[state=checked]` | `data-checked` |
| `data-[state=unchecked]` | `data-unchecked` |
| `data-[state=indeterminate]` | `data-indeterminate` |
| `data-[state=open]` | `data-open` |
| `data-[state=closed]` | `data-closed` |
| estado abierto del disparador del tooltip | `data-popup-open` |
| entrada y salida | `data-starting-style`, `data-ending-style` |

`data-checked` y `data-unchecked` son dos atributos de presencia independientes, no un
atributo con valor. El estado apagado se estiliza con `data-unchecked:`.

No existe `asChild` ni `Slot`. La composición va por una prop `render`, que acepta un
elemento o una función de `(props, state)`.

### 6.4 Tabla por átomo

| Átomo | Primitiva | Trampa principal |
|---|---|---|
| Button | `@base-ui/react/button` | Impone `role="button"`, así que nunca envuelve un enlace. `type="submit"` va explícito: no hereda el valor nativo dentro de un formulario. Emite solo `data-disabled` |
| Input | `@base-ui/react/input` | Solo gana atributos de validación dentro de `Field` |
| Switch | `@base-ui/react/switch` | `Thumb` no tiene estilos de entrada ni salida, así que el knob se anima con transición sobre `data-checked:translate-x-*`. Renderiza un segundo `<input type="hidden">` con `uncheckedValue` |
| Checkbox | `@base-ui/react/checkbox` | Solo el `Indicator` lleva `data-starting-style`. `indeterminate` es prop booleana, no `checked="mixed"` |
| RadioGroup | `@base-ui/react/radio` y `/radio-group` | `RadioGroup` es componente desnudo, no `RadioGroup.Root`. `value` es obligatorio en `Radio.Root` y es genérico. El grupo emite solo `data-disabled` |
| Badge | ninguna | `<span>` con variantes de cva. Conserva subruta propia para que la guarda de directivas y el presupuesto se midan por archivo |
| Tooltip | `@base-ui/react/tooltip` | Ver §6.5 |
| Label | ninguna | `<label>` con `cn()`. No importa Base UI. Ver §6.6 |

### 6.5 Tooltip, invertido respecto a Radix

- **El `Portal` es obligatorio.** `Tooltip.Positioner` lanza
  `Base UI: <Tooltip.Portal> is missing.` si falta. El átomo lo renderiza siempre por
  dentro y expone `container` y `keepMounted`.
- **El `Provider` es opcional.** Su contexto vale `undefined` y no lanza nada.
  Omitirlo solo pierde el agrupamiento de retardos.
- **Los retardos viven en el `Trigger`**, no en el `Root`. `delay` 600 ms,
  `closeDelay` 0 ms. No existe `skipDelayDuration`.
- **Base UI no cablea el vínculo ARIA de nombre ni de descripción.** No pone
  `role="tooltip"` en el popup ni `aria-describedby` en el disparador. Sí cablea el
  resto: `role="presentation"` en el `Positioner`, `tabindex="-1"` en el popup, el
  `id` del disparador, `data-popup-open` y el cierre con Escape. La documentación
  oficial prescribe la compensación: el disparador lleva `aria-label` que coincide con
  el contenido. El átomo exige ese nombre accesible y trata el contenido del tooltip
  como duplicado visual, nunca como única fuente de información crítica.
- **Desactivado en dispositivos táctiles.** Las notas informativas van a Popover con
  `openOnHover`.
- Presupuesto: 34.3 KB gzip, contra 1.9 a 9.5 KB del resto. Por eso subruta propia.

### 6.6 Field cablea lo que Radix no

Dentro de `Field.Root`, Base UI genera el `id` con `useId`, pone `htmlFor` en
`Field.Label`, `aria-labelledby` en el control, agrega y deduplica `aria-describedby`
desde `Field.Description` y `Field.Error`, y pone `aria-invalid` al fallar.

**Excelsior tiene prohibido reimplementar eso**, y prohibido pasar `id` propios.

El Label de `base-nova` es un `<label>` con `cn()` y no importa Base UI. Sirve para
controles fuera de `Field.Root`, y ahí va documentado como no cableado. Dentro de
`Field`, la etiqueta es `Field.Label`.

Switch, Checkbox y Radio se etiquetan anidando el control dentro de `Field.Label`.
Para grupos, cada opción va en `Field.Item` y la etiqueta del grupo en
`Fieldset.Legend`.

Los atributos de validación aparecen **solo** dentro de `Field.Root`. Fuera, un átomo
emite apenas `data-disabled` más su estado de marcado. Toda variante que dependa de
ellos va documentada como dependiente de Field.

### 6.7 Formularios

El envío nativo funciona sin adaptador: Switch, Checkbox y Radio renderizan un
`<input>` oculto real. Los átomos exponen `name`, `value`, `uncheckedValue`, `form` e
`inputRef`.

Todo átomo reenvía su `ref` al control de Base UI, usando `inputRef` en Switch,
Checkbox, Radio y RadioGroup. Sin eso, el enfoque al primer inválido de
react-hook-form deja de funcionar. El patrón documentado es `<Controller>`, con
`fieldState` mapeado a `invalid`, `touched` y `dirty` de `Field.Root`, y `field` al
`value`, `onBlur`, `onValueChange` y `ref`. El `onChange` de react-hook-form se enlaza
a `onValueChange`.

### 6.8 Componentes heredados

`Material`, `Avatar` e `Icon` vienen del Excelsior actual, no del registry. Quedan
fuera del procedimiento de §6.1 y de las invariantes de §6.2. Entran al mapa de
`exports` y a la tabla de directivas, los tres sin directiva.

`Card` sí se siembra, con la API compuesta de `base-nova`: `Card`, `CardHeader`,
`CardTitle`, `CardDescription`, `CardAction`, `CardContent` y `CardFooter`. El `Card`
que existe hoy en Dash es un esbozo de dos props que no se usa; lo que Dash consume de
verdad es el compuesto de shadcn.

**Material se envía como utilidades, y el componente es azúcar encima.** Dash ya lo
resolvió así y su forma es la correcta: los materiales viven como clases de utilidad
en la capa de tokens, con su `backdrop-filter`, y se consumen dentro de una cadena de
`cva`.

```css
@utility bg-topaz-6dp {
  background: var(--topaz-6dp);
  backdrop-filter: blur(30px);
}
```

```tsx
variant: { default: 'bg-topaz-6dp text-popover-foreground' }
```

Un componente `<Material kind="topaz" elevation={6}>` no compone: no entra en una
variante de `cva`. La utilidad sí, y es lo que un producto necesita. `Material` se
conserva como envoltorio de conveniencia sobre esas mismas clases, porque el sitio ya
lo usa en nueve lugares, pero la primitiva es la utilidad.

**Badge pierde su prop `color`.** Hoy escribe el color en un `style` en línea, lo que
la guarda 9 de §9.3 prohíbe. Se reemplaza por variantes de cva sobre tokens
semánticos: `tone` con valores de marca, no una cadena de color libre.

Cuatro de los seis componentes actuales importan su CSS desde el `.tsx`. Ese patrón se
elimina, no se porta: bunchee no emite `.css` para un CSS importado desde un
componente, sino una inyección `__insertCSS()` que no hace nada cuando `document` es
indefinido, y que desaparece del bundle del consumidor. Criterio de aceptación:
`grep -r 'import ".*\.css"' src/**/*.tsx` no devuelve nada.

### 6.9 Forma canónica de un archivo de átomo

```tsx
// packages/excelsior/src/atoms/button/button.tsx
import { Button as BaseButton } from '@base-ui/react/button'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from 'cn'

const buttonVariants = cva('<cadena base de base-nova, re-tokenizada>', {
  variants: { variant: { /* … */ }, size: { /* … */ } },
  defaultVariants: { variant: 'default', size: 'default' },
})

export interface ButtonProps
  extends React.ComponentProps<typeof BaseButton>,
          VariantProps<typeof buttonVariants> {}

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return (
    <BaseButton
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}
```

Exportación nombrada siempre. `export default` prohibido. `data-slot` sin prefijo,
para que los selectores sembrados sobrevivan. El prefijo `.ex-` queda reservado solo
para clases CSS escritas a mano en `styles/`.

---

## 7. Scaffold

### 7.1 Dos capas que no se mezclan

La de abajo es el motor de acople, y es dockview. La de arriba es la capa de partes
con nombre, que en VS Code vive en `vs/workbench/browser/layout.ts` y dockview no trae.

```tsx
<Scaffold layout={layout} onLayoutChange={save} panels={registry}>
  <Scaffold.TitleBar />
  <Scaffold.ActivityBar />
  <Scaffold.Side edge="left" />
  <Scaffold.Dock />          {/* o <Scaffold.Main />, excluyentes */}
  <Scaffold.Side edge="right" />
  <Scaffold.Bottom />
  <Scaffold.StatusBar />
</Scaffold>
```

Las partes son opcionales: panel único y panel doble son qué huecos se llenan, no un
modo ni un segundo motor. Cada parte se asigna su propia `grid-area`, que sobrevive al
renderizado condicional. `Scaffold.Main` es el centro sin acople, para la app de
administración con navegación colapsable, y es excluyente con `Scaffold.Dock`.

**Dónde hay anidamiento y dónde no.** Dentro de `Scaffold.Dock` el anidamiento es
arbitrario: la grilla de dockview divide cualquier grupo sin límite de profundidad, y
el sobre de §7.4 lo serializa entero. Fuera del Dock no hay anidamiento: las demás
partes son celdas de la grilla y alojan contenido, no paneles acoplables.

**La celda del dock necesita altura definida.** Es la falla más reportada de dockview:
sin altura resuelta el elemento mide cero píxeles y la página queda en blanco con la
consola limpia. La fila del dock va como pista definida o `minmax(0, 1fr)`, con
`min-height: 0` en la celda y en todo ancestro flex o grid hasta la raíz.

### 7.2 Quién es dueño de los bordes

dockview libre ya acopla grupos a los bordes con `addEdgeGroup` y los serializa en
`edgeGroups`, lo que pisa a `Scaffold.Side` y `Scaffold.Bottom`.

**Se elige un solo dueño: la capa de partes.** Los grupos de borde quedan prohibidos
dentro del Dock, se bloquea soltar en el borde, y un test afirma que
`toJSON().edgeGroups` sigue vacío. Con los dos modelos vivos, arrastrar un panel al
borde crea un grupo que duplica la parte y se redimensiona por su cuenta.

### 7.2b El redimensionado de las partes lo implementa Excelsior

Al prohibir los grupos de borde, la capa de partes se queda sin las sashes de
dockview. El redimensionado entre `Scaffold.Side`, `Scaffold.Dock` y `Scaffold.Bottom`
es código de Excelsior, no una propiedad heredada del motor.

`Scaffold.Resizer` es un componente interno entre dos partes adyacentes. Escribe sobre
la pista de la grilla, expone `role="separator"` con `aria-valuenow`, responde a
puntero y a teclado, y respeta `minSize` y `maxSize`. Las partes se especifican como
pares controlado y no controlado, a la manera de React: `collapsed` con
`defaultCollapsed` y `onCollapsedChange`, `size` con `defaultSize` y `onSizeChange`.

### 7.3 Ciclo de vida y estado

- **La api vive en una `ref` reasignada en cada `onReady`.** Nunca en alcance de
  módulo, nunca en un store, nunca puesta una sola vez. Bajo `StrictMode`, `onReady`
  dispara dos veces con dos instancias distintas, y `addPanel` sobre la primera, ya
  desechada, tiene éxito en silencio mientras la api viva reporta un panel. Toda
  devolución de llamada verifica `apiRef.current === e.api` antes de actuar.
- **`layout` es semilla, no prop controlada.** Se lee una vez por instancia de api. Un
  objeto nuevo en un render posterior no restaura de nuevo.
- **`onLayoutChange` es propio, con rebote y guarda.** Suscribirse crudo a
  `onDidLayoutChange` hace que el guardado dispare durante la restauración y durante la
  reversión ante error.
- **El registro de paneles va por `ref`.** dockview captura `components` al montar y
  nunca lo refresca, así que un objeto literal en línea congela el registro de por vida.
- **Cada panel se envuelve** en frontera de error y `Suspense`. Todos comparten un
  mismo subárbol de React por los portales, así que uno que lance derriba el resto.

### 7.4 El sobre de layout

`SerializedDockview` no sabe nada de la capa de partes. Restaurar solo el dock deja
media pantalla en su estado por defecto.

```ts
{ schema: 1, parts: { sideStart: { size, collapsed }, … }, dock?: SerializedDockview }
```

**Algoritmo de restauración, normativo.** El Scaffold exporta `SCAFFOLD_SCHEMA = 1` y
aplica esto una vez por instancia de api:

1. Sin sobre persistido, `seedDefaults(e.api)`.
2. Si `raw.schema === SCAFFOLD_SCHEMA`, se usa tal cual.
3. Si no, y hay `migrateLayout`, se lo llama envuelto en `try/catch`. Una excepción se
   trata igual que un `null`.
4. Un `null` descarta el sobre y cae a `seedDefaults`, notificando por `onLayoutError`.

Cualquier excepción durante la deserialización queda atrapada dentro de dockview, así
que el descarte del layout ilegible es explícito.

### 7.5 Superficie imperativa

Sin ella no hay atajo de teclado que abra un panel ni paleta de comandos. Se publica
`useScaffold()` por contexto, y el mismo objeto por `ref`.

### 7.6 Puente de tema

La hoja de dockview define 113 propiedades `--dv-*` y consume 103, contra unas 24 en su
página de tematizado. Un mapeo escrito desde la documentación pierde variables.

El mapeo se **genera** desde el `dockview.css` fijado, acotado a las funcionales, con
un test que difiere los nombres definidos por la hoja instalada contra el mapeo y falla
al actualizar. La clase de tema de Excelsior **es** la clase de tema de dockview. Los
ajustes sin equivalente en CSS viajan en un objeto `DockviewTheme` exportado.

### 7.7 Lo que dockview libre no da

Estas llamadas advierten y no hacen nada: `autoHideEdgeGroups`, `dockToEdgeGroups`,
`pinEdgeGroup`, `peekEdgeGroup`, `keyboardNavigation`, `layoutHistory`, `pinnedTabs`,
`smartGuides`, `dndCompass`, `multiRowTabs`, `getTabContextMenuItems`.

En consecuencia, el colapso lo implementa §7.2b, cualquier menú de pestaña es una
entrada de `tabComponents`, y la navegación entre grupos por teclado es trabajo de
Excelsior, porque lo libre solo trae el recorrido dentro de una tira de pestañas.

Presupuesto de `./scaffold`: unos 90 KB gzip de JavaScript más 12 KB de CSS. Es piso.

---

## 8. ShaderSurface

**El paquete nunca envía ni importa un archivo `.wgsl`.** Los imports tipados de WGSL
exigen un cargador que configura el consumidor, y solo existen para Vite y webpack. Un
consumidor en rspack, Parcel o esbuild no tiene configuración posible. El WGSL vive
como plantilla literal en un `.ts`.

**Detección en cuatro compuertas**, porque vgpu no exporta ningún ayudante:

1. `typeof navigator !== 'undefined' && !!navigator.gpu`, síncrona.
2. `await navigator.gpu.requestAdapter()` devolviendo `null`, en `try/catch` porque
   algunas vistas web embebidas lanzan aquí.
3. `try/catch` alrededor de `init()`, tratando `VGPU-RING1-UNSUPPORTED` como no
   soportado.
4. Un `catch` general, obligatorio: el núcleo hace `globalThis.navigator` y la cadena
   opcional protege `.gpu` pero no `navigator`, así que un entorno sin `navigator`
   lanza un `TypeError` crudo que un `catch` por tipo dejaría escapar.

**Pérdida de dispositivo.** Se escucha el asa cruda `gpu.gpu.lost`, porque vgpu no
expone API. Al perderse: detener el bucle, desechar, pasar al respaldo. No se
reintenta, porque las escrituras posteriores a la pérdida se descartan en silencio.

**El respaldo es diseño de primera, no un marcador degradado.** `forceFallback` existe
para poder verlo y probarlo. Ningún átomo ni parte del Scaffold importa este módulo.
Presupuesto: unos 40 KB gzip.

---

## 9. Pruebas y guardas

### 9.1 Tres carriles

| Carril | Cuándo | Qué corre |
|---|---|---|
| 1 | Cada push, meta bajo 90 s | Vitest, lint de accesibilidad en jsdom, reglas de color, paridad de temas |
| 2 | Cada pull request | Matriz de instalación, visual, accesibilidad en navegador, arrastre, redimensionado de partes por puntero y teclado, anidamiento profundo con ida y vuelta de serialización |
| 3 | Antes de publicar | `publint`, `attw --pack`, presupuestos de tamaño, aislamiento de subrutas |

### 9.2 Lo que se prueba de verdad

El nivel de comportamiento cubre invariantes de Excelsior, no la semántica de las
primitivas. Volver a afirmar lo que Base UI garantiza queda fuera de alcance. Entra: el
contrato de fusión de clases, el reenvío de `ref`, el mapa de variantes de cva contra
las clases que produce, y el cableado de Field.

En jsdom, `axe` devuelve el contraste como `incomplete`, jamás como `violations`,
porque jsdom no implementa el lienzo. Ese nivel se declara lint de nombre, rol y
atributos. El contraste real se mide en el carril de navegador.

Desarrollo guiado por pruebas donde hay contrato expresable: mapa de variantes,
reenvío de `ref`, cableado de Field y sobre de layout se escriben primero y se ven
fallar. Para lo visual no hay test rojo que exprese «el anillo se lee azul de marca a
3:1», y pretenderlo hace que la disciplina se abandone en silencio. Eso lo cubren
regresión visual y la guarda de contraste.

dockview tiene tres implementaciones de arrastre, elegidas por `dndStrategy`. La suite
se parametriza sobre `pointer` y `html5`.

El oscuro de Excelsior es una clase, no `prefers-color-scheme`, así que la matriz
visual se parametriza sobre un parámetro de URL que alterna la clase en `<html>`, nunca
sobre `colorScheme` de Playwright.

Ninguna línea base visual se genera antes de que exista el trabajo en contenedor Linux
fijado. El desarrollo es en Windows y toda línea base anterior es descartable.

### 9.3 Guardas de empaquetado

Cada falla que la verificación encontró es silenciosa, así que solo una afirmación
sobre la salida las atrapa.

| # | Afirmación sobre la salida |
|---|---|
| 1 | `'use client'` presente en Checkbox, Label, RadioGroup, Switch, Tooltip, Field, Scaffold y GPU; ausente en Button, Badge, Input, Material, Avatar e Icon. En CJS la directiva es la **segunda** línea del prólogo, después de `"use strict"` |
| 2 | Una utilidad que solo existe en la librería aparece en el CSS compilado del consumidor |
| 3 | Ninguna propiedad de Excelsior queda sin capa: el nivel dos cae en `@layer theme` y el nivel uno en `@layer base` |
| 4 | El `@source` sobrevive dentro de `dist/` |
| 5 | Ningún `.tsx` importa un `.css` |
| 6 | Nada alcanzable desde una entrada de átomo menciona `dockview` ni `vgpu` |
| 7 | Ningún `.d.ts` de átomo menciona `dockview` ni `vgpu` |
| 8 | `npm ls @base-ui/react` resuelve una sola copia en el fixture de consumo |
| 9 | Ningún componente escribe color literal: `stylelint` sobre el CSS, valores arbitrarios en `.tsx`, y estilos en línea |
| 10 | El tarball empaquetado no declara campo `imports` y `dist/` no contiene ningún especificador `#` |
| 11 | El CSS compilado del consumidor contiene `:where([data-checked]` y no un `&[data-checked]` desnudo para los átomos sembrados, o sea que la vendorización de §5.3 llegó |

Cada guarda es un archivo en `packages/excelsior/scripts/guards/`, exporta
`run(targetDir)` y sale distinto de cero al fallar. `run-all.mjs` las corre dos veces:
contra `dist/`, donde deben pasar, y contra `fixtures/bad/<guarda>/`, donde cada una
debe fallar la suya. El runner falla si una guarda pasa contra su fixture malo. Una
guarda entregada sola nace en verde y nadie descubre nunca que no funciona.

### 9.4 Matriz de instalación

Dos apps no prueban neutralidad. Cada fixture instala **el mismo tarball** producido
por `npm pack`, nunca un alias ni un import de fuente, y afirma solo lo que ese
entorno puede afirmar. Las tres disposiciones de `node_modules` van cubiertas, porque
la izada es la que producía cero utilidades en silencio.

`apps/lab` en Vite es el banco de trabajo, con una ruta por componente y el patio del
Scaffold. Consume por workspace con enlace simbólico, y la segunda copia de React y
Base UI se neutraliza de forma explícita con
`resolve.dedupe: ['react','react-dom','@base-ui/react']`.

### 9.5 Desarrollo contra el sitio

`npm link` y `npm i file:../excelsior` crean un enlace simbólico, y con eso una segunda
copia de React y de Base UI, cuyos síntomas parecen errores de Excelsior. El camino de
verdad antes de cada fusión es `npm run build && npm pack` y luego instalar el tarball,
que se copia en vez de enlazarse.

---

## 10. Orden de construcción

Una sola versión publicada, `1.0.0`. El orden interno es obligatorio y no agrega
tiempo: es el mismo trabajo en la secuencia donde los errores salen baratos.

1. **Tokens.** Todas las correcciones de §4.3, la variante oscura, la regla de colisión
   y la regla de radio de §4.4. Nada de esto puede moverse después, porque cada átomo
   sembrado se re-tokeniza contra esta capa.
2. **Decisiones que tocan todos los archivos**, aplicadas de una pasada.
   a. Nombres y exportaciones sin prefijo, coincidiendo con la semilla. Exportación
   nombrada, `export default` prohibido, `data-slot` sin prefijo.
   b. `.ex-` reservado para CSS escrito a mano.
   c. `ExcelsiorProvider` opcional, con valores por defecto que funcionen, para que
   ningún átomo lo exija. Ver §3.5.
3. **Cascarón publicado.** Repo con la forma de §0, autenticación de GitHub Packages,
   mapa de exports, build de bunchee, las once guardas con sus fixtures, la matriz de
   instalación, y un paquete cuyo único export es un Button que renderiza un `div` con
   el molde de §6.9.
4. **Los tres heredados y Badge.** Button, Material, Avatar y Badge, migrados sin su
   import de CSS.
5. **Migrar el sitio y borrar `src/excelsior`, en el mismo pull request.** Desde acá,
   toda garantía de empaquetado deja de ser teoría.
6. **Los átomos restantes**, uno por uno: Input, Switch, Checkbox, RadioGroup, Field,
   Tooltip, Label.
7. **`apps/lab` con su arnés de temas**, antes de cualquier línea base visual o suite de
   arrastre.
8. **Scaffold.**
9. **ShaderSurface.**

### 10.1 Definición de terminado

**Un átomo está terminado cuando:** su archivo sigue la forma de §6.9; su fila de la
tabla de directivas pasa la guarda 1 contra `dist/` y falla contra su fixture malo;
tiene test de mapa de variantes contra clases y test de reenvío de `ref`, escritos
antes del componente; tiene ruta en `apps/lab` en claro y en oscuro; y pasa el nivel de
accesibilidad de navegador con área táctil y anillo de foco medidos.

**El paquete está terminado cuando:** las once guardas pasan en las dos direcciones;
`publint` y `attw --pack` salen limpios; la matriz de instalación pasa en las tres
disposiciones; y el sitio corre contra el tarball sin diferencias visuales.

---

### 10.2 Lo que pide el segundo consumidor

Dash es el consumidor real más grande y su superficie define el trabajo que sigue a los
átomos. Hoy importa veinte primitivas de Radix sueltas, fija `style: "new-york"`, que
es el estilo viejo, y lleva su propio `excelsior/` con carpetas `atoms`, `molecules` y
`organisms`.

Lo que Dash usa y Excelsior todavía no tiene: menú desplegable, barra de menú, menú de
navegación, select, diálogo, popover, pestañas, acordeón, separador, área de
desplazamiento, deslizador, progreso, tarjeta flotante, colapsable y tabla. Ese es el
contenido del plan que sigue a este, y el orden lo dicta lo que Dash importa más.

Migrar Dash es trabajo aparte del de migrar el sitio: cambia de familia de primitivas y
de estilo, no solo de origen de importación.

---

## 11. Puntos abiertos

Los tres que bloqueaban el paso 2 quedaron cerrados: las cadenas van por prop con valor
por defecto en inglés (§3.5), el provider existe con dos trabajos (§3.5), y derecha a
izquierda es no objetivo (§3.6). Lo que sigue abierto no bloquea el arranque.

| # | Abierto | Veredicto |
|---|---|---|
| 1 | **Escala de índice de apilamiento** | **Bloquea el paso 8.** El contenedor de portales ya tiene dueño en §3.5; falta la escala de `z-index` para que tooltip, popover y ventana emergente no se pisen |
| 2 | **Skill instalable de Claude** | Entregable comprometido, diseño diferido. Documenta convenciones, tokens y API para agentes que trabajen en apps consumidoras. Es la respuesta al costo aceptado en §2.2. Referencia: el skill oficial de shadcn se instala con `npx skills add shadcn/ui` |
| 3 | **Documentación por componente** | Tabla de props, guía de migración y registro de cambios |
| 4 | **Estados de formulario** | Error, texto de ayuda, marca de obligatorio, deshabilitado contra solo lectura |
| 5 | **Estado de carga del botón** | Con `aria-busy` y ranuras de icono |
| 6 | **Subconjunto del font de iconos** | El paquete llevaría 145 glifos y el sitio usa cero. Las primitivas sembradas necesitan unos catorce |
| 7 | **Espejo de tokens en JavaScript** | `tokens/index.ts` existe hoy, no tiene consumidores y ya diverge del CSS. Generarlo o borrarlo |
| 8 | **Política de renombres y deprecación de tokens** | La forma en dos niveles vuelve pública cada propiedad cruda |
