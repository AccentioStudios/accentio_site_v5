---
name: Accentio Studios
description: Un vuelo en 3D visto desde la cabina, con instrumentos de Excelsior sobre el espacio.
colors:
  space-blue: "#0E0B1E"
  space-blue-700: "#181B2F"
  popover: "#14112A"
  card: "oklch(0.21 0.04 288.66)"
  foreground: "#FBFBFE"
  muted-foreground: "oklch(0.88 0.02 288.66)"
  accentio-blue: "#3BAAE2"
  accentio-blue-variant: "#89D4F0"
  accentio-blue-light: "#B6E5F6"
  accentio-blue-pale: "#E2F5FB"
  accentio-red: "#D81926"
  creativity-purple: "#8308EC"
  control-border: "#558098"
  border: "#262335"
  danger-text: "#FFCBD0"
typography:
  display:
    fontFamily: "Montserrat, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "clamp(40px, 7vw, 92px)"
    fontWeight: 700
    lineHeight: 0.98
    letterSpacing: "-1px"
  headline:
    fontFamily: "Montserrat, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "clamp(30px, 4.6vw, 58px)"
    fontWeight: 700
    lineHeight: 1.08
  title:
    fontFamily: "Montserrat, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "clamp(26px, 3.4vw, 44px)"
    fontWeight: 700
    lineHeight: 1.1
  lead:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "clamp(16px, 1.5vw, 20px)"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.6
  button:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "16px"
    fontWeight: 500
  label:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  sm: "8.8px"
  md: "10.8px"
  lg: "12.8px"
  xl: "16.8px"
  2xl: "24.8px"
  pill: "999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "20px"
  "6": "24px"
  "8": "32px"
  "10": "40px"
  "12": "48px"
  "16": "64px"
  "20": "80px"
  "24": "96px"
components:
  button-primary:
    backgroundColor: "{colors.accentio-blue-variant}"
    textColor: "{colors.space-blue}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: "0 28px"
    height: "52px"
  button-primary-hover:
    backgroundColor: "{colors.accentio-blue-light}"
  button-outline:
    textColor: "{colors.foreground}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "44px"
  badge-outline:
    textColor: "{colors.accentio-blue-pale}"
    rounded: "{rounded.pill}"
    padding: "2px 8px"
    height: "20px"
  topaz-panel:
    textColor: "{colors.foreground}"
    rounded: "{rounded.2xl}"
    padding: "{spacing.10}"
  input:
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    padding: "4px 14px"
    height: "48px"
  link:
    textColor: "{colors.accentio-blue-light}"
  link-hover:
    textColor: "{colors.accentio-blue-pale}"
---

# Design System: Accentio Studios

## Overview

**Creative North Star: "La cabina en ascenso"**

El visitante viaja dentro de la nave. Detrás del parabrisas está el espacio en 3D, con sus planetas, el sol y el cohete. Delante están los instrumentos: titulares y botones, que salen de Excelsior. Bajar por la página es subir de altitud, y el aterrizaje cae en el contacto, donde está el visitante.

El registro es premium, sin caricatura. La escena pone el color y el volumen. La interfaz se queda en azul espacial, blanco y un azul claro que marca lo que importa. Cada titular lleva una palabra en itálica: el acento, la segunda lectura del nombre Accentio.

La historia completa vive en [`docs/brand/narrative.md`](docs/brand/narrative.md) y la dirección de la escena 3D en [`docs/design.md`](docs/design.md). Este documento fija la interfaz.

**Key Characteristics:**
- Tema oscuro único sobre azul espacial.
- Una escena 3D continua detrás de las trece secciones.
- Texto directo sobre la escena, sin sombras. La escena se oscurece un poco donde el texto pequeño cruza un planeta.
- Montserrat para titulares, Inter para lo demás.
- Una palabra en itálica por titular.
- Profundidad hecha con luz azul.

### Estado de adopción de Excelsior

La norma es el paquete `@accentiostudios/excelsior` 1.0, en el repo hermano `excelsior`. Los valores de este documento salen de su commit `d77cb01` (rama `feat/24-tablero-y-lista`), leídos el 2026-12-22. Las páginas de los productos de Accentio Labs ya lo usan. El home, la página de privacidad y el 404 siguen con la copia vieja:

| Tema | Hoy en el home | Con el paquete 1.0 |
|---|---|---|
| Origen | Copia vieja en `src/excelsior`, importada en 5 archivos | Una subruta por componente, como `@accentiostudios/excelsior/react/button` |
| Colores de las secciones | Tokens de la copia vieja, en `storyboard.css` | Tokens del paquete |
| Botón principal | `variant="brand"` | `variant="default"` |
| Forma pill | `pill` | `shape="pill"` |
| Tamaños de marketing | `sm`, `md`, `lg` | `cta-sm`, `cta-md`, `cta-lg` |
| Altura del material | `dp={16}` | `elevation={16}` |

