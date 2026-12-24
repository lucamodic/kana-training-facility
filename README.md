# Kana Training Facility v37.2

### Cambios de v37.2

- Torre: los objetos nuevos salen de una cápsula que se abre. Un toque en la ventana de premios muestra todo de una.
- Sello 合格 al dominar un carácter y pétalos de sakura al completar un calabozo.
- Las cápsulas y los pétalos respetan la opción del sistema de reducir movimiento. Con «Animaciones rápidas» los objetos aparecen ya abiertos.

### Cambios de v37.1

- Torre: botón para reclamar todos los premios juntos, con una ventana que muestra los fragmentos y objetos recibidos.
- Los premios sueltos usan la misma ventana y al cerrarla se vuelve al mismo lugar de la lista.
- El número de la pestaña Premios cuenta todas las etapas listas.

### Cambios de v37.0

- Torre rediseñada con la estética de la página: ventanas `.EXE`, fondo de puntitos, encabezado como el del sitio y objetos en cápsulas con el color de su rareza.
- Navegación en una barra de tareas inferior. En horizontal y en pantallas anchas pasa a pestañas de carpeta.
- Equipo: lista con cursor y ventana del objeto elegido alineada con las demás. Queda a la vista mientras se recorre el bolso, con la comparación contra lo que se lleva puesto.
- Combate: las tres acciones son una lista de botones anchos.
- Modo oscuro solo para la torre, con una versión propia para cada uno de los 10 temas. Medianoche también tiene su versión clara. Se recuerda en el dispositivo y no cambia el resto de la página.
- Partidas, objetos y progreso de v36 siguen funcionando. Recursos y caché PWA actualizados a 37.0.

### Cambios de v36.0

- Torre: técnica secreta (奥義) que se carga con 8 aciertos y se lanza armando la lectura con fichas de kana. Si la lectura es ambigua usa letras.
- Dojo: práctica sin fin, sin vida ni enemigos. Cada carácter pasa por significado, lectura, reconocimiento y escritura, y lo que se falla vuelve enseguida. Se puede entrar con los más difíciles o con lo que se falló en una partida.
- Aprender cosas nuevas: entrada directa a lo que todavía no se vio, de a pocos, con ficha (kana, lectura, significado, nota y palabras de ejemplo) antes de practicar. Las fichas de los combates también muestran kana, voz y ejemplos.
- Los 10 jefes finales tienen rasgos propios y, al vencerlos, se suman como compañeros con un efecto que mejora en cada dificultad.
- Santuarios y tiendas en el camino, cambio de opciones de mejora por fragmentos y revancha: cada derrota seguida en un calabozo da una mejora inicial, hasta 4.
- Encargos cortos que no se terminan, rangos japoneses (十級 a 名人), álbum de caracteres con medallas e historial de partidas.
- Voz japonesa opcional si el dispositivo la tiene instalada, animaciones rápidas y botón para equipar lo mejor.
- Copia de seguridad de la torre en un archivo, y pedido de almacenamiento persistente al navegador.
- Las partidas y el progreso de v35 siguen funcionando. Recursos y caché PWA actualizados a 36.0.

### Cambios de v35.0

- Nuevo juego «La torre de los kanjis» dentro de «Deslizá y jugá»: combate por turnos sin reloj contra los caracteres elegidos, con jefes, rivales, cofres, descansos y 26 mejoras por partida.
- 10 calabozos con escenario, regla, guardián y jefe final propios. Se abren en orden y cada uno tiene Normal (día), Difícil (atardecer), Maestro (noche) y Maestro +1 en adelante (eclipse). También hay una torre infinita.
- Equipo permanente en cuatro rarezas (arma, armadura y amuleto), 12 legendarios con efectos ligados al estudio, herrería con fragmentos y objetivos con premio.
- Ningún objeto responde ni quita opciones: el daño por acierto tiene un tope según el tipo de enemigo.
- Trabaja con tandas de hasta 8 caracteres. Lo que se falla vuelve enseguida y un carácter se domina al acertarlo a la primera en 3 peleas.
- Modo clásico y modo sin muerte. La partida se guarda en cada turno; nivel, objetos y calabozos quedan por cuenta en el dispositivo y no se sincronizan.
- En celulares se pueden cerrar el reloj de estudio y el mini to-do, y volver a abrirlos desde el inicio. Los botones de ambos ahora son iguales.
- Recursos y caché PWA actualizados a 35.0.

### Cambios de v34.0

- «Deslizá y jugá»: feed vertical sin fin con tarjetas y preguntas, y el minijuego Lluvia de caracteres. Combinan la selección actual, Custom, Travel Essentials y packs, y funcionan sin conexión.
- Si un carácter está repetido entre Custom y las otras pestañas, los packs y el feed avisan y conservan solo la versión de Custom.
- Los errores del feed y del minijuego quedan como repasos pendientes. El avance propio del feed se guarda por cuenta en el dispositivo y no se sincroniza.
- El service worker ya no mezcla el HTML de una versión nueva con los archivos guardados de la anterior.
- Recursos y caché PWA actualizados a 34.0.

### Cambios de v33.0

- En celulares, deslizar sobre los selectores de Hiragana, Katakana, Kanji y Custom ya no marca ni desmarca caracteres: solo un toque intencional cambia la selección. El arrastre con mouse sigue igual en computadora.
- Service worker v33: archivos versionados desde caché, navegación con límite de espera y respaldo local, y mensajes para verificar o preparar los recursos sin conexión. Actualizar no borra IndexedDB ni localStorage.
- Si la sesión de Supabase expira, la cuenta sigue recordada en el dispositivo y el progreso offline queda pendiente hasta volver a iniciar sesión. Solo «Cerrar sesión» pasa a modo invitado.
- Los ajustes y selecciones guardan su hora local para que un snapshot más antiguo del servidor no los reemplace.
- 147 kanjis nuevos para viajar en cuatro categorías «Travel» y 30 palabras nuevas de viaje. El botón «Travel Essentials» marca los kanjis de viaje y Word Challenge permite practicar las 36 palabras de viaje directamente.
- Nuevo apartado «Offline Readiness» en Mi progreso, con el botón «Prepare for offline use».
- Recursos y caché PWA actualizados a 33.0.

