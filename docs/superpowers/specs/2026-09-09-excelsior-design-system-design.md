# Excelsior — Sistema de diseño de Accentio Studios

**Estado:** diseño aprobado, pendiente de plan de implementación.
**Fecha:** 2026-09-09.
**Alcance:** extraer Excelsior a su propio repositorio y publicarlo como paquete
versionado, con ocho átomos, un Scaffold de paneles tipo VS Code y una superficie
de shaders.

Este documento es normativo. Todo dato técnico que contiene fue verificado contra
documentación oficial, metadatos de npm o el código publicado. Lo que no se pudo
verificar aparece marcado como tal.

---

## 1. Qué es y qué no es

Excelsior es el sistema de diseño de Accentio Studios. Hoy vive dentro del sitio,
en `src/excelsior`, como seis componentes en CSS plano con clases `.ex-btn--brand`,
sin dependencias externas, sobre una capa de tokens derivada del manual de marca.

El objetivo es sacarlo a un repositorio propio y publicarlo como paquete, para que
lo consuman el sitio y el resto de los productos de Accentio.

**Objetivos.**

- Un paquete `@accentio/excelsior` versionado, instalable en cualquier proyecto
  React 19.
- Ocho átomos sembrados de shadcn sobre primitivas de Base UI.
- Un Scaffold que reproduce el comportamiento de paneles de VS Code.
- Una superficie de shaders aislada, con degradación obligatoria.
- Metodología atomic design como vocabulario de documentación.

**No objetivos, declarados para que nadie los reabra.**

- Excelsior no publica preset de Tailwind, ni `@plugin`, ni `@config`. La capa de
  tokens se expresa entera con `@theme`, `@utility` y `@custom-variant`.
- Excelsior no monta un registry de shadcn. Se distribuye como paquete, no como
  fuente copiable.
- Excelsior no gobierna el enrutamiento. El Scaffold no lee ni escribe la URL.
- Excelsior no soporta Tailwind v3, ni el CDN de juego, ni `@tailwindcss/browser`.
- Excelsior no soporta React 18. Ver §3.4.

---

## 2. Decisiones cerradas

Cada fila es una decisión tomada, con la razón que la sostiene. Reabrir una exige
un dato nuevo, no una preferencia.

| Decisión | Elegido | Razón |
|---|---|---|
| Ubicación | Repositorio propio, privado | Separación real del sitio; el paquete se publica desde ahí |
| Distribución | Paquete npm versionado en GitHub Packages | Cuatro apps de Accentio comparten el sistema; con fuente copiada derivan en meses |
| Versión inicial | `1.0.0`, una sola entrega | Decisión del dueño. El orden de construcción de §10 se respeta igual |
| Motor de estilos | Tailwind CSS v4 | Ya es dependencia de facto de shadcn y corre en cualquier proyecto React |
| Variantes | `class-variance-authority` | shadcn no lo abandonó: Button y Badge de la familia base lo siguen importando |
| Fusión de clases | Paquete `cn` ^0.2.6 | Los componentes sembrados hacen `import { cn } from "cn"`. El `cn` actual de Excelsior es un juntador de cuatro líneas sin resolución de conflictos, y no puede sostenerlos |
| Primitivas | `@base-ui/react` ^1.8.0 | Base por defecto de shadcn desde 2026-07-02 |
| Semilla | shadcn puro, estilo `base-nova` | Es el preset que resuelve `npx shadcn init -d` |
| Empaquetador | bunchee | Único verificado que preserva `'use client'` por frontera |
| Motor del Scaffold | `dockview-react` 8.2.0 | Es el código de VS Code porteado, con atribución en su fuente |
| Shaders | `vgpu`, fijado en 0.4.1 | Pre-1.0 con minors rompientes cada dos a cuatro semanas |
| React | Solo 19 | Ver §3.4 |

### 2.1 Corrección de registro

Una versión anterior de este diseño justificaba usar Radix diciendo que Base UI
seguía en `1.0.0-rc.0`. Ese dato era falso y venía de consultar un paquete
obsoleto. `@base-ui-components/react` está deprecado en npm con el mensaje
«Package was renamed to @base-ui/react» y congelado en `1.0.0-rc.0`. El paquete
vigente es `@base-ui/react` y va por `1.8.0`.

---

## 3. Arquitectura del paquete

### 3.1 Un paquete, exports por componente

Un solo paquete con subrutas por componente. El barril único queda prohibido.

La razón no es el tamaño. Se midió: importar `Switch` del barril raíz de Base UI
pesa 6082 bytes gzip contra 6095 de la subruta, o sea que el barril poda igual de
bien. La razón es la frontera de cliente. Base UI pone `'use client'` solo en los
módulos hoja, 388 de 796 archivos `.mjs`, y sus barriles intermedios no llevan
directiva. Un barril raíz en Excelsior arrastraría las cinco fronteras de cliente
a todo consumidor, incluidos los que solo quieren un botón.

```
@accentio/excelsior/button        @accentio/excelsior/scaffold
@accentio/excelsior/input         @accentio/excelsior/gpu
@accentio/excelsior/switch        @accentio/excelsior/styles.css
@accentio/excelsior/checkbox      @accentio/excelsior/theme.css
@accentio/excelsior/radio-group   @accentio/excelsior/scaffold.css
@accentio/excelsior/badge         @accentio/excelsior/package.json
@accentio/excelsior/tooltip
@accentio/excelsior/label
```

Exportar `./package.json` es obligatorio: lo necesitan la resolución de `@source`
de Tailwind v4 y la introspección de los empaquetadores. Base UI lo hace por lo
mismo.

