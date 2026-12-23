import {
    createPlaylist,
    addSongToPlaylist,
    selectPlaylist,
    setPlaylistSortOrder,
    initializeAppData,   
    requestRemoveSong,
    requestRemovePlaylist,
    cancelRemoval,
    confirmRemoval,
    startSearch,
    completeSearch,
    setTheme,
    setStorageWarning,
    updatePreviewPlayback,
    updatePreviewProgress,
    failSearch,
    state
} from "./state.js";
import { searchSongs } from "./api.js";
import { renderApp } from "./ui.js";
import { loadAppData,saveAppData } from "./storage.js";

/**
 * Controlador principal de la aplicación.
 *
 * Conecta el estado central con la interfaz, la API de iTunes, el reproductor
 * HTMLAudioElement y localStorage. Los eventos se traducen en acciones del
 * estado y posteriormente ejecutan render().
 *
 * HU-01: búsqueda.
 * HU-02: creación de playlists.
 * HU-03: incorporación de canciones.
 * HU-04/HU-06: selección y orden de contenido.
 * HU-05: confirmación de eliminaciones.
 * HU-07: las estadísticas se calculan al renderizar.
 * HU-08: persistencia de cambios.
 * HU-09: reproducción de vistas previas.
 * HU-10: cambio y persistencia del tema.
 */

const appRoot = document.querySelector("#app");

if (!appRoot) {
    throw new Error('No se encontró el elemento "#app" en index.html.');
}

let previewAudio = null;
let activePreview = null;
let previewRequestId = 0;

// Re-renderiza toda la interfaz y abre el diálogo modal cuando corresponde.
function render() {
    renderApp(appRoot, state);

    const dialog = appRoot.querySelector(".confirmation-modal");

    if (dialog && !dialog.open) {
        dialog.showModal();

        dialog
            .querySelector('[data-action="cancel-removal"]')
            ?.focus();

        dialog.addEventListener("cancel", (event) => {
            event.preventDefault();
            cancelRemoval();
            render();
        });
    }
}

// HU-09: detiene y limpia la vista previa actualmente activa.
function stopPreview() {
    previewRequestId += 1;

    if (previewAudio) {
        previewAudio.pause();
    }

    previewAudio = null;
    activePreview = null;
    updatePreviewPlayback(null, null, "idle");
}

// HU-09: evita que el audio reproduzca una canción eliminada o desactualizada.
function syncPreviewAfterRemoval(confirmation) {
    if (!confirmation || !activePreview) {
        return;
    }

    if (
        confirmation.type === "playlist"
        && activePreview.playlistId === confirmation.playlistId
    ) {
        stopPreview();
        return;
    }

    if (
        confirmation.type !== "song"
        || activePreview.playlistId !== confirmation.playlistId
    ) {
        return;
    }

    if (activePreview.songIndex === confirmation.songIndex) {
        stopPreview();
        return;
    }

    if (activePreview.songIndex > confirmation.songIndex) {
        activePreview = {
            ...activePreview,
            songIndex: activePreview.songIndex - 1
        };
        updatePreviewPlayback(
            activePreview.playlistId,
            activePreview.songIndex,
            state.previewPlayback.status
        );
    }
}

// HU-09: muestra el estado disponible/no disponible sin afectar otras canciones.
function setPreviewUnavailable(playlistId, songIndex) {
    stopPreview();
    updatePreviewPlayback(
        playlistId,
        songIndex,
        "unavailable",
        "Vista previa no disponible."
    );
    render();
}