### Cambios de v32.1

- Nuevo mini to-do flotante y movible, con tareas de texto libre o vinculadas a un pack.
- Cada tarea puede configurarse para completarse entre 1 y 99 veces, con avance, deshacer y borrado.
- Los packs vinculados se pueden cargar directamente desde la tarea; la lista se actualiza al crear o borrar packs.
- Las tareas, el estado minimizado y la posición se conservan localmente por cuenta.
- Recursos y caché PWA actualizados a 32.1.

### Cambios de v32.0

- Manga Reader sincroniza páginas, OCR, explicaciones, recuadros y capítulos con Supabase; las imágenes comprimidas se guardan en Storage privado.
- El botón **Sync manga** de Mi progreso migra la biblioteca local existente sin volver a analizar las páginas.
- Las páginas nuevas se sincronizan automáticamente y el OCR reintenta localizar cualquier texto que llegue sin recuadro.
- Diseño móvil reforzado para los controles del lector y la sincronización.

- Navegación principal visible antes de los controles de sesión en tablet y móvil.
- Encabezado, pestañas y grupos de botones reorganizados para evitar cortes y solapamientos entre 320 px y escritorio.
- Filtros de Custom y Gramática adaptados a dos filas cuando el espacio es reducido.
- Recursos y caché PWA actualizados a 32.0.

### Cambios de v31.8

- La selección de elementos en Custom ahora se conserva al cerrar o recargar la PWA, separada por cuenta.
- Recursos y caché PWA actualizados a 31.8.

### Cambios de v31.7

- Repaso espaciado por elemento y habilidad: los aciertos vencen a 1, 3, 7, 14, 30 y 60 días; un error vuelve a los 10 minutos. Repetir aciertos antes del vencimiento no aumenta el intervalo. Se registran respuestas nuevas de Kana, palabras, Custom, Grammar y exámenes; las pasadas guiadas no cuentan.
- En Mi progreso, “Preparame una práctica” permite elegir entre 1 y 100 preguntas. Prioriza vencimientos y errores, e incorpora una porción de material nuevo seleccionado y de la colección Custom. “Repasar pendientes” incluye únicamente repasos vencidos. Puede ofrecer menos preguntas cuando no hay suficiente material elegible.
- Los repasos se sincronizan mediante eventos `custom_review` con `studyReview: true` e identificadores separados de los elementos Custom. No requiere migración SQL. Los resultados se siguen guardando, pero Mi progreso ya no muestra la lista de historial de prácticas y exámenes. El calendario empieza con las respuestas realizadas desde esta versión; no reconstruye fechas históricas de dominio.
- Custom incorpora “Romaji + significado”: dos campos y corrección separada, con acierto global solo cuando ambos son correctos. Incluye únicamente elementos que tienen ambas respuestas, también en aprendizaje guiado y una pasada. Se conserva la preferencia y el detalle de ambas respuestas en el historial.
- Recursos y caché PWA actualizados a 31.7.

Grammar es la quinta pesta?a del home, junto a Kana y Custom: comparte el marco y la columna de opciones sin cambiar la URL ni mover el scroll. Las pr?cticas y resultados regresan a esta pesta?a.

### Cambios de v31.4

Grammar y Manga Reader comparten tipograf?a, bordes y estado activo con las pesta?as de colecci?n. Se elimin? el espacio entre la navegaci?n de Grammar y su panel.

### Cambios de v31.3

Grammar usa filtros compactos como Custom. La navegaci?n superior comparte altura y alineaci?n, y el estado activo corresponde a la secci?n visible.

### Cambios de v31.2

Custom es la cuarta pestaña del selector del home, al lado de Hiragana, Katakana y Kanji. Cambia el contenido y las opciones en el mismo layout, sin navegación ni scroll programáticos. Characters/Words/All son filtros compactos con el total de elementos guardados; la selección se muestra aparte. Se verificó con una colección de 36 elementos en escritorio y móvil.

Se retir? tambi?n Focus time de Custom: las sesiones comienzan sin l?mite aunque hubiera opciones antiguas guardadas. Rapid Fire sigue disponible.

### Cambios de v31.1

Se retiró el bloque «Your little study timer / Focus time» del home, incluidos sus textos de ayuda. Las prácticas originales comienzan sin límite de sesión aunque existiera un temporizador guardado. Rapid Fire, el reloj general y las opciones de Custom/Grammar siguen disponibles.

### Cambios de v31.0