Las entradas de CSS se declaran como cadenas simples, nunca como objetos
condicionales. Tailwind resuelve los `@import` de CSS por el campo `exports` usando
la condición `style`; si una entrada pasa a objeto sin esa condición, falla con
`"./theme.css" is not exported under the condition "style"`.

### 3.2 Contrato del `package.json`

```jsonc
{
  "name": "@accentio/excelsior",
  "version": "1.0.0",
  "sideEffects": ["*.css", "**/*.css"],
  "peerDependencies": {
    "react": "^19",
    "react-dom": "^19",
    "@base-ui/react": "^1.8.0",
    "dockview-react": "8.2.0",
    "vgpu": "0.4.1"
  },
  "peerDependenciesMeta": {
    "dockview-react": { "optional": true },
    "vgpu": { "optional": true }
  },
  "dependencies": {
    "cn": "^0.2.6",
    "class-variance-authority": "^0.7.1"
  }
}
```

Reglas que van escritas, no supuestas.

- **`sideEffects` va en forma de arreglo, nunca `false`.** Base UI puede declarar
  `false` porque envía cero hojas de estilo; Excelsior envía CSS. Con `false`, el
  empaquetador del consumidor descarta la hoja.
- **`@base-ui/react` va en peers, jamás en dependencias.** Una segunda copia física
  rompe el cableado de `Field` hacia su control sin lanzar nada y sin advertencia:
  el `label[for]` deja de coincidir con el `id` del control. El síntoma es una
  regresión de accesibilidad que pasa cualquier revisión visual. Va también en
  `devDependencies` para compilar y tipar.
- **No redeclarar `date-fns`, `@date-fns/tz` ni `@types/react` como peers.** Base UI
  los marca opcionales y ninguno es alcanzable desde los ocho átomos. Existen solo
  por sus adaptadores de fecha.
- **`engines` describe al consumidor, no al build.** El piso de Node de bunchee es
  una propiedad de la herramienta y no puede viajar en el manifiesto publicado, o
  npm se lo aplica a quien solo renderiza un botón en el navegador.

### 3.3 Compilación

bunchee, con `package.json#exports` como única fuente de verdad de las entradas.

Toda herramienta que fusiona módulos borra `'use client'`: se verificó en esbuild,
tsdown, Vite en modo librería, rslib y rollup. Compilan limpio, salen con código 0
y la falla aparece después, en el consumidor, como `TypeError: c.useState is not a
function` durante el prerenderizado.

- Salida **dual ESM y CJS**. Base UI mismo es CJS primero, así que un consumidor CJS
  es un camino soportado. La excepción es `./gpu`: vgpu es solo ESM, sin condición
  `require`, así que esa subruta también lo es.
- Nada de modo empaquetado. Cambiar de herramienta obliga a re-verificar la salida
  de directivas.
- La directiva va como primera cosa del archivo, encima de los imports, con comillas
  simples o dobles y nunca plantilla. Prohibidos los banners y los encabezados de
  licencia por archivo, que la desplazan.
- Salida sin minificar. Si algún día se minifica, el minificador debe conservar
  directivas (`compress.directives: false` en terser).
- El paquete publica solo `dist` compilado. `exports` nunca apunta a `.ts` o `.tsx`,
  y al consumidor jamás se le pide `transpilePackages`.
- `vgpu`, `dockview-react` y todo `@vgpu/*` van marcados como externos y nunca se
  incorporan, para que el consumidor resuelva una sola copia.

**Qué archivo lleva `'use client'`.** Cinco sí, tres no:

| Lleva directiva | No lleva |
|---|---|
| Checkbox, Label, RadioGroup, Switch, Tooltip | Button, Badge, Input |

Los tres de la derecha quedan usables como Server Components, que es la mitad del
valor de la separación. Todo archivo de Excelsior que re-exporte una primitiva de
Base UI necesita su propia directiva, porque los barriles intermedios de Base UI no
la llevan y no confieren frontera.

### 3.4 Matriz de soporte

| Eje | Requisito |
|---|---|
| React | Solo 19, en `peerDependencies` |
| Tailwind CSS | v4, mínimo 4.1, recomendado 4.3.1 o superior |
| Integraciones | `@tailwindcss/postcss`, `@tailwindcss/cli`, `@tailwindcss/vite` |
| TypeScript | `moduleResolution` en `bundler`, `node16` o `nodenext` |
| Empaquetadores | Vite, webpack 5, rspack, Turbopack, React Router 7, Astro |

Sobre React 19: Base UI soporta `^17 || ^18 || ^19` y mantiene React 17 de forma
activa. La restricción es de Excelsior, no de Base UI, y viene de la semilla: los
componentes de shadcn son funciones planas sin `forwardRef`, con la `ref` llegando
por props. En React 18 eso instala y tipa sin quejarse, y devuelve una `ref` nula.
La restricción se documenta así, y no atribuida a Base UI.

---

## 4. Capa de tokens

El punto de partida es bueno. La capa actual ya implementa el contrato semántico
completo de shadcn: `--background`, `--foreground`, `--card`, `--popover`,
`--primary`, `--secondary`, `--muted`, `--accent`, `--destructive`, `--border`,
`--input`, `--ring`, `--chart-1` a `--chart-5`, `--sidebar-*` y `--radius`, con su
alcance `.dark`. Faltan tres, todos del sidebar.

### 4.1 Forma en dos niveles

Los tokens no van en un solo bloque `@theme`. Van en dos niveles.

El primero conserva las propiedades personalizadas actuales como declaraciones CSS
llanas sobre `:root` y `.dark`, tal como están hoy.