// HU-09: reproduce, pausa o reanuda una vista previa y garantiza una sola activa.
async function togglePreview(playlistId, songIndex) {
    const playlist = state.playlists.find(
        (item) => item.id === playlistId
    );
    const song = playlist?.songs[songIndex];

    if (!song) {
        return;
    }

    if (typeof song.previewUrl !== "string" || !song.previewUrl.trim()) {
        setPreviewUnavailable(playlistId, songIndex);
        return;
    }

    const isSamePreview = activePreview?.playlistId === playlistId
        && activePreview.songIndex === songIndex;

    if (isSamePreview && previewAudio && !previewAudio.paused) {
        previewAudio.pause();
        updatePreviewPlayback(playlistId, songIndex, "paused");
        render();
        return;
    }

    if (!isSamePreview || !previewAudio) {
        stopPreview();

        try {
            const newAudio = new Audio(song.previewUrl);
            previewAudio = newAudio;

            newAudio.addEventListener("timeupdate", () => {
                if (previewAudio !== newAudio) {
                    return;
                }

                const duration = newAudio.duration;

                if (!updatePreviewProgress(newAudio.currentTime, duration)) {
                    return;
                }

                const button = Array.from(
                    appRoot.querySelectorAll('[data-action="toggle-preview"]')
                ).find(
                    (item) =>
                        item.dataset.playlistId === playlistId
                        && item.dataset.songIndex === String(songIndex)
                );

                if (!button) {
                    return;
                }

                const remainingSeconds = Math.ceil(
                    Math.max(0, duration - newAudio.currentTime)
                );
                const progress = Math.min(
                    Math.max(newAudio.currentTime / duration, 0),
                    1
                );

                button.querySelector(".preview-button-countdown").textContent =
                    `${remainingSeconds} s`;
                button.style.setProperty(
                    "--preview-progress",
                    `${progress * 100}%`
                );
            });
        } catch {
            setPreviewUnavailable(playlistId, songIndex);
            return;
        }

        activePreview = { playlistId, songIndex };
    }

    const audio = previewAudio;
    const requestId = ++previewRequestId;

    audio.addEventListener("ended", () => {
        if (previewAudio !== audio || previewRequestId !== requestId) {
            return;
        }

        previewAudio = null;
        activePreview = null;
        updatePreviewPlayback(null, null, "idle");
        render();
    }, { once: true });

    audio.addEventListener("error", () => {
        if (previewAudio === audio && previewRequestId === requestId) {
            setPreviewUnavailable(playlistId, songIndex);
        }
    }, { once: true });

    try {
        await audio.play();
    } catch {
        if (previewAudio === audio && previewRequestId === requestId) {
            setPreviewUnavailable(playlistId, songIndex);
        }
        return;
    }

    if (previewAudio !== audio || previewRequestId !== requestId) {
        return;
    }

    updatePreviewPlayback(playlistId, songIndex, "playing");
    render();
}

// HU-08: persiste el estado modificable y conserva cualquier aviso del navegador.
function persistCurrentData() {
    const warning = saveAppData(
        state.playlists,
        state.selectedPlaylistId,
        state.theme
    );

    setStorageWarning(warning);
}

initializeAppData(loadAppData());

render();

// HU-01/HU-02: gestiona el envío de búsqueda y creación de playlists.
appRoot.addEventListener("submit", async (event) => {
    if (event.target.id === "search-form") {
        event.preventDefault();

        const input = appRoot.querySelector("#search-input");
        const query = input.value;
        const requestId = startSearch(query);

        render();

        if (requestId === null) {
            appRoot.querySelector("#search-input").focus();
            return;
        }

        try {
            const results = await searchSongs(query.trim());
            completeSearch(requestId, results);
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : "Ocurrió un error inesperado al buscar.";
            failSearch(requestId, message);
        }

        render();
        appRoot.querySelector("#search-input").focus();
        return;
    }

    if (event.target.id !== "playlist-form") {
        return;
    }

    event.preventDefault();

    const input = appRoot.querySelector("#playlist-name");
    //createPlaylist(input.value);
    const wasCreated = createPlaylist(input.value);

    if (wasCreated) {
    persistCurrentData();
    }

    render();
    appRoot.querySelector("#playlist-name").focus();
});

