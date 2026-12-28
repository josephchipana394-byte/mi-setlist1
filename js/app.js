import {
    createPlaylist,
    addSongToPlaylists,
    openAddSongDialog,
    toggleAddSongPlaylist,
    createPlaylistFromAddSongDialog,
    closeAddSongDialog,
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
    setYouTubePlayback,
    failSearch,
    state
} from "./state.js";
import { searchSongs } from "./api.js";
import { searchYouTubeVideos } from "./youtube.js";
import {
    createYouTubePlayer,
    youtubePlayerStates
} from "./youtube-player.js";
import { getSortedSongEntries } from "./playlist-order.js";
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
 * HU-11/HU-12: reproducción completa y controles del dock central.
 */

const appRoot = document.querySelector("#app");

if (!appRoot) {
    throw new Error('No se encontró el elemento "#app" en index.html.');
}

let previewAudio = null;
let activePreview = null;
let previewRequestId = 0;
let youtubePlayer = null;
let youtubePlayerPromise = null;
let youtubeRequestId = 0;
let youtubeProgressTimer = null;

const youtubePlayerParking = document.createElement("div");
youtubePlayerParking.className = "youtube-player-stage";

const youtubePlayerMount = document.createElement("div");
youtubePlayerMount.id = "youtube-player-mount";
youtubePlayerParking.append(youtubePlayerMount);
document.body.append(youtubePlayerParking);

function syncYouTubePlayerPosition() {
    const frame = appRoot.querySelector(".youtube-player-frame");

    if (!frame || !youtubePlayer) {
        youtubePlayerParking.style.visibility = "hidden";
        return;
    }

    const bounds = frame.getBoundingClientRect();
    youtubePlayerParking.style.left = `${bounds.left}px`;
    youtubePlayerParking.style.top = `${bounds.top}px`;
    youtubePlayerParking.style.width = `${bounds.width}px`;
    youtubePlayerParking.style.height = `${bounds.height}px`;
    youtubePlayerParking.style.visibility = "visible";
}

// Re-renderiza toda la interfaz y abre el diálogo modal cuando corresponde.
function render() {
    const focusedDialogControl = appRoot.querySelector(
        ".add-song-modal :focus"
    );
    const focusedAction = focusedDialogControl?.dataset.action;
    const focusedPlaylistId = focusedDialogControl?.dataset.playlistId;
    const focusedId = focusedDialogControl?.id;

    renderApp(appRoot, state);
    syncYouTubePlayerPosition();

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

    const addSongDialog = appRoot.querySelector(".add-song-modal");

    if (addSongDialog && !addSongDialog.open) {
        addSongDialog.showModal();

        const focusTarget = focusedId
            ? addSongDialog.querySelector(`#${focusedId}`)
            : focusedAction === "toggle-add-playlist" && focusedPlaylistId
                ? addSongDialog.querySelector(
                    `[data-action="toggle-add-playlist"][data-playlist-id="${focusedPlaylistId}"]`
                )
                : addSongDialog.querySelector('[data-action="close-add-song"]');
        focusTarget?.focus();

        addSongDialog.addEventListener("cancel", (event) => {
            event.preventDefault();
            dismissAddSongDialog();
        });
    }
}

function dismissAddSongDialog() {
    const songIndex = state.addSongDialog?.songIndex;

    closeAddSongDialog();
    render();

    if (Number.isInteger(songIndex)) {
        appRoot
            .querySelector(
                `[data-action="add-song"][data-song-index="${songIndex}"]`
            )
            ?.focus();
    }
}

function formatPlayerTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) {
        return "0:00";
    }

    const totalSeconds = Math.floor(seconds);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const remainingSeconds = String(totalSeconds % 60).padStart(2, "0");

    return hours > 0
        ? `${hours}:${String(minutes).padStart(2, "0")}:${remainingSeconds}`
        : `${minutes}:${remainingSeconds}`;
}

function stopYouTubeProgressUpdates() {
    if (youtubeProgressTimer !== null) {
        window.clearInterval(youtubeProgressTimer);
        youtubeProgressTimer = null;
    }
}

