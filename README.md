# CISNAL Clínica Dental · demo de web

Demo de una sola página para **CISNAL Clínica Dental** (Carrer Nou, 1, bajo · 46220 Picassent, Valencia).
Web estática sin build: HTML, CSS y JS sin dependencias. MapLibre GL va autoalojado y solo se carga al llegar al mapa.

- Demo publicada: https://cisnal.pages.dev/ (Cloudflare Pages, directorio raíz `/`, sin comando de build)
- Mientras sea demo: `noindex, nofollow` en todas las páginas, cabecera `X-Robots-Tag` en `_headers` y `Disallow: /` en `robots.txt`.

## Dónde se cambia cada cosa

| Qué | Dónde |
|---|---|
| Nota y número de reseñas de Google (**lo primero que hay que actualizar**), reseñas, horario, teléfono, WhatsApp, financiación, redes, modo demo | `js/config.js` |
| Textos de las secciones | `index.html` |
| Colores, tipografía, espaciados | `:root` de `css/styles.css` |
| URL del sitio (`https://cisnal.pages.dev/`) | `js/config.js` (`urlSitio`) y buscar/reemplazar en `index.html` (canonical, Open Graph, JSON-LD) y `sitemap.xml` |
| Envío real del formulario | `modoDemo: false` en `js/config.js` y `FORM_ENDPOINT` en `js/main.js` |

El HTML ya trae los datos escritos (por si el JS no carga) y `main.js` los vuelve a pintar desde `config.js`, así que basta con editar `config.js`. El horario de config.js alimenta el aviso «Abierto ahora / Cerrado» (hora de Madrid, sin festivos) y la tabla por días de «Cómo llegar». El horario del pie, del menú móvil y del JSON-LD está escrito en `index.html`: si cambia, actualizarlo también ahí.

## Identidad visual

Colores muestreados de las fotos de la clínica con `herramientas/muestrear-colores.py` (mediana de cada zona):

| Muestra | Valor | Uso |
|---|---|---|
| Fachada (pared) | `#323136` | Antracita: texto y secciones oscuras |
| Pantalla del gabinete · bloque claro | `#8AC2E1` | Azul cielo: detalles sobre antracita |
| Pantalla del gabinete · bloque medio | `#25536D` | Azul acero: acento (botones secundarios, detalles) |
| Pantalla del gabinete · bloque oscuro | `#020B16` | Azul marino (referencia; casi negro en la foto) |
| Pared de recepción | `#93887B` | Gris piedra: filetes; fondos alternos aclarados (`#F0EEEA`) |
| Sillón del gabinete | `#5D4A3B` | Topo: pequeños detalles |
| Logo (foto de perfil de Instagram) | `#616161` | Referencia del gris del logo |

Todo el texto cumple contraste AA (comprobado par a par). El verde de WhatsApp (`#1A7D43`) solo se usa en los botones de WhatsApp.

Tipografía autoalojada (woff2 variable, subconjunto latino, licencia OFL): **Jost** en toda la web, fina (300) en los titulares y normal en el texto. Es la misma letra con la que está compuesto el logotipo redibujado, así que títulos y logo hablan igual.

### Logo

**No hay logo vectorial de la clínica.** El de `assets/img/` está redibujado: el cisne con el arco se ha vectorizado con potrace a partir del recorte nítido del vinilo de la ventana del gabinete (enderezado y con las proporciones de la foto de perfil de Instagram), y «CISNAL» / «CLÍNICA DENTAL» están compuestos con Jost (light/regular) convertida a trazos.

- `logo.svg` / `logo-blanco.svg`: apilado (fondo claro / oscuro)
- `logo-h.svg` / `logo-h-blanco.svg`: horizontal (cabecera y pie)
- `cisne.svg` / `cisne-blanco.svg`: solo el cisne (monograma de la doctora, marcador del mapa)
- `favicon.svg`, `apple-touch-icon.png`, `icon-192.png`, `logo-512.png`

**Para la versión definitiva hay que pedirle a la clínica el logo en vector** (SVG, AI o PDF) y sustituir estos archivos.

## Control de calidad (anti "hecho por IA")

La página pasa el linter de la skill Hallmark sin fallos (`0 FAIL`, también en modo render). El sello de la primera línea de `css/styles.css` lo exige. No volver a meter: rótulos encima de los títulos, etiquetas en mayúsculas espaciadas, textos unidos con «·», guiones (– —) en el texto, flechas pegadas a botones, puntos de estado, bordes de color a un lado de una caja, tarjetas con icono encima del título, efecto cristal ni colores fuera de los tokens de `:root`.

## Fotos

Fotos subidas por la propia clínica a su ficha de Google (marzo de 2026); ninguna muestra pacientes. Los originales van en `assets/raw/` (ignorada por git, no se publica). Las optimizadas están en `assets/img/` en AVIF y WebP a 480, 800 y 1158 px. No se usa `esterilizacion.jpg` (sale la mano de una persona y la pantalla marca 2020).

`assets/img/mapa-estatico.webp` es una captura del propio mapa 3D: se ve mientras carga y se queda si el mapa falla.

## Pendiente para la versión definitiva

- Logo en vector.
- Fotos de la doctora y del equipo (ahora hay un monograma con el cisne).
- Confirmar que la financiación («hasta 60 meses sin intereses») sigue vigente.
- Precio de la primera visita, si quieren mostrarlo (su web antigua decía 35 € en 2024; no se ha puesto).
- Correo electrónico, n.º de registro sanitario, datos registrales y n.º de colegiada para el aviso legal y la privacidad (los textos legales son una base para revisar).
- Acceso al dominio `cisnalclinicadental.es`, quitar `noindex` (HTML y `_headers`) y cambiar `robots.txt`.
- Destino real del formulario.
- Actualizar nota y reseñas de Google (copiadas el 18/12/2026).

## Despliegue

Cloudflare Pages conectado a GitHub (igual que las otras demos): proyecto `cisnal`, repo `vcf1919/cisnalclinicadental`, sin comando de build y directorio de salida la raíz. Cada `git push` a la rama de producción publica la web en https://cisnal.pages.dev/.

- Rama de producción ahora: `claude/relaxed-cerf-ta0e7o`. Al fusionarla en `main`, cambiarla a `main` en Cloudflare (Workers & Pages → cisnal → Settings → Builds & deployments).
- `assets/raw/` está en `.gitignore`, así que las fotos originales no se publican.
