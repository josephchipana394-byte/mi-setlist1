/**
 * Estado central de la aplicación y operaciones CRUD inmutables.
 *
 * Cada cambio reemplaza el estado completo mediante objetos nuevos, sin
 * mutar directamente las listas guardadas. Las funciones pertenecen a:
 * - HU-01: búsqueda y sus estados.
 * - HU-02/HU-03/HU-04/HU-05/HU-06: playlists y canciones.
 * - HU-09: reproducción de vistas previas.
 * - HU-10: tema claro/oscuro.
 * - HU-08: advertencias relacionadas con la persistencia.
 */

export let state = {
    playlists: [],
    theme: "light",
    feedback: "",
    feedbackType: "",
    selectedPlaylistId: null,
    confirmation: null,
    addSongDialog: null,
    storageWarning: "",
    previewPlayback: {
        playlistId: null,
        songIndex: null,
        status: "idle",
        error: "",
        currentTime: 0,
        duration: 0
    },
    youtubePlayback: {
        playlistId: null,
        songIndex: null,
        queueIndexes: [],
        queuePosition: -1,
        videoId: null,
        status: "idle",
        candidates: [],
        error: "",
        currentTime: 0,
        duration: 0,
        volume: 100,
        volumeSupported: false
    },
    search: {
        status: "idle",
        query: "",
        results: [],
        error: "Escribe un artista o título para buscar.",
        requestId:0
    }
};

export function initializeAppData(data) {
    state = {
        ...state,
        playlists: data.playlists,
        theme: data.theme,
        selectedPlaylistId: data.selectedPlaylistId,
        storageWarning: data.warning
    };
}

// HU-10: valida y aplica el tema solicitado por el usuario.
export function setTheme(theme) {
    if (theme !== "light" && theme !== "dark") {
        return false;
    }

    state = {
        ...state,
        theme
    };

    return true;
}

// HU-08: registra un aviso si localStorage falla o contiene datos dañados.
export function setStorageWarning(warning) {
    state = {
        ...state,
        storageWarning: warning
    };
}

// HU-09: mantiene playlist, canción, estado y progreso de la vista previa activa.
export function updatePreviewPlayback(
    playlistId,
    songIndex,
    status,
    error = ""
) {
    const validStatuses = ["idle", "playing", "paused", "unavailable"];

    if (!validStatuses.includes(status)) {
        return false;
    }

    if (status === "idle") {
        state = {
            ...state,
            previewPlayback: {
                playlistId: null,
                songIndex: null,
                status: "idle",
                error: "",
                currentTime: 0,
                duration: 0
            }
        };
        return true;
    }

    const playlist = state.playlists.find(
        (item) => item.id === playlistId
    );

    if (
        !playlist
        || !Number.isInteger(songIndex)
        || songIndex < 0
        || songIndex >= playlist.songs.length
    ) {
        return false;
    }

    const isSamePreview = state.previewPlayback.playlistId === playlistId
        && state.previewPlayback.songIndex === songIndex;

    state = {
        ...state,
        previewPlayback: {
            playlistId,
            songIndex,
            status,
            error: status === "unavailable"
                ? error || "Vista previa no disponible."
                : "",
            currentTime: isSamePreview
                ? state.previewPlayback.currentTime
                : 0,
            duration: isSamePreview
                ? state.previewPlayback.duration
                : 0
        }
    };

    return true;
}

// HU-09: actualiza el tiempo reproducido para mostrar el contador y progreso.
export function updatePreviewProgress(currentTime, duration) {
    if (
        !Number.isFinite(currentTime)
        || !Number.isFinite(duration)
        || duration <= 0
        || !state.previewPlayback.playlistId
    ) {
        return false;
    }

    state = {
        ...state,
        previewPlayback: {
            ...state.previewPlayback,
            currentTime: Math.min(Math.max(currentTime, 0), duration),
            duration
        }
    };

    return true;
}

