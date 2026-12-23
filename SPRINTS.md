Distribución de las 8 historias en dos sprints
Propuesta
Sprint	Historias	Objetivo del sprint
Sprint 1	HU-02, HU-01, HU-03, HU-04	Flujo principal de punta a punta: buscar, crear una playlist, agregar canciones y verlas ordenadas
Sprint 2	HU-05, HU-06, HU-07, HU-08	Gestión y valor agregado: quitar y eliminar con confirmación, cálculos derivados y persistencia resistente

Tiempo orientativo por historia (2 h por sprint):

Sprint 1: HU-02 ~25 min, HU-01 ~35 min, HU-03 ~25 min, HU-04 ~35 min.
Sprint 2: HU-05 ~30 min, HU-06 ~15 min, HU-07 ~25 min, HU-08 ~30 min, y ~20 min de pruebas y ajustes finales.
Justificación de cada asignación

Sprint 1

HU-02 (crear playlists): va primero porque obliga a construir el estado central, la función render() y el primer CRUD inmutable. Todo lo demás se apoya en esa base, y es la historia más pequeña para estrenarla.
HU-01 (buscar y estados): es independiente de las playlists, así que puede avanzar en paralelo con HU-02. Es la que más incertidumbre técnica tiene, por lo que conviene enfrentarla temprano, cuando aún hay margen para corregir.
HU-03 (agregar canciones): es el punto de unión entre HU-01 y HU-02. Hasta que no existan ambas no se puede hacer, y es la que valida que la arquitectura funciona de verdad.
HU-04 (ver y ordenar): HU-03 pide que la canción "aparezca dentro de la playlist", así que ver el contenido no puede esperar. El orden es una vista sobre datos que ya existen, por eso encaja aquí.

Sprint 2

HU-05 (quitar y eliminar con modal): necesita playlists con canciones ya funcionando. Introduce un patrón nuevo (el modal), así que conviene darle un bloque propio con la base ya estable.
HU-06 (duración total): es un valor calculado a partir de datos ya guardados, la historia más liviana. Funciona como respiro dentro del sprint.
HU-07 (estadísticas): también es un cálculo sobre los datos existentes. Requiere que las canciones guarden su género desde HU-03.
HU-08 (persistencia): va al final a propósito. Mientras la forma de los datos sigue cambiando en el Sprint 1, guardar en el navegador solo llena el almacenamiento con formatos viejos que luego se leen mal. Con el modelo ya estable, la persistencia y la validación de datos corruptos se implementan una sola vez.
Dependencias
HU-02 ──┐
        ├─► HU-03 ─► HU-04 ─┬─► HU-05
HU-01 ──┘                   ├─► HU-06
                            └─► HU-07
Todas ──────────────────────────► HU-08
HU-02 y HU-01 no dependen entre sí, solo del estado y el render base.
HU-03 depende de HU-01 y HU-02.
HU-04, HU-05, HU-06 y HU-07 dependen de que HU-03 ya haya guardado canciones en alguna playlist. Entre ellas son independientes, así que en el Sprint 2 pueden hacerse en cualquier orden.
HU-08 depende de que el modelo de datos esté estable, es decir, de haber cerrado el Sprint 1.

Decisión crítica de HU-03: al agregar una canción hay que guardar todo lo que otras historias van a necesitar: identificador, título, artista, carátula, duración, género y el momento en que se agregó. Sin el género no hay estadísticas (HU-07), sin la duración no hay total (HU-06), y sin el momento de agregado no existe el orden "más recientes / más antiguas" (HU-04). Si falta alguno, habrá que volver a tocar HU-03 en el Sprint 2.

Historia técnicamente más difícil: HU-01

HU-01 (buscar y manejar sus estados) es la más difícil por estas razones:

Es la única historia que depende del mundo exterior. La red puede fallar, tardar o devolver datos inesperados, y el resto del proyecto trabaja solo con datos propios.
Cuatro situaciones excluyentes (cargando, error, sin resultados y con resultados) deben mostrarse correctamente en la pantalla y sin mezclarse. Un descuido deja, por ejemplo, el indicador de carga encima de los resultados.
Búsquedas superpuestas. Si el usuario lanza una segunda búsqueda antes de que termine la primera, una respuesta lenta puede pisar a la más reciente y mostrar resultados que no corresponden.
Datos incompletos de la API. Algunos resultados pueden venir sin duración, sin carátula o sin género, y la pantalla no debe romperse.
Define la forma de los datos que consumen HU-03, HU-06 y HU-07, así que un error de diseño aquí se propaga a otras tres historias.