- Navegación compartida entre las bibliotecas, transición breve y recuperación del scroll al volver. El historial del navegador acompaña los cambios de sección; las prácticas activas deben finalizar antes de cambiar a otra actividad.
- Custom y Grammar usan las tarjetas de temporizador y Rapid Fire del diseño original. Los paneles de biblioteca y configuración quedan alineados en escritorio y se apilan en móvil. El panel original del home conserva su estructura.
- Custom: progreso de aprendizaje, contador del límite de respuestas, resumen de avance, selección de errores para repasar y sesiones guardadas en Mi progreso. El feedback de palabras conocidas reutiliza el desglose del catálogo; para palabras propias conserva las notas disponibles.
- Grammar: horas/minutos, hasta 10.000 intentos, Rapid Fire desde 1 segundo, preferencias persistentes y reloj ocultable. Estadísticas de lectura/significado por separado, puntaje parcial corregido y repaso de frases sin duplicados.
- Romaji: un corrector compartido en Kana, palabras, Custom, Grammar, Manga y exámenes. Acepta macrones (también Unicode descompuesto) y circunflejos frente a la escritura equivalente: `gakkō/gakkou`, `ōkii/ookii`, `sū/suu`, etc. Conserva las diferencias entre vocal corta y larga y entre `oo/ou` o `ee/ei` escritos literalmente. La equivalencia con macrones se aplica cuando alguna de las dos lecturas los usa; no se modifica el significado de las respuestas.
- Exámenes: desglose por habilidad/categoría, repaso seleccionable con feedback, reintento, siguiente examen recomendado y detalle de intentos anteriores. Los repasos se guardan aparte y no acreditan un examen.
- Manga: página y diálogo recientes por capítulo, posición de lectura local, anterior/siguiente, zoom, lectura amplia y atajos (`←`, `→`, `+`, `-`; `Esc` cierra la lectura amplia). No intercepta esos atajos cuando escribís una respuesta.
- Exportación/importación de la biblioteca de manga con imágenes y análisis. La importación es una combinación atómica por cuenta: conserva los registros existentes y rechaza copias inválidas antes de escribir. El límite del archivo de importación es 200 MB. Las páginas siguen siendo locales; no se agregó sincronización de imágenes ni llamadas a la IA.
- Desde el lector se puede practicar la colección guardada con el origen del capítulo actual.

No requiere migraciones SQL ni cambios de configuración en Vercel/Supabase. Las sesiones usan el evento existente `exam_attempt`; se conserva la base IndexedDB del lector. Los recursos y el service worker están versionados como `31.2`.

## Desarrollo y verificación

```sh
npm ci
npm test
npm run test:browser
```

Los tests de navegador levantan un servidor estático local y lo cierran al terminar. En Windows utilizan Edge o Chrome instalado; en otros entornos se puede instalar Chromium con `npx playwright install chromium`. Las pruebas usan datos locales y respuestas simuladas para el permiso del lector; no consumen análisis de IA ni escriben en Supabase. `node scripts/serve.cjs` permite revisar el sitio en `http://127.0.0.1:4173`.

Los tests cubren equivalencias de romaji, sesiones guiadas y con límites, resultados y repasos, navegación y scroll, layout móvil/escritorio, recuperación de lectura y combinación de copias de biblioteca.

## Historial: v30.0 — Grammar Foundations

## Novedades

- **Grammar / Gramática** es una sección independiente. Está entre Custom y Manga Reader en la navegación; en pantallas medianas y móviles la barra se reorganiza automáticamente.
- 13 lecciones agrupadas en Basics, Particles, Verbs y Adjectives, con 39 oraciones de práctica y explicaciones en inglés y español.
- Cada pregunta muestra una oración en japonés y exige **dos respuestas separadas**: lectura en romaji y significado. Ambas deben acertarse para sumar un punto.
- El corrector acepta variantes de significado precargadas; cuando una traducción válida no coincide con las variantes, el usuario puede marcarla como válida después de revisar la corrección. La lectura se corrige por separado.
- Modos **Learn my selection** (3 pasadas guiadas y 3 evaluadas), **Infinite practice** y **One Pass**, con temporizador, límite de intentos y Rapid Fire.
- Panel de opciones a la derecha como en Custom/Hiragana, tarjetas seleccionables, ventana de lección, estadísticas y pantalla de resultados con oraciones para repasar.
- Los resultados de sesiones terminadas se guardan mediante el sistema existente de progreso (`exam_attempt`, `examId: grammar-practice`). Si el usuario inició sesión, el sistema existente de sincronización se encarga de enviarlos a Supabase. **No hace falta ejecutar SQL adicional**.
- La selección de lecciones se guarda localmente para cada perfil del navegador.
- **Manga Reader permanece intacto**: no hay extracción gramatical, nuevos pedidos a la IA ni cambios en el caché de mangas.

## Rapid Fire y My Study Time en v30

- **Rapid Fire:** los segundos restantes se ven junto a una barra de progreso en Kana, Custom y Grammar. Al responder correctamente, incorrectamente o agotar el tiempo, la pregunta queda en pantalla con su corrección. Solo avanza al pulsar «Siguiente»; el temporizador por pregunta se detiene durante la corrección.
- **My Study Time:** mientras el reloj general está corriendo, las sesiones de Kana, Custom y Grammar aportan intentos, aciertos, precisión, tarjetas guiadas, sesiones finalizadas y elementos con errores. El resumen separa cada actividad y muestra los elementos que más costaron.
- **Manga Reader:** además del tiempo activo, cuenta páginas distintas visitadas, explicaciones reveladas, análisis completados, palabras/kanjis guardados y respuestas de los ejercicios de romaji con sus aciertos y errores. Solo se calculan porcentajes cuando el usuario respondió una pregunta; abrir una página no equivale a acertar o fallar una pregunta.
- **Grammar:** desglosa también los aciertos de lectura en romaji y de significado por separado.
- **Pausas:** no registra tiempo ni nuevas estadísticas cuando el reloj general está pausado o finalizado. Los contadores corresponden a la sesión actual, no a un histórico de todo el uso del sitio.
- Los cambios son locales a la interfaz y el resumen; no requieren SQL nuevo ni borrar datos existentes. El módulo Grammar sigue sin conectarse a los análisis del Manga Reader.

## Instalación

Reemplazá los archivos de la versión anterior por el contenido de este ZIP y publicá en GitHub/Vercel. El footer y el service worker identifican `v30.0`. No borres los datos del sitio ni la caché local de los mangas.

## Archivos nuevos

- `grammar-data.js`: temario bilingüe y oraciones de práctica.
- `grammar.js`: selección, presentación de lecciones, ejercicios y resultados.
- `tests/grammar-v30.test.cjs`: comprobaciones de contenidos, navegación y compatibilidad con la PWA.