El segundo las mapea a los espacios de nombres de Tailwind con `@theme inline`.

```css
:root  { --primary: #3BAAE2; --border: #E4E0F5; }
.dark  { --primary: #89D4F0; --border: #262436; }

@theme inline {
  --color-primary: var(--primary);
  --color-border:  var(--border);
}
```

`inline` es obligatorio, no estético. Con él las utilidades compilan a la variable
cruda, no se emite variable duplicada, y sobrescribir la propiedad en un subárbol
re-tematiza sin recompilar. Eso es exactamente cómo funciona hoy el alcance `.dark`
de Excelsior. La documentación de Tailwind lo recomienda justo cuando una variable
de tema referencia a otra.

`@theme` a secas queda reservado para tokens de valor literal. Y ojo: `@theme` a
secas **poda** todo token que ninguna utilidad generada y ningún CSS del grafo
referencie. Para los tokens que la hoja escrita a mano necesita pero ninguna
utilidad menciona, va `@theme static`, que los emite sin condición.

### 4.2 La variante oscura

Nada conecta el alcance `.dark` de Excelsior con la variante `dark:` de Tailwind,
cuya definición nativa es `prefers-color-scheme`. La hoja debe declararla:

```css
@custom-variant dark (&:where(.dark, .dark *, [data-theme="dark"], [data-theme="dark"] *));
```

### 4.3 Correcciones obligatorias antes de sembrar un solo átomo

| Token | Problema | Corrección |
|---|---|---|
| `--muted` | En Excelsior es tinta de texto; en el vocabulario sembrado es superficie | `--muted-background` pasa a `--muted`; la tinta pasa a `--muted-ink` |
| `--border`, `--input` | En oscuro usan alpha, y la utilidad de Tailwind asume que el modificador `/NN` es la única fuente de transparencia | Resolverlos a su valor compuesto sobre el fondo, opacos |
| `--ring` | Idéntico en claro y oscuro; sobre el fondo lavanda da 1.53:1, o sea anillo invisible | Valor por tema: claro `#2E8AC0`, oscuro conserva `#89D4F0` |
| `--sidebar-primary`, `--sidebar-primary-foreground`, `--sidebar-ring` | Ausentes del contrato | Derivarlos de `--primary` y `--ring`, no inventarlos |
| Rampa tipográfica | Tailwind aparea tamaño y altura de línea con doble guion | Renombrar a `--text-h1` con su `--text-h1--line-height` |

Regla de colisión: la hoja de Excelsior solo **agrega** nombres a un espacio de
nombres de Tailwind, nunca redefine uno que Tailwind ya trae. Las rampas de marca
entran como `--color-brand-50` a `900`, jamás como `--color-blue-500`, que ya existe
en Tailwind con otro valor.

Regla de capas, con tres niveles: los tokens de rampa solo son legales dentro de las
definiciones de la capa semántica; los componentes solo leen tokens semánticos;
ningún componente escribe un color literal.

### 4.4 El radio no gobierna la geometría

Los estilos de la familia base fijan la escala de radios de Tailwind a mano:
`rounded-lg` en Button e Input, `rounded-full` en Switch, `rounded-[4px]` en
Checkbox. La única propiedad de radio referenciada en los ocho átomos es
`var(--radius-md)`, y solo en los tamaños `xs` y `sm` de Button.

Consecuencia práctica: `--radius-sm/md/lg/xl` no los define shadcn y caen a los
valores por defecto de Tailwind v4. Si Excelsior define su propio `--radius-md`,
los tamaños `xs` y `sm` de Button cambian de forma sin que nadie lo pida. Hacer el
radio token es una desviación deliberada que obliga a reescribir las cadenas de
clases copiadas, y va documentada como tal.

---

## 5. Contrato de CSS del consumidor

Esta sección es la que más fácil se rompe en silencio. Las tres fallas descritas
compilan con código 0 y sin advertencia.

### 5.1 Lo que escribe el consumidor

```css
@import "tailwindcss";
@import "@accentio/excelsior/theme.css";
@import "@accentio/excelsior/styles.css";
```

Tres líneas. **El consumidor nunca escribe un `@source` para Excelsior.**

El orden es normativo. Si los imports de Excelsior van antes de `tailwindcss`, los
tokens escapan de `@layer theme` y quedan sin capa, ganando precedencia de cascada
sobre las sobrescrituras del propio consumidor. Los dos órdenes compilan sin error,
así que la rotura es silenciosa y de cascada.

### 5.2 Por qué el `@source` viaja dentro del paquete

`@source` es un glob de sistema de archivos que se resuelve contra el directorio de
la hoja que lo escribe, no por resolución de Node. Con el paquete izado a un
`node_modules` padre, que es lo normal en cualquier monorepo, un `@source` escrito
por el consumidor produce **cero utilidades de Excelsior**, sale con código 0 y no
advierte nada.

La hoja del propio paquete abre con su glob autorreferencial:

```css
@source "../dist/**/*.{js,mjs}";
```

Verificado funcionando en las tres disposiciones de instalación, bajo el complemento
de PostCSS, la CLI y el complemento de Vite. El glob está acoplado a la relación en
disco entre `styles/` y `dist/`: si uno de los dos se mueve, el glob se mueve con él.

### 5.3 La carga útil que el paquete debe llevar

Como el consumidor instala un paquete compilado y nunca corre `npx shadcn init`,
Excelsior es dueño de todo el CSS que la CLI habría escrito.

