prompt01
__________
1.CONTEXTO
Estoy construyendo "Mi Setlist", una aplicación web de JavaScript vanilla y módulos ESM sin usar Framwworks, librerías de estado y bakend. La arquitectura exige: Estado central, función render () , CRUD inmutable, y la persistencia en localstorage protegida con try/catch y consumo de la API pública de ITunes (solo lectura). Soy una única persona desarrollando este proyecto y tengo únicamente 2 sprints de una clase cada uno para completarlo.

El MVP tiene exclusivamente estas 10 funcionalidades:
1. Buscar canciones por artista o título en la API de iTunes.
2. Ver estados de carga, error y "sin resultados" durante la búsqueda.
3. Crear playlists personalizadas con un nombre.
4. Agregar canciones desde los resultados a una playlist seleccionada.
5. Ver las canciones dentro de cada playlist con su carátula, título, artista y duración.
6. Quitar canciones de una playlist y eliminar playlists completas usando un modal de confirmación.
7. Calcular y mostrar la duración total formateada de cada playlist.
8. Mostrar estadísticas generales (total de canciones, género top y artista top).
9. Ordenar canciones (más recientes, más antiguas o alfabéticamente).
10. Persistir todas las playlists al recargar la página y resistir datos corruptos en el almacenamiento.

2.TAREA

Descomponer este MVP en exactamente 8 historias de usuario independientes y equilibradas

3.FORMATO

entrega cada historia con la estructura: "como [usuario] quiero [acción], para [beneficio]", acompañado de 3 a 5 criterios de aceptación en viñetas.

4.RESTRICCIONES:

-Los criterios de aceptación deben describir únicamente resultados observables en pantalla (lo que el usuario ve o hace).
-Prohibido mencionar código, variables, eventos del DOM, y funciones técnicas como fetch, async/await y demás.
-No agregues ninguna funcionalidad que no esté en la lista del MVP.
-No sugieras librerías ni herramientas externas.

promt02
_________
las 8 historias de usuario han sido aprobados. Propon como distribuirlas en Sprint 1 y Sprint 2 (una clase pedagógica de 2 horas cada una) Justifica cada asignacion, señala las dependencias y dime cual es la historia mas dificil tecnicamente.

prompt03
___________
en cuanto a la decision pendiente, se muestra al usuario un mensaje indicando que la cancion ya fue agregada a la playlist

## prompt04

## Contexto

Estoy construyendo *"Mi Setlist"* como desarrollo individual; te comparto mi contrato técnico obligatorio:

- JavaScript vanilla y módulos ESM (<script type="module">, import/export).
- Sin frameworks, sin backend propio y sin librerías externas.
- Arquitectura con *estado central* + *función render(), y operaciones **inmutables* (spread, .map(), .filter() — sin mutar arrays/objetos en su lugar).
- Persistencia futura en localStorage con JSON + try/catch y rehidratación de fechas con new Date() (en este sprint nos enfocamos en la base de arquitectura y creación de playlists).
- *Estructura actual:* index.html (con el hola mundo ESM funcionando), css/styles.css (vacío), y en js/ tenemos api.js, state.js, storage.js, ui.js, app.js y la carpeta models/ (el resto está vacío).
- *Reglas de la API:*
  - Endpoint: https://itunes.apple.com/search?term=PALABRAS&entity=song&limit=10
  - Buscar con botón (submit), nunca en cada tecla.
  - Respuesta 403 = te pasaste del límite → espera un minuto.
  - Campos útiles: trackName, artistName, artworkUrl100, trackTimeMillis, primaryGenreName.

---

## Tarea

Implementemos juntos la historia de usuario *HU-2*:

### HU-2: Crear playlists personalizadas

> "Como usuario, quiero crear una playlist con el nombre que yo elija, para organizar mis canciones en colecciones propias."

*Criterios de aceptación:*
- Veo un formulario donde puedo escribir el nombre de una nueva playlist.
- Al confirmar, la nueva playlist aparece de inmediato en mi lista de playlists.
- Si intento crear una playlist sin nombre, veo un aviso y no se crea ninguna.
- Puedo crear varias playlists y todas se ven en la lista al mismo tiempo.

---

## Modo

Antes de escribir código, hazme 2 o 3 preguntas estratégicas sobre decisiones que me corresponden a mí. Espera mi respuesta. Después dame el código en porciones pequeñas, explicando qué hace cada porción, en qué archivo va y por qué se conecta ahí.

---

## Restricciones

- Respetar estrictamente el contrato técnico.
- No escribas código aún hasta que yo responda tus preguntas.
- No reescribas archivos que no corresponden a esta porción.
- Si alguna idea mía o del flujo contradice el contrato, adviértemelo en vez de saltarlo.

## promts 5

Primera historia de usuario aceptada, vamos con la segunda historia de usuario. De la misma forma, usa el mismo contexto, 
modo y restricciones, pero con la siguiente tarea:

### ➕ HU-03 · Agregar canciones a una playlist

**Como** usuario, **quiero** agregar canciones de los resultados de búsqueda a una playlist que yo elija, **para** armar mis listas con la música que encuentro.

**Criterios de aceptación**

- [ ] Cada canción de los resultados tiene una opción para agregarla y puedo elegir a qué playlist va.

- [ ] Si no tengo ninguna playlist creada, veo un aviso que me indica que primero debo crear una.

- [ ] Al agregar una canción, veo una confirmación visible y la canción aparece dentro de la playlist elegida.

- [ ] Si agrego la misma canción a otra playlist distinta, queda en ambas sin afectar a la primera.

## prompt 6
Primera historia de usuario aceptada, vamos con la segunda historia de usuario. De la misma forma, usa el mismo contexto, 
modo y restricciones, pero con la siguiente tarea:

### 📂 HU-04 · Ver y ordenar las canciones de una playlist

**Como** usuario, **quiero** ver el contenido de cada playlist y ordenarlo a mi gusto, **para** revisar lo que armé y encontrar canciones con facilidad.

**Criterios de aceptación**

- [ ] Al seleccionar una playlist, veo sus canciones, cada una con carátula, título, artista y duración en formato legible (por ejemplo, `3:45`).

- [ ] Si la playlist no tiene canciones, veo un mensaje de lista vacía.

- [ ] Dispongo de tres opciones de orden: **más recientes primero**, **más antiguas primero** y **alfabéticamente por título**.

- [ ] Al cambiar la opción de orden, la lista se reordena al instante y la opción elegida se ve marcada.

- [ ] El orden elegido se aplica a la playlist que estoy viendo, y sus canciones siguen siendo las mismas.


## prompt 7
Se culmino con el primer Sprint (hu-04) ahora continuenos con la siguiente historia de usuario que seria  historia numero 5. De la misma forma, usa el mismo contexto, 
modo y restricciones, pero con la siguiente tarea:

- HU-05 · Quitar canciones y eliminar playlists con confirmación

**Como** usuario, **quiero** quitar canciones o borrar playlists enteras después de confirmar mi decisión, **para** mantener mis listas ordenadas sin perder contenido por accidente.

**Criterios de aceptación**

- [ ] Cada canción dentro de una playlist tiene una opción para quitarla, y al usarla aparece una ventana que me pide confirmar.

- [ ] Cada playlist tiene una opción para eliminarla, y también me pide confirmación antes de borrarla.

- [ ] La ventana de confirmación indica el nombre de la canción o playlist afectada y ofrece las opciones de **confirmar** y **cancelar**.

- [ ] Si cancelo, la ventana se cierra y todo queda como estaba.

- [ ] Si confirmo, el elemento desaparece de la pantalla y las demás playlists y canciones no cambian.

## prompt 8

validado la historia de usuario hu-05 ahora continuenos con la siguiente historia de usuario que seria  historia numero 6. De la misma forma, usa el mismo contexto, 
modo y restricciones, pero con la siguiente tarea:

 - HU-06 · Ver la duración total de cada playlist

**Como** usuario, **quiero** ver cuánto dura cada playlist en total, **para** saber si me alcanza para un evento, un viaje o una sesión de práctica.

**Criterios de aceptación**

- [ ] Cada playlist muestra su duración total en formato legible (por ejemplo, **«1 h 12 min»** o **«47 min»**).

- [ ] Al agregar una canción, la duración total se actualiza al instante e incluye la nueva canción.

- [ ] Al quitar una canción, la duración total disminuye de inmediato.

- [ ] Una playlist vacía muestra una duración de cero.

- [ ] Cada playlist muestra su propia duración, sin mezclarse con las demás.

## prompt 9

validado la historia de usuario hu-07 ahora continuenos con la siguiente historia de usuario que seria  historia numero 8. De la misma forma, usa el mismo contexto, 
modo y restricciones, pero con la siguiente tarea:

- HU-08 · Conservar mis playlists al recargar la página

**Como** usuario, **quiero** que mis playlists sigan ahí cuando cierre o recargue la página, **para** no tener que armarlas de nuevo cada vez.

**Criterios de aceptación**

- [ ] Después de recargar la página, veo las mismas playlists con sus canciones, y sus duraciones y estadísticas vuelven a mostrarse correctamente.

- [ ] Los cambios que hice (crear, agregar, quitar, eliminar) se conservan tras recargar.

- [ ] Si la información guardada en mi navegador está dañada o es ilegible, la aplicación abre con normalidad, sin pantalla en blanco, y comienza con una lista de playlists vacía.

- [ ] Si el navegador no permite guardar información, la aplicación sigue funcionando durante mi sesión y veo un aviso de que mis cambios podrían no conservarse al recargar.

