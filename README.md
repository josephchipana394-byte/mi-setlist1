# Mi Setlist

Aplicación web para crear, organizar y consultar playlists personales. Permite buscar canciones mediante la API de búsqueda de iTunes, agregarlas a listas propias, ordenar su contenido, consultar estadísticas musicales y reproducir las vistas previas de audio disponibles.

El proyecto está desarrollado con **HTML5, CSS3 y JavaScript Vanilla utilizando módulos ES (ESM)**. No utiliza frameworks, librerías externas, backend propio ni herramientas de compilación.

## Contenido

- [Características](#características)
- [Tecnologías](#tecnologías)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Requisitos](#requisitos)
- [Instalación y ejecución local](#instalación-y-ejecución-local)
- [Uso de la aplicación](#uso-de-la-aplicación)
- [Integración con iTunes](#integración-con-itunes)
- [Reproducción de vistas previas](#reproducción-de-vistas-previas)
- [Persistencia de datos](#persistencia-de-datos)
- [Arquitectura y responsabilidades](#arquitectura-y-responsabilidades)
- [Pruebas manuales recomendadas](#pruebas-manuales-recomendadas)
- [Limitaciones conocidas](#limitaciones-conocidas)
- [Documentación adicional](#documentación-adicional)

## Características

### Búsqueda de canciones

- Busca canciones por nombre del artista o título.
- Consulta hasta 10 resultados por búsqueda mediante iTunes.
- Presenta el título, artista y carátula cuando esos datos están disponibles.
- Gestiona los estados de carga, resultados vacíos y errores de conexión o respuesta.

### Administración de playlists

- Crea varias playlists con nombres personalizados.
- Evita nombres repetidos, ignorando diferencias entre mayúsculas y minúsculas y agregando un sufijo cuando sea necesario.
- Agrega una canción a la playlist elegida.
- Permite guardar la misma canción en playlists diferentes, pero evita duplicarla dentro de una misma playlist.
- Selecciona una playlist para consultar su contenido.
- Ordena las canciones por fecha de incorporación (más recientes o más antiguas) o alfabéticamente por título.
- Quita canciones y elimina playlists mediante una ventana de confirmación.

### Información y estadísticas

- Muestra la duración individual de las canciones cuando está disponible.
- Calcula la duración total de cada playlist.
- Presenta estadísticas generales: cantidad de canciones guardadas, género más frecuente y artista que más aparece.

### Interfaz y reproducción

- Incluye tema claro y tema oscuro.
- Reproduce, pausa y reanuda las vistas previas de audio disponibles.
- Muestra el avance de reproducción y el tiempo restante informado por el audio.
- Informa cuando una canción no tiene una vista previa disponible.
- Incluye mensajes de confirmación, validación y error para las operaciones principales.

## Tecnologías

| Tecnología o recurso | Uso |
|---|---|
| HTML5 | Estructura inicial de la aplicación. |
| CSS3 | Diseño visual, temas y adaptación a distintos tamaños de pantalla. |
| JavaScript Vanilla | Lógica de negocio, estado y eventos. |
| JavaScript ES Modules | Separación del código mediante `import` y `export`. |
| iTunes Search API | Búsqueda de canciones y obtención de metadatos y vistas previas disponibles. |
| Fetch API | Solicitudes HTTP a iTunes. |
| DOM API | Creación y actualización de la interfaz. |
| Web Audio / HTMLMediaElement (`Audio`) | Reproducción de las vistas previas. |
| localStorage | Persistencia de playlists, canciones, selección y tema. |

## Estructura del proyecto

```text
mi-setlist/
├── index.html              # Documento HTML y punto de entrada
├── CSS/
│   └── style.css           # Estilos, temas y diseño responsive
├── js/
│   ├── app.js              # Controlador, eventos y coordinación de módulos
│   ├── api.js              # Comunicación y normalización de datos de iTunes
│   ├── state.js            # Estado central y reglas de negocio
│   ├── storage.js          # Lectura, validación y guardado en localStorage
│   ├── ui.js               # Renderizado de la interfaz en el DOM
│   └── models/             # Carpeta actualmente vacía
├── PROMPTS.md              # Historial de prompts y requerimientos de desarrollo
├── SPRINTS.md              # Planificación y notas de sprints
└── README.md               # Documentación principal
```

### Responsabilidades de los módulos

- **`app.js`:** inicializa los datos guardados, ejecuta el renderizado inicial, escucha los eventos de formularios y botones, coordina las operaciones y controla la reproducción de vistas previas.
- **`api.js`:** consulta iTunes, comprueba los errores HTTP y de red, valida la estructura básica de la respuesta y convierte cada resultado al formato utilizado por la aplicación.
- **`state.js`:** mantiene el estado central y concentra las operaciones para crear playlists, seleccionar listas, agregar canciones, ordenar, eliminar y actualizar la información de búsqueda y reproducción.
- **`storage.js`:** lee y escribe los datos de la aplicación en `localStorage`, comprueba la versión y la estructura de los datos y vuelve a convertir las fechas guardadas en objetos `Date`.
- **`ui.js`:** genera los elementos de la interfaz, representa los resultados de búsqueda, las playlists, sus canciones, las estadísticas, los avisos y los controles.
- **`CSS/style.css`:** define la presentación visual de todos los componentes, los temas claro y oscuro y los ajustes para diferentes tamaños de pantalla.

## Requisitos

- Un navegador moderno compatible con JavaScript ES Modules, Fetch API, `localStorage` y reproducción de audio HTML5.
- Conexión a Internet para buscar canciones y cargar carátulas y vistas previas desde los servicios de Apple.
- Un servidor web local o un alojamiento web que sirva los archivos de la aplicación.
- Un contexto seguro (`localhost` o HTTPS) para utilizar `crypto.randomUUID()`, que se necesita al crear playlists.

**No se requiere instalar paquetes, ejecutar `npm install` ni compilar el proyecto.** No se necesita una clave de API configurada en este código.

## Instalación y ejecución local

1. Descarga y descomprime el proyecto.
2. Abre una terminal en la carpeta que contiene `index.html`.
3. Inicia un servidor HTTP local. Si tienes Python instalado, ejecuta:

   ```bash
   python -m http.server 8000
   ```

   En algunos equipos Windows también puedes utilizar:

   ```powershell
   py -m http.server 8000
   ```

4. Abre esta dirección en el navegador:

   ```text
   http://localhost:8000
   ```

También puedes abrir la carpeta del proyecto en Visual Studio Code e iniciarla con una extensión de servidor local, como Live Server.

> Es importante servir la aplicación mediante HTTP en `localhost` o mediante HTTPS. Abrir el archivo directamente con `file://` puede impedir la carga correcta de los módulos JavaScript y no proporciona el contexto seguro requerido para crear playlists con `crypto.randomUUID()`.

## Uso de la aplicación

1. **Crear una playlist:** escribe un nombre y pulsa **Crear playlist**. No se admiten nombres vacíos. Si el nombre ya existe, la aplicación genera uno alternativo.
2. **Buscar música:** escribe el título de una canción o el nombre de un artista y pulsa **Buscar**.
3. **Agregar una canción:** selecciona la playlist de destino en el resultado y pulsa **Agregar**.
4. **Consultar una playlist:** selecciona su nombre en la sección de playlists para desplegar sus canciones.
5. **Ordenar canciones:** dentro de la playlist, utiliza el selector para elegir entre más recientes, más antiguas o alfabéticamente por título.
6. **Reproducir una vista previa:** pulsa **Reproducir** en una canción. El mismo control permite pausar o reanudar la vista previa.
7. **Quitar o eliminar:** utiliza las opciones correspondientes y confirma la acción en la ventana que aparece. Al cancelar, los datos se mantienen.
8. **Cambiar el tema:** utiliza el control de tema de la cabecera para alternar entre modo claro y oscuro.

## Integración con iTunes

El módulo `js/api.js` realiza solicitudes al endpoint de búsqueda:

```text
https://itunes.apple.com/search
```

Los parámetros utilizados son:

| Parámetro | Valor o finalidad |
|---|---|
| `term` | Texto ingresado por el usuario: artista o título. |
| `entity` | `song`, para buscar canciones. |
| `limit` | `10`, máximo de resultados solicitados por búsqueda. |

La aplicación normaliza estos campos de cada resultado:

| Campo | Descripción |
|---|---|
| `trackId` | Identificador de la canción. |
| `trackName` | Título de la canción. |
| `artistName` | Nombre del artista. |
| `artworkUrl100` | URL de la carátula. |
| `previewUrl` | URL de la vista previa de audio, si existe. |
| `trackTimeMillis` | Duración de la canción en milisegundos. |
| `primaryGenreName` | Género musical, si está disponible. |

La aplicación contempla errores de conexión, respuestas HTTP no exitosas, respuestas que no se pueden interpretar y el código HTTP `403`. En este último caso, el mensaje de la aplicación recomienda esperar un minuto antes de volver a buscar.

La API se utiliza para consultar información musical; las playlists y los cambios del usuario se administran localmente en el navegador.

## Reproducción de vistas previas

La reproducción se basa en el campo `previewUrl` entregado por iTunes. El navegador crea un elemento `Audio` para reproducir ese recurso. La aplicación permite pausar y reanudar la vista previa, actualiza el indicador de progreso y gestiona los casos en los que la URL no existe o el audio no se puede reproducir.

**Importante sobre el límite de 30 segundos:** el código actual no aplica un temporizador que detenga obligatoriamente el audio al llegar a los 30 segundos. El control muestra inicialmente `30 s`, pero cuando dispone de la duración del recurso utiliza el tiempo real informado por el audio y espera a que este termine. Por tanto, no debe considerarse implementado un corte estricto de 30 segundos.

## Persistencia de datos

La aplicación utiliza `localStorage` del navegador. La clave empleada es:

```text
mi-setlist-data
```

Los datos guardados incluyen:

- Versión del formato de almacenamiento.
- Playlists y sus canciones.
- Orden seleccionado para cada playlist.
- Identificador de la playlist seleccionada.
- Tema visual activo.

Las fechas de incorporación de las canciones se serializan y se convierten nuevamente a objetos `Date` cuando se recuperan los datos.

El módulo de almacenamiento valida la estructura y la versión de los datos. Si encuentra información ilegible o incompatible, intenta eliminarla y la aplicación inicia con playlists vacías, mostrando un aviso. Si el navegador no permite acceder o guardar en `localStorage`, la aplicación intenta continuar durante la sesión y muestra una advertencia de que los cambios podrían no conservarse al recargar.

**Alcance de la persistencia:** los datos pertenecen al navegador, perfil y origen donde se utiliza la aplicación. No se sincronizan entre dispositivos ni se guardan en una cuenta o servidor. Borrar los datos del sitio en el navegador también elimina las playlists guardadas.

## Arquitectura y responsabilidades

El proyecto sigue una separación por módulos con un estado central:

- `state.js` concentra los datos y las operaciones de negocio.
- `app.js` conecta los eventos del usuario con las operaciones del estado y solicita el renderizado correspondiente.
- `ui.js` representa el estado actual en el DOM.
- `api.js` mantiene aislada la comunicación externa con iTunes.
- `storage.js` mantiene aislada la persistencia local.

La lógica actual utiliza actualizaciones de estado mediante la creación de nuevos objetos y arreglos en las operaciones principales, en lugar de depender de un framework de interfaz.

## Pruebas manuales recomendadas

El repositorio no incluye una configuración de pruebas automatizadas. Se recomienda comprobar manualmente estos escenarios después de realizar cambios:

1. **Validación de playlists:** intenta crear una playlist vacía, una con espacios al inicio o al final y otra con un nombre ya utilizado. Comprueba que no se creen nombres vacíos y que los repetidos se diferencien.
2. **Búsqueda sin resultados:** realiza una búsqueda que no devuelva canciones. Comprueba que se muestre el estado vacío y que la interfaz siga funcionando.
3. **Agregar canciones:** agrega una canción a una playlist, intenta agregarla de nuevo a esa misma lista y después agrégala a otra. Comprueba que no haya duplicados en la primera y que la segunda pueda contenerla.
4. **Orden y duración:** agrega canciones con diferentes fechas y duraciones. Cambia las tres opciones de orden y comprueba que el total se actualice al agregar o quitar canciones.
5. **Confirmaciones y vistas previas:** cancela y confirma la eliminación de canciones y playlists. Prueba reproducir, pausar y reanudar una vista previa, además de una canción sin `previewUrl`.
6. **Persistencia y recuperación:** recarga la página y comprueba que se conserven las playlists y el tema. Como prueba adicional, introduce un JSON inválido en la clave `mi-setlist-data` desde las herramientas de desarrollo del navegador y verifica que la aplicación pueda iniciar mostrando el aviso correspondiente.

## Limitaciones conocidas

- La búsqueda solicita un máximo de 10 resultados por consulta.
- La disponibilidad de resultados, carátulas y vistas previas depende del servicio de iTunes y de la conexión a Internet.
- La aplicación reproduce vistas previas cuando iTunes proporciona una URL; no reproduce canciones completas ni sustituye un servicio de streaming.
- No tiene autenticación, backend, sincronización en la nube ni exportación/importación de playlists.
- La persistencia depende de `localStorage` y del navegador utilizado.
- La reproducción no implementa actualmente un corte propio y garantizado a los 30 segundos.
- No se incluyen pruebas automatizadas ni un proceso de compilación.

## Documentación adicional

- **`PROMPTS.md`:** historial de prompts, contexto técnico e historias de usuario consideradas durante el desarrollo.
- **`SPRINTS.md`:** distribución de historias de usuario en sprints, dependencias, decisiones de implementación y observaciones de revisión.

---

Proyecto personal **Mi Setlist**.