**Los nueve `@custom-variant`.** `data-open`, `data-closed`, `data-checked`,
`data-unchecked`, `data-selected`, `data-disabled`, `data-active`,
`data-horizontal`, `data-vertical`. No son variantes nativas de Tailwind v4: viven
en `dist/tailwind.css` del paquete `shadcn`. Sin ellas, `data-checked:bg-primary`
en Switch, Checkbox y Radio, y `data-open:animate-in` en Tooltip, **compilan a nada,
sin error de build**, y los componentes se ven rotos. Se vendorizan o se importan
con `@import "shadcn/tailwind.css"`.

**Las animaciones de `tw-animate-css`** que usa Tooltip: `animate-in`, `animate-out`,
`fade-in-0`, `fade-out-0`, `zoom-in-95`, `zoom-out-95` y `slide-in-from-{top,bottom,left,right}-2`.

**Las reglas de `@layer base`:** `* { @apply border-border outline-ring/50 }` y
`body { @apply bg-background text-foreground }`.

### 5.4 Lo que desactiva Excelsior en silencio

Va como advertencia en la documentación de instalación.

- Un `@source not "../node_modules";` del consumidor, que es una medida de
  rendimiento documentada, mata todas las utilidades de Excelsior mientras las
  clases propias del consumidor siguen compilando. Las negaciones ganan sobre el
  `@source` del paquete.
- `@source "@accentio/excelsior";` con nombre de paquete desnudo no hace nada. No es
  error ni advertencia: el compilador guarda el patrón crudo y nunca corre
  resolución de Node.
- Un consumidor en Tailwind v3 no recibe nada, porque `@source` no existe ahí.

### 5.5 Fuentes e iconos

`styles.css` debe seguir siendo válida por sí sola, cargable con `<link>` o como
import de efecto lateral, fuera de cualquier grafo procesado por Tailwind.

Las `url()` relativas se reescriben contra el directorio de la hoja de entrada y
ninguna contra la ruta de salida, así que la CLI de Tailwind publica rutas como
`../../node_modules/...` y todo icono se ve como tofu. Corrección: las fuentes se
mudan junto al CSS copiado, en `styles/fonts/`, y los `@font-face` apuntan a
`./fonts/...`, para que una sola entrada de `files` cubra hoja y recursos.

La hoja de iconos actual abre con un selector global sin espacio de nombres,
`[class$="-icon"], [class*="-icon "]`, que fuerza `font-family` con `!important`.
Eso es aceptable dentro de una app propia y hostil dentro de un paquete: pisa
cualquier clase ajena que termine en `-icon`. Se reescribe con un gancho propio,
`.ex-icon`, aplicado por el componente `Icon`, y `.ex-<nombre>-icon:before` solo
para el glifo.

---

## 6. Los ocho átomos

### 6.1 Procedimiento de siembra

La semilla es **el JSON construido del registry**, en
`https://ui.shadcn.com/r/styles/base-nova/<nombre>.json`, campo `files[0].content`.

Queda prohibido copiar de `apps/v4/registry/bases/base/ui/*.tsx` en GitHub. Esas
fuentes escritas a mano usan nombres de clase semánticos (`cn-button`,
`cn-button-variant-default`) que solo resuelven contra `registry/styles/style-nova.css`,
así que copiarlas produce componentes sin estilo y sin error. La división no es
entre familias, es entre fuente escrita y fuente construida.

**Estilo fijado: `base-nova`, para toda la librería.** Es el preset por defecto.
Geometría: Button e Input en `h-8`, `rounded-lg`, `text-sm`, `px-2.5`, anillo
`ring-3` al `/50`; pista del Switch de 18.4 por 32 píxeles. Re-sembrar un solo
átomo desde otra variante queda prohibido: las variantes difieren en escala de
radios, altura de control, escala tipográfica y ancho de anillo, y `sera` además
cambia la estructura (Input subrayado, Button en mayúsculas).

**Procedencia registrada en el repo**, en un `SEED.md`: estilo `base-nova`,
capturado el 2026-09-09, `shadcn@4.21.0`, `@base-ui/react@1.8.0`, `cn@0.2.6`. El
registry se construye de forma continua y no lleva versión, así que re-sembrar
exige diferenciar contra esas URLs exactas.

**El campo `dependencies` del JSON por componente miente.** Dice `["cn"]` en los
ocho y omite `@base-ui/react` y `class-variance-authority` aunque los archivos los
importan. El conjunto real está en el ítem de estilo, en `/r/styles/base-nova/index.json`,
y se transcribe a mano.

**Checkbox necesita edición manual.** Su JSON trae
`import { IconPlaceholder } from "@/app/(create)/components/icon-placeholder"`, una
ruta interna del sitio de shadcn que no resuelve en ningún otro lado. La CLI la
sustituye; el servidor del registry no, y pasarle `?iconLibrary=lucide` devuelve
bytes idénticos. Se reemplaza por un SVG en línea, para que el paquete publicado no
cargue dependencia de iconos ni se la imponga al consumidor.

### 6.2 Invariantes que la re-tokenización no puede tocar

1. **El expansor de área táctil.** `after:absolute after:-inset-x-3 after:-inset-y-2`
   en Switch, Checkbox y Radio. Los controles miden `size-4`, o sea 16 píxeles, y ese
   pseudoelemento es lo único que los lleva sobre el piso de 24 píxeles del criterio
   de tamaño de objetivo de WCAG 2.2.
2. **El anillo de foco.** Todos los átomos traen `outline-none`, así que borrar el
   anillo deja al usuario de teclado sin ninguna señal. Se le cambia el color a un
   token de marca, nunca se elimina. El valor es por variante, no universal: se
   define como «lo que trae `base-nova`».