La rama `feat/excelsior-package` ya quita la copia, pero nadie la fusionó y conserva el nombre anterior, `@accentio/excelsior`. El paquete sigue sin publicar.

Estas diferencias siguen abiertas, sin un token decidido:

- Los titulares llegan a 92 px y 58 px. La escala de Excelsior marca 96 px y 60 px.
- La copia vieja no tiene `--control-border`. El formulario escribe `#558098` a mano.

## Colors

Azul espacial de fondo, blanco para leer y un azul claro que señala.

### Primary
- **Accentio Blue Variant** (#89D4F0): el botón principal, la palabra acentuada y el estado activo. Es `--primary` en el tema oscuro.
- **Accentio Blue Light** (#B6E5F6): el botón principal bajo el puntero, los enlaces y el anillo de foco.
- **Accentio Blue Pale** (#E2F5FB): el texto de una insignia de marca y los enlaces bajo el puntero.
- **Accentio Blue** (#3BAAE2): el azul del logo. Va en rellenos y degradados, nunca detrás de texto blanco (2,6:1).

### Tertiary
- **Accentio Red** (#D81926) y **Creativity Purple** (#8308EC): planetas y degradados de marca. No pintan texto ni controles.

### Neutral
- **Space Blue** (#0E0B1E): el fondo de la página y el texto sobre el botón principal.
- **Space Blue 700** (#181B2F): superficies opacas profundas.
- **Popover** (#14112A): menús y globos.
- **Card** (oklch(0.21 0.04 288.66)): tarjetas opacas.
- **Foreground** (#FBFBFE): titulares y texto principal.
- **Muted Foreground** (oklch(0.88 0.02 288.66)): texto de apoyo.
- **Control Border** (#558098): el borde de campos y botones de contorno, a 4,5:1 sobre el fondo.
- **Border** (#262335): divisores.
- **Danger Text** (#FFCBD0): errores de un campo.

### Named Rules
**The Un Solo Faro Rule.** Accentio Blue Variant señala lo que se puede tocar o lo que hay que leer primero. La decoración usa los colores de la escena.

**The Token Primero Rule.** Un color de la interfaz sale de un token semántico de Excelsior. Los hex sueltos quedan para los materiales de la escena 3D.

## Typography

**Display Font:** Montserrat (con -apple-system, Segoe UI y sans-serif)
**Body Font:** Inter (con -apple-system, Segoe UI y sans-serif)

Montserrat en negrita da peso a los titulares sobre una escena con movimiento. Inter lleva la lectura y los controles.

### Hierarchy
- **Display** (700, clamp(40px, 7vw, 92px), 0.98, -1px): el titular del hero, uno en el sitio.
- **Headline** (700, clamp(30px, 4.6vw, 58px), 1.08): el titular de cada sección, con un ancho máximo de 20ch en el propio titular (13ch junto al sol, sin tope en el método y en Labs).
- **Title** (700, clamp(26px, 3.4vw, 44px), 1.1): cada pregunta de la investigación.
- **Quote** (500, clamp(24px, 3.1vw, 42px), 1.24): el testimonio, en Montserrat y hasta 1080px de ancho.
- **Lead** (400, clamp(16px, 1.5vw, 20px), 1.5): el párrafo bajo un titular, hasta 46ch.
- **Body** (400, 16px, 1.6): texto corrido.
- **Button** (500, 16px): los botones de marketing.
- **Label** (400, 14px, 1.5): la etiqueta de un control o de una columna del pie. Los titulares van sin etiqueta encima.

### Named Rules
**The Un Acento Rule.** Cada titular lleva una palabra en itálica de peso 400, y esa palabra existe en los tres idiomas. El contenido la guarda como `{pre, accent, post}`.

**The Acento Legible Rule.** La palabra acentuada usa Accentio Blue Variant sólido, también en el hero.

## Layout

Cada sección ocupa al menos una pantalla (`min-height: 100dvh`) y deja pasar la escena por un fondo transparente. El margen lateral es `clamp(24px, 7vw, 110px)`. Desde 1500px de pantalla el margen crece y el contenido queda centrado en 1280px, el ancho máximo de Excelsior. La escena 3D ocupa siempre toda la pantalla. La lista de los aliados se queda en 1080px. La sección del equipo usa una estructura de dos columnas (`.sb-split`): el título a la izquierda y el contenido a la derecha, con 560px como mínimo. Si la columna derecha no cabe, baja debajo del título.

El método (S6) dura 200dvh y el testimonio (S10), 190dvh. Su contenido se queda fijo en la pantalla mientras el scroll lo anima, y después la página sigue. Las demás secciones no fijan nada, y con menos de 500px de alto tampoco estas dos.

Accentio Labs (S8) es la única sección con tarjetas. Van sobre una rueda sin fin, una cada 6 grados, con un radio de 11,5 veces el ancho de la tarjeta. La tarjeta usa `--lavender-bg` opaco, radio de 26px y mide entre 256px y 340px de ancho según el alto de la pantalla. El color lo pone la marca de cada producto.

El espaciado sigue la escala de 4px de Excelsior, de 4px a 96px. Entre un titular y su párrafo van 16px.

Excelsior define dos cortes: `rail` en 760px y `wide` en 1200px. Debajo de `rail`, las columnas pasan a una. El cohete ocupa el centro de la escena, y por eso tres secciones miran también la forma de la pantalla. La pregunta (S5) y la investigación (S7) van en una columna si es más alta que ancha, y ahí la pregunta pierde su ruta. En esa pantalla la cámara y el cohete siguen un vuelo propio. El método (S6) baja sus pasos debajo del cohete si mide menos de 3:2. La cabecera conserva el logo, Contacto y el selector de idioma, y el resto de los enlaces queda en el pie.

El orden de capas va de la escena 3D al contenido, después el marco de la cabina y encima la cabecera, el selector de idioma y la navegación por puntos.

## Elevation & Depth

En el tema oscuro, más alto es más luz. Una superficie sube cuando suma una capa translúcida de #89D4F0: 11 % a 6dp, 14 % a 12dp, 15 % a 16dp y 16 % a 24dp. Una superficie nunca es más oscura que la que tiene debajo.

**Topaz** es el material de la interfaz sobre la escena. Combina un velo de Space Blue, un desenfoque del fondo, la luz de su altura y un borde de 1px en `rgba(137, 212, 240, 0.38)`.

| Altura | Velo | Desenfoque | Uso |
|---|---|---|---|
| 6dp | 59 % | 15px | Barra de navegación, chips y paneles pequeños |
| 16dp | 65 % | 25px | Diálogos y superficies que tapan el contenido |

Contraste medido con esos valores sobre los colores de la escena:

| Fondo | Foreground directo | Foreground en Topaz 16dp | Accentio Blue Variant en Topaz 16dp |
|---|---|---|---|
| Espacio | 18,7:1 | 14,0:1 | 8,8:1 |
| Planeta rojo iluminado | 3,6:1 | 9,4:1 | 5,9:1 |
| Sol | 2,6:1 | 7,8:1 | 4,9:1 |
| Blanco puro | 1,0:1 | 4,7:1 | 3,0:1 |

Son cálculos sobre colores planos. En la página, mide el texto con la escena en movimiento.

### Named Rules
**The Sin Cards Rule.** El contenido va directo sobre la escena. Una card o un panel se usa solo cuando la pieza flota sobre otro contenido, como un menú o un diálogo.

**The Velo Rule.** Una sección con texto pequeño sobre un planeta lleva la clase `sb-dim`: una capa de Space Blue al 32 % cubre la pantalla entera, se queda quieta y aparece con el scroll. El aterrizaje (S13) usa su propio degradado, de transparente arriba a Space Blue pleno al final de la página. El testimonio (S10) va sin velo.

**The Texto Pleno Rule.** Sobre la escena, el texto usa Foreground, sin gris. Dentro de Topaz también vale Muted Foreground. El blanco al 60 % baja a 4,1:1 sobre el sol y no pasa AA.

## Shapes

Las esquinas son suaves y crecen con el tamaño de la pieza: 10.8px en campos y botones de producto, 16.8px en tarjetas y 24.8px en paneles Topaz grandes. Los botones de marketing, las insignias y el selector de idioma son píldoras (999px). Los retratos son círculos.

Los bordes miden 1px. En un panel Topaz el borde es luz azul, y en un control es Control Border.

## Components

### Buttons
Luminosos y sobrios: un botón principal por pantalla.
- **Shape:** píldora (999px).
- **Primary:** relleno #89D4F0, texto #0E0B1E (11,7:1), 52px de alto y 28px a los lados. En Excelsior, `size="cta-lg" shape="pill"`.
- **Hover / Active:** el relleno pasa a #B6E5F6 en 150ms y, al presionar, el botón baja 1px.
- **Focus:** borde #B6E5F6 y un halo de 3px del mismo color al 50 %.
- **Outline:** luz azul al 14 % con borde #558098. Bajo el puntero sube al 16 %. Es la acción secundaria.
- **Disabled / Loading:** opacidad 50 % al desactivar. `loading` cubre el texto con un spinner y conserva el ancho.

### Chips
- **Badge:** píldora de 20px con texto de 12px. `outline` pinta borde y texto del tono. El home no lleva insignias.

### Cards / Containers
- **Topaz panel:** para menús y diálogos que flotan sobre el contenido, con radio de 24.8px y de 24px a 40px de relleno. En Excelsior, `<Material kind="topaz" elevation={16}>`.
- **Card:** opaca, para páginas sin escena detrás, con radio de 16.8px.

### Inputs / Fields
El formulario de contacto usa estas medidas en `storyboard.css`. La copia vieja no trae campos; el paquete 1.0 sí, y los reemplaza al migrar.
- **Field:** etiqueta visible de 14px sobre el control.
- **Input:** 48px de alto, radio de 10.8px y borde #558098.
- **Focus:** contorno de 2px en #B6E5F6.
- **Error:** borde #FFCBD0 y el mensaje del navegador.
- **Tema:** opciones de radio en píldora de 48px. La elegida lleva relleno #89D4F0.

### Ruta y sonda
La línea de vuelo de S5 y S6: un trazo de unos 1,5px en #89D4F0 y un punto blanco que la recorre con el scroll. Muestra un orden real, como los pasos del método. En S6, cada paso se enciende cuando la sonda llega a su punto.

### Portilla
Una foto en un círculo con un aro fino alrededor, como la ventana de la nave. Solo la usa la investigación (S7), con la foto del artículo.

### Pregunta y hallazgo
La fila de la investigación: la pregunta como titular, el hallazgo en una o dos frases y el enlace al artículo. Toda la fila es el enlace. La lista de los aliados repite la idea sin foto: pregunta, aliado y resultado.

### Artículos del blog
Foto de 16:10 con radio de 16px, título y autor, sin tarjeta. Toda la pieza es el enlace. En el teléfono la foto mide 104px y va a la izquierda. No llevan fecha.

### Logos de los aliados
Una franja de ancho completo al pie del hero, con la frase centrada y los logos en fila, en blanco o en su propio emblema. Solo logos reales, desde `CLIENT_LOGOS` en `shared.ts`.

### Navigation
- **Barra superior:** logo a la izquierda, enlaces en Montserrat 500 de 14px y un desenfoque progresivo de 140px detrás.
- **Selector de idioma:** grupo en píldora con ES, EN y PT. El idioma activo lleva relleno #89D4F0 y texto #0E0B1E. Está en todas las páginas.
- **Navegación por puntos:** un punto por sección, con un área de 24px y el nombre del contenido como etiqueta. Se oculta debajo de 760px. El activo crece de 8px a 11px y pasa a #89D4F0.

### Titular con acento
La firma del sitio: Montserrat 700 en blanco con una palabra en itálica 400 y #89D4F0.

### Páginas de producto de Labs
No llevan la escena 3D. El fondo es Space Blue con luces suaves, y el color fuerte lo pone la ventana del producto en la primera pantalla.
- **Luces:** círculos de 78vw, con 640px como mínimo, que se apagan hacia el borde y llevan grano. Asoman desde un lado, detrás del texto, y no se mueven. Están en `lights.css`.
- **Primera pantalla:** nombre, frase, qué es el producto en una línea y el botón para pedirlo («Pide tu Maneki»). La página presenta un producto terminado: no dice en qué etapa está.
- **Contacto:** un botón en la primera pantalla, un enlace después del panel y otro botón al final. Los tres abren el formulario con el producto elegido.
- **Patrones:** la ventana de la primera pantalla lleva escamas de patrones más oscuros que el color del producto. No pasan por detrás de un texto ni de un botón.
- **Índice:** cuando se pega arriba, es una barra de Topaz a 16dp, sin borde ni degradado. Ahí aparece el logo de Accentio Labs, en 350ms con `ease-in-out`: desde 760px los enlaces se corren y le hacen sitio, y en un teléfono el logo tiene su propia fila. Usa 16dp en lugar de 6dp porque el mostrador claro de la demo pasa por debajo. Sus textos van en Foreground: los atenuados bajan de 4,5:1 sobre ese mostrador. El enlace de la sección a la vista sube un paso: 14 % de luz (12dp) sobre un velo de Space Blue al 10 %. Debajo de 400px los enlaces se juntan para que el cuarto asome en el borde.
- **Formas:** la figura de Maneki, la placa, el tótem y una pieza a medida, de pie sobre un mostrador que cruza la pantalla. La figura es la carita del gato con la patita en alto, sin cuerpo. Es la más grande y en un teléfono ocupa su propia fila. Son dibujos SVG con dos tonos por color y comparten una escala. Están en `maneki-forms.view.tsx`.
- **Demo:** el visitante escribe el nombre de su negocio, y el tótem y el teléfono lo muestran. El nombre no sale de la página. La demo se mueve sola y en bucle mientras está en pantalla. Tocar una opción la inicia de nuevo. Lleva un botón de pausa en una esquina, y con movimiento reducido queda quieta.
- **Panel del negocio:** dos teléfonos con la pantalla de inicio del producto, copiada de su diseño aprobado: medidas, colores, textos y cifras de ejemplo. En pantallas de menos de 760px es un solo teléfono. El gato de arriba está vivo, con los tiempos del producto: descansa, a ratos abre los ojos o duerme, y si lo tocas salta y saluda. Con movimiento reducido queda quieto. Un lector de pantalla lee una frase con lo que muestra.
- **Preguntas:** lo que un negocio pregunta antes de pedir, en filas separadas por una línea, con la respuesta a la vista.
- **Pasos para pedirlo:** una ruta de vuelo punteada en amarillo (`#EAC43B`) con tres paradas: escribir, fabricar la pieza y ponerla en la caja. El cohete va de la primera a la segunda. Desde 1200px la ruta cruza la pantalla en horizontal y el cohete la recorre con el scroll. Debajo de 1200px baja a la izquierda del texto, y el cohete baja un tramo corto. Con movimiento reducido el cohete queda en su lugar. Está en `route.css`.
- **Entradas de las secciones:** cada bloque aparece y sube 40px cuando entra en pantalla, en 800ms con `ease-in-out`, una sola vez. Van uno tras otro, con 110ms entre ellos y sin adelantar al de arriba; los que comparten fila entran juntos. Los botones del final no esperan: se ven desde el salto a «Pídelo». Después cada sección suma un detalle propio: la palabra en itálica del titular empieza recta y blanca, se inclina y pasa a azul; el mostrador sube entero con sus piezas y el gato levanta la patita; la curva del panel se dibuja del primer día al último; y se traza la línea de cada pregunta. Sin JavaScript o con movimiento reducido, todo está en su lugar. Están en `entrances.css` y `use-entrances.vm.ts`.
- **Apertura:** la ventana de la tarjeta crece hasta ser la primera pantalla, en 620ms. Con movimiento reducido, la página carga sin animación.

| Luz | Color | Dónde |
|---|---|---|
| Vino | `rgb(198 96 110 / 0.26)` | Resumen y pasos para pedirlo |
| Morado | `rgb(159 24 195 / 0.46)` | Cabecera y final de la demo |
| Azul | `rgb(59 170 226 / 0.22)` | Demo y pie |

### Marco de la cabina
Dos pilares laterales, un borde superior y una viñeta interior fijos sobre todas las secciones. No reciben el puntero.

## Do's and Don'ts

### Do:
- **Do** importa cada componente nuevo de Excelsior antes de escribir uno propio.
- **Do** pon la clase `sb-dim` en la sección cuyo texto pequeño cruza un planeta.
- **Do** marca una palabra en itálica por titular, en español, inglés y portugués.
- **Do** usa `variant="default"`, `size="cta-lg"` y `shape="pill"` en la acción principal.
- **Do** mantén 4,5:1 en el texto y 3:1 en bordes de control, íconos con significado y foco.
- **Do** mueve la interfaz con 150ms, 250ms o 500ms y `cubic-bezier(0.4, 0, 0.2, 1)`.
- **Do** ofrece una versión quieta de la escena con `prefers-reduced-motion`.

### Don't:
- **Don't** pongas sombra al texto ni un degradado con borde visible sobre la escena. La única excepción es el cargo del autor en el testimonio (S10), que cruza el planeta sin velo.
- **Don't** rellenes un botón con un degradado de marca.
- **Don't** escribas texto blanco sobre #3BAAE2.
- **Don't** dibujes planetas o naves planos, con aspecto de caricatura.
- **Don't** metas un testimonio, una lista, un formulario o el pie en una card.
- **Don't** conviertas un planeta en tarjeta ni le pongas Topaz al cohete.
- **Don't** oscurezcas una superficie para separarla de la que tiene debajo.
- **Don't** publiques una página sin el selector de idioma.
- **Don't** pongas una etiqueta pequeña ni un número encima de un titular.
- **Don't** muestres notas del storyboard, datos inventados ni logos de relleno.
- **Don't** publiques un botón o un enlace que no hace nada.