function updateYouTubeProgressElements(currentTime, duration) {
    const progressInput = appRoot.querySelector(
        '[data-action="seek-youtube-progress"]'
    );

    if (progressInput && document.activeElement !== progressInput) {
        progressInput.value = duration > 0
            ? String(Math.round(currentTime / duration * 1000))
            : "0";
        progressInput.disabled = duration <= 0;
    }

    const currentTimeOutput = appRoot.querySelector(".youtube-current-time");
    const durationOutput = appRoot.querySelector(".youtube-duration");

    if (currentTimeOutput) {
        currentTimeOutput.textContent = formatPlayerTime(currentTime);
    }

    if (durationOutput) {
        durationOutput.textContent = formatPlayerTime(duration);
    }
}

function syncYouTubeProgress() {
    const playback = state.youtubePlayback;

    if (
        !youtubePlayer
        || !["playing", "buffering"].includes(playback.status)
    ) {
        stopYouTubeProgressUpdates();
        return;
    }

    const currentTime = youtubePlayer.getCurrentTime();
    const duration = youtubePlayer.getDuration();

    if (
        !Number.isFinite(currentTime)
        || !Number.isFinite(duration)
        || duration <= 0
    ) {
        return;
    }

    const boundedTime = Math.min(Math.max(currentTime, 0), duration);
    setYouTubePlayback({
        ...playback,
        currentTime: boundedTime,
        duration
    });
    updateYouTubeProgressElements(boundedTime, duration);
}

function startYouTubeProgressUpdates() {
    if (youtubeProgressTimer !== null) {
        return;
    }

    syncYouTubeProgress();
    youtubeProgressTimer = window.setInterval(syncYouTubeProgress, 500);
}

function handleYouTubePlayerReady(player) {
    const playerVolume = player.getVolume?.();
    const volume = Number.isFinite(playerVolume)
        ? Math.min(Math.max(playerVolume, 0), 100)
        : state.youtubePlayback.volume;

    setYouTubePlayback({
        ...state.youtubePlayback,
        volume,
        volumeSupported: typeof player.setVolume === "function"
    });
}

function seekYouTubePlayback(value) {
    const playback = state.youtubePlayback;
    const position = Number(value);

    if (
        !youtubePlayer
        || !Number.isFinite(position)
        || playback.duration <= 0
    ) {
        return;
    }

    const currentTime = Math.min(
        Math.max(position / 1000 * playback.duration, 0),
        playback.duration
    );
    youtubePlayer.seekTo(currentTime, true);
    setYouTubePlayback({
        ...playback,
        currentTime
    });
    updateYouTubeProgressElements(currentTime, playback.duration);
}

function setYouTubeVolume(value) {
    const volume = Number(value);

    if (
        !youtubePlayer
        || typeof youtubePlayer.setVolume !== "function"
        || !Number.isFinite(volume)
    ) {
        return;
    }

    const boundedVolume = Math.min(Math.max(volume, 0), 100);
    youtubePlayer.setVolume(boundedVolume);
    setYouTubePlayback({
        ...state.youtubePlayback,
        volume: boundedVolume
    });

    const volumeOutput = appRoot.querySelector(".youtube-volume-value");

    if (volumeOutput) {
        volumeOutput.textContent = `${Math.round(boundedVolume)}%`;
    }
}

function handleYouTubePlayerStateChange(playerState, player) {
    const playback = state.youtubePlayback;

    if (playback.status === "idle" || !playback.videoId) {
        return;
    }

    const currentVideoId = player.getVideoData?.().video_id;

    if (currentVideoId && currentVideoId !== playback.videoId) {
        return;
    }

    if (playerState === youtubePlayerStates.ended) {
        if (!["playing", "buffering"].includes(playback.status)) {
            return;
        }

        syncYouTubeProgress();
        stopYouTubeProgressUpdates();
        const latestPlayback = state.youtubePlayback;
        const nextPosition = latestPlayback.queuePosition + 1;

        if (nextPosition < latestPlayback.queueIndexes.length) {
            void playYouTubeQueuePosition(nextPosition);
        } else {
            setYouTubePlayback({
                ...latestPlayback,
                status: "ended"
            });
            render();
        }
        return;
    }

    const nextStatus = playerState === youtubePlayerStates.playing
        ? "playing"
        : playerState === youtubePlayerStates.paused
            ? "paused"
            : playerState === youtubePlayerStates.buffering
                ? "buffering"
                : playerState === youtubePlayerStates.cued
                    ? "paused"
                    : null;

    if (nextStatus && playback.status !== nextStatus) {
        if (nextStatus === "paused") {
            syncYouTubeProgress();
        }

        setYouTubePlayback({
            ...state.youtubePlayback,
            status: nextStatus
        });
        render();

        if (nextStatus === "playing" || nextStatus === "buffering") {
            startYouTubeProgressUpdates();
        } else {
            stopYouTubeProgressUpdates();
        }
    }
}