// HU-10/HU-03: gestiona el tema y la incorporación de canciones.
appRoot.addEventListener("click", (event) => {
    const themeButton = event.target.closest('[data-action="toggle-theme"]');

    if (themeButton) {
        setTheme(state.theme === "light" ? "dark" : "light");
        persistCurrentData();
        render();
        appRoot.querySelector('[data-action="toggle-theme"]')?.focus();
        return;
    }

    const button = event.target.closest('[data-action="add-song"]');

    if (!button) {
        return;
    }

    const songIndex = Number(button.dataset.songIndex);
    const song = state.search.results[songIndex];
    const card = button.closest(".song-card");
    const select = card?.querySelector(".playlist-select");

    if (!song || !select) {
        throw new Error("No se pudo identificar la canción o el selector de playlist.");
    }

    const result = addSongToPlaylist(select.value, song);
    if (result === "added") {
    persistCurrentData();
    }
    render();

    if (result === "no-playlists") {
        appRoot.querySelector("#playlist-name").focus();
    }
});

// HU-04/HU-09: selecciona una playlist y detiene vistas previas ajenas.
appRoot.addEventListener("click", (event) => {
    const button = event.target.closest('[data-action="select-playlist"]');

    if (!button) {
        return;
    }

    const wasSelected = selectPlaylist(button.dataset.playlistId);

    if (wasSelected) {
        if (activePreview?.playlistId !== button.dataset.playlistId) {
            stopPreview();
        }

        persistCurrentData();
    }

    render();
});

// HU-04/HU-08: cambia y persiste el orden visible de la playlist.
appRoot.addEventListener("change", (event) => {
    const select = event.target.closest('[data-action="sort-playlist"]');

    if (!select) {
        return;
    }

    //setPlaylistSortOrder(select.dataset.playlistId, select.value);
    const wasUpdated = setPlaylistSortOrder(
    select.dataset.playlistId,
    select.value
    );

    if (wasUpdated) {
    persistCurrentData();
    }

    render();
});

// HU-05: solicita confirmación antes de quitar canciones o playlists.
appRoot.addEventListener("click", (event) => {
    const removeSongButton = event.target.closest('[data-action="remove-song"]');

    if (removeSongButton) {
        const playlistId = removeSongButton.dataset.playlistId;
        const songIndex = Number(removeSongButton.dataset.songIndex);

        requestRemoveSong(playlistId, songIndex);
        render();
        return;
    }

    const removePlaylistButton = event.target.closest('[data-action="remove-playlist"]');

    if (removePlaylistButton) {
        const playlistId = removePlaylistButton.dataset.playlistId;

        requestRemovePlaylist(playlistId);
        render();
    }
});

// HU-05/HU-08/HU-09: confirma o cancela eliminaciones y sincroniza persistencia/audio.
appRoot.addEventListener("click", (event) => {
    const cancelButton = event.target.closest('[data-action="cancel-removal"]');

    if (cancelButton) {
        cancelRemoval();
        render();
        return;
    }

    const confirmButton = event.target.closest('[data-action="confirm-removal"]');

    //if (confirmButton) {
    //    confirmRemoval();
    //    render();
    //}
    if (confirmButton) {
        const confirmation = state.confirmation;
        const wasRemoved = confirmRemoval();

        if (wasRemoved) {
            syncPreviewAfterRemoval(confirmation);
            persistCurrentData();
        }

        render();
    }
});

// HU-09: recibe la acción de reproducir o pausar una vista previa.
appRoot.addEventListener("click", (event) => {
    const button = event.target.closest('[data-action="toggle-preview"]');

    if (!button) {
        return;
    }

    const playlistId = button.dataset.playlistId;
    const songIndex = Number(button.dataset.songIndex);

    if (!playlistId || !Number.isInteger(songIndex)) {
        throw new Error("No se pudo identificar la canción para reproducir.");
    }

    void togglePreview(playlistId, songIndex);
});