// HU-11: actualiza la reproducción de YouTube sin persistir el estado temporal.
export function setYouTubePlayback(playback) {
    const validStatuses = [
        "idle",
        "searching",
        "selecting",
        "loading",
        "playing",
        "paused",
        "buffering",
        "ended",
        "unavailable"
    ];

    if (!playback || !validStatuses.includes(playback.status)) {
        return false;
    }

    if (playback.status === "idle") {
        state = {
            ...state,
            youtubePlayback: {
                playlistId: null,
                songIndex: null,
                queueIndexes: [],
                queuePosition: -1,
                videoId: null,
                status: "idle",
                candidates: [],
                error: "",
                currentTime: 0,
                duration: 0,
                volume: state.youtubePlayback.volume ?? 100,
                volumeSupported: state.youtubePlayback.volumeSupported ?? false
            }
        };
        return true;
    }

    const playlist = state.playlists.find(
        (item) => item.id === playback.playlistId
    );

    if (
        !playlist
        || !Number.isInteger(playback.songIndex)
        || playback.songIndex < 0
        || playback.songIndex >= playlist.songs.length
    ) {
        return false;
    }

    const queueIndexes = playback.queueIndexes
        ?? state.youtubePlayback.queueIndexes;
    const queuePosition = playback.queuePosition
        ?? state.youtubePlayback.queuePosition;
    const isSameTrack = state.youtubePlayback.playlistId === playback.playlistId
        && state.youtubePlayback.songIndex === playback.songIndex;
    const currentTime = playback.currentTime
        ?? (isSameTrack ? state.youtubePlayback.currentTime : 0);
    const duration = playback.duration
        ?? (isSameTrack ? state.youtubePlayback.duration : 0);
    const volume = playback.volume ?? state.youtubePlayback.volume ?? 100;
    const volumeSupported = playback.volumeSupported
        ?? state.youtubePlayback.volumeSupported
        ?? false;

    if (
        !Array.isArray(queueIndexes)
        || queueIndexes.some(
            (index) => !Number.isInteger(index)
                || index < 0
                || index >= playlist.songs.length
        )
        || (
            queueIndexes.length > 0
            && (
                !Number.isInteger(queuePosition)
                || queuePosition < 0
                || queuePosition >= queueIndexes.length
            )
        )
        || !Number.isFinite(currentTime)
        || currentTime < 0
        || !Number.isFinite(duration)
        || duration < 0
        || !Number.isFinite(volume)
        || volume < 0
        || volume > 100
        || typeof volumeSupported !== "boolean"
    ) {
        return false;
    }

    state = {
        ...state,
        youtubePlayback: {
            ...state.youtubePlayback,
            ...playback,
            queueIndexes,
            queuePosition,
            currentTime: duration > 0
                ? Math.min(currentTime, duration)
                : currentTime,
            duration,
            volume,
            volumeSupported
        }
    };
    return true;
}

// HU-01: inicia una búsqueda y genera un identificador para evitar respuestas antiguas.
export function startSearch(query) {
    const cleanQuery = query.trim();
    const requestId = state.search.requestId + 1;

    if (!cleanQuery) {
        state = {
            ...state,
            search: {
                status: "error",
                query: "",
                results: [],
                error: "Escribe un artista o título para buscar.",
                requestId
            }
        };
        return null;
    }

    state = {
        ...state,
        search: {
            status: "loading",
            query: cleanQuery,
            results: [],
            error: "",
            requestId
        }
    };

    return requestId;
}

// HU-01: completa la búsqueda solo si pertenece a la solicitud más reciente.
export function completeSearch(requestId, results) {
    if (requestId !== state.search.requestId) {
        return false;
    }

    state = {
        ...state,
        search: {
            ...state.search,
            status: results.length > 0 ? "success" : "empty",
            results,
            error: ""
        }
    };

    return true;
}