function handleYouTubePlayerError(errorCode, player) {
    const playback = state.youtubePlayback;
    const currentVideoId = player.getVideoData?.().video_id;

    if (
        playback.status === "idle"
        || !playback.videoId
        || (
            currentVideoId
            && currentVideoId !== playback.videoId
        )
    ) {
        return;
    }

    stopYouTubeProgressUpdates();
    const messages = {
        2: "YouTube rechazó el identificador del video.",
        5: "El reproductor HTML5 de YouTube no pudo reproducir este video.",
        100: "El video ya no está disponible o es privado.",
        101: "Este video no está disponible para reproducción integrada. Prueba otra coincidencia.",
        150: "Este video no está disponible para reproducción integrada. Prueba otra coincidencia.",
        153: "YouTube no pudo verificar el origen de la reproducción."
    };
    const message = messages[errorCode]
        ?? "YouTube no pudo reproducir este video integrado.";
    const candidates = [100, 101, 150].includes(errorCode)
        ? playback.candidates.filter(
            (candidate) => candidate.videoId !== playback.videoId
        )
        : playback.candidates;

    setYouTubePlayback({
        ...state.youtubePlayback,
        status: "unavailable",
        candidates,
        error: message
    });
    render();
}

async function ensureYouTubePlayer() {
    if (youtubePlayer) {
        return youtubePlayer;
    }

    if (!youtubePlayerPromise) {
        youtubePlayerPromise = createYouTubePlayer(youtubePlayerMount, {
            onReady: handleYouTubePlayerReady,
            onStateChange: handleYouTubePlayerStateChange,
            onError: handleYouTubePlayerError
        }).then((player) => {
            youtubePlayer = player;
            render();
            return player;
        }).catch((error) => {
            youtubePlayerPromise = null;
            throw error;
        });
    }

    return youtubePlayerPromise;
}

function stopYouTubePlayback() {
    youtubeRequestId += 1;
    stopYouTubeProgressUpdates();
    setYouTubePlayback({ status: "idle" });

    if (youtubePlayer) {
        youtubePlayer.stopVideo();
    }
}

async function loadYouTubeVideo(videoId, requestId) {
    if (requestId !== youtubeRequestId) {
        return;
    }

    setYouTubePlayback({
        ...state.youtubePlayback,
        status: "loading",
        videoId,
        error: ""
    });
    render();

    try {
        const player = await ensureYouTubePlayer();

        if (requestId !== youtubeRequestId) {
            return;
        }

        player.loadVideoById(videoId);
    } catch (error) {
        if (requestId !== youtubeRequestId) {
            return;
        }

        setYouTubePlayback({
            ...state.youtubePlayback,
            status: "unavailable",
            error: error instanceof Error
                ? error.message
                : "No se pudo iniciar el reproductor de YouTube."
        });
        render();
    }
}

async function playYouTubeQueuePosition(queuePosition) {
    const playback = state.youtubePlayback;
    const playlist = state.playlists.find(
        (item) => item.id === playback.playlistId
    );

    if (
        !playlist
        || !Number.isInteger(queuePosition)
        || queuePosition < 0
        || queuePosition >= playback.queueIndexes.length
    ) {
        return;
    }

    const songIndex = playback.queueIndexes[queuePosition];
    const song = playlist.songs[songIndex];

    if (!song) {
        return;
    }

    const requestId = ++youtubeRequestId;
    setYouTubePlayback({
        playlistId: playlist.id,
        songIndex,
        queueIndexes: playback.queueIndexes,
        queuePosition,
        videoId: null,
        status: "searching",
        candidates: [],
        error: ""
    });
    render();
    stopYouTubeProgressUpdates();
    youtubePlayer?.stopVideo();

    try {
        const result = await searchYouTubeVideos(song);

        if (requestId !== youtubeRequestId) {
            return;
        }

        if (result.recommended) {
            setYouTubePlayback({
                ...state.youtubePlayback,
                candidates: result.candidates
            });
            await loadYouTubeVideo(result.recommended.videoId, requestId);
            return;
        }

        if (result.candidates.length > 0) {
            setYouTubePlayback({
                ...state.youtubePlayback,
                status: "selecting",
                candidates: result.candidates
            });
        } else {
            setYouTubePlayback({
                ...state.youtubePlayback,
                status: "unavailable",
                error: "No se encontró una coincidencia confiable para esta canción."
            });
        }
    } catch (error) {
        if (requestId !== youtubeRequestId) {
            return;
        }

        setYouTubePlayback({
            ...state.youtubePlayback,
            status: "unavailable",
            error: error instanceof Error
                ? error.message
                : "Ocurrió un error inesperado al buscar en YouTube."
        });
    }

    render();
}

