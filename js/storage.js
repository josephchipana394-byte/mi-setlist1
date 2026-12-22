const STORAGE_KEY = "mi-setlist-data";
const STORAGE_VERSION = 1;

function isRecord(value) {
    return value !== null
        && typeof value === "object"
        && !Array.isArray(value);
}

function isNullableString(value) {
    return value === null || typeof value === "string";
}

function isValidSong(song) {
    return isRecord(song)
        && (song.trackId === null || Number.isInteger(song.trackId))
        && typeof song.trackName === "string"
        && typeof song.artistName === "string"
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

function isValidPlaylist(playlist) {
    return isRecord(playlist)
        && typeof playlist.id === "string"
        && typeof playlist.name === "string"
        && Array.isArray(playlist.songs)
        && playlist.songs.every(isValidSong)
        && ["newest", "oldest", "title"].includes(playlist.sortBy);
}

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

function emptyLoadResult(warning = "") {
    return {
        playlists: [],
        theme: "light",
        selectedPlaylistId: null,
        warning
    };
}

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