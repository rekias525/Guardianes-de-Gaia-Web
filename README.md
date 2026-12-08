# Guardianes de Gaia — Web oficial

Web pública informativa del proyecto privado Guardianes de Gaia 2D.

## Archivos
- `index.html`: portada, noticias, progreso, hoja de ruta, universo y preguntas frecuentes.
- `styles.css`: diseño adaptable para escritorio y móvil.
- `script.js`: navegación móvil y renderizado de los paneles de progreso.
- `data/progress.json`: datos públicos del backlog por departamento e indicadores técnicos.
- `assets/rune.svg`: símbolo mágico vectorial original.
- `assets/gaia-hero.svg`: ilustración ambiental original para la portada; no es una captura del videojuego.
- `assets/gaia-worlds.svg`: ilustración ambiental original para la sección del universo; no representa un mapa jugable aprobado.

## Progreso público
El indicador visible en la web muestra el porcentaje de hitos cerrados del Plan Maestro R47, no un porcentaje de finalización del videojuego.
- H01 cerrada.
- H02 en curso.
- 1 de 9 hitos cerrados = 11% (redondeado).
Las fases tienen alcances diferentes; no se debe presentar ese valor como porcentaje global de código, contenido o juego terminado. La primera versión jugable sigue pendiente de validación.

## Hoja de ruta y VJ-01 (actualización 08/12/2026)

La sección pública resume H02–H09 del Plan Maestro R47. H02 sigue activa y la secuencia de integración es G03 → M01 → C01 → W01 → V01 → U01. G03 fue aceptada excepcionalmente para continuar H02 sobre evidencia local; no equivale a CI remota ni a pruebas físicas. Las demás entregas siguen como candidatas o en desarrollo y no se consideran integradas por estar publicadas en PR.

**Objetivo VJ-01: 07/01/2027.** Es una meta de planificación ambiciosa, no una fecha comprometida ni un anuncio de lanzamiento público. El alcance obligatorio incluye Roguelite, Coliseo y Panteón, los cuatro guardianes (Darien, Lía, Mirea e Ivar) y las plataformas Windows y Android. La última instrucción de Dirección General confirma los tres modos; la fase y ventana específicas de Panteón siguen pendientes de sincronización con el calendario R47.

La jerarquía de Mundos queda definida como **Reino → Mundos → Niveles**, con desbloqueo progresivo entre mundos. Marcas de Ceniza es el reino piloto. Mundos debe clasificar los quince mapas grandes candidatos y la arena técnica; la selección de cinco mapas y un jefe definitivo sigue siendo una propuesta pendiente de validación, no un límite productivo ni una estructura 3 × 5 aprobada.

Para VJ-01 se requiere un arsenal inicial seleccionado y logros imprescindibles para las actividades reales; no se exige completar las 350 armas ni los 120 logros. Los catálogos completos siguen como objetivos del juego completo.

Ventanas orientativas: H02 08–14 dic; H03 15–21 dic; H04/H05 22–28 dic; H06 29 dic–02 ene; H07 03–07 ene. Son objetivos de coordinación sujetos a dependencias, pruebas y disponibilidad del entorno.

## Indexación y página de error

- `robots.txt` permite rastreo público e indica el sitemap.
- `sitemap.xml` publica la URL canónica de la portada.
- `404.html` ofrece una salida accesible y coherente con el diseño cuando una ruta no existe.

## Publicación con GitHub Pages
1. Abre **Settings** en este repositorio.
2. En el menú lateral, entra en **Pages**.
3. En **Build and deployment**, elige **Deploy from a branch**.
4. Selecciona la rama `main` y la carpeta `/(root)`.
5. Pulsa **Save**.

## Criterios editoriales
- Diferenciar lo planificado, en curso, implementado y validado.
- No presentar arte conceptual como captura de gameplay.
- No publicar código, credenciales ni documentación interna.
- No anunciar fechas de lanzamiento sin aprobación.
- Revisar fechas, porcentajes y textos antes de cada publicación.
- Mantener la web pública separada del repositorio privado del videojuego.

