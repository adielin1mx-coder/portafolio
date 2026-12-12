# DESIGN.md · Tinta y sello

Dirección elegida (11-12-2026) de entre tres variantes; referencia viva: `index.html` (las vistas previas de las variantes se borraron el 12-12-2026).

## Concepto
Pintura sumi-e con trazo caricaturesco, sin personajes. El papel es el lienzo, la tinta construye todo y un único rojo de sello (*hanko*) marca lo importante. El scroll "pinta" la página: los trazos se dibujan, los sellos se estampan, el bambú crece.

**Audiencia:** reclutadores y empresas. La animación decora, nunca tapa: nombre, rol, tecnologías, experiencia y contacto deben leerse en segundos.

**Detalle memorable:** el sello 道 (*michi*, "camino") que se estampa con el nombre, y los numerales kanji 一 二 三 四 que guían el flujo de trabajo.

## Color
| Token | Valor | Uso |
|---|---|---|
| `--paper` | #F6F2E8 | Fondo |
| `--ink` | #141414 | Texto, trazos, siluetas |
| `--ink-2` | #5B5B5B | Texto secundario |
| `--wash-1/2` | #DCD7CB / #A8A397 | Aguadas de fondo (montañas) |
| `--red` | #C8102E | Acento único: sellos, palabra clave de títulos, foco |

Regla: rojo en menos del 5 % de la superficie. Sin degradados.

## Tipografía
- **Kaushan Script**: el nombre (hero, firma final). Pincel latino legible; elegida por el usuario entre 8 candidatas.
- **Yuji Syuku**: títulos de sección y numerales kanji.
- **Shippori Mincho**: texto (mincho legible, coherente con la tinta).
- **Monospace** sólo para nombres de agents, skills y commands.

## Rasgos caricaturescos
Borde de 4px en tinta, sombra dura desplazada (`5px 5px 0`), trazos de pincel con textura (`filter #rough`: feTurbulence + feDisplacementMap), extremos redondeados.

## Movimiento (anime.js 5, `onScroll({ sync })`)
| Elemento | Animación |
|---|---|
| Ensō | Se dibuja (`createDrawable`) y rota levemente |
| Bambú | Crece (`scaleY` desde la base) y las hojas brotan con `stagger` |
| Montañas | Parallax por capas |
| Aves | Cruzan y aletean |
| Sello hanko | Se estampa: escala 2.4 → 1 con `outBack` |
| Pasos / secciones | Numeral cae y rebota, subrayado de pincel se pinta, chips suben escalonados |

Reglas: sólo `transform`, `opacity` y trazo SVG; en `<svg>` externos usar `translateX/Y` (no `x/y`); sin unidades `vw/vh` en tweens de SVG (calcular px). Con `prefers-reduced-motion` todo queda visible y quieto.

## v2 · Movimiento ampliado (inspirado en el landing de Top Pharma)
- **Intro de tinta** (una vez por sesión, "Saltar intro" y Escape): gota → mancha que cubre la pantalla → sello 道 → la mancha se retira y el sello vuela a su sitio junto al nombre (FLIP).
- ~~Pila de objetos de tinta e imán de scroll~~: retirados el 12-12-2026 (iban demasiado rápido y no daban tiempo de ver la escena). La escena del inicio se recorre al ritmo del usuario (320vh; 240vh en teléfono) y, en su lugar, cada elemento entra en su propio tramo: 道 pintado trazo a trazo dentro del ensō, manchas de tinta que florecen, niebla entre las montañas, rama de ciruelo con flores (solo escritorio) y tres sellos de áreas (機 碼 規) que se estampan bajo el nombre.
- El promedio se quitó del portafolio (12-12-2026): solo va en el CV. "1 ERP" usa contador y ocupa todo el ancho de la rejilla.
- Nombre y títulos **letra por letra** (`splitText`), contadores, gota que traza la línea de experiencia, tarjetas con **inclinación 3D** al puntero, **sellos arrastrables**, **flujo en riel horizontal** fijado (escritorio), pétalos a la deriva, cursor de tinta y salpicadura final.