function startYouTubeSong(playlistId, songIndex) {
    const playlist = state.playlists.find(
        (item) => item.id === playlistId
    );

    if (!playlist || !playlist.songs[songIndex]) {
        return;
    }

    const currentPlayback = state.youtubePlayback;

    if (
        currentPlayback.playlistId === playlistId
        && currentPlayback.songIndex === songIndex
        && youtubePlayer
    ) {
        if (
            currentPlayback.status === "playing"
            || currentPlayback.status === "buffering"
        ) {
            youtubePlayer.pauseVideo();
            return;
        }

        if (currentPlayback.status === "paused") {
            youtubePlayer.playVideo();
            return;
        }
    }

    stopPreview();
    const queueIndexes = getSortedSongEntries(playlist)
        .map((entry) => entry.index);
    const queuePosition = queueIndexes.indexOf(songIndex);

    if (queuePosition < 0) {
        throw new Error("No se pudo ubicar la canción en el orden de la playlist.");
    }

    setYouTubePlayback({
        playlistId,
        songIndex,
        queueIndexes,
        queuePosition,
        videoId: null,
        status: "searching",
        candidates: [],
        error: ""
    });
    void playYouTubeQueuePosition(queuePosition);
}

function toggleYouTubePlayback() {
    const playback = state.youtubePlayback;

    if (!youtubePlayer || !playback.videoId) {
        return;
    }

    if (
        playback.status === "playing"
        || playback.status === "buffering"
    ) {
        youtubePlayer.pauseVideo();
    } else if (playback.status === "ended") {
        youtubePlayer.seekTo(0, true);
        youtubePlayer.playVideo();
    } else if (playback.status === "paused") {
        youtubePlayer.playVideo();
    }
}

function chooseYouTubeVideo(videoId) {
    const playback = state.youtubePlayback;

    if (
        !["selecting", "unavailable"].includes(playback.status)
        || !playback.candidates.some(
            (candidate) => candidate.videoId === videoId
        )
    ) {
        return;
    }

    const requestId = ++youtubeRequestId;
    void loadYouTubeVideo(videoId, requestId);
}