## Paneles de progreso por departamento y sistema

Los paneles se alimentan de `data/progress.json` y se actualizan editando ese archivo.

### Porcentajes departamentales
Se calculan como tareas del backlog R47 aceptadas ÷ tareas asignadas a ese departamento. Las tareas compartidas se contabilizan en cada departamento responsable. No se ponderan por esfuerzo, tamaño ni horas. Por tanto, miden cierre de tareas del backlog, no el porcentaje de trabajo realizado ni el porcentaje de videojuego terminado.

Una tarea en borrador, candidata, en desarrollo o pendiente de pruebas no se cuenta como aceptada. Los estados especiales y las limitaciones se explican en cada tarjeta.

### Indicadores de sistemas
Cada cifra incluye su propio significado:
- Hitos: hitos R47 cerrados de nueve.
- Logros: validación histórica de reglas en R42, no certificación de la candidata actual.
- Recursos visuales: recursos provisionales, no aprobaciones definitivas.
- G03: tasa de comprobaciones locales superadas; no equivale a CI remota ni a finalización del sistema.
- M01 y C02: trabajo preparado o bloqueado que aún no tiene validación de motor. M01 necesita pruebas de extremo a extremo en Roguelite, Coliseo y Panteón, los tres modos obligatorios de VJ-01. Los eventos simulados en fixtures no bastan.

No se deben sumar los porcentajes de tarjetas ni usarlos como porcentaje global del juego. La primera versión jugable sigue pendiente.


## Fichas públicas de los cuatro guardianes

La sección `#guardianes` de la galería muestra únicamente identidades elementales respaldadas por el canon recuperado y el estado real de los recursos visuales.

- Darien: fuego. Idle P08 y walk P06 aceptados visualmente en R42; run R01 provisional; P03 es un candidato reproducible, no aprobado ni integrado.
- Lía: agua. Referencias y prototipos históricos; originales completos y aceptación pendientes.
- Mirea: estrella. Referencias y prototipos históricos; originales completos y aceptación pendientes.
- Ivar: rayo. Referencias y prototipos históricos; originales completos y aceptación pendientes.
- El dossier V0.3 y el catálogo técnico identifican los elementos como canon, pero advierten que habilidades, cifras y estilos de arma son propuestas jugables, no hechos canónicos. Por eso la web no publica poderes ni estadísticas como definitivos.
- Para Lía, Mirea e Ivar faltan originales completos, ocho orientaciones, idle, walk/run, ataque, daño, derrota, sockets y aceptación. La revisión documental no equivale a pruebas nuevas de Godot o dispositivos.

La ficha se mantiene en HTML estático para no crear un segundo catálogo de personajes ni duplicar los datos del juego. La información visible se limita al canon recuperado y al estado editorial público de los recursos.

## Galería visual pública

La galería pública muestra únicamente material expresamente autorizado. Los recursos internos del videojuego no se cargan ni enlazan; mientras no exista una versión autorizada, se muestran marcadores de material reservado:

- Darien: atlas idle P08 y walk P06 de la base R42, aceptados visualmente. Run R01 sigue provisional; ataque P03 es candidato reconstruible, no aprobado ni integrado. No hay nuevas pruebas de motor o físicas acreditadas.
- Lía, Mirea e Ivar: referencias y prototipos históricos, no sprites canónicos. Sus originales completos y aceptación siguen pendientes. En R42, Darien es el único con idle P08 y walk P06 aceptados visualmente; run R01 sigue provisional y ataque P03 es candidato. La galería no enlaza documentación técnica interna.
- Arsenal W11–W17: siete familias visuales descritas como provisionales; no tienen aprobación artística definitiva ni validación corporal/completa. Sus comparativas originales no se publican desde el repositorio privado.
- Marcas de Ceniza M17: vistas técnicas candidatas, no capturas del juego ni mapas activados en producción. La galería conserva las descripciones y el inventario público de los 15 IDs candidatos; las vistas originales y la arena técnica no se publican desde el repositorio privado.
- Criaturas, habilidades y gameplay: se mantienen como pendientes hasta disponer de material original aprobado y capturas verificadas.