// HU-01: presenta el error de la solicitud más reciente sin usar respuestas anteriores.
export function failSearch(requestId, message) {
    if (requestId !== state.search.requestId) {
        return false;
    }

    state = {
        ...state,
        search: {
            ...state.search,
            status: "error",
            results: [],
            error: message
        }
    };

    return true;
}

// HU-03: compara canciones por identificador o, como alternativa, por título y artista.
function isSameSong(firstSong, secondSong) {
    if (firstSong.trackId !== null && secondSong.trackId !== null) {
        return firstSong.trackId === secondSong.trackId;
    }

    const firstTitle = firstSong.trackName.trim().toLowerCase();
    const secondTitle = secondSong.trackName.trim().toLowerCase();
    const firstArtist = firstSong.artistName.trim().toLowerCase();
    const secondArtist = secondSong.artistName.trim().toLowerCase();

    return firstTitle === secondTitle && firstArtist === secondArtist;
}

// HU-03: agrega una canción sin repetirla dentro de la playlist elegida.
export function addSongToPlaylist(playlistId, song) {
    if (state.playlists.length === 0) {
        state = {
            ...state,
            feedback: "Primero crea una playlist para agregar canciones.",
            feedbackType: "error"
        };
        return "no-playlists";
    }

    if (!playlistId) {
        state = {
            ...state,
            feedback: "Selecciona una playlist para agregar la canción.",
            feedbackType: "error"
        };
        return "no-selection";
    }

    const playlist = state.playlists.find(
        (item) => item.id === playlistId
    );

    if (!playlist) {
        state = {
            ...state,
            feedback: "No se encontró la playlist seleccionada.",
            feedbackType: "error"
        };
        return "not-found";
    }

    if (playlist.songs.some((savedSong) => isSameSong(savedSong, song))) {
        state = {
            ...state,
            feedback: `"${song.trackName}" ya está en "${playlist.name}".`,
            feedbackType: "info"
        };
        return "duplicate";
    }

    state = {
        ...state,
        playlists: state.playlists.map((item) =>
            item.id === playlistId
                ? { ...item, songs: [...item.songs, { ...song, addedAt: new Date() }] }
                : item
        ),
        feedback: `"${song.trackName}" se agregó a "${playlist.name}".`,
        feedbackType: "success"
    };

    return "added";
}

// HU-03: abre el selector temporal de destinos para una canción de búsqueda.
export function openAddSongDialog(song, songIndex) {
    if (!song || !Number.isInteger(songIndex) || songIndex < 0) {
        state = {
            ...state,
            feedback: "No se pudo identificar la canción que quieres agregar.",
            feedbackType: "error"
        };
        return false;
    }

    state = {
        ...state,
        addSongDialog: {
            song,
            songIndex,
            selectedPlaylistIds: [],
            newPlaylistName: ""
        },
        feedback: "",
        feedbackType: ""
    };
    return true;
}

// HU-03: alterna una playlist válida en la selección múltiple del diálogo.
export function toggleAddSongPlaylist(playlistId) {
    if (!state.addSongDialog) {
        return false;
    }

    const playlistExists = state.playlists.some(
        (playlist) => playlist.id === playlistId
    );

    if (!playlistExists) {
        return false;
    }

    const selectedIds = new Set(
        state.addSongDialog.selectedPlaylistIds
    );

    if (selectedIds.has(playlistId)) {
        selectedIds.delete(playlistId);
    } else {
        selectedIds.add(playlistId);
    }

    state = {
        ...state,
        addSongDialog: {
            ...state.addSongDialog,
            selectedPlaylistIds: [...selectedIds]
        },
        feedback: "",
        feedbackType: ""
    };
    return true;
}