3. **Los ganchos de estado.** Renombrarlos mata el estado visual en silencio mientras
   el aria sigue correcto, así que nada lo detecta.

### 6.3 Base UI no es Radix

Traducción obligatoria de todo selector heredado. **En el paquete no existe el
atributo `data-state`**: un grep del literal devuelve cero coincidencias.

| Idioma Radix | Base UI |
|---|---|
| `data-[state=checked]` | `data-checked` |
| `data-[state=unchecked]` | `data-unchecked` |
| `data-[state=indeterminate]` | `data-indeterminate` |
| `data-[state=open]` | `data-open` |
| `data-[state=closed]` | `data-closed` |
| estado abierto del disparador del tooltip | `data-popup-open` |
| animación de entrada y salida | `data-starting-style`, `data-ending-style` |

`data-checked` y `data-unchecked` son dos atributos de presencia independientes, no
un atributo con valor. El estado apagado se estiliza con `data-unchecked:`, nunca
negando el encendido.

No existe `asChild` ni `Slot`. La composición va por una prop `render`, que acepta
un elemento o una función de `(props, state)`.

### 6.4 Tabla por átomo

| Átomo | Primitiva | Notas que van en la documentación |
|---|---|---|
| Button | `@base-ui/react/button` | Emite solo `data-disabled`. `type="submit"` debe ponerse explícito: no hereda el valor nativo dentro de un formulario. Nunca renderizar un enlace a través suyo, porque impone `role="button"` |
| Input | `@base-ui/react/input` | Se integra solo con `Field` y gana ahí sus seis atributos de validación |
| Switch | `@base-ui/react/switch` | Anatomía `Root` más `Thumb`. Los dos exponen el mismo conjunto de atributos y `Thumb` no tiene estilos de entrada ni salida, así que el knob se anima con transición sobre `data-checked:translate-x-*`. Renderiza un segundo `<input type="hidden">` cuando hay `uncheckedValue` y está apagado |
| Checkbox | `@base-ui/react/checkbox` | Solo el `Indicator` lleva `data-starting-style` y `data-ending-style`. `indeterminate` es prop booleana con `data-indeterminate:`, no `checked="mixed"` |
| Radio | `@base-ui/react/radio` y `/radio-group` | Dos subrutas. `RadioGroup` es componente desnudo, no `RadioGroup.Root`. `value` es obligatorio en `Radio.Root` y es genérico, así que el valor del grupo no se fuerza a cadena. El grupo emite solo `data-disabled` |
| Badge | ninguna | `<span>` con variantes de cva. No hay subruta `./badge` |
| Tooltip | `@base-ui/react/tooltip` | Ver §6.5 |
| Label | `Field.Label` | Ver §6.6 |

### 6.5 Tooltip, invertido respecto a Radix

- **El `Portal` es obligatorio.** `Tooltip.Positioner` lanza
  `Base UI: <Tooltip.Portal> is missing.` si falta. El átomo de Excelsior lo
  renderiza siempre por dentro, y expone sus props `container` y `keepMounted`.
- **El `Provider` es opcional.** Su contexto vale `undefined` por defecto y no lanza
  nada. Omitirlo solo pierde el agrupamiento de retardos. Se expone como
  re-exportación opcional y nunca se le exige al consumidor montarlo.
- **Los retardos viven en el `Trigger`**, no en el `Root`, que no tiene props de
  retardo. `delay` por defecto 600 ms, `closeDelay` 0 ms. No existe
  `skipDelayDuration` ni `delayDuration`.
- **Base UI no cablea accesibilidad aquí.** No pone `role="tooltip"` ni
  `aria-describedby`. El átomo de Excelsior exige nombre accesible en el disparador
  y trata el contenido del tooltip como duplicado visual, nunca como única fuente
  del nombre ni de información crítica.
- **Los tooltips están desactivados en dispositivos táctiles.** Las notas
  informativas y el texto de descripción se enrutan a Popover con `openOnHover`.
- Presupuesto: 34.3 KB gzip, contra 1.9 a 9.5 KB del resto. Por eso vive en su propia
  subruta.

### 6.6 Field cablea lo que Radix no

Dentro de `Field.Root`, Base UI genera el `id` del control con `useId`, pone
`htmlFor` en `Field.Label`, `aria-labelledby` en el control, agrega y deduplica
`aria-describedby` desde `Field.Description` y `Field.Error`, y pone `aria-invalid`
al fallar la validación.

**Excelsior tiene prohibido reimplementar cualquier parte de eso**, y prohibido
pasar `id` propios.

No existe primitiva `Label` ni subruta `@base-ui/react/label`. El átomo Label es una
re-exportación de `Field.Label`. Si sobrescribe su elemento por `render`, debe poner
`nativeLabel={false}` cuando el resultado no sea un `<label>`, o la asociación se
rompe en silencio.

Switch, Checkbox y Radio se etiquetan anidando el control dentro de `Field.Label`,
que es el patrón documentado. Para grupos, cada opción va en `Field.Item` y la
etiqueta del grupo en `Fieldset.Legend`.

Los atributos de validación (`data-valid`, `data-invalid`, `data-dirty`,
`data-touched`, `data-filled`, `data-focused`) aparecen **solo** dentro de
`Field.Root`. Fuera de él, un átomo emite apenas `data-disabled` más su estado de
marcado. Toda variante que dependa de esos selectores va documentada como
dependiente de Field.

### 6.7 Formularios

El envío nativo funciona sin adaptador: Switch, Checkbox y Radio renderizan cada uno
un `<input>` oculto real, así que `FormData` los recoge. Los átomos exponen `name`,
`value`, `uncheckedValue`, `form` e `inputRef`.