No se generan ilustraciones sustitutivas de personajes, criaturas, habilidades ni gameplay. Las dos ilustraciones ambientales de la web son decoración editorial original y están identificadas como ilustraciones de la web, no como arte del videojuego. No se presentan prototipos como contenido final.

## Enciclopedia pública

La sección **Enciclopedia de Gaia** se alimenta de `data/encyclopedia.json` y se presenta en `#enciclopedia` dentro de la portada.

- 42 fichas individuales en cinco categorías: 22 criaturas, 12 jefes y élites, 4 entradas de mundos y biomas, 1 de compañeros y 3 habilidades.
- Las especies que antes estaban agrupadas se separaron en entradas individuales, sin añadir historia ni mecánicas no confirmadas.
- Filtros por categoría y búsqueda en títulos, descripciones, etiquetas y datos registrados.
- Cada ficha se puede desplegar para consultar los datos confirmados, los aspectos pendientes, las relaciones con otras entradas y el estado de su ilustración.
- Los enlaces entre fichas permiten abrir la entrada relacionada aunque haya un filtro activo.
- Cada entrada muestra su estado editorial: base aprobada, idea registrada o diseño registrado.
- Marcas de Ceniza es el reino piloto aprobado. La estructura vigente es Reino → Mundos → Niveles, con desbloqueo entre mundos; no existe un límite fijo de cinco mapas. Los quince mapas grandes candidatos y la escena de jefe deben clasificarse y validarse, y no se cuentan como integrados.
- El resto de criaturas, jefes, compañeros, sistemas ambientales y habilidades se presenta como ideas de desarrollo, no como contenido final.
- No se redacta lore individual ni se publican diseños como canónicos antes de completar la historia principal y revisar las entradas.
- La idea de Levitar conserva su criterio registrado: se desbloquea en el árbol de habilidades y solo funciona en zonas señalizadas, incluso después de desbloquearla.

Para añadir o corregir entradas, editar `data/encyclopedia.json`. Mantener los campos `id`, `category`, `type`, `status`, `statusKind`, `title`, `summary`, `terms` y `dossier`. El objeto `dossier` contiene:
- `facts`: datos que ya están registrados.
- `pending`: aspectos que todavía deben decidirse.
- `related`: enlaces a otras fichas mediante su `id`.
- `illustration`: estado editorial del arte asociado.

Los valores de `statusKind` admitidos son `approved`, `idea`, `design` y `pending`.


## Actualización editorial VJ-01 — 08/12/2026

El contenido público de la web debe mantenerse alineado con las últimas decisiones aprobadas por Dirección General.

- No presentar cinco mapas como límite del primer reino. Usar la jerarquía Reino → Mundos → Niveles.
- Mantener como requisitos de VJ-01 Roguelite, Coliseo y Panteón, los cuatro guardianes y Windows + Android. No asignar una ventana específica a Panteón hasta sincronizar el calendario con la última instrucción de Dirección General.
- Presentar 07/01/2027 únicamente como objetivo ambicioso de planificación, no como fecha garantizada ni lanzamiento público.
- Distinguir el arsenal inicial y los logros imprescindibles de los catálogos completos de 350 armas y 120 logros, que no son requisitos completos de VJ-01.
- Mantener la fecha del panel sincronizada con `data/progress.json`; comprobar el estado de PRs antes de cambiar porcentajes o marcar tareas como aceptadas.
- La web es pública e informativa; el videojuego sigue siendo un proyecto privado pensado inicialmente para el creador y sus amigos. No añadir descarga pública ni formulario de acceso sin autorización.