// HU-02/HU-03: crea una playlist desde el diálogo y la selecciona como destino.
export function createPlaylistFromAddSongDialog(name) {
    if (!state.addSongDialog) {
        return false;
    }

    const previousPlaylistCount = state.playlists.length;

    if (!createPlaylist(name)) {
        state = {
            ...state,
            addSongDialog: {
                ...state.addSongDialog,
                newPlaylistName: name
            }
        };
        return false;
    }

    const createdPlaylist = state.playlists[previousPlaylistCount];

    state = {
        ...state,
        addSongDialog: {
            ...state.addSongDialog,
            selectedPlaylistIds: [
                ...state.addSongDialog.selectedPlaylistIds,
                createdPlaylist.id
            ],
            newPlaylistName: ""
        }
    };
    return true;
}

// HU-03: agrega una canción a todos los destinos elegidos, sin duplicarla.
export function addSongToPlaylists(playlistIds, song) {
    const selectedIds = new Set(playlistIds);

    if (selectedIds.size === 0) {
        state = {
            ...state,
            feedback: "Selecciona al menos una playlist.",
            feedbackType: "error"
        };
        return { addedCount: 0, duplicateCount: 0 };
    }

    const selectedPlaylists = state.playlists.filter(
        (playlist) => selectedIds.has(playlist.id)
    );

    if (selectedPlaylists.length !== selectedIds.size) {
        state = {
            ...state,
            feedback: "Una playlist seleccionada ya no está disponible.",
            feedbackType: "error"
        };
        return { addedCount: 0, duplicateCount: 0 };
    }

    let addedCount = 0;
    let duplicateCount = 0;
    const addedAt = new Date();

    const playlists = state.playlists.map((playlist) => {
        if (!selectedIds.has(playlist.id)) {
            return playlist;
        }

        if (playlist.songs.some((savedSong) => isSameSong(savedSong, song))) {
            duplicateCount += 1;
            return playlist;
        }

        addedCount += 1;
        return {
            ...playlist,
            songs: [...playlist.songs, { ...song, addedAt }]
        };
    });

    const playlistWord = addedCount === 1 ? "playlist" : "playlists";
    const duplicateMessage = duplicateCount > 0
        ? ` Ya estaba en ${duplicateCount} de las seleccionadas.`
        : "";

    state = {
        ...state,
        playlists,
        feedback: addedCount > 0
            ? `"${song.trackName}" se agregó a ${addedCount} ${playlistWord}.${duplicateMessage}`
            : `"${song.trackName}" ya estaba en las playlists seleccionadas.`,
        feedbackType: addedCount > 0 ? "success" : "info"
    };

    return { addedCount, duplicateCount };
}

// HU-03: cierra el diálogo y descarta su selección temporal.
export function closeAddSongDialog() {
    state = {
        ...state,
        addSongDialog: null
    };
}

// HU-04: selecciona la playlist cuyo contenido se debe mostrar.
export function selectPlaylist(playlistId) {
    const playlistExists = state.playlists.some(
        (playlist) => playlist.id === playlistId
    );

    if (!playlistExists) {
        state = {
            ...state,
            feedback: "No se encontró la playlist seleccionada.",
            feedbackType: "error"
        };
        return false;
    }

    state = {
        ...state,
        selectedPlaylistId: playlistId,
        feedback: "",
        feedbackType: ""
    };

    return true;
}

// HU-04: guarda la opción de orden elegida para una playlist.
export function setPlaylistSortOrder(playlistId, sortBy) {
    const validSortOrders = ["newest", "oldest", "title"];

    if (!validSortOrders.includes(sortBy)) {
        state = {
            ...state,
            feedback: "La opción de orden seleccionada no es válida.",
            feedbackType: "error"
        };
        return false;
    }

    const playlistExists = state.playlists.some(
        (playlist) => playlist.id === playlistId
    );

    if (!playlistExists) {
        state = {
            ...state,
            feedback: "No se encontró la playlist seleccionada.",
            feedbackType: "error"
        };
        return false;
    }

    state = {
        ...state,
        playlists: state.playlists.map((playlist) =>
            playlist.id === playlistId
                ? { ...playlist, sortBy }
                : playlist
        ),
        feedback: "",
        feedbackType: ""
    };

    return true;
}