Todo átomo reenvía su `ref` al control de Base UI, usando `inputRef` en Switch,
Checkbox, Radio y RadioGroup. Sin eso, el enfoque al primer inválido de
react-hook-form deja de funcionar. El patrón documentado es `<Controller>`, con
`fieldState` mapeado a las props `invalid`, `touched` y `dirty` de `Field.Root`, y
`field` al `value`, `onBlur`, `onValueChange` y `ref` del control. El `onChange` de
react-hook-form se enlaza a `onValueChange`.

### 6.8 Componentes que ya existen

Cuatro de los seis actuales importan su CSS desde el `.tsx`. Ese patrón se elimina,
no se porta: bunchee no emite archivo `.css` para un CSS importado desde un
componente, sino una inyección `__insertCSS()` que no hace nada cuando `document`
es indefinido, y que además desaparece del bundle del consumidor. Un traslado
directo publicaría componentes sin estilo.

Criterio de aceptación: `grep -r 'import ".*\.css"' src/**/*.tsx` no devuelve nada.

`Material` (topaz, crystal, metal, con elevación en dp) no tiene equivalente en
shadcn y es propio de Excelsior. Se conserva tal cual, con su CSS mudado a la
carpeta copiada.

---

## 7. Scaffold

### 7.1 Dos capas que no se mezclan

La de abajo es el motor de acople, y es dockview. La de arriba es la capa de partes
con nombre, que en VS Code vive en `vs/workbench/browser/layout.ts` y dockview no
trae.

```tsx
<Scaffold layout={layout} onLayoutChange={save} panels={registry}>
  <Scaffold.TitleBar />
  <Scaffold.ActivityBar />
  <Scaffold.Side edge="start" />
  <Scaffold.Dock />          {/* o <Scaffold.Main />, excluyentes */}
  <Scaffold.Side edge="end" />
  <Scaffold.Bottom />
  <Scaffold.StatusBar />
</Scaffold>
```

Las partes son opcionales: panel único y panel doble son qué huecos se llenan, no un
modo ni un segundo motor. Cada parte se asigna su propia `grid-area`, que sobrevive
al renderizado condicional. `Scaffold.Main` existe para la app sin acople, un panel
de administración con navegación colapsable, y es excluyente con `Scaffold.Dock`.

**La celda del dock necesita altura definida.** Es la falla más reportada de
dockview: sin altura resuelta, el elemento mide cero píxeles y la página queda en
blanco con la consola limpia. La fila del dock va como pista definida o
`minmax(0, 1fr)`, con `min-height: 0` en la celda y en todo ancestro flex o grid
hasta la raíz.

### 7.2 Quién es dueño de los bordes

dockview libre ya acopla grupos a los bordes con `addEdgeGroup`, y los serializa en
`edgeGroups`. Eso pisa a `Scaffold.Side` y `Scaffold.Bottom`.

**Se elige un solo dueño: la capa de partes.** `Scaffold.Side` y `Scaffold.Bottom`
son partes de la grilla, los grupos de borde quedan prohibidos dentro del Dock, se
bloquea soltar en el borde, y un test afirma que `toJSON().edgeGroups` sigue vacío.
Con los dos modelos vivos, arrastrar un panel al borde crea un grupo que duplica
visualmente la parte y se redimensiona por su cuenta.

### 7.3 Ciclo de vida y estado

- **La api vive en una `ref` reasignada en cada `onReady`.** Nunca en alcance de
  módulo, nunca en un store, nunca en una `ref` puesta una sola vez. Bajo
  `StrictMode`, `onReady` dispara dos veces con dos instancias distintas, y
  `addPanel` sobre la primera, ya desechada, tiene éxito en silencio mientras la api
  viva reporta un panel. Toda devolución de llamada verifica
  `apiRef.current === e.api` antes de actuar.
- **`layout` es semilla, no prop controlada.** Se lee una vez por instancia de api:
  `layout ? e.api.fromJSON(layout) : seedDefaults(e.api)`. Un objeto nuevo en un
  render posterior no debe restaurar de nuevo.
- **`onLayoutChange` es propio, con rebote y guarda.** Suscribirse crudo a
  `onDidLayoutChange` hace que el guardado dispare durante la restauración y durante
  la reversión ante error. Se suscribe recién cuando la restauración terminó, y se
  suprime mientras haya una mutación interna en curso.
- **El registro de paneles va por `ref`, no por objeto.** dockview captura
  `components` al montar y nunca lo refresca, así que un objeto literal en línea
  congela el registro de por vida.
- **Cada panel se envuelve** en frontera de error y `Suspense`. Todos los paneles
  comparten un mismo subárbol de React por los portales, así que uno que lance
  derriba el resto.

### 7.4 El sobre de layout

`SerializedDockview` no sabe nada de la capa de partes: anchos de los lados, banderas
de colapso, altura del panel inferior. Restaurar solo el dock deja media pantalla en
su estado por defecto.

El sobre persistido es propio de Excelsior, con versión y migración:

```ts
{ schema: 1, parts: { sideStart: { size, collapsed }, … }, dock?: SerializedDockview }
```

Cualquier excepción durante la deserialización queda atrapada dentro de dockview, así
que se necesita `migrateLayout?: (raw: unknown) => Layout | null` y descarte explícito
del layout ilegible.

### 7.5 Superficie imperativa

Sin ella no hay atajo de teclado que abra un panel, ni paleta de comandos. Se publica
`useScaffold()` por contexto, y el mismo objeto por `ref`.

### 7.6 Puente de tema

