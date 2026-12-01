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