// HU-05: abre el modal de confirmación para quitar una canción.
export function requestRemoveSong(playlistId, songIndex) {
    const playlist = state.playlists.find(
        (item) => item.id === playlistId
    );

    if (!playlist) {
        return false;
    }

    const song = playlist.songs[songIndex];

    if (!song) {
        return false;
    }

    state = {
        ...state,
        confirmation: {
            type: "song",
            playlistId,
            songIndex,
            name: song.trackName
        }
    };

    return true;
}

// HU-05: abre el modal de confirmación para eliminar una playlist completa.
export function requestRemovePlaylist(playlistId) {
    const playlist = state.playlists.find(
        (item) => item.id === playlistId
    );

    if (!playlist) {
        return false;
    }

    state = {
        ...state,
        confirmation: {
            type: "playlist",
            playlistId,
            name: playlist.name
        }
    };

    return true;
}

// HU-05: cancela la eliminación sin modificar playlists ni canciones.
export function cancelRemoval() {
    state = {
        ...state,
        confirmation: null
    };
}

// HU-05: aplica la eliminación confirmada y mantiene las demás entidades intactas.
export function confirmRemoval() {
    const confirmation = state.confirmation;

    if (!confirmation) {
        return false;
    }

    if (confirmation.type === "song") {
        const playlist = state.playlists.find(
            (item) => item.id === confirmation.playlistId
        );

        if (!playlist || !playlist.songs[confirmation.songIndex]) {
            state = {
                ...state,
                confirmation: null
            };
            return false;
        }

        state = {
            ...state,
            playlists: state.playlists.map((item) =>
                item.id === confirmation.playlistId
                    ? {
                        ...item,
                        songs: item.songs.filter(
                            (_, index) => index !== confirmation.songIndex
                        )
                    }
                    : item
            ),
            confirmation: null,
            feedback: `Se quitó "${confirmation.name}" de "${playlist.name}".`,
            feedbackType: "success"
        };

        return true;
    }

    if (confirmation.type === "playlist") {
        const playlist = state.playlists.find(
            (item) => item.id === confirmation.playlistId
        );

        if (!playlist) {
            state = {
                ...state,
                confirmation: null
            };
            return false;
        }

        state = {
            ...state,
            playlists: state.playlists.filter(
                (item) => item.id !== confirmation.playlistId
            ),
            selectedPlaylistId: state.selectedPlaylistId === confirmation.playlistId
                ? null
                : state.selectedPlaylistId,
            confirmation: null,
            feedback: `Se eliminó la playlist "${playlist.name}".`,
            feedbackType: "success"
        };

        return true;
    }

    return false;
}

// HU-02: crea una playlist con nombre único y una lista vacía.
export function createPlaylist(name) {
    const cleanName = name.trim();

    if (!cleanName) {
        state = {
            ...state,
            feedback: "Ingresa un nombre para crear la playlist.",
            feedbackType: "error"
        };
        return false;
    }

    const existingNames = state.playlists.map(
        (playlist) => playlist.name.toLowerCase()
    );

    let uniqueName = cleanName;
    let counter = 1;

    while (existingNames.includes(uniqueName.toLowerCase())) {
        uniqueName = `${cleanName}(${counter})`;
        counter += 1;
    }

    if (typeof globalThis.crypto?.randomUUID !== "function") {
        state = {
            ...state,
            feedback: "No se pudo crear la playlist: se requiere un contexto seguro (HTTPS o localhost).",
            feedbackType: "error"
        };
        return false;
    }

    const playlist = {
        id: globalThis.crypto.randomUUID(),
        name: uniqueName,
        songs: [],
        sortBy: "newest"
    };

    state = {
        ...state,
        playlists: [...state.playlists, playlist],
        feedback: "",
        feedbackType: ""
    };

    return true;
}