## Rendimiento (móvil)
- Nada con filtro SVG se redibuja por cuadro: las pinceladas usan **cerdas** (3–7 trazos finos desplazados) en vez de `feTurbulence`.
- Cada pieza móvil es su propia capa (`will-change: transform`); las montañas son 3 `<svg>` separados.
- Sin `backdrop-filter` en el menú; menos pétalos en teléfono.
- Medido en celular simulado al recorrer el inicio: rasterizado GPU 132 ms → 50 ms.

## v3 · Técnicas de referencia, escritas desde cero
Método tomado de reanimate (NiazMorshed2007/reanimate, MIT): spec por elemento → construir → verificar con capturas por cuadro. No se copió código ni recursos de los sitios de referencia; la técnica de estelas sobre un trazado SVG (`getPointAtLength`) se estudió en su ejemplo `meteor.js` y se reescribió como "cometas de tinta".

| Referencia | Elemento | Disparador | Inicio → fin | Duración / curva | Escalonado |
|---|---|---|---|---|---|
| Apple | Manifiesto: cada palabra | scroll, sección fijada 230vh | opacidad .12 → 1 | 120 de 1000 por palabra, lineal, `sync .5` | 880 / n palabras |
| Stripe | Tinta en agua (WebGL) | tiempo + scroll + puntero | fbm con deformación de dominio; alfa ≤ .29 | ~30 fps, ½ resolución (⅓ en teléfono) | — |
| Linear | Foco de aguada en proyectos | puntero | gradiente radial 420px en `--mx/--my` | opacidad .35s | — |
| Clerk/Linear | Cometas de tinta en el borde | hover | 2 cometas, 22 puntos, 0.45 px/ms | entrada/salida 300ms | separación 5px |
| Awwwards | Scroll con inercia | rueda | lerp 0.11 por cuadro | — | — |
| Awwwards | Botones magnéticos | puntero | `translate` 28% / 38% del desplazamiento | regreso 700ms `outElastic(1,.4)` | — |
| Awwwards | Noche de tinta (Flujo) | 30% central del viewport | papel → #141414 | 0.7s CSS | — |
| Japón | Etiqueta vertical | sección activa | kanji + nombre en `writing-mode: vertical-rl` | 500ms `outBack(2)` | — |
| Japón | Kanji gigante 道 | scroll del inicio | translateY 0 → 22vh, rotate 0 → −8° | lineal, `sync .7` | — |

Rendimiento con v3 (celular simulado, scroll del inicio): rasterizado GPU 54 ms (v1: 132 ms).

## Pendiente de decidir
- Elemento propio para cada sección restante (Sobre mí, Tecnologías, Experiencia, Contacto).

## v5 · Impacto visual (`js/extra.js`)
| Elemento | Disparo | De → a | Duración / ease |
|---|---|---|---|
| Transición de tinta | clic en cualquier ancla `#` | mancha (polígono de 96 puntos, borde por suma de ondas) crece desde el clic → sello rojo con el kanji de la sección + nombre → salto instantáneo → la tinta se retrae al centro | 620 ms in, 700 ms out, `cubic-bezier(.7,0,.3,1)` |
| Modo noche (月/日) | botón en la navegación; se guarda en `localStorage 'ian-tema'` | View Transition: la página nueva se revela con una mancha desde el botón | 1000 ms |
| Paleta noche | `html.dark` | papel #1A1814, tinta #EFE7D6; paisaje en siluetas, ensō como luna; Flujo #0B0A08 | — |
| Salpicadura | `pointerdown` (solo escritorio) | anillo + 8 gotas (una roja) que salen en abanico | 620–820 ms `outCirc` |
| Sesgo por velocidad | scroll | `.head` y `.band` `skewY` ±7° según la velocidad, con lerp | continuo, se detiene en reposo |
Todo se desactiva con "reducir movimiento" (el modo noche sigue disponible sin animación).