Las siguientes en dificultad serían HU-08, por la validación de datos corruptos, y HU-03, por la actualización inmutable de una playlist dentro del estado.

Riesgos y ajustes
El Sprint 1 es más pesado que el 2. Es intencional, porque es el cimiento, y el Sprint 2 queda con margen para absorber retrasos. Si el Sprint 1 se alarga, lo más sensato es mover al Sprint 2 solo la parte de ordenar de HU-04 (ver el contenido es imprescindible, ordenar es un añadido).
Decisión pendiente antes de empezar: los criterios aprobados no dicen qué pasa si se agrega la misma canción dos veces a la misma playlist. Conviene decidirlo antes del Sprint 1 para no improvisarlo en medio de HU-03.
Durante el Sprint 1 los datos se perderán al recargar. Es esperable hasta que se implemente HU-08.

HU-03 actualizada (5 criterios)

Como usuario, quiero agregar canciones de los resultados de búsqueda a una playlist que yo elija, para armar mis listas con la música que encuentro.

Cada canción de los resultados tiene una opción para agregarla y puedo elegir a qué playlist va.
Si no tengo ninguna playlist creada, veo un aviso que me indica que primero debo crear una.
Al agregar una canción, veo una confirmación visible y la canción aparece dentro de la playlist elegida.
Si agrego la misma canción a otra playlist distinta, queda en ambas sin afectar a la primera.
Nuevo: Si intento agregar una canción que ya está en esa playlist, veo un mensaje que me dice que la canción ya fue agregada, y la playlist se queda igual (la canción no aparece repetida y la duración total no cambia).

HU-03 sigue en el rango de 3 a 5 criterios y no agrega ninguna funcionalidad nueva. Solo define un caso límite de la funcionalidad 4.

Impacto en el plan
Sprint: no cambia nada. Es una verificación pequeña dentro de HU-03, que cabe en los ~25 min asignados.
HU-06 y HU-07: esta regla las protege. Al no haber repetidos dentro de una playlist, la duración total y el conteo de canciones no se inflan por error.
HU-04: la opción "alfabéticamente" ya no mostrará dos filas idénticas seguidas.
Para la implementación (no va en los criterios)
La comparación debe hacerse por el identificador de la canción, no por el título, porque dos canciones distintas pueden compartir título.
El mensaje de "ya agregada" debe ser claramente distinto del de confirmación, por ejemplo con otro texto y otro color, para que el usuario no los confunda.
Esta verificación tiene que ocurrir antes de modificar la playlist, así el estado nunca llega a guardar el duplicado.

## SPRINT V2 CODE REVIEW
**Menor — state.js:385: El ID solo usa crypto.randomUUID()** si está disponible; si no, recurre a Date.now() y Math.random(). Si el contrato exige IDs generados con crypto.randomUUID() en todos los casos, este fallback no lo cumple y puede producir colisiones.

## SPRINT 3 HU PROPIAS

HU-09: Escuchar una vista previa de las canciones de mi playlist

Como usuario, quiero escuchar una vista previa de las canciones que agregué a mis playlists, para recordar cómo suenan y decidir qué dejar en cada lista.

Cada canción dentro de una playlist muestra un botón de reproducir junto a su carátula, título, artista y duración.
Al pulsar reproducir, escucho la vista previa breve que ofrece iTunes (un fragmento de unos 30 segundos, no la canción completa), y el botón cambia a pausa; si lo pulso de nuevo, la reproducción se detiene.
Solo suena una canción a la vez: si reproduzco otra, la anterior se detiene y su botón vuelve a mostrar reproducir. La canción que suena se ve resaltada.
Si una canción no tiene vista previa disponible o no puede reproducirse, veo un aviso claro como "Vista previa no disponible", y el resto de las canciones sigue funcionando con normalidad.
Cuando la vista previa termina, el botón vuelve a mostrar reproducir y el resalte desaparece.
HU-10: Cambiar entre modo claro y modo oscuro

Como usuario, quiero alternar entre un modo claro y un modo oscuro, para usar la aplicación con comodidad según la luz de mi entorno.

Veo un botón siempre visible en la parte superior de la aplicación para cambiar de modo.
El botón muestra con un ícono o un texto cuál es el modo actual, o a cuál voy a cambiar, para no confundirme.
Al pulsarlo, toda la aplicación cambia a la vez (fondo, textos, tarjetas de playlists, formularios, avisos y ventana de confirmación), con colores que se leen bien en ambos modos.
El cambio se ve fluido, con una transición suave y sin destellos.
Al recargar la página, la aplicación conserva el modo que elegí.