La hoja de dockview define 113 propiedades `--dv-*` y consume 103, contra unas 24 en
su página de tematizado. Un mapeo escrito desde la documentación se pierde variables.

El mapeo se **genera** desde el `dockview.css` fijado, acotado a las funcionales, con
un test que difiere los nombres definidos por la hoja instalada contra el mapeo y
falla al actualizar. La clase de tema de Excelsior **es** la clase de tema de
dockview. Los ajustes sin equivalente en CSS (`gap`, `colorScheme`, `tabAnimation`,
las opciones de arrastre) viajan en un objeto `DockviewTheme` exportado.

### 7.7 Lo que dockview libre no da

Estas llamadas advierten y no hacen nada, y el Scaffold no las hace nunca:
`autoHideEdgeGroups`, `dockToEdgeGroups`, `pinEdgeGroup`, `peekEdgeGroup`,
`keyboardNavigation`, `layoutHistory`, `pinnedTabs`, `smartGuides`, `dndCompass`,
`multiRowTabs`, `getTabContextMenuItems`.

En consecuencia: el colapso de `Scaffold.Side` y `Scaffold.Bottom` lo implementa la
capa de partes de Excelsior; cualquier menú contextual de pestaña es una entrada de
`tabComponents`; y la navegación entre grupos por teclado es trabajo de Excelsior,
porque lo libre solo trae el recorrido dentro de una tira de pestañas.

Presupuesto de `./scaffold`: unos 90 KB gzip de JavaScript más 12 KB de CSS. Es piso,
no punto de partida.

---

## 8. ShaderSurface

**El paquete nunca envía ni importa un archivo `.wgsl`.** Los imports tipados de WGSL
exigen un cargador que configura **el consumidor**, y solo existen para Vite y
webpack. Un consumidor en rspack, Parcel o esbuild no tiene configuración posible, lo
que rompe la neutralidad de empaquetador. El WGSL vive como plantilla literal en un
`.ts`, o como constante generada dentro del build de Excelsior.

**Detección en cuatro compuertas**, porque vgpu no exporta ningún ayudante:

1. `typeof navigator !== 'undefined' && !!navigator.gpu`, síncrona, decide el primer
   pintado.
2. `await navigator.gpu.requestAdapter()` devolviendo `null`, dentro de `try/catch`
   porque algunas vistas web embebidas lanzan aquí.
3. `try/catch` alrededor de `init()`, tratando el código `VGPU-RING1-UNSUPPORTED`
   como no soportado.
4. Un `catch` general, obligatorio: el núcleo hace `globalThis.navigator` y la cadena
   opcional protege `.gpu` pero no `navigator`, así que un entorno sin `navigator`
   lanza un `TypeError` crudo que un `catch` por tipo dejaría escapar.

**Pérdida de dispositivo.** Se escucha el asa cruda `gpu.gpu.lost`, porque vgpu no
expone API para esto. Al perderse: detener el bucle, desechar y pasar al respaldo.
No se reintenta, porque las escrituras posteriores a la pérdida se descartan en
silencio.

**El respaldo es diseño de primera, no un marcador degradado.** Se diseña y se revisa
por sí solo. `ShaderSurface` expone `forceFallback` para poder verlo y probarlo.

Ningún átomo y ninguna parte del Scaffold importa este módulo. Presupuesto: unos
40 KB gzip. Versión fijada exacta, sin rango, y actualizar es trabajo deliberado con
revisión visual.

---

## 9. Pruebas y guardas

### 9.1 Tres carriles

| Carril | Cuándo | Qué corre |
|---|---|---|
| 1 | Cada push, meta menos de 90 s | Vitest, lint de accesibilidad en jsdom, reglas de color, paridad de temas |
| 2 | Cada pull request | Matriz de instalación, visual, accesibilidad en navegador, arrastre |
| 3 | Antes de publicar | `publint`, `attw --pack`, presupuestos de tamaño, aislamiento de subrutas |

### 9.2 Lo que se prueba de verdad

El nivel de comportamiento cubre **invariantes de Excelsior**, no la semántica de las
primitivas. Volver a afirmar lo que Base UI ya garantiza queda fuera de alcance. Lo
que sí entra: el contrato de fusión de clases, el reenvío de `ref`, el mapa de
variantes de cva contra las clases que produce, y el cableado de Field.

Sobre accesibilidad: en jsdom, `axe` devuelve el contraste de color como
`incomplete`, jamás como `violations`, porque jsdom no implementa el lienzo. Ese
nivel se declara **lint de nombre, rol y atributos**, y nada más. El contraste real
se mide en el carril de navegador.

Sobre desarrollo guiado por pruebas: se aplica donde hay contrato expresable. El mapa
de variantes contra su salida de clases, el reenvío de `ref`, el cableado de Field y
el sobre de layout se escriben primero y se ven fallar. Para lo visual no hay test
rojo que exprese «el anillo se lee azul de marca a 3:1», y pretenderlo hace que la
disciplina se abandone en silencio y se lleve puesto lo que sí funcionaba. Eso se
cubre con regresión visual y con la guarda de contraste.

Sobre arrastre: dockview tiene tres implementaciones, elegidas por `dndStrategy`. La
suite se parametriza sobre `pointer` y `html5`, y el patio de juegos lee la
estrategia de un parámetro de la URL.

Sobre temas: el oscuro de Excelsior es una **clase**, no `prefers-color-scheme`, así
que la matriz visual se parametriza sobre un parámetro de URL que alterna la clase en
`<html>`, nunca sobre `colorScheme` de Playwright.

Ninguna línea base visual se genera antes de que exista el trabajo en contenedor
Linux fijado. El desarrollo es en Windows y toda línea base anterior es descartable,
además de que enseña al equipo a ignorar la suite.

