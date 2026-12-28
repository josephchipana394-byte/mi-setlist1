/**
 * Conexión con iTunes Search API.
 *
 * Relación con historias de usuario:
 * - HU-01: obtiene los resultados y normaliza datos incompletos de la búsqueda.
 * - HU-03/HU-06/HU-07: conserva los datos necesarios para agregar, medir y
 *   calcular estadísticas de las canciones.
 */

/**
 * Convierte una pista recibida desde iTunes a la estructura utilizada por el
 * estado de la aplicación. Los valores ausentes se sustituyen por valores
 * seguros para que la interfaz no falle al presentar metadatos incompletos.
 *
 * @param {object} track - Objeto de pista devuelto por iTunes.
 * @returns {object} Canción normalizada y lista para mostrarse o guardarse.
 */
function normalizeSong(track) {
    return {
        trackId: Number.isInteger(track.trackId) ? track.trackId : null,
        trackName: typeof track.trackName === "string"
            ? track.trackName
            : "Título desconocido",
        artistName: typeof track.artistName === "string"
            ? track.artistName
            : "Artista desconocido",
        collectionName: typeof track.collectionName === "string"
            ? track.collectionName
            : null,
        artworkUrl100: typeof track.artworkUrl100 === "string"
            ? track.artworkUrl100
            : null,
        previewUrl: typeof track.previewUrl === "string"
            ? track.previewUrl
            : null,
        trackTimeMillis: Number.isFinite(track.trackTimeMillis)
            ? track.trackTimeMillis
            : null,
        primaryGenreName: typeof track.primaryGenreName === "string"
            ? track.primaryGenreName
            : null
    };
}

/**
 * Busca canciones por artista o título.
 * Pertenece principalmente a HU-01 y proporciona los datos base de HU-03.
 *
 * @param {string} query - Texto escrito por el usuario.
 * @returns {Promise<object[]>} Lista de canciones normalizadas.
 * @throws {Error} Cuando no hay conexión, iTunes rechaza la solicitud, el
 * servidor responde con otro estado o la respuesta no tiene el formato esperado.
 */
export async function searchSongs(query) {
    const url = new URL("https://itunes.apple.com/search");
    url.searchParams.set("term", query);
    url.searchParams.set("entity", "song");
    url.searchParams.set("limit", "10");

    let response;

    try {
        response = await fetch(url);
    } catch {
        throw new Error("No se pudo conectar con iTunes. Revisa tu conexión e inténtalo de nuevo.");
    }

    if (response.status === 403) {
        throw new Error("iTunes rechazó la búsqueda. Espera un minuto antes de intentarlo de nuevo.");
    }

    if (!response.ok) {
        throw new Error(`La búsqueda falló (HTTP ${response.status}). Inténtalo de nuevo.`);
    }

    let data;

    try {
        data = await response.json();
    } catch {
        throw new Error("iTunes devolvió una respuesta que no se pudo leer.");
    }

    if (!data || !Array.isArray(data.results)) {
        throw new Error("iTunes devolvió datos inesperados.");
    }

    return data.results.map(normalizeSong);
}
