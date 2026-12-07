# Guardianes de Gaia — Web oficial

Web pública informativa del proyecto privado Guardianes de Gaia 2D.

## Archivos
- `index.html`: portada, noticias, progreso, hoja de ruta, universo y preguntas frecuentes.
- `styles.css`: diseño adaptable para escritorio y móvil.
- `script.js`: navegación móvil y renderizado de los paneles de progreso.
- `data/progress.json`: datos públicos del backlog por departamento e indicadores técnicos.
- `assets/rune.svg`: símbolo mágico vectorial original.

## Progreso público
El indicador visible en la web muestra el porcentaje de hitos cerrados del Plan Maestro R47, no un porcentaje de finalización del videojuego.
- H01 cerrada.
- H02 en curso.
- 1 de 9 hitos cerrados = 11% (redondeado).
Las fases tienen alcances diferentes; no se debe presentar ese valor como porcentaje global de código, contenido o juego terminado. La primera versión jugable sigue pendiente de validación.

## Hoja de ruta
La sección pública resume H02–H09 del Plan Maestro R47. Los estados y objetivos deben actualizarse cuando Dirección General apruebe cambios. Las etapas futuras no son fechas comprometidas.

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
- M01 y C02: trabajo preparado o bloqueado que aún no tiene validación de motor.

No se deben sumar los porcentajes de tarjetas ni usarlos como porcentaje global del juego. La primera versión jugable sigue pendiente.

## Galería visual pública

La galería usa recursos existentes del repositorio del videojuego y mantiene enlaces fijados a commits concretos para preservar la procedencia:

- Darien: atlas idle P08 y walk P06 de la base R42. Aceptados visualmente; las pruebas físicas siguen pendientes.
- Lía, Mirea e Ivar: se muestran como material pendiente. Las referencias históricas recuperadas no se presentan como sprites canónicos o definitivos.
- Arsenal W11–W17: comparativas originales de la entrega candidata Visual 1 (PR #105). Se etiquetan como provisionales; no tienen aprobación artística definitiva ni validación corporal/completa.
- Marcas de Ceniza M17: previews SVG de la entrega candidata Mundos (PR #97). Son vistas técnicas, no capturas del juego ni mapas activados en producción.
- Criaturas, habilidades y gameplay: se mantienen como pendientes hasta disponer de material original aprobado y capturas verificadas.

Las imágenes se abren desde sus recursos originales en GitHub. No se generan ilustraciones sustitutivas ni se presentan prototipos como contenido final.

## Enciclopedia pública

La sección **Enciclopedia de Gaia** se alimenta de `data/encyclopedia.json` y se presenta en `#enciclopedia` dentro de la portada.

- 42 fichas individuales en cinco categorías: 22 criaturas, 12 jefes y élites, 4 entradas de mundos y biomas, 1 de compañeros y 3 habilidades.
- Las especies que antes estaban agrupadas se separaron en entradas individuales, sin añadir historia ni mecánicas no confirmadas.
- Filtros por categoría y búsqueda en títulos, descripciones, etiquetas y datos registrados.
- Cada ficha se puede desplegar para consultar los datos confirmados, los aspectos pendientes, las relaciones con otras entradas y el estado de su ilustración.
- Los enlaces entre fichas permiten abrir la entrada relacionada aunque haya un filtro activo.
- Cada entrada muestra su estado editorial: base aprobada, idea registrada o diseño registrado.
- Marcas de Ceniza es el reino piloto aprobado como base del primer vertical slice: cinco mapas grandes y una sexta escena de jefe; los otros diez mapas se reservan para futuras expediciones.
- El resto de criaturas, jefes, compañeros, sistemas ambientales y habilidades se presenta como ideas de desarrollo, no como contenido final.
- No se redacta lore individual ni se publican diseños como canónicos antes de completar la historia principal y revisar las entradas.
- La idea de Levitar conserva su criterio registrado: se desbloquea en el árbol de habilidades y solo funciona en zonas señalizadas, incluso después de desbloquearla.

Para añadir o corregir entradas, editar `data/encyclopedia.json`. Mantener los campos `id`, `category`, `type`, `status`, `statusKind`, `title`, `summary`, `terms` y `dossier`. El objeto `dossier` contiene:
- `facts`: datos que ya están registrados.
- `pending`: aspectos que todavía deben decidirse.
- `related`: enlaces a otras fichas mediante su `id`.
- `illustration`: estado editorial del arte asociado.

Los valores de `statusKind` admitidos son `approved`, `idea`, `design` y `pending`.