## Actualización editorial — propuesta de Mundos y validación de M01 (08/12/2026)

- Mundos debe clasificar los 15 mapas candidatos y la arena técnica. La selección de cinco mapas y un jefe definitivo sigue siendo una propuesta pendiente de validación; no hay un límite productivo aprobado ni asignación definitiva.
- M01 sigue sin aceptación: faltan pruebas E2E reales de esquivas en Roguelite, Coliseo y Panteón, los tres modos obligatorios de VJ-01. Un evento emitido manualmente en un fixture no demuestra el flujo de juego.
- V02 sigue en desarrollo. En R42, Darien es el único con idle P08 y walk P06 aceptados visualmente; Lía, Mirea e Ivar requieren originales completos y aceptación. No convertir recursos provisionales en contenido definitivo.
- Mantener todos los porcentajes del panel vinculados a su definición y no inferir finalización global del videojuego.


## Diario de desarrollo público

La sección `#desarrollo` se alimenta de `data/devlog.json`. Mantiene separadas las fases del Plan Maestro, las puertas de integración, las decisiones fechadas y los estados de validación.

- `phase` y `base` identifican la fase activa y la base estable aceptada.
- `target` presenta el objetivo de planificación con su advertencia de que no es una fecha garantizada.
- `scope` enumera los pilares de VJ-01.
- `workstreams` resume las entregas G03, M01, C01, W01, V01, V02 y U01; sus estados distinguen aceptación excepcional, candidatas y pruebas pendientes.
- `entries` conserva decisiones fechadas, sin convertir propuestas en contenido aprobado.
- `milestones` muestra H01, H02 y H03. Las fechas futuras solo se publican cuando el plan las confirma.

El diario se contrasta con el Plan Maestro R47 y el panel `data/progress.json`. Una entrega en borrador, una prueba preparada o una aceptación basada en evidencia local no se presenta como integración completa, CI remota satisfactoria ni validación física.


## Interpretación de indicadores (08/12/2026)

Las tarjetas de `data/progress.json` pueden definir `displayValue`, `metricScope`, `readingGuide` y `showBar`. La barra solo aparece cuando el dato tiene un numerador/denominador comparable y explícito. Referencias históricas y recuentos provisionales se muestran sin barra para evitar porcentajes engañosos.

- Plan Maestro: hitos cerrados de nueve.
- Logros: dato histórico de R42; no es progreso actual de M01.
- Recursos visuales: recuento provisional; no se divide entre las 350 armas.
- G03: comprobaciones locales asociadas a una aceptación excepcional, no CI remota.
- M01: validación de motor pendiente; las suites preparadas no cuentan como ejecutadas.
- C02: IDs auténticos verificados, fuera del alcance obligatorio completo de VJ-01.

Las barras y porcentajes de tarjetas distintas no se suman ni producen un porcentaje global del videojuego.


## Noticias y anuncios públicos

La sección `#noticias` se alimenta de `data/news.json`. Este archivo es la fuente editorial de las publicaciones visibles en la web.

Cada elemento usa:
- `id`: identificador estable y único.
- `date` y `dateLabel`: fecha ISO para ordenar y fecha legible para mostrar.
- `order`: prioridad descendente para ordenar noticias del mismo día.
- `category` y `categoryLabel`: categoría de filtro y etiqueta editorial.
- `title` y `summary`: titular y resumen público.
- `link` y `linkLabel`: destino interno o URL HTTPS y texto del enlace.

Para publicar una novedad, añade un elemento a `items`, actualiza `updatedAt` y conserva el orden cronológico. La página destaca automáticamente la publicación más reciente y construye el archivo con filtros por categoría. El HTML conserva contenido de respaldo si el archivo JSON no carga.

Criterios editoriales:
- Publicar solo hechos comprobables en el registro del proyecto, el diario, el panel o una entrega publicada.
- Marcar expresamente las propuestas como «en revisión» o «candidatas».
- No presentar una PR abierta como código integrado ni pruebas preparadas como pruebas ejecutadas.
- No anunciar fechas de lanzamiento: los objetivos de planificación no son promesas.
- No publicar información privada, enlaces de acceso interno ni materiales no autorizados.