---

## v29.2 — Custom practice UI parity and bulk deletion

- Custom collection now follows the main selection-page layout, with compact selectable tiles on the left and a complete session settings panel on the right.
- Delete selected items using the trash button after Deselect visible. A confirmation is required; cloud event storage writes all tombstones in one batch.
- Custom sessions now reuse the main quiz layout for progress, statistics, timer, question cards and answer controls.
- Finish lesson opens the same style results screen as the main trainer, including errors, score and options to retry or practice mistakes.
- Existing words, kanji, manga reader, custom practice options, and user-scoped synchronization are preserved.
- No new SQL migrations. Cached data is not cleared.

## v29.1 — Custom practice mode parity

- Custom now supports Infinite Practice, Learn My Selection (3 guided passes + 3 memory-test passes), and One Pass across all selected custom tabs.
- Custom session settings include no-limit or timed practice, guess limit, Rapid Fire per-answer countdown, and pause/resume.
- Custom no longer stops automatically after 20 questions in Infinite mode.
- One Pass ignores the Custom session countdown and guess limit to match the main trainer, but supports Rapid Fire. The floating My Study Time clock remains independent.
- Session results retain per-item review history through the existing cloud event system; guided learning passes do not create scored attempts.
- Session settings persist locally. No SQL changes or new manga image storage.
- Footer and PWA asset versions updated to 29.1; deploy all files together.

## v29.0 — Cohesive Custom practice and focused Manga Reader

- Custom collection now uses the same tab navigation and compact selectable tiles as Kana practice. Click or drag across tiles to select multiple; use the search, Select visible, and Deselect visible controls to manage selection. Editing and deleting controls are no longer shown on individual tiles. Custom additions remain available from the Add Custom modal and Manga Reader.
- Characters / Words / All are now top-level tabs with selected counters. Practice controls are aligned with consistent heights.
- Manga Reader has distinct Library & Chapters and Reading views. In the Reading view, the upload form, large heading and manga library controls are hidden, while page thumbnails, reordering, AI analysis and saved explanations remain accessible. Use Library & chapters to go back to management, or Continue reading to return.
- No new SQL, no IndexedDB migrations, no changes to OCR, image hashes or Supabase secrets. The offline/PWA cache is bumped to 29.0.

## v28.5 — Interfaz Custom compacta y timer flotante

- **Custom** utiliza el mismo estilo retro de los paneles de práctica. Los filtros, la búsqueda y los botones de selección comparten una barra horizontal cuando entra en pantalla y se adaptan en filas ordenadas en dispositivos pequeños. Los elementos guardados aparecen como tarjetas seleccionables.
- **Agregar custom** abre un modal; el mismo modal permite editar. Guardar o cancelar lo cierra correctamente, y los mensajes del editor aparecen dentro del modal.
- **My Study Time** es una ventana flotante y arrastrable desde el inicio, minimizada por defecto; se puede expandir, configurar y minimizar sin ocupar espacio en el flujo de la página. Recuerda su posición y su estado minimizado en este navegador. Sigue funcionando durante cualquier sección de la app.
- **Manga Reader** tiene paneles de lectura más altos y ya no muestra las dos leyendas solicitadas sobre envío a OpenAI o apertura sin tokens.
- Se retiraron los dos textos de ayuda/sincronización de la vista Custom. Esto **no corrige ni cambia** el estado real de sincronización; los mensajes de errores de guardado siguen apareciendo cuando corresponde.
- Actualizados los recursos de la PWA, su caché y el footer a `v28.5`. El almacenamiento y las tablas SQL no cambian respecto a v28.4.

## v28.4 — Colección Custom y guardado desde Manga Reader

- El botón Custom abre una pantalla funcional de colección, con regreso a la pantalla de origen.
- Manga Reader incluye «My Custom Collection» para abrirla sin pasar por el inicio.
- Los botones para guardar palabras y kanjis muestran «Saving…» y, al guardarse, «✓ Saved», con animación breve y confirmación junto al elemento.
- Lo que ya está guardado se indica al volver al manga, evitando duplicados y cambios de botón engañosos.
- Los archivos CSS y JavaScript usan identificadores v28.4, con nuevo caché de service worker para reducir versiones mezcladas en deploys.
- No modifica las páginas de manga ni sus análisis almacenados localmente. No requiere SQL adicional si ya se instaló la v28.0.

## v28.3 — Word Challenge en el panel derecho y actualización PWA

- Word Challenge ahora aparece una sola vez, debajo de One Pass, junto a los otros modos de práctica del panel derecho. No está en la barra superior.
- Se corrigió el ID duplicado de la v28.2 para que el botón abra el diálogo correctamente.
- El pie de página y la versión del paquete se actualizaron a v28.3.
- Se cambió el identificador del caché del service worker y se usa primero la red para obtener archivos frescos, con respaldo offline. Esto evita que la PWA siga sirviendo archivos viejos cuando ya existe una versión nueva.
- No requiere SQL nuevo ni modifica datos, IndexedDB, historial de manga, Supabase o la lógica de práctica.
- Subí **todos los archivos del ZIP**, incluidos `index.html`, `styles.css`, `sw.js` y `package.json`, al repositorio vinculado con Vercel. El deploy debe contener esos archivos en la raíz configurada del proyecto.
- Si el navegador mantiene la versión vieja, aceptá el aviso de actualización de la PWA. Para verificar qué está publicado, probá primero en incógnito. No uses «Borrar datos del sitio», porque la biblioteca del Manga Reader puede estar guardada localmente.

## v28.0 — Caracteres y palabras personalizadas