### 9.3 Guardas de empaquetado

Cada falla que la verificación encontró sale con código 0 y sin advertencia, así que
solo una afirmación sobre la salida las atrapa.

1. Directivas: presentes en Checkbox, Label, RadioGroup, Switch y Tooltip; ausentes en
   Button, Badge e Input. En la salida CJS la directiva es la **segunda** línea del
   prólogo, después de `"use strict"`, así que mirar solo la primera da falsos
   negativos.
2. Una utilidad que solo existe en la librería aparece en el CSS compilado del
   consumidor.
3. Los tokens caen dentro de `@layer theme`, no en un `:root` sin capa.
4. El `@source` sobrevive dentro de `dist/`.
5. Ningún `.tsx` importa un `.css`.
6. Ningún alcanzable desde una entrada de átomo menciona `dockview` ni `vgpu`.
7. `dist/index.d.ts` no menciona `dockview` ni `vgpu`.
8. `npm ls @base-ui/react` resuelve una sola copia en el fixture de consumo.
9. Ningún componente escribe color literal, con tres verificaciones: `stylelint` sobre
   el CSS escrito, valores arbitrarios en `.tsx`, y estilos en línea.

**Cada guarda se entrega junto a su fixture que falla**, y corre dos veces en el
mismo trabajo de CI: contra `dist/` debe pasar, contra el fixture malo debe fallar.
Una guarda de grep entregada sola nace en verde y nadie descubre nunca que no
funciona.

### 9.4 Matriz de instalación

Dos apps no prueban neutralidad. Cada fixture instala **el mismo tarball** producido
por `npm pack`, nunca un alias ni un import de fuente, y afirma solo lo que ese
entorno puede afirmar. Las tres disposiciones de `node_modules` (plana, con enlaces
simbólicos, e izada) van cubiertas, porque la izada es justo la que producía cero
utilidades en silencio.

`apps/lab` en Vite es el banco de trabajo, con una ruta por componente y el patio del
Scaffold.

### 9.5 Desarrollo contra el sitio

`npm link` y `npm i file:../excelsior` crean un enlace simbólico, y con eso una
segunda copia de React y de Base UI, cuyos síntomas parecen errores de Excelsior. El
camino de verdad antes de cada fusión es `npm run build && npm pack` y luego instalar
el tarball, que se copia en vez de enlazarse.

---

## 10. Orden de construcción

Una sola versión publicada, `1.0.0`. El orden interno es obligatorio, y no agrega
tiempo: es el mismo trabajo en la secuencia donde los errores salen baratos.

1. **Tokens.** Todas las correcciones de §4.3, la variante oscura, la regla de
   colisión y la decisión de radio. Nada de esto puede moverse después, porque cada
   átomo sembrado se re-tokeniza contra esta capa.
2. **Decisiones que tocan todos los archivos.** Nombres y exportaciones sin prefijo
   coincidiendo con la semilla, `.ex-` reservado para CSS escrito a mano, y si habrá
   un `ExcelsiorProvider` opcional. Las dos cosas cambian cada archivo y cada ruta.
3. **Cascarón publicado.** Repo, autenticación de GitHub Packages, mapa de exports,
   build de bunchee, las nueve guardas con sus fixtures, la matriz de instalación, y
   un paquete cuyo único export es un Button que renderiza un `div`. Escribir pruebas
   antes que componentes no significa nada mientras la forma del artefacto sea la
   variable.
4. **Los cuatro que el sitio ya usa.** Button, Material, Avatar y Badge, migrados sin
   su import de CSS.
5. **Migrar el sitio y borrar `src/excelsior`, en el mismo pull request.** Desde acá,
   toda garantía de empaquetado deja de ser teoría.
6. **Los átomos restantes**, uno por uno: Input, Switch, Checkbox, Radio, Tooltip,
   Label.
7. **`apps/lab` con su arnés de temas**, antes de cualquier línea base visual o suite
   de arrastre.
8. **Scaffold.**
9. **ShaderSurface.**

---

## 11. Lo que este diseño deja abierto

Honestidad sobre los bordes.

- **Documentación.** Un paquete versionado que consumen otros proyectos necesita
  documentación por componente con tabla de props, guía de migración y registro de
  cambios. No tiene dueño en este documento y necesita uno.
- **Estados de formulario.** Error, texto de ayuda, marca de obligatorio, deshabilitado
  contra solo lectura. `Input` aparece listado sin mención del estado en el que los
  formularios pasan su vida.
- **Estado de carga del botón**, con `aria-busy` y ranuras de icono.
- **Escala de índice de apilamiento y política de portales.** El tooltip va a
  `document.body` por defecto, y ahí se escapa de la clase de tema del Scaffold; dentro
  de una ventana emergente de dockview el documento destino es otro.
- **Cadenas visibles y de aria.** El sitio publica en tres idiomas por regla dura, así
  que un componente con un «Cerrar» incrustado es intraducible. Ninguna cadena visible
  ni de aria puede estar fija en un componente.
- **Dirección de escritura.** `Scaffold.Side edge="start"` promete dirección lógica
  mientras dockview habla de izquierda y derecha y el CSS actual es físico. Hay que
  comprometerse con propiedades lógicas o dejar de prometerlas.
- **Subconjunto del font de iconos.** El paquete llevaría 145 glifos y el sitio hoy usa
  cero. Las primitivas sembradas necesitan unos catorce.
- **Política de renombres y deprecación de tokens.** La forma en dos niveles vuelve
  pública cada propiedad cruda.