## Catálogo público de futuras implementaciones

La sección `#futuro` conserva el resumen de las fases H02–H09 y añade un catálogo filtrable alimentado por `data/roadmap.json`.

- Los estados disponibles son `active`, `review`, `planned` y `future`.
- El catálogo permite filtrar por estado y buscar por fase, título, categoría, resumen y detalles.
- H02 y sus entregas G03, M01, C01, W01, V01, V02 y U01 mantienen sus estados diferenciados. Una aceptación excepcional basada en evidencia local no se presenta como CI remota ni como prueba física.
- H03–H07 resumen el trabajo planificado para VJ-01. El objetivo del 07/01/2027 sigue siendo ambicioso y no garantizado.
- La selección propuesta de cinco mapas de los quince candidatos y un jefe definitivo permanece pendiente de validación por Mundos; no es un límite productivo aprobado y los recursos no se consideran integrados.
- H08 identifica objetivos del juego completo, como siete reinos, 105–140 mapas normales de referencia, siete escenarios de jefe, 350 armas, 120 logros, equilibrio y evento del Vacío.
- H09 recoge historia individual y funciones sociales como expansiones futuras.
- Las ideas de la enciclopedia no se duplican en este catálogo: conservan su propio registro en `data/encyclopedia.json`.

Para mantenerlo actualizado, editar `data/roadmap.json` y conservar la distinción entre estado real, planificación y objetivos futuros. No marcar una entrega como aceptada sin decisión y evidencia de Dirección General.


## Publicación segura de la galería

La galería pública no debe cargar imágenes ni enlazar documentación desde el repositorio privado `Guardianes-de-Gaia-2D`.

- Los sprites de Darien, las siete comparativas del arsenal y las cuatro vistas técnicas de Marcas de Ceniza se muestran como marcadores de material reservado mientras no exista una copia expresamente autorizada para difusión pública.
- No se copian recursos del videojuego al repositorio web por defecto.
- No se enlazan PR ni carpetas del repositorio privado desde la web pública.
- Para publicar una imagen, primero debe aprobarse su difusión y después incorporarse como archivo local a `assets/` en este repositorio.
- La ficha, el nombre, la categoría y el estado editorial pueden mantenerse visibles sin exponer los archivos originales.

## Validación automatizada

El repositorio incluye un workflow de GitHub Actions que valida los archivos públicos en cada push y en las propuestas dirigidas a `main`.

- Comprueba que los archivos JSON se pueden leer y que los IDs del catálogo/noticias no están duplicados.
- Comprueba los estados y filtros de `data/roadmap.json`.
- Comprueba IDs, anclas internas y recursos locales de `index.html`.
- Impide publicar enlaces directos al repositorio privado del videojuego.
- Ejecuta `node --check script.js` y pruebas de navegador Chromium en escritorio y móvil (carga del catálogo, filtros, búsqueda, panel de departamentos, privacidad y desbordamiento horizontal).

La validación automatizada es complementaria: no sustituye la revisión visual en escritorio y móvil ni la aceptación de Dirección General.

## Accesibilidad y SEO

La portada declara español, título, descripción, URL canónica y metadatos Open Graph/Twitter. Incluye datos estructurados `WebSite`, `robots.txt` y un sitemap para la URL canónica.

Las pruebas de navegador comprueban navegación del menú por teclado, cierre con Escape, retorno del foco, contraste y reglas WCAG mediante axe-core en escritorio y móvil. Los recursos decorativos usan texto alternativo vacío y los elementos informativos conservan nombres accesibles.

No se publica una imagen social de vista previa hasta disponer de una imagen rasterizada aprobada para difusión. La comprobación de SEO técnico no equivale a verificar indexación o posicionamiento en buscadores.
