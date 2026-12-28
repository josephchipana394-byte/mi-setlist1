# 🎵 Mi Setlist --- Historias de usuario (MVP)

![MVP](https://img.shields.io/badge/Proyecto-Mi%20Setlist-7C3AED?style=for-the-badge)

![Historias](https://img.shields.io/badge/Historias-8-2563EB?style=for-the-badge)

![Funcionalidades](https://img.shields.io/badge/Funcionalidades-10-0891B2?style=for-the-badge)> **Objetivo del MVP:** buscar canciones, organizarlas en playlists personalizadas y conservar la información del usuario.

---

## 📚 Historias de usuario

### 🔎 HU-01 · Buscar canciones y ver el estado de la búsqueda

**Como** amante de la música, **quiero** buscar canciones por nombre de artista o título y ver qué está pasando con mi búsqueda, **para**encontrar lo que quiero agregar y saber si debo esperar, reintentar o cambiar mi consulta.

**Criterios de aceptación**

- [ ] Al escribir un artista o un título y enviar la búsqueda, veo una lista de canciones con carátula, título y artista.

- [ ] Mientras la búsqueda se procesa, veo un indicador de carga visible y la lista anterior no se muestra como si fuera el resultado nuevo.

- [ ] Si la búsqueda falla (por ejemplo, sin conexión), veo un mensaje de error claro y una forma de volver a intentarlo.

- [ ] Si no hay coincidencias, veo un mensaje de **«sin resultados**»que me invita a probar otra búsqueda.

- [ ] Si envío la búsqueda vacía, no aparece ninguna lista y se me indica que debo escribir algo.

### 🎧 HU-02 · Crear playlists personalizadas

**Como** usuario, **quiero** crear playlists con un nombre propio, **para** organizar mi música en listas según mis necesidades.

**Criterios de aceptación**

- [ ] Veo un campo para escribir el nombre y un botón para crear la playlist.

- [ ] Al crearla, aparece de inmediato en mi lista de playlists con el nombre que escribí.

- [ ] Si intento crearla sin nombre (vacío o solo espacios), no se crea y veo un aviso que me pide ingresar un nombre.

- [ ] Puedo tener varias playlists a la vez y distinguirlas por su nombre.

- [ ] La playlist recién creada queda lista para recibir canciones y aparece vacía, con un mensaje que lo indica.

### ➕ HU-03 · Agregar canciones a una playlist

**Como** usuario, **quiero** agregar canciones de los resultados de búsqueda a una playlist que yo elija, **para** armar mis listas con la música que encuentro.

**Criterios de aceptación**

- [ ] Cada canción de los resultados tiene una opción para agregarla y puedo elegir a qué playlist va.

- [ ] Si no tengo ninguna playlist creada, veo un aviso que me indica que primero debo crear una.

- [ ] Al agregar una canción, veo una confirmación visible y la canción aparece dentro de la playlist elegida.

- [ ] Si agrego la misma canción a otra playlist distinta, queda en ambas sin afectar a la primera.

### 📂 HU-04 · Ver y ordenar las canciones de una playlist

**Como** usuario, **quiero** ver el contenido de cada playlist y ordenarlo a mi gusto, **para** revisar lo que armé y encontrar canciones con facilidad.

**Criterios de aceptación**

- [ ] Al seleccionar una playlist, veo sus canciones, cada una con carátula, título, artista y duración en formato legible (por ejemplo, `3:45`).

- [ ] Si la playlist no tiene canciones, veo un mensaje de lista vacía.

- [ ] Dispongo de tres opciones de orden: **más recientes primero**, **más antiguas primero** y **alfabéticamente por título**.

- [ ] Al cambiar la opción de orden, la lista se reordena al instante y la opción elegida se ve marcada.

- [ ] El orden elegido se aplica a la playlist que estoy viendo, y sus canciones siguen siendo las mismas.

### 🗑️ HU-05 · Quitar canciones y eliminar playlists con confirmación

**Como** usuario, **quiero** quitar canciones o borrar playlists enteras después de confirmar mi decisión, **para** mantener mis listas ordenadas sin perder contenido por accidente.

**Criterios de aceptación**

- [ ] Cada canción dentro de una playlist tiene una opción para quitarla, y al usarla aparece una ventana que me pide confirmar.

- [ ] Cada playlist tiene una opción para eliminarla, y también me pide confirmación antes de borrarla.

- [ ] La ventana de confirmación indica el nombre de la canción o playlist afectada y ofrece las opciones de **confirmar** y **cancelar**.

- [ ] Si cancelo, la ventana se cierra y todo queda como estaba.

- [ ] Si confirmo, el elemento desaparece de la pantalla y las demás playlists y canciones no cambian.

### ⏱️ HU-06 · Ver la duración total de cada playlist

**Como** usuario, **quiero** ver cuánto dura cada playlist en total, **para** saber si me alcanza para un evento, un viaje o una sesión de práctica.

**Criterios de aceptación**

- [ ] Cada playlist muestra su duración total en formato legible (por ejemplo, **«1 h 12 min»** o **«47 min»**).

- [ ] Al agregar una canción, la duración total se actualiza al instante e incluye la nueva canción.

- [ ] Al quitar una canción, la duración total disminuye de inmediato.

- [ ] Una playlist vacía muestra una duración de cero.

- [ ] Cada playlist muestra su propia duración, sin mezclarse con las demás.

### 📊 HU-07 · Ver estadísticas generales de mi música

**Como** usuario, **quiero** ver un resumen general de todas mis playlists, **para** conocer mis gustos de un vistazo.

**Criterios de aceptación**

- [ ] Veo un panel con el total de canciones que tengo entre todas mis playlists.

- [ ] El panel muestra el género más frecuente entre mis canciones.

- [ ] El panel muestra el artista que más aparece en mis canciones.

- [ ] Las cifras cambian al instante cuando agrego o quito canciones, o elimino playlists.

- [ ] Si aún no tengo canciones, el total aparece en cero y el género y el artista muestran un texto neutro (por ejemplo, un guion) en lugar de un dato inventado.

### 💾 HU-08 · Conservar mis playlists al recargar la página

**Como** usuario, **quiero** que mis playlists sigan ahí cuando cierre o recargue la página, **para** no tener que armarlas de nuevo cada vez.

**Criterios de aceptación**

- [ ] Después de recargar la página, veo las mismas playlists con sus canciones, y sus duraciones y estadísticas vuelven a mostrarse correctamente.

- [ ] Los cambios que hice (crear, agregar, quitar, eliminar) se conservan tras recargar.

- [ ] Si la información guardada en mi navegador está dañada o es ilegible, la aplicación abre con normalidad, sin pantalla en blanco, y comienza con una lista de playlists vacía.

- [ ] Si el navegador no permite guardar información, la aplicación sigue funcionando durante mi sesión y veo un aviso de que mis cambios podrían no conservarse al recargar.

---

## 🧭 Cobertura del MVP

Historia Funcionalidades cubiertas

---

**HU-01** 1 y 2 **HU-02** 3 **HU-03** 4 **HU-04** 5 y 9 **HU-05** 6 **HU-06** 7 **HU-07** 8 **HU-08** 10

**Resultado:** las 10 funcionalidades del MVP quedan cubiertas por 8 historias de usuario.

---

## 🔗 Dependencias entre historias

```text
HU-02 ──┐
        ├─► HU-03 ─► HU-04 ─┬─► HU-05
HU-01 ──┘                   ├─► HU-06
                            └─► HU-07
Todas ──────────────────────────► HU-08
```

- **HU-02 y HU-01:** no dependen entre sí; solo necesitan el estado y el render base.
- **HU-03:** depende de HU-01 y HU-02.
- **HU-04, HU-05, HU-06 y HU-07:** dependen de que HU-03 ya haya guardado canciones en alguna playlist. Entre ellas son independientes, así que en el Sprint 2 pueden hacerse en cualquier orden.
- **HU-08:** depende de que el modelo de datos esté estable, es decir, de haber cerrado el Sprint 1.

---

## ⚠️ Decisión crítica de HU-03

Al agregar una canción hay que guardar todo lo que otras historias van a necesitar:

- Identificador
- Título
- Artista
- Carátula
- Duración
- Género
- Momento en que se agregó

> **Importante:** sin el género no hay estadísticas (HU-07); sin la duración no hay total (HU-06); y sin el momento de agregado no existe el orden «más recientes / más antiguas» (HU-04). Si falta alguno, habrá que volver a tocar HU-03 en el Sprint 2.

---

## 🧩 Historia técnicamente más difícil: HU-01

**HU-01 (buscar y manejar sus estados)** es la más difícil por estas razones:

1. **Dependencia externa:** es la única historia que depende del mundo exterior. La red puede fallar, tardar o devolver datos inesperados, y el resto del proyecto trabaja solo con datos propios.
2. **Estados excluyentes:** cuatro situaciones (cargando, error, sin resultados y con resultados) deben mostrarse correctamente en la pantalla y sin mezclarse. Un descuido deja, por ejemplo, el indicador de carga encima de los resultados.
3. **Búsquedas superpuestas:** si el usuario lanza una segunda búsqueda antes de que termine la primera, una respuesta lenta puede pisar a la más reciente y mostrar resultados que no corresponden.
4. **Datos incompletos de la API:** algunos resultados pueden venir sin duración, sin carátula o sin género, y la pantalla no debe romperse.
5. **Impacto en otras historias:** define la forma de los datos que consumen HU-03, HU-06 y HU-07, así que un error de diseño aquí se propaga a otras tres historias.

Las siguientes en dificultad serían **HU-08**, por la validación de datos corruptos, y **HU-03**, por la actualización inmutable de una playlist dentro del estado.

---

## 🛠️ Riesgos y ajustes

- **Carga de los sprints:** el Sprint 1 es más pesado que el 2. Es intencional, porque es el cimiento, y el Sprint 2 queda con margen para absorber retrasos.
- **Ajuste si hay retrasos:** si el Sprint 1 se alarga, lo más sensato es mover al Sprint 2 solo la parte de ordenar de HU-04 (ver el contenido es imprescindible, ordenar es un añadido).
- **Decisión pendiente:** los criterios aprobados no dicen qué pasa si se agrega la misma canción dos veces a la misma playlist. Conviene decidirlo antes del Sprint 1 para no improvisarlo en medio de HU-03.
- **Persistencia por etapas:** durante el Sprint 1 los datos se perderán al recargar. Es esperable hasta que se implemente HU-08.

---

## ✨ HU-03 actualizada (5 criterios)

**Como** usuario, **quiero** agregar canciones de los resultados de búsqueda a una playlist que yo elija, **para** armar mis listas con la música que encuentro.

**Criterios de aceptación**

- [ ] Cada canción de los resultados tiene una opción para agregarla y puedo elegir a qué playlist va.

- [ ] Si no tengo ninguna playlist creada, veo un aviso que me indica que primero debo crear una.

- [ ] Al agregar una canción, veo una confirmación visible y la canción aparece dentro de la playlist elegida.

- [ ] Si agrego la misma canción a otra playlist distinta, queda en ambas sin afectar a la primera.

- [ ] **Nuevo:** si intento agregar una canción que ya está en esa playlist, veo un mensaje que me dice que la canción ya fue agregada, y la playlist se queda igual (la canción no aparece repetida y la duración total no cambia).

> HU-03 sigue en el rango de 3 a 5 criterios y no agrega ninguna funcionalidad nueva. Solo define un caso límite de la funcionalidad 4.

### Impacto en el plan

- **Sprint:** no cambia nada. Es una verificación pequeña dentro de HU-03, que cabe en los \~25 min asignados.
- **HU-06 y HU-07:** esta regla las protege. Al no haber repetidos dentro de una playlist, la duración total y el conteo de canciones no se inflan por error.
- **HU-04:** la opción «alfabéticamente» ya no mostrará dos filas idénticas seguidas.

---

`<sub>`{=html}Documento de planificación del MVP · Mi Setlist`</sub>`{=html}

## HU-09: Escuchar una vista previa de las canciones de mi playlist

Como usuario, quiero escuchar una vista previa de las canciones que agregué a mis playlists, para recordar cómo suenan y decidir qué dejar en cada lista.

Cada canción dentro de una playlist muestra un botón de reproducir junto a su carátula, título, artista y duración.
Al pulsar reproducir, escucho la vista previa breve que ofrece iTunes (un fragmento de unos 30 segundos, no la canción completa), y el botón cambia a pausa; si lo pulso de nuevo, la reproducción se detiene.
Solo suena una canción a la vez: si reproduzco otra, la anterior se detiene y su botón vuelve a mostrar reproducir. La canción que suena se ve resaltada.
Si una canción no tiene vista previa disponible o no puede reproducirse, veo un aviso claro como "Vista previa no disponible", y el resto de las canciones sigue funcionando con normalidad.
Cuando la vista previa termina, el botón vuelve a mostrar reproducir y el resalte desaparece.


## HU-10: Cambiar entre modo claro y modo oscuro

Como usuario, quiero alternar entre un modo claro y un modo oscuro, para usar la aplicación con comodidad según la luz de mi entorno.

- Veo un botón siempre visible en la parte superior de la aplicación para cambiar de modo.
- El botón muestra con un ícono o un texto cuál es el modo actual, o a cuál voy a cambiar, para no confundirme.
- Al pulsarlo, toda la aplicación cambia a la vez (fondo, textos, tarjetas de playlists, formularios, avisos y ventana de confirmación), con colores que se leen bien en ambos modos.
- El cambio se ve fluido, con una transición suave y sin destellos.
- Al recargar la página, la aplicación conserva el modo que elegí.

## HU-11: Reproducción completa de canciones mediante YouTube

        Como usuario de Mi Setlist,

        quiero reproducir las canciones completas de mis playlists utilizando YouTube como fuente de reproducción, relacionando la información musical obtenida desde la API de iTunes,

        para escuchar mi playlist de forma continua sin limitarme a las vistas previas de audio de iTunes.

        Descripción funcional

        La aplicación deberá utilizar los metadatos musicales obtenidos desde iTunes para buscar canciones equivalentes en YouTube.

        La búsqueda deberá considerar principalmente:

        Nombre de la canción (trackName).

        Nombre del artista (artistName).

        Nombre del álbum (collectionName), cuando esté disponible.

        Una vez identificado un resultado adecuado, la aplicación deberá permitir reproducirlo mediante el reproductor oficial integrado de YouTube.

        Criterios de aceptación

        - CA-01. Búsqueda de canciones en YouTube

        Al solicitar la reproducción de una canción, el sistema deberá utilizar su título y artista para buscar coincidencias en YouTube.

        Deberá priorizar los resultados que coincidan con ambos datos.

        Deberá evitar reproducir automáticamente resultados que no correspondan claramente a la canción solicitada.

        - CA-02. Reproducción musical

        La aplicación deberá permitir reproducir el contenido disponible en YouTube mediante un reproductor integrado.

        La reproducción no deberá depender del campo previewUrl de iTunes.

        Se deberá respetar la disponibilidad y las restricciones de reproducción del contenido de YouTube.

        - CA-03. Reproducción continua

        Al finalizar una canción, el sistema deberá iniciar automáticamente la siguiente canción de la playlist.

        La secuencia deberá respetar el orden actual de las canciones.

        Al finalizar la última canción, la reproducción deberá detenerse, salvo que posteriormente se implemente un modo de repetición.

        - CA-04. Canciones no disponibles

        Si no se encuentra una coincidencia adecuada, se deberá informar al usuario.

        El usuario deberá poder continuar con la siguiente canción.

        Si el video no permite reproducción integrada, deberá mostrarse una alternativa para continuar.

        - CA-05. Control de reproducción

        El usuario deberá poder pausar y reanudar una canción.

        Deberá poder pasar a la canción anterior o siguiente.

        La reproducción deberá detenerse correctamente al cambiar de playlist o seleccionar otra canción.


## HU-12: Implementación de un reproductor central persistente

Como usuario de Mi Setlist,

quiero disponer de un reproductor musical centralizado, ubicado en la parte inferior o superior de la aplicación,

para controlar la reproducción de las canciones de mi playlist sin tener que regresar a la canción que inicié.

Descripción funcional

La aplicación deberá incorporar un reproductor central que permanezca visible durante la navegación por sus diferentes secciones.

Se propone ubicarlo en la parte inferior de la pantalla (tipo reproductor de Spotify), permitiendo acceder a los controles musicales de manera permanente.

Criterios de aceptación

- CA-01. Visualización del reproductor

El reproductor deberá permanecer visible en la parte inferior de la aplicación.

Su diseño deberá adaptarse a pantallas de escritorio, tabletas y dispositivos móviles.

Deberá mostrar la carátula, título y artista de la canción actual.

- CA-02. Controles musicales
El reproductor deberá contar con:

Botón de reproducir y pausar.

Botón de canción anterior.

Botón de canción siguiente.

Barra de progreso de reproducción.

Indicador de tiempo transcurrido y duración total.

Control de volumen, siempre que sea compatible con el reproductor integrado.

- CA-03. Sincronización

El reproductor central deberá reflejar la canción que se está reproduciendo.

Los controles deberán mantenerse sincronizados con el reproductor de YouTube.

El cambio de canción deberá actualizar el título, artista y carátula.

- CA-04. Continuidad de reproducción

La reproducción deberá continuar cuando el usuario cambie de sección o visualización dentro de la aplicación.

La navegación por las playlists no deberá reiniciar innecesariamente la canción actual.

Los controles deberán actuar sobre la cola de reproducción de la playlist activa.

- CA-05. Estados del reproductor

Deberá mostrar un estado cuando no exista ninguna canción reproduciéndose.

Deberá informar cuando una canción no esté disponible.

Deberá actualizar los controles cuando la reproducción finalice o se produzca un error.

- CA-06. Experiencia de usuario

El reproductor deberá mantener una apariencia coherente con el diseño actual de Mi Setlist.

Deberá evitar ocultar información o controles importantes de la aplicación.

Deberá funcionar correctamente en los diferentes tamaños de pantalla.

Dependencia entre historias

La HU-11 deberá implementarse primero, porque proporciona el mecanismo de búsqueda y reproducción musical.

La HU-12 utilizará ese mecanismo para ofrecer una interfaz centralizada de control.

Definición de terminado (Definition of Done)

Ambas historias deberán estar implementadas en el repositorio.

La búsqueda y reproducción deberán funcionar con canciones reales.

Se deberán validar canciones disponibles y no disponibles en YouTube.

La reproducción continua deberá respetar el orden de la playlist.

El reproductor central deberá permanecer sincronizado.

Se deberán realizar pruebas en escritorio y dispositivos móviles.

Se deberá actualizar el README.md con las nuevas funcionalidades.

Se deberán registrar los prompts y decisiones técnicas en PROMPTS.md.