## prompt 10

validado continuemos ahora con el diseño lo vamos mejorar primer punto el titulo de mi setlist pare ello te pasare un imagen el cual debes analizar y luego brindarme el codigo CSS adecuado para que se vea igual, recuerda que de la misma forma, usa el mismo contexto, modo y restricciones aunque solo deberias tocar el css y trabajar con los elementos que ya se tienen creados 
![alt text](image.png)


## prompt 11

@workspace Haz un code review de mi proyecto contra este contrato:

Javascript vanilla con módulos ESM, sin franeworks ni librerías externas, estado central + render() inmutable,Localstorage con JSON y try/catch + rehidratación de fechas con new Date(), API de iTunes de solo lectura.
Busca: mutaciones directas del estado, try/catch faltante en storage.js, render olvidado tras cambios de estado, funciones exportadas sin uso, IDs sin crypto.randomUUID(), fechas sin rehidratar al cargar y otros errores.
FORMATO: hallazgos con archivo y línea + severidad (crítico / mayor / menor) y por qué.

RESTRICCIONES: NO edites archivos ni me des código corregido. Solo hallazgos.

## prompt 12

##contexto
Estoy evaluando y corrigiendo **"Mi setlist"** como desarrollo individual; te comparto mi contrato tecnico obligatorio

- JavaScript vanilla y módulos ESM. Sin frameworks ni librerias externas. Arquitectura con *estado central* + *función render() inmutable, LocalStorage con JSON + try/catch + rehidratación de fechas con new Date(), mas Api de iTunes de solo lectura 

## TAREA

Enseñame la forma mas limpia y segura de corregir el siguiente hallazgo:

Menor — state.js:385: El ID solo usa crypto.randomUUID() si está disponible; si no, recurre a Date.now() y Math.random(). Si el contrato exige IDs generados con crypto.randomUUID() en todos los casos, este fallback no lo cumple y puede producir colisiones.

## Modo
Despues dame el codigo en porciones pequeñas, explicando que hace cada porcion en que archivo va y porque se conecta ahi

## prompt 13


- Dame un plan de 6 a 8 pruebas manuales para mi app, priorizando casos borde: localstorage
corrupto, playlist vacia, busqueda sin resultados, nombres duplicados o con espacios, y recarga tras eliminar
Formato: pasos + resultado esperado.

## prompt 14
iniciemos con dos historias de usuario propuestas por mi persona la historia de usuario hu-09. De la misma forma, usa el mismo contexto, 
modo y restricciones, pero con la siguiente tarea:

## HU-09: Escuchar una vista previa de las canciones de mi playlist

Como usuario, quiero escuchar una vista previa de las canciones que agregué a mis playlists, para recordar cómo suenan y decidir qué dejar en cada lista.

Cada canción dentro de una playlist muestra un botón de reproducir junto a su carátula, título, artista y duración.
Al pulsar reproducir, escucho la vista previa breve que ofrece iTunes (un fragmento de unos 30 segundos, no la canción completa), y el botón cambia a pausa; si lo pulso de nuevo, la reproducción se detiene.
Solo suena una canción a la vez: si reproduzco otra, la anterior se detiene y su botón vuelve a mostrar reproducir. La canción que suena se ve resaltada.
Si una canción no tiene vista previa disponible o no puede reproducirse, veo un aviso claro como "Vista previa no disponible", y el resto de las canciones sigue funcionando con normalidad.
Cuando la vista previa termina, el botón vuelve a mostrar reproducir y el resalte desaparece.

## prompt 15

validado ahora continuemos con la HU-10 usa el mismo contexto, modo y restricciones, pero con la siguiente tarea:

## HU-10: Cambiar entre modo claro y modo oscuro

Como usuario, quiero alternar entre un modo claro y un modo oscuro, para usar la aplicación con comodidad según la luz de mi entorno.

- Veo un botón siempre visible en la parte superior de la aplicación para cambiar de modo.
- El botón muestra con un ícono o un texto cuál es el modo actual, o a cuál voy a cambiar, para no confundirme.
- Al pulsarlo, toda la aplicación cambia a la vez (fondo, textos, tarjetas de playlists, formularios, avisos y ventana de confirmación), con colores que se leen bien en ambos modos.
- El cambio se ve fluido, con una transición suave y sin destellos.
- Al recargar la página, la aplicación conserva el modo que elegí.

## prompt 16

Continuamos con HU-12: implementar un reproductor central persistente, adaptable a escritorio y móvil, con carátula y datos de la canción, reproducción/pausa, anterior/siguiente, progreso, tiempos y volumen cuando YouTube lo permita. La navegación a otra playlist debe conservar la reproducción y la cola de la playlist de origen; iniciar otra canción debe crear una nueva cola. La implementación debe respetar la reproducción integrada oficial de YouTube y mantener visible su reproductor.