Ahora hay una sección **Caracteres custom**, junto a Kanji, Manga Reader y Word Challenge. Podés agregar cualquier carácter, kanji, palabra o expresión japonesa; guardar la lectura en romaji y kana, el significado y una nota; editar, borrar, buscar y filtrar elementos. Desde el desglose de palabras y kanjis del Manga Reader se pueden guardar directamente con **+ Guardar** y queda registrado el manga/capítulo de origen. Guardar un elemento no llama a OpenAI ni consume tokens. Los duplicados del mismo tipo y texto se evitan.

La colección permite seleccionar elementos y practicar hasta 20 por sesión con respuestas escritas, usando lectura en romaji, significado o modo mixto. Guarda cada respuesta, incluso los errores, para mostrar **aciertos / intentos** por elemento. Cuando solo hay lectura en kana, se genera una transliteración básica a romaji; podés corregirla desde **Editar**. Si no hay romaji ni significado, el elemento se guarda pero todavía no participa en las preguntas.

El almacenamiento utiliza el historial offline de `cloud-sync.js`, separado por User ID. Con sesión de Google, sincroniza con la tabla ya existente `public.ktf_progress_events` y sus políticas RLS. Sin sesión, guarda localmente y migra los elementos de invitado a la cuenta al iniciar sesión. **Para activar la sincronización**, ejecutá una vez `setup/custom-collection.sql` en el SQL Editor de Supabase antes de publicar esta versión. Ese SQL extiende únicamente los tipos de eventos permitidos: **no borra las selecciones, los exámenes, las imágenes ni los análisis guardados del Manga Reader**. No hacen falta cambios en la Edge Function ni en OpenAI.

Para desplegar en Vercel, reemplazá los archivos del proyecto por los de este ZIP, conservando tu `config.js` y cualquier configuración de despliegue propia. La PWA actualiza el caché al identificador v28 para descargar `custom-collection.js`. Tus mangas siguen guardándose localmente como antes, mientras que la colección custom se sincroniza entre dispositivos cuando iniciás sesión.

# Kana Training Facility v27.0 — OCR sin duplicados y eliminación de textos

- Los resultados OCR nuevos se limpian antes de solicitar explicaciones, descartando bloques que son la concatenación exacta de dos o más bloques ya detectados. También se eliminan duplicados idénticos cuando provienen de la misma región; textos iguales en posiciones claramente diferentes se conservan.
- Al abrir una página previamente analizada, se aplica la misma limpieza y se guarda de vuelta en IndexedDB. No se repite ningún análisis ni se consumen tokens; se mantienen los bloques y las explicaciones válidas.
- Cada tarjeta de diálogo ahora ofrece **Quitar texto**, con confirmación. Borra únicamente ese bloque de la página y persiste el cambio en el caché local; se conservan el capítulo, la imagen y los demás resultados.
- Ningún cambio en el esquema, identificadores de usuario, hash de imágenes, versiones OCR/explicación de IndexedDB ni Secret de Supabase.
- Para publicar, actualizá los archivos estáticos en GitHub Pages (incluido `sw.js`) y desplegá también `supabase/functions/ktf-manga-analyze/index.ts` para el filtrado adicional en el servidor.

---

# Kana Training Facility v26.1 — ubicaciones de diálogo

Esta actualización recupera y refuerza el resaltado de la zona de la imagen correspondiente a cada texto japonés al seleccionar su tarjeta, al hacer foco en el campo de romaji o al revelar la respuesta.

Cuando el OCR proporciona coordenadas, la región aparece automáticamente. En los capítulos analizados que no tengan coordenadas, usá **Marcar texto en imagen**, arrastrá un rectángulo sobre el globo y soltá. Se guarda dentro del capítulo en IndexedDB y no consume tokens de OpenAI. Si la ubicación automática es imprecisa, usá **Ajustar ubicación**.

Se conserva el mismo nombre de base IndexedDB, la versión del esquema, los hashes y las versiones de OCR y explicaciones de v26. Ninguna migración borra registros; no hace falta volver a subir las páginas guardadas.

Para instalar: subí el contenido de este ZIP a GitHub Pages. Después actualizá `supabase/functions/ktf-manga-analyze/index.ts` en Supabase Edge Functions y elegí **Deploy updates** si querés que los OCR nuevos soliciten coordenadas de forma más insistente. No se modifican los Secrets ni el SQL.

**Los resultados antiguos no reciben coordenadas de forma automática**, porque el cache ya tiene la transcripción sin esa información. Podés marcarlos manualmente sin repetir el análisis, o volver a analizar una página cuando quieras.

---

# Kana Training Facility

A retro-inspired Japanese study website. Everything runs in your browser, with **no accounts, analytics, external libraries, server, or build tools**.

## Features

- **Global study clock:** the study timer is a compact, floating and movable window on every screen, minimized by default and expandable to set hours and minutes. Its position and minimized preference persist locally. The countdown and study summary continue uninterrupted while moving or minimizing it.


