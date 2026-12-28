/**
 * Persistencia de Mi Setlist mediante localStorage.
 *
 * HU-08: carga, valida y guarda playlists, canciones, selección y tema.
 * También devuelve avisos cuando los datos están dañados o el navegador
 * impide utilizar el almacenamiento.
 */

const STORAGE_KEY = "mi-setlist-data";
const STORAGE_VERSION = 1;

function isRecord(value) {
    return value !== null
        && typeof value === "object"
        && !Array.isArray(value);
}

// HU-08: valida que los campos opcionales de la estructura sean compatibles.
function isNullableString(value) {
    return value === null || typeof value === "string";
}

// HU-08: valida una canción antes de volver a incorporarla al estado.
function isValidSong(song) {
    return isRecord(song)
        && (song.trackId === null || Number.isInteger(song.trackId))
        && typeof song.trackName === "string"
        && typeof song.artistName === "string"
        && (
            song.collectionName === undefined
            || isNullableString(song.collectionName)
        )
        && isNullableString(song.artworkUrl100)
        && (song.previewUrl === undefined || isNullableString(song.previewUrl))
        && (
            song.trackTimeMillis === null
            || (
                Number.isFinite(song.trackTimeMillis)
                && song.trackTimeMillis >= 0
            )
        )
        && isNullableString(song.primaryGenreName)
        && typeof song.addedAt === "string"
        && !Number.isNaN(Date.parse(song.addedAt));
}

// HU-08: valida una playlist y todas sus canciones almacenadas.
function isValidPlaylist(playlist) {
    return isRecord(playlist)
        && typeof playlist.id === "string"
        && typeof playlist.name === "string"
        && Array.isArray(playlist.songs)
        && playlist.songs.every(isValidSong)
        && ["newest", "oldest", "title"].includes(playlist.sortBy);
}

// HU-08: valida la versión y estructura completa del documento persistido.
function isValidStoredData(data) {
    return isRecord(data)
        && data.version === STORAGE_VERSION
        && Array.isArray(data.playlists)
        && data.playlists.every(isValidPlaylist)
        && (data.theme === undefined || ["light", "dark"].includes(data.theme))
        && (
            data.selectedPlaylistId === null
            || typeof data.selectedPlaylistId === "string"
        );
}

// HU-08: genera el estado inicial seguro ante ausencia o daño de datos.
function emptyLoadResult(warning = "") {
    return {
        playlists: [],
        theme: "light",
        selectedPlaylistId: null,
        warning
    };
}

// HU-08: elimina datos corruptos y informa al usuario sin romper el arranque.
function discardInvalidData() {
    try {
        localStorage.removeItem(STORAGE_KEY);
        return emptyLoadResult(
            "Los datos guardados estaban dañados y se eliminaron. Iniciaste con playlists vacías."
        );
    } catch {
        return emptyLoadResult(
            "Los datos guardados estaban dañados y no se pudieron eliminar. Iniciaste con playlists vacías."
        );
    }
}

// HU-08: carga datos válidos y convierte las fechas guardadas a objetos Date.
export function loadAppData() {
    let serializedData;

    try {
        serializedData = localStorage.getItem(STORAGE_KEY);
    } catch {
        return emptyLoadResult(
            "No se pudo acceder al almacenamiento del navegador. Los cambios de esta sesión podrían no conservarse al recargar."
        );
    }

    if (serializedData === null) {
        return emptyLoadResult();
        
    }

    let data;

    try {
        data = JSON.parse(serializedData);
    } catch {
        return discardInvalidData();
    }

    if (!isValidStoredData(data)) {
        return discardInvalidData();
    }

    const playlists = data.playlists.map((playlist) => ({
        ...playlist,
        songs: playlist.songs.map((song) => ({
            ...song,
            addedAt: new Date(song.addedAt)
        }))
    }));

    const selectedPlaylistExists = playlists.some(
        (playlist) => playlist.id === data.selectedPlaylistId
    );

    return {
        playlists,
        theme: data.theme ?? "light",
        selectedPlaylistId: selectedPlaylistExists
            ? data.selectedPlaylistId
            : null,
        warning: ""
    };
}

// HU-08/HU-10: guarda listas, selección y tema, informando fallos de escritura.
export function saveAppData(playlists, selectedPlaylistId, theme) {
    const data = {
        version: STORAGE_VERSION,
        playlists,
        selectedPlaylistId,
        theme
    };

    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        return "";
    } catch {
        return "No se pudieron guardar los cambios. Podrían perderse al recargar la página.";
    }
}