function updateYouTubeQueueAfterSort(playlistId) {
    const playback = state.youtubePlayback;
    const playlist = state.playlists.find(
        (item) => item.id === playlistId
    );

    if (
        !playlist
        || playback.playlistId !== playlistId
        || playback.status === "idle"
    ) {
        return;
    }

    const queueIndexes = getSortedSongEntries(playlist)
        .map((entry) => entry.index);
    const queuePosition = queueIndexes.indexOf(playback.songIndex);

    if (queuePosition >= 0) {
        setYouTubePlayback({
            ...playback,
            queueIndexes,
            queuePosition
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

// HU-12: conserva la cola de YouTube al quitar otra canción de su playlist.
function syncYouTubeAfterRemoval(confirmation) {
    const playback = state.youtubePlayback;

    if (
        !confirmation
        || playback.status === "idle"
        || playback.playlistId !== confirmation.playlistId
    ) {
        return;
    }

    if (confirmation.type === "playlist") {
        stopYouTubePlayback();
        return;
    }

    if (confirmation.type !== "song") {
        return;
    }

    if (playback.songIndex === confirmation.songIndex) {
        stopYouTubePlayback();
        return;
    }

    const queueIndexes = playback.queueIndexes
        .filter((index) => index !== confirmation.songIndex)
        .map((index) =>
            index > confirmation.songIndex ? index - 1 : index
        );
    const songIndex = playback.songIndex > confirmation.songIndex
        ? playback.songIndex - 1
        : playback.songIndex;
    const queuePosition = queueIndexes.indexOf(songIndex);

    if (queuePosition < 0) {
        throw new Error(
            "No se pudo sincronizar la cola después de quitar la canción."
        );
    }

    const wasUpdated = setYouTubePlayback({
        ...playback,
        songIndex,
        queueIndexes,
        queuePosition
    });

    if (!wasUpdated) {
        throw new Error(
            "No se pudo actualizar la reproducción después de quitar la canción."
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

    if (state.youtubePlayback.status !== "idle") {
        stopYouTubePlayback();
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
window.addEventListener("resize", syncYouTubePlayerPosition);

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

    if (event.target.id === "add-playlist-form") {
        event.preventDefault();

        const input = appRoot.querySelector("#add-playlist-name");
        const wasCreated = createPlaylistFromAddSongDialog(input.value);

        if (wasCreated) {
            persistCurrentData();
        }

        render();
        appRoot.querySelector("#add-playlist-name")?.focus();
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

// HU-10/HU-03: gestiona el tema y el diálogo de incorporación de canciones.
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

    if (button) {
        const songIndex = Number(button.dataset.songIndex);
        const song = state.search.results[songIndex];

        if (!song) {
            throw new Error("No se pudo identificar la canción que quieres agregar.");
        }

        openAddSongDialog(song, songIndex);
        render();
        return;
    }

    const closeButton = event.target.closest(
        '[data-action="close-add-song"]'
    );

    if (closeButton) {
        dismissAddSongDialog();
        return;
    }

    const playlistOption = event.target.closest(
        '[data-action="toggle-add-playlist"]'
    );

    if (playlistOption) {
        toggleAddSongPlaylist(playlistOption.dataset.playlistId);
        render();
        return;
    }

    const confirmAddButton = event.target.closest(
        '[data-action="confirm-add-song"]'
    );

    if (confirmAddButton) {
        const dialogState = state.addSongDialog;

        if (!dialogState || dialogState.selectedPlaylistIds.length === 0) {
            return;
        }

        const result = addSongToPlaylists(
            dialogState.selectedPlaylistIds,
            dialogState.song
        );

        if (result.addedCount > 0) {
            dialogState.selectedPlaylistIds.forEach((playlistId) => {
                updateYouTubeQueueAfterSort(playlistId);
            });
            persistCurrentData();
        }

        dismissAddSongDialog();
    }
});

// HU-04/HU-09/HU-12: navegar playlists conserva la cola de YouTube activa.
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
    const progressInput = event.target.closest(
        '[data-action="seek-youtube-progress"]'
    );

    if (progressInput) {
        seekYouTubePlayback(progressInput.value);
        return;
    }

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
        updateYouTubeQueueAfterSort(select.dataset.playlistId);
        persistCurrentData();
    }

    render();
});

appRoot.addEventListener("input", (event) => {
    const volumeInput = event.target.closest(
        '[data-action="set-youtube-volume"]'
    );

    if (volumeInput) {
        setYouTubeVolume(volumeInput.value);
    }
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
            syncYouTubeAfterRemoval(confirmation);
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

// HU-11: inicia, pausa y recorre la cola reproducida mediante el iframe oficial.
appRoot.addEventListener("click", (event) => {
    const playButton = event.target.closest(
        '[data-action="play-youtube-song"]'
    );

    if (playButton) {
        const playlistId = playButton.dataset.playlistId;
        const songIndex = Number(playButton.dataset.songIndex);

        if (!playlistId || !Number.isInteger(songIndex)) {
            throw new Error("No se pudo identificar la canción para YouTube.");
        }

        startYouTubeSong(playlistId, songIndex);
        return;
    }

    const previousButton = event.target.closest(
        '[data-action="previous-youtube-song"]'
    );

    if (previousButton) {
        const playback = state.youtubePlayback;
        const previousPosition = Math.max(0, playback.queuePosition - 1);
        void playYouTubeQueuePosition(previousPosition);
        return;
    }

    const nextButton = event.target.closest(
        '[data-action="next-youtube-song"]'
    );

    if (nextButton) {
        void playYouTubeQueuePosition(
            state.youtubePlayback.queuePosition + 1
        );
        return;
    }

    const toggleButton = event.target.closest(
        '[data-action="toggle-youtube-playback"]'
    );

    if (toggleButton) {
        toggleYouTubePlayback();
        return;
    }

    const candidateButton = event.target.closest(
        '[data-action="choose-youtube-video"]'
    );

    if (candidateButton) {
        chooseYouTubeVideo(candidateButton.dataset.videoId);
    }
});