- **Hiragana, katakana, and beginner kanji** with individual selection, group selection, and click-and-drag painting to select or deselect multiple characters at once (mouse, pen, or finger). Touch taps and keyboard selection also work.
- **Learn mode**: three guided passes (answers visible) and three memory-test passes.
- **Infinite character practice** for the selected script.
- **One Pass / Una pasada (daily review):** a single shuffled run through **every selected Hiragana, Katakana, and Kanji tile across all three tabs**. Each appears exactly once; after the final answer, see your results and review mistakes. No countdown or global guess limit interrupts this mode; optional Rapid Fire still applies per answer.
- **Word challenge**: open the dedicated Word Challenge dialog from the tab bar to guess an English/Spanish meaning (depending on your language) or a romaji reading. In Romaji Reading mode, the English meaning appears after every answer, whether correct or incorrect. Word eligibility combines **all three tabs** (not just the tab you currently have open), and the vocabulary includes mixed-script words and short expressions. Only words made entirely from your selected written characters appear. The word list also includes **334 additional hiragana-only entries** (people, animals, food, nature, home, travel, verbs, adjectives, and useful expressions), plus **184 additional katakana-only entries**, all with English and Spanish meanings. Some hiragana vocabulary is deliberately written without its usual kanji to support beginner reading practice. It is a curated offline vocabulary list, not an online dictionary.
- **Practice by guess count**: choose Guess limit and enter any number from 1 to 10,000 (default 200). Each checked answer or “I don’t know” counts; the session ends automatically at the target and shows your full results. The current count is visible while practicing. This can also apply to Word Challenge, learning memory rounds, and focused review.
- **Practice limit**: three options in order: **No limit** (default; **Sin límite** in Spanish), **Timer** (custom hours and minutes, 00:01 to 99:59; **Temporizador** in Spanish), or **Guess limit** (**Límite de respuestas**). Infinite Practice shows an optional running clock in No limit mode. It can be hidden and shown without resetting. Timer ends the session when it reaches zero; Guess limit ends after the chosen number of attempts. Old 5/10/15-minute preferences migrate to an equivalent custom Timer value. The old count-up mode maps to No limit.
- **Results and mistake review**: after finishing, see your accuracy and hardest items. Choose which missed items to review in a modal.
- **English and Spanish** interface: detects the browser’s preferred language on the first visit (Spanish if the browser prefers Spanish, English otherwise), with a header language selector. Word-meaning questions, accepted answers, and kanji glosses change with the selected language. A manual choice overrides browser detection and is saved locally.
- **Ten editable themes**: Lavender, Mint, Peach, Sky, Burgundy, Midnight, Trans Pride, Bi Pride, Nonbinary Pride, and Lesbian Pride, available through a compact theme menu in the header.
- **Saved preferences** via localStorage (no visible backup controls).
- **Favicon and installable app icon** displaying the hiragana あ.
- **PWA installation, offline cache, and updates**: Android/desktop install prompts, iOS home-screen guidance, offline study after the first online load, and a bilingual Update now / Later banner when a new release is ready.

## Word Library and kanji explanations

- **Browse unlocked vocabulary:** Open Word Challenge and choose **Browse unlocked vocabulary** before starting. Search and filter every unlocked word across Hiragana, Katakana, Kanji, and mixed scripts. Each entry includes Japanese, romaji and **English meaning**, even when the interface language is set to Spanish.
- **Kanji breakdown after answers:** Whenever a word contains kanji, its result shows the contextual reading for each kanji or (for irregular compounds such as 今日, 明日 and 大人) the inseparable whole-word reading. Notes explain relevant sound changes such as rendaku and the doubled consonant in 学校. These are curated explanations, not an automatic phonetic decomposition.
- The word list respects the selected tiles on all three tabs. Your saved selections, study progress, PWA, themes and lesson modes are not changed. The private Manga Reader is restricted to an allowed Supabase account.

## Install as a phone/desktop app (PWA)

This project is also a **Progressive Web App**. No app store, server, build tool, or third-party service is necessary.

