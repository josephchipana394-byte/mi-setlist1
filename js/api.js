function normalizeSong(track) {
    return {
        trackId: Number.isInteger(track.trackId) ? track.trackId : null,
        trackName: typeof track.trackName === "string"
            ? track.trackName
            : "Título desconocido",
        artistName: typeof track.artistName === "string"
            ? track.artistName
            : "Artista desconocido",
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