- **Android / Chrome:** Open the published GitHub Pages HTTPS address. Choose **Install app** from Chrome (or use the site's **Install** button when Chrome makes the install prompt available). Depending on Chrome, it may say **Add to Home screen**.
- **iPhone / iPad:** In Safari, tap **Share → Add to Home Screen** (choose **Open as Web App** when shown). Chrome on iOS also has Share → Add to Home Screen on supported versions.
- **Desktop Chrome / Edge:** Use the Install icon or Install menu option for the page.
- **Offline:** Visit the site online once and allow it to load fully, then use it offline from the installed icon. Selected characters and settings remain in the device's localStorage. When an update is ready, an English/Spanish banner offers **Update now** or **Later**. Updates are applied only when confirmed; doing so reloads the app. Finish an active practice session first if you want to keep its current results.

The PWA works with both `https://username.github.io/repo/` and custom domains because the manifest, icons, and service worker use **relative paths**. Keep `manifest.webmanifest`, `sw.js`, and the `icons/` folder with the original files. A `file://` URL cannot install the app or register the offline service worker; GitHub Pages or a localhost server is required.

## Run locally

Open `index.html` in a modern browser. No internet or installation needed. `index.html`, `styles.css`, `app.js`, `favicon.svg`, and `favicon.png` must stay together. You can test the content as a file, but install/offline features need GitHub Pages or localhost.

## Publish to GitHub Pages

1. Create a GitHub repository and copy the project files into the repository's root.
2. Open **Settings → Pages** in your repository.
3. Under **Build and deployment**, choose **Deploy from a branch** and select your default branch and `/ (root)`.
4. Save, then open your GitHub Pages URL once it is published.

**Privacy:** Standard GitHub Pages sites are public even if the repository is private. Don't put secrets or passwords in any of these frontend files. If you need to prevent public access, put the site behind an authentication gateway (for example, Cloudflare Access) instead.

## Customize

- **Colors:** Each theme is a `html[data-theme="..."]` CSS block in `styles.css`. Theme-menu buttons are in `index.html`, and accepted theme identifiers are in `app.js` (`PALETTES`).
- **Kanji:** Edit `kanjiRows` in `app.js`. Fields are `character|comma-separated readings|meaning|category`.
- **Words:** Edit `wordRows` (`Japanese|romaji|English`) or `extraHiraganaRows`, `extraKatakanaRows` and `mixedWordRows` (`Japanese|romaji|English|Spanish`) in `app.js`. Separate alternative meanings with semicolons and alternative readings with commas.

### How word unlocking works

Every written kana and kanji in a word must be selected in the respective tab, **even when the word combines hiragana, katakana, and kanji**. You do not need to switch to a specific tab to start Word Challenge. Small kana can be represented by their normal-size counterparts; the katakana long vowel mark `ー` is accepted automatically. For example, selecting `ね` and `こ` unlocks `ねこ` (cat). Selecting the kanji `日` and `本` unlocks `日本` (Japan). You can open the Word Challenge dialog at any time; the Start button is disabled until at least one word is unlocked.

## Important details

- Romaji entry uses an exact match after normalizing whitespace and basic punctuation. Kanji often have many context-dependent readings; this is a beginner study aid, not a full dictionary.
- Settings are stored in **this browser and this site origin**, not in a GitHub repository. Moving to a different device or URL will not carry them over.
- On first use, Spanish-language browsers get Spanish, and all other languages fall back to English. The header selector can override this; an explicit selection remains saved across updates. Existing users keep their prior choice.

## Session navigation

- Practice, Learn, One Pass, Word Challenge and focused-review sessions automatically scroll to the exercise card, centered when it fits the screen.
- The page respects reduced-motion preferences. The exercise input remains keyboard-focused without causing a second scroll.

## Mobile character selection

The session card appears first on small screens, followed by the full-width Word Challenge button, then the Hiragana/Katakana/Kanji tabs and character grid. You can tap tiles or hold and drag your finger across tiles to select or deselect in bulk. While finger-painting, staying near the top/bottom edge scrolls through longer character grids. To scroll normally, swipe from a section heading or the space outside the tiles.

### Mixed-script vocabulary examples

- `このケーキ` → `kono keeki` (this cake): hiragana + katakana.
- `本を読む` → `hon o yomu` (read a book): kanji + hiragana.
- `コーヒー店` → `koohii ten` (coffee shop): katakana + kanji.
- `私はパンを食べる` → `watashi wa pan o taberu` (I eat bread): all three scripts.

Word Challenge counts and examples update instantly as you choose or clear characters in any tab. Longer samples can be called short expressions rather than standalone dictionary words.

## Publishing updates to the installed PWA

1. Make changes to `index.html`, `styles.css`, `app.js`, or other assets.
2. **Increase the cache version string in `sw.js`** (e.g. change `offline-v3` to `offline-v4`). This is required to reliably announce a new release.
3. Push all files to GitHub Pages. People who reopen or foreground the installed app while online are prompted when the new version finishes downloading.
4. **Update now / Actualizar ahora** activates the new service worker and reloads the page. **Later / Más tarde** leaves the current version running.

The update notice uses the currently selected interface language. New visitors start in the browser's preferred language (Spanish if the primary language starts with `es`, English fallback); a previous manually selected language takes precedence. This mechanism does not require a backend or external libraries. Updates aren't fetched while offline and may require a fresh visit / background-to-foreground cycle to be detected.


## Rapid Fire / Ráfaga

Enable **Rapid Fire** from Your Session to set a separate time limit for **each answer** (1–300 seconds, default 10). It works alongside No limit, Timer, and Guess limit, including Word Challenge. An unanswered question is counted as incorrect, briefly shows the correct answer, then automatically advances. The guided learning passes are not timed; the 3 memory passes are. Pausing freezes both countdowns. Preferences persist locally; the PWA offline cache was updated.



## Global study timer / Temporizador general

The study clock is at the top of the page and is independent of the lesson timer.
Choose **any custom time** using the Hours and Minutes fields (no preset duration).
Allowed range: 00:01 through 99:59. The chosen duration is remembered locally.

Start, pause/resume or finish early at any time. The clock keeps counting across
Hiragana, Katakana, Kanji, One Pass, Word Challenge, and lesson/result screens.
Progress and the deadline are stored in the browser. After a page reload, the
countdown and collected study metrics can resume. Browser background throttling
does not change the deadline.

At zero, a summary modal appears with study duration, total answers, accuracy,
words, character answers, guided cards, lessons finished, unique items, and the
most-missed items recorded **while the global study timer was running**.
When the study countdown reaches zero, the app plays a gentle two-note chime generated
locally with Web Audio (no audio files or network requests), then shows the study
summary. There is no Japanese message playback button and no speech synthesis.
The written Japanese congratulatory message remains visible in the modal.
Sound is initialized when the user starts or resumes the timer. Some browsers may
suppress audio when the page is suspended, the device is muted, or the app has been
closed; the summary still appears when the page resumes.

The interface automatically follows English/Spanish preference. All study
metrics stay in localStorage and are not uploaded to a server.

New source file: `study-clock.js`; include it in the GitHub Pages deployment.
Also deploy the updated `sw.js`, which caches this new file as part of the PWA.

Español: el reloj global solo ofrece duración personalizada, se pausa o
reanuda de forma independiente de las lecciones y al terminar reproduce una campanita suave y muestra el
resumen de las actividades. No hay botón de audio japonés.


## Draggable floating study clock

The global clock floats from the start on all screens, minimized by default. Expand the window to set a duration or inspect the current countdown. Drag its title bar (`⠿`) to move it; the location is saved and clamped to the visible viewport. For keyboard positioning, focus the title bar and use arrow keys (Shift + arrow for smaller steps). Minimizing the window does not pause the countdown.

## Learning Progress and Google sync

The **My Progress** link beside the offline badge opens skill exams, a personalized test, exam history, recommendations, and Google login. The footer includes a **Learning Guide**. Exam attempts are saved locally and synced to Supabase when signed in and online. The static PWA can still be used offline.

See `setup/SETUP.md` and execute `setup/supabase-schema.sql` in the Supabase SQL Editor before testing synchronization. Google OAuth uses the project settings configured in Supabase, while `config.js` contains only public credentials. Never add secret keys to the frontend.

The exam banks contain more questions than a single attempt and diversify retakes with a different order and priority for previously unseen questions.

### Editable nickname

My Progress shows the user's chosen nickname, never their Google name by default. Use **Set nickname / Edit nickname** to pick a display name (2–32 characters). The Google email is in the collapsible **Account details** section. The nickname is stored in `auth.users.user_metadata.ktf_nickname` via `supabase.auth.updateUser`, cached on each device for offline use, and synchronized whenever online. No new SQL required.

## Design update: exams on the study page

Skill exams now appear in the main study area with the same card-and-answer layout as ordinary practice instead of using a modal window. The Learning Guide and Learning Progress dashboard retain their separate dialogs, styled with the current theme. Scrollbars match the selected palette. The global timer supports the exam page. All existing authentication, nickname and offline sync settings remain unchanged.


### UI polish release v20

Refined the Learning Progress account area, skill cards, guide layout, and exam typography/responsive spacing. Exam word prompts use a smaller, context-aware size than individual kana/kanji. No changes to authentication, stored progress, exams, or schema. Offline service-worker cache version updated.

## v21 — Smooth selection and deferred cloud sync

- Character selection and deselection now update only the touched tiles and selection counters. The character grid is not reconstructed after each click or drag.
- Vocabulary unlock calculations are cached until the selection changes; all and random selections also update tiles in place.
- Supabase changes are batched after a short idle period. A remote sync cannot overwrite newer local edits or interrupt an active drag.
- Local selections still persist immediately, even offline.
- The PWA service worker cache version has been updated for this release. No database migration is needed.

## Private Manga Reader (v25)

New private page reader to the left of Word Challenge. Multiple manga pages can be uploaded and cached locally (not synced), and each detected dialogue lets you attempt its romaji before revealing the reading, English translation, vocabulary and kanji explanations. Corrections are supported. No manga art is generated or bundled.

**One-time online setup required:** see `setup/MANGA_READER_SETUP.md` for the OpenAI API key, the allowed email and user ID Secrets, `setup/manga-quota.sql` and deployment of `supabase/functions/ktf-manga-analyze/index.ts`. Online AI analysis requires a Google/Supabase session; other app features remain offline. The function sends page images to OpenAI GPT-6 Luna for analysis when requested, but does not save them in Supabase.

## Manga Reader v24: staged analysis + private access

Manga Reader uses two stages: image transcription and text-only explanation. It displays transcribed Japanese immediately and retains it if explanations fail. The **Retry explanations** button does not repeat OCR. Both the PWA JavaScript and the Supabase function must be deployed together. See `setup/MANGA_READER_SETUP.md`.

## v24 private GPT-6 Luna access

The Manga Reader button remains hidden for every visitor until a signed-in account is authorized by `GET /functions/v1/ktf-manga-analyze`. The Edge Function checks both the authenticated Supabase user ID and email against Supabase Edge Function Secrets, with no nickname restriction. A `403` blocks all AI modes even if somebody calls the endpoint manually. The frontend contains no allowed email, allowed user ID or OpenAI API key. Set `OPENAI_API_KEY`, `OPENAI_MODEL`, `KTF_AI_ALLOWED_EMAIL`, and `KTF_AI_ALLOWED_USER_ID` as described in `setup/MANGA_READER_SETUP.md`.


## Manga Reader v25: Local chapter library and version footer

The footer shows **v25.0**. Manga Reader stores uploaded pages in IndexedDB in compressed JPEG form, with OCR and explanations. Pages are deduplicated by the SHA-256 hash of the **original uploaded file**; uploading identical bytes again restores the cached result rather than repeating a paid OpenAI call. A new `manga-cache.js` file handles this storage; keep it in the repository. Cached Japanese text explanations are also reusable independently of OCR. Manual **Reanalyze with AI** deliberately creates new paid requests.

Before choosing image files, fill in **Manga title** (for example, *The Green Manga*) and **Chapter / batch** (for example, *Capítulo #1*), then add around four pages or up to 16. The chapter is saved locally with page order. **View analyzed manga** opens a library grouped by series and ordered naturally by chapter numbers, so Capítulo #2 appears before #10. **New chapter** preserves the current manga title and suggests the next chapter number. You can change an existing chapter title by editing the fields and leaving the field. Removing a chapter removes only its grouping: cached analyses are retained to avoid duplicate token charges. **Delete all local manga** removes both chapters and cached pages after confirmation.

The library is indexed to the currently authorized Supabase User UID in this browser, is hidden from unauthorized users, and never syncs manga pages to Supabase. **It is not an encrypted vault**: browser profile/device access and clearing website storage affect availability/privacy. IndexedDB may be evicted by the browser; exporting backups is not supported yet. Images uploaded after future image compression or editing have different bytes and might not match previous SHA-256 values, even if visually identical.


## Manga Reader v26.0 — Better Japanese OCR and manual page ordering

- Thumbnails can now be dragged, and accessible left/right arrows work on desktop and mobile; chapter order is persisted locally and restored when the chapter is reopened, even when uploaded image hashes complete out of order. No OpenAI calls are made merely to rearrange pages.
- OCR prompts now scan the whole manga image more carefully and incoming photos can be processed at up to 3000px on the longest side (subject to the backend size limit).
- **Reanalyze with AI** triggers a thorough two-pass OCR process on that page. The second pass is asked to identify genuinely omitted dialogue only. Existing explanations are retained for unchanged text. The second pass costs extra tokens.
- Optional Supabase secret `OPENAI_OCR_MODEL` overrides the OCR model without changing the main `OPENAI_MODEL` used for explanations; no value is required by default.
- **No cache migration or deletion:** IndexedDB database/version, page cache versions, hashes, saved chapters, account IDs and text explanations remain intact. The footer displays `v26.0` and the PWA Service Worker cache ID has been bumped.
- **Deployment:** upload all static files to GitHub Pages AND redeploy the new `supabase/functions/ktf-manga-analyze/index.ts` to activate the OCR fix. Existing Secrets and SQL stay unchanged.
