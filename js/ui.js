/**
 * Capa de presentación de Mi Setlist.
 *
 * Todas las vistas se crean con elementos DOM, sin manipular HTML como texto.
 * Esta capa traduce el estado central en mensajes, formularios, listas,
 * estadísticas y controles accesibles.
 *
 * Relación principal:
 * - HU-01: búsqueda y estados de carga, error y resultados.
 * - HU-02/HU-03/HU-04: creación, selección y orden de playlists.
 * - HU-05: modal de confirmación.
 * - HU-06/HU-07: duraciones y estadísticas.
 * - HU-09: controles y progreso de vistas previas.
 * - HU-10: botón y aplicación visual del tema.
 */
import { getSortedSongEntries } from "./playlist-order.js";
import { getYouTubeSearchUrl } from "./youtube.js";

function createElement(tagName, className = "", text = "") {
    const element = document.createElement(tagName);

    if (className) {
        element.className = className;
    }

    element.textContent = text;
    return element;
}

function createIconButton(action, label, pathData, className, disabled = false) {
    const button = createElement("button", className);
    button.type = "button";
    button.dataset.action = action;
    button.setAttribute("aria-label", label);
    button.title = label;
    button.disabled = disabled;

    const icon = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "svg"
    );
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("aria-hidden", "true");
    icon.setAttribute("focusable", "false");

    const path = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "path"
    );
    path.setAttribute("d", pathData);
    path.setAttribute("fill", "currentColor");
    icon.append(path);
    button.append(icon);

    return button;
}

// HU-05: construye el diálogo accesible para confirmar o cancelar una eliminación.
function renderConfirmation(confirmation) {
    if (!confirmation) {
        return null;
    }

    const dialog = createElement("dialog", "confirmation-modal");
    //dialog.open = true;
    dialog.setAttribute("role", "alertdialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-labelledby", "confirmation-title");
    dialog.setAttribute("aria-describedby", "confirmation-message");

    const titleText = confirmation.type === "song"
        ? "Quitar canción"
        : "Eliminar playlist";

    const messageText = confirmation.type === "song"
        ? `¿Quieres quitar "${confirmation.name}" de esta playlist?`
        : `¿Quieres eliminar la playlist "${confirmation.name}"?`;

    dialog.append(
        createElement("h2", "confirmation-title", titleText),
        createElement("p", "confirmation-message", messageText)
    );

    const actions = createElement("div", "confirmation-actions");

    const cancelButton = createElement(
        "button",
        "confirmation-cancel",
        "Cancelar"
    );
    cancelButton.type = "button";
    cancelButton.dataset.action = "cancel-removal";

    const confirmButton = createElement(
        "button",
        "confirmation-confirm",
        "Confirmar"
    );
    confirmButton.type = "button";
    confirmButton.dataset.action = "confirm-removal";

    actions.append(cancelButton, confirmButton);
    dialog.append(actions);

    return dialog;
}

// HU-03: construye el diálogo accesible para elegir destinos de una canción.
function renderAddSongDialog(dialogState, playlists, feedback, feedbackType) {
    if (!dialogState) {
        return null;
    }

    const dialog = createElement("dialog", "add-song-modal");
    dialog.setAttribute("aria-labelledby", "add-song-title");
    dialog.setAttribute("aria-describedby", "add-song-subtitle");
    dialog.setAttribute("aria-modal", "true");

    const header = createElement("div", "add-song-header");
    const heading = createElement("div", "add-song-heading");
    const title = createElement(
        "h2",
        "add-song-title",
        "Agregar canción a playlist"
    );
    title.id = "add-song-title";
    const subtitle = createElement(
        "p",
        "add-song-subtitle",
        "Elige en qué playlists quieres guardar esta pista"
    );
    subtitle.id = "add-song-subtitle";

    const closeButton = createElement("button", "add-song-close", "×");
    closeButton.type = "button";
    closeButton.dataset.action = "close-add-song";
    closeButton.setAttribute("aria-label", "Cerrar");
    heading.append(title, subtitle);
    header.append(heading, closeButton);
    dialog.append(header);

    const songSummary = createElement("div", "add-song-summary");
    if (dialogState.song.artworkUrl100) {
        const artwork = document.createElement("img");
        artwork.className = "add-song-artwork";
        artwork.src = dialogState.song.artworkUrl100;
        artwork.alt = `Carátula de ${dialogState.song.trackName}`;
        artwork.loading = "lazy";
        songSummary.append(artwork);
    } else {
        songSummary.append(createElement(
            "div",
            "add-song-artwork-placeholder",
            "Sin carátula"
        ));
    }

    const songInformation = createElement("div", "add-song-information");
    songInformation.append(
        createElement("h3", "add-song-track-title", dialogState.song.trackName),
        createElement("p", "add-song-artist", dialogState.song.artistName)
    );
    songSummary.append(
        songInformation,
        createElement(
            "span",
            "add-song-duration",
            formatDuration(dialogState.song.trackTimeMillis)
        )
    );
    dialog.append(songSummary);

    const playlistSection = createElement("section", "add-song-playlists");
    playlistSection.setAttribute("aria-labelledby", "add-song-playlists-title");
    const playlistsTitle = createElement(
        "h3",
        "add-song-playlists-title",
        "Tus playlists"
    );
    playlistsTitle.id = "add-song-playlists-title";
    playlistSection.append(playlistsTitle);

    if (playlists.length === 0) {
        playlistSection.append(createElement(
            "p",
            "add-song-empty",
            "Todavía no tienes playlists. Crea una para guardar esta canción."
        ));
    } else {
        const list = createElement("ul", "add-song-playlist-list");

        playlists.forEach((playlist) => {
            const isSelected = dialogState.selectedPlaylistIds.includes(
                playlist.id
            );
            const option = createElement("button", "add-playlist-option");
            option.type = "button";
            option.dataset.action = "toggle-add-playlist";
            option.dataset.playlistId = playlist.id;
            option.setAttribute("aria-pressed", String(isSelected));
            option.setAttribute(
                "aria-label",
                `${playlist.name}, ${playlist.songs.length} canciones, `
                + `${formatPlaylistDuration(playlist)}`
            );

            const check = createElement("span", "add-playlist-check");
            check.setAttribute("aria-hidden", "true");

            const details = createElement("span", "add-playlist-details");
            details.append(
                createElement("span", "add-playlist-name", playlist.name),
                createElement(
                    "span",
                    "add-playlist-metadata",
                    `${playlist.songs.length} canciones · ${formatPlaylistDuration(playlist)}`
                )
            );

            const selectedLabel = createElement(
                "span",
                "add-playlist-selected",
                isSelected ? "Seleccionada" : ""
            );
            option.append(check, details, selectedLabel);

            const item = createElement("li", "add-song-playlist-item");
            item.append(option);
            list.append(item);
        });

        playlistSection.append(list);
    }
    dialog.append(playlistSection);

    const createForm = createElement("form", "add-playlist-form");
    createForm.id = "add-playlist-form";
    const newPlaylistInput = createElement("input", "add-playlist-input");
    newPlaylistInput.id = "add-playlist-name";
    newPlaylistInput.name = "newPlaylistName";
    newPlaylistInput.type = "text";
    newPlaylistInput.placeholder = "Nueva playlist (ej. Rock suave)...";
    newPlaylistInput.value = dialogState.newPlaylistName;
    newPlaylistInput.setAttribute("aria-label", "Nombre de la nueva playlist");

    const createButton = createElement(
        "button",
        "add-playlist-create-button",
        "+ Crear"
    );
    createButton.type = "submit";
    createForm.append(newPlaylistInput, createButton);
    dialog.append(createForm);

    if (feedback) {
        const message = createElement("p", "add-song-feedback", feedback);
        message.setAttribute(
            "role",
            feedbackType === "error" ? "alert" : "status"
        );
        message.setAttribute("aria-live", "polite");
        dialog.append(message);
    }

    const footer = createElement("div", "add-song-footer");
    const cancelButton = createElement(
        "button",
        "add-song-cancel",
        "Cancelar"
    );
    cancelButton.type = "button";
    cancelButton.dataset.action = "close-add-song";

    const selectedCount = dialogState.selectedPlaylistIds.length;
    const playlistWord = selectedCount === 1 ? "playlist" : "playlists";
    const confirmButton = createElement(
        "button",
        "add-song-confirm",
        `✓ Agregar a ${selectedCount} ${playlistWord}`
    );
    confirmButton.type = "button";
    confirmButton.dataset.action = "confirm-add-song";
    confirmButton.disabled = selectedCount === 0;
    footer.append(cancelButton, confirmButton);
    dialog.append(footer);

    return dialog;
}

// HU-01/HU-03: representa la búsqueda y las acciones disponibles para agregar.
function renderSearch(search) {
    const section = createElement("section", "search-section");
    section.append(createElement("h2", "section-title", "Buscar canciones"));

    const form = createElement("form", "search-form");
    form.id = "search-form";

    const label = createElement("label", "", "Artista o título");
    label.htmlFor = "search-input";

    const input = createElement("input", "search-input");
    input.id = "search-input";
    input.name = "searchTerm";
    input.type = "search";
    input.autocomplete = "off";
    input.value = search.query;

    const button = createElement("button", "search-button", "Buscar");
    button.type = "submit";

    form.append(label, input, button);
    section.append(form);

    if (search.status === "loading") {
        const message = createElement(
            "p",
            "search-message",
            `Buscando "${search.query}"...`
        );
        message.setAttribute("role", "status");
        message.setAttribute("aria-live", "polite");
        section.append(message);
    } else if (search.status === "error") {
        const message = createElement("p", "search-message", search.error);
        message.setAttribute("role", "alert");
        section.append(message);
    } else if (search.status === "empty") {
        const message = createElement(
            "p",
            "search-message",
            `No encontramos canciones para "${search.query}". Prueba otra búsqueda.`
        );
        message.setAttribute("role", "status");
        section.append(message);
    } else if (search.status === "success") {
        const list = createElement("ul", "song-list");

        search.results.forEach((song, index) => {
            const item = createElement("li", "song-card");

            if (song.artworkUrl100) {
                const artwork = document.createElement("img");
                artwork.className = "song-artwork";
                artwork.src = song.artworkUrl100;
                artwork.alt = `Carátula de ${song.trackName}`;
                artwork.loading = "lazy";
                item.append(artwork);
            } else {
                item.append(createElement(
                    "div",
                    "song-artwork-placeholder",
                    "Sin carátula"
                ));
            }

            item.append(
                createElement("h3", "song-title", song.trackName),
                createElement("p", "song-artist", song.artistName)
            );

            const addButton = createElement("button", "add-song-button", "Agregar");
            addButton.type = "button";
            addButton.dataset.action = "add-song";
            addButton.dataset.songIndex = String(index);
            addButton.setAttribute(
                "aria-label",
                `Elegir playlists para agregar ${song.trackName}`
            );

            const actions = createElement("div", "song-actions");
            actions.append(addButton);
            item.append(actions);

            list.append(item);
        });

        section.append(list);
    }

    return section;
}

// HU-04: presenta una duración individual en formato minutos:segundos.
function formatDuration(milliseconds) {
    if (!Number.isFinite(milliseconds) || milliseconds < 0) {
        return "Duración no disponible";
    }

    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = String(totalSeconds % 60).padStart(2, "0");

    return `${minutes}:${seconds}`;
}

// HU-06: calcula y presenta la duración total de una playlist.
function formatPlaylistDuration(playlist) {
    const summary = playlist.songs.reduce(
        (total, song) => {
            const duration = song.trackTimeMillis;

            if (!Number.isFinite(duration) || duration < 0) {
                return {
                    totalMilliseconds: total.totalMilliseconds,
                    missingCount: total.missingCount + 1
                };
            }

            return {
                totalMilliseconds: total.totalMilliseconds + duration,
                missingCount: total.missingCount
            };
        },
        { totalMilliseconds: 0, missingCount: 0 }
    );

    const totalMinutes = Math.floor(summary.totalMilliseconds / 60_000);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    const formattedDuration = hours > 0
        ? `${hours} h ${minutes} min`
        : `${totalMinutes} min`;

    if (summary.missingCount === 0) {
        return formattedDuration;
    }

    const songWord = summary.missingCount === 1 ? "canción" : "canciones";
    return `${formattedDuration} (parcial: ${summary.missingCount} ${songWord} sin duración)`;
}

// HU-12: crea el reproductor global, los controles y la cola activa.
function renderYouTubePlayerDock(playlist, playback) {
    const dock = createElement("section", "youtube-player-dock");
    dock.setAttribute("aria-label", "Reproductor de música");
    const song = playlist?.songs[playback.songIndex] ?? null;
    const isIdle = playback.status === "idle" || !song;
    dock.classList.toggle("is-idle", isIdle);

    const inner = createElement("div", "youtube-dock-inner");
    const statusMessages = {
        idle: "Nada se está reproduciendo.",
        searching: "Buscando coincidencias en YouTube...",
        selecting: "Confirma cuál video corresponde a esta canción.",
        loading: "Cargando el reproductor...",
        buffering: "Preparando la reproducción...",
        playing: "Reproduciendo en YouTube.",
        paused: "Reproducción pausada.",
        ended: "La playlist terminó.",
        unavailable: playback.error || "No se pudo reproducir esta canción."
    };

    if (isIdle) {
        inner.append(createElement(
            "p",
            "youtube-player-status",
            "Nada se está reproduciendo. Selecciona una canción para comenzar."
        ));
        dock.append(inner);
        return dock;
    }

    const frame = createElement("div", "youtube-player-frame");

    if (!playback.videoId) {
        frame.append(createElement(
            "p",
            "youtube-player-placeholder",
            statusMessages[playback.status]
        ));
    }

    const player = createElement("div", "youtube-dock-player");
    player.append(frame);
    inner.append(player);

    const content = createElement("div", "youtube-dock-content");
    const track = createElement("div", "youtube-dock-track");

    if (song?.artworkUrl100) {
        const artwork = document.createElement("img");
        artwork.className = "youtube-dock-artwork";
        artwork.src = song.artworkUrl100;
        artwork.alt = `Carátula de ${song.trackName}`;
        artwork.loading = "lazy";
        track.append(artwork);
    } else if (song) {
        track.append(createElement(
            "div",
            "youtube-dock-artwork youtube-dock-artwork-placeholder",
            "♫"
        ));
    }

    const trackInformation = createElement("div", "youtube-dock-track-information");
    trackInformation.append(
        createElement(
            "strong",
            "youtube-dock-track-title",
            song?.trackName ?? "Mi Setlist"
        ),
        createElement(
            "span",
            "youtube-dock-track-artist",
            song?.artistName ?? "Selecciona una canción para comenzar"
        )
    );
    track.append(trackInformation);
    content.append(track);

    const controls = createElement("div", "youtube-dock-controls");
    const hasQueue = playback.queueIndexes.length > 0;
    const isPlaying = ["playing", "buffering"].includes(playback.status);
    const previousButton = createIconButton(
        "previous-youtube-song",
        "Canción anterior",
        "M7 5v14l10-7zM18 5h2v14h-2z",
        "youtube-dock-control",
        !hasQueue || playback.queuePosition <= 0
    );
    const toggleLabel = isPlaying ? "Pausar" : "Reproducir";
    const toggleIcon = isPlaying
        ? "M6 5h4v14H6zM14 5h4v14h-4z"
        : "M8 5v14l11-7z";
    const toggleButton = createIconButton(
        "toggle-youtube-playback",
        toggleLabel,
        toggleIcon,
        "youtube-dock-control youtube-dock-control-primary",
        !playback.videoId
            || ["searching", "selecting", "loading", "unavailable"].includes(
                playback.status
            )
    );
    const nextButton = createIconButton(
        "next-youtube-song",
        "Siguiente canción",
        "M17 5v14L7 12zM4 5h2v14H4z",
        "youtube-dock-control",
        !hasQueue
            || playback.queuePosition >= playback.queueIndexes.length - 1
    );
    controls.append(previousButton, toggleButton, nextButton);
    content.append(controls);

    const progress = createElement("div", "youtube-dock-progress");
    const progressInput = createElement("input", "youtube-progress-input");
    progressInput.type = "range";
    progressInput.min = "0";
    progressInput.max = "1000";
    progressInput.step = "1";
    progressInput.value = playback.duration > 0
        ? String(Math.round(
            playback.currentTime / playback.duration * 1000
        ))
        : "0";
    progressInput.dataset.action = "seek-youtube-progress";
    progressInput.setAttribute("aria-label", "Progreso de reproducción");
    progressInput.disabled = !playback.videoId || playback.duration <= 0;

    const times = createElement("div", "youtube-dock-times");
    times.append(
        createElement(
            "output",
            "youtube-current-time",
            formatPlayerTime(playback.currentTime)
        ),
        createElement(
            "output",
            "youtube-duration",
            formatPlayerTime(playback.duration)
        )
    );
    progress.append(progressInput, times);
    content.append(progress);

    if (playback.volumeSupported) {
        const volume = createElement("label", "youtube-dock-volume");
        volume.append(createElement("span", "", "Volumen"));
        const volumeInput = createElement("input", "youtube-volume-input");
        volumeInput.type = "range";
        volumeInput.min = "0";
        volumeInput.max = "100";
        volumeInput.step = "1";
        volumeInput.value = String(playback.volume);
        volumeInput.dataset.action = "set-youtube-volume";
        volumeInput.setAttribute("aria-label", "Volumen de YouTube");
        volume.append(volumeInput);
        volume.append(createElement(
            "output",
            "youtube-volume-value",
            `${Math.round(playback.volume)}%`
        ));
        content.append(volume);
    }

    const status = createElement(
        "p",
        "youtube-player-status",
        statusMessages[playback.status] ?? statusMessages.idle
    );
    status.setAttribute(
        "role",
        playback.status === "unavailable" ? "alert" : "status"
    );
    status.setAttribute("aria-live", "polite");
    content.append(status);

    if (
        ["selecting", "unavailable"].includes(playback.status)
        && playback.candidates.length > 0
    ) {
        const candidates = createElement("ul", "youtube-candidate-list");

        playback.candidates.forEach((candidate) => {
            const item = createElement("li", "youtube-candidate-item");
            const button = createElement(
                "button",
                "youtube-candidate-button",
                `${candidate.title} · ${candidate.channelTitle}`
            );
            button.type = "button";
            button.dataset.action = "choose-youtube-video";
            button.dataset.videoId = candidate.videoId;
            item.append(button);
            candidates.append(item);
        });

        content.append(
            createElement(
                "h4",
                "youtube-candidates-heading",
                playback.status === "selecting"
                    ? "Elige un resultado"
                    : "Prueba otra coincidencia"
            ),
            candidates
        );
    }

    if (playback.status === "unavailable" && song) {
        const fallback = document.createElement("a");
        fallback.className = "youtube-fallback-link";
        fallback.href = playback.videoId
            ? `https://www.youtube.com/watch?v=${encodeURIComponent(playback.videoId)}`
            : getYouTubeSearchUrl(song);
        fallback.target = "_blank";
        fallback.rel = "noopener noreferrer";
        fallback.textContent = playback.videoId
            ? "Abrir este video en YouTube"
            : "Buscar esta canción en YouTube";
        content.append(fallback);
    }

    inner.append(content);
    dock.append(inner);
    return dock;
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

// HU-04/HU-05/HU-09/HU-11: presenta canciones, previsualizaciones y reproducción completa.
function renderPlaylistDetails(playlist, previewPlayback, youtubePlayback) {
    const detail = createElement("div", "playlist-detail");

    const sortLabel = createElement("label", "", "Ordenar canciones");
    sortLabel.htmlFor = `playlist-sort-${playlist.id}`;

    const sortSelect = createElement("select", "playlist-sort");
    sortSelect.id = `playlist-sort-${playlist.id}`;
    sortSelect.dataset.action = "sort-playlist";
    sortSelect.dataset.playlistId = playlist.id;

    const sortOptions = [
        ["newest", "Más recientes primero"],
        ["oldest", "Más antiguas primero"],
        ["title", "Alfabéticamente por título"]
    ];

    sortOptions.forEach(([value, text]) => {
        const option = createElement("option", "", text);
        option.value = value;
        option.selected = playlist.sortBy === value;
        sortSelect.append(option);
    });

    detail.append(sortLabel, sortSelect);
    detail.append(createElement(
    "p",
    "playlist-duration",
    `Duración total: ${formatPlaylistDuration(playlist)}`
    ));

    if (playlist.songs.length === 0) {
        detail.append(createElement(
            "p",
            "empty-state",
            "Esta playlist está vacía."
        ));
        return detail;
    }

    const songsList = createElement("ul", "playlist-detail-songs");

    getSortedSongEntries(playlist).forEach(({ song, index: songIndex }) => {
        const isCurrentPreview = previewPlayback.playlistId === playlist.id
            && previewPlayback.songIndex === songIndex;
        const isPlaying = isCurrentPreview && previewPlayback.status === "playing";
        const isUnavailable = isCurrentPreview
            && previewPlayback.status === "unavailable";
        const isCurrentYouTubeSong = youtubePlayback.playlistId === playlist.id
            && youtubePlayback.songIndex === songIndex;
        const isYouTubeActive = isCurrentYouTubeSong
            && ["searching", "selecting", "loading", "playing", "paused", "buffering"]
                .includes(youtubePlayback.status);
        const item = createElement(
            "li",
            isPlaying || isYouTubeActive
                ? "playlist-detail-song is-playing"
                : "playlist-detail-song"
        );

        if (song.artworkUrl100) {
            const artwork = document.createElement("img");
            artwork.className = "playlist-song-artwork";
            artwork.src = song.artworkUrl100;
            artwork.alt = `Carátula de ${song.trackName}`;
            artwork.loading = "lazy";
            item.append(artwork);
        } else {
            item.append(createElement(
                "div",
                "playlist-song-artwork-placeholder",
                "Sin carátula"
            ));
        }

        const information = createElement("div", "playlist-song-information");
        information.append(
            createElement("h4", "playlist-song-title", song.trackName),
            createElement("p", "playlist-song-artist", song.artistName),
            createElement(
                "p",
                "playlist-song-duration",
                formatDuration(song.trackTimeMillis)
            )
        );
        const controls = createElement("div", "playlist-song-controls");

        const remainingSeconds = isCurrentPreview && previewPlayback.duration > 0
            ? Math.ceil(
                Math.max(0, previewPlayback.duration - previewPlayback.currentTime)
            )
            : 30;

        const progressRatio = isCurrentPreview && previewPlayback.duration > 0
            ? Math.min(
                previewPlayback.currentTime / previewPlayback.duration,
                1
            )
            : 0;

        const previewButton = createElement("button", "preview-button");
        previewButton.type = "button";
        previewButton.dataset.action = "toggle-preview";
        previewButton.dataset.playlistId = playlist.id;
        previewButton.dataset.songIndex = String(songIndex);
        previewButton.setAttribute("aria-pressed", String(isPlaying));
        previewButton.setAttribute(
            "aria-label",
            `${isPlaying ? "Pausar" : "Reproducir"} vista previa de ${song.trackName}`
        );
        previewButton.style.setProperty(
            "--preview-progress",
            `${progressRatio * 100}%`
        );

        const progressFill = createElement("span", "preview-button-progress");
        progressFill.setAttribute("aria-hidden", "true");

        const previewLabel = createElement(
            "span",
            "preview-button-label",
            isPlaying ? "Pausar" : "Reproducir"
        );
        const countdown = createElement(
            "span",
            "preview-button-countdown",
            `${remainingSeconds} s`
        );

        previewButton.append(progressFill, previewLabel, countdown);
        controls.append(previewButton);

        const isYouTubePlaying = isCurrentYouTubeSong
            && ["playing", "buffering"].includes(youtubePlayback.status);
        const youtubeLabel = isYouTubePlaying
            ? `Pausar ${song.trackName} en YouTube`
            : isCurrentYouTubeSong && youtubePlayback.status === "paused"
                ? `Reanudar ${song.trackName} en YouTube`
                : `Reproducir canción completa ${song.trackName} en YouTube`;
        const youtubeButton = createIconButton(
            "play-youtube-song",
            youtubeLabel,
            isYouTubePlaying
                ? "M6 5h4v14H6zM14 5h4v14h-4z"
                : "M8 5v14l11-7z",
            "youtube-song-button"
        );
        youtubeButton.dataset.playlistId = playlist.id;
        youtubeButton.dataset.songIndex = String(songIndex);
        controls.append(youtubeButton);

        const removeButton = createElement("button", "remove-song-button", "Quitar");
        removeButton.type = "button";
        removeButton.dataset.action = "remove-song";
        removeButton.dataset.playlistId = playlist.id;
        removeButton.dataset.songIndex = String(songIndex);
        removeButton.setAttribute(
            "aria-label",
            `Quitar ${song.trackName} de ${playlist.name}`
        );
        controls.append(removeButton);

        information.append(controls);
        if (isUnavailable) {
            const message = createElement(
                "p",
                "preview-message",
                "Vista previa no disponible."
            );
            message.setAttribute("role", "status");
            information.append(message);
        }
        item.append(information);
        songsList.append(item);
    });

    detail.append(songsList);
    return detail;
}

// HU-07: encuentra el género o artista más frecuente sin inventar datos.
function getMostFrequentValue(songs, field) {
    const frequencies = new Map();

    songs.forEach((song) => {
        const value = song[field];

        if (
            typeof value !== "string"
            || !value.trim()
            || value === "Artista desconocido"
        ) {
            return;
        }

        const name = value.trim();
        const key = name.toLocaleLowerCase("es");
        const current = frequencies.get(key);

        frequencies.set(key, {
            name: current?.name ?? name,
            count: (current?.count ?? 0) + 1
        });
    });

    const rankedValues = [...frequencies.values()].sort((first, second) =>
        second.count - first.count
        || first.name.localeCompare(second.name, "es", { sensitivity: "base" })
        || first.name.localeCompare(second.name, "es")
    );

    return rankedValues[0]?.name ?? "—";
}

// HU-07: obtiene las tres cifras derivadas de todas las playlists.
function getMusicStatistics(playlists) {
    const songs = playlists.flatMap((playlist) => playlist.songs);

    return {
        totalSongs: songs.length,
        topGenre: getMostFrequentValue(songs, "primaryGenreName"),
        topArtist: getMostFrequentValue(songs, "artistName")
    };
}

// HU-07: genera el panel visible con total, género y artista.
function renderStatistics(statistics) {
    const section = createElement("section", "statistics-panel");
    section.setAttribute("aria-labelledby", "statistics-heading");

    const heading = createElement(
        "h2",
        "section-title",
        "Estadísticas de mi música"
    );
    heading.id = "statistics-heading";

    const list = createElement("dl", "statistics-list");

    const rows = [
        ["Canciones en total", String(statistics.totalSongs)],
        ["Género más frecuente", statistics.topGenre],
        ["Artista que más aparece", statistics.topArtist]
    ];

    rows.forEach(([labelText, valueText]) => {
        const row = createElement("div", "statistics-row");
        row.append(
            createElement("dt", "statistics-label", labelText),
            createElement("dd", "statistics-value", valueText)
        );
        list.append(row);
    });

    section.append(heading, list);
    return section;
}

// HU-10: crea el botón que informa el próximo tema disponible.
function renderThemeToggle(theme) {
    const nextTheme = theme === "light" ? "dark" : "light";
    const themeLabel = nextTheme === "dark" ? "oscuro" : "claro";
    const button = createElement(
        "button",
        "theme-toggle",
        `Modo ${themeLabel}`
    );
    button.type = "button";
    button.dataset.action = "toggle-theme";
    button.setAttribute("aria-label", `Cambiar a modo ${themeLabel}`);

    return button;
}

// HU-04/HU-05: presenta las playlists como opciones compactas y una vista activa.
function renderPlaylists(
    playlists,
    selectedPlaylistId,
    previewPlayback,
    youtubePlayback
) {
    const section = createElement("section", "playlists-section");
    const heading = createElement("div", "playlists-heading");
    heading.append(
        createElement("h2", "section-title", "Mis playlists"),
        createElement("span", "playlist-count", `${playlists.length} listas`)
    );
    section.append(heading);

    if (playlists.length === 0) {
        section.append(createElement(
            "p",
            "empty-state",
            "Todavía no tienes playlists. Crea una para empezar."
        ));
        return section;
    }

    const tabs = createElement("ul", "playlist-tabs");
    playlists.forEach((playlist) => {
        const item = createElement("li", "playlist-tab-item");
        const button = createElement("button", "playlist-tab", playlist.name);
        button.type = "button";
        button.dataset.action = "select-playlist";
        button.dataset.playlistId = playlist.id;
        button.setAttribute(
            "aria-pressed",
            String(selectedPlaylistId === playlist.id)
        );
        item.append(button);
        tabs.append(item);
    });
    section.append(tabs);

    const selectedPlaylist = playlists.find(
        (playlist) => playlist.id === selectedPlaylistId
    );

    if (!selectedPlaylist) {
        section.append(createElement(
            "p",
            "empty-state",
            "Selecciona una playlist para ver sus canciones."
        ));
        return section;
    }

    const card = createElement("article", "playlist-card");
    const actions = createElement("div", "playlist-card-actions");
    actions.append(createElement(
        "h3",
        "playlist-card-title",
        selectedPlaylist.name
    ));

    const removeButton = createElement(
        "button",
        "remove-playlist-button",
        "Eliminar"
    );
    removeButton.type = "button";
    removeButton.dataset.action = "remove-playlist";
    removeButton.dataset.playlistId = selectedPlaylist.id;
    removeButton.setAttribute(
        "aria-label",
        `Eliminar playlist ${selectedPlaylist.name}`
    );
    actions.append(removeButton);

    card.append(
        actions,
        renderPlaylistDetails(
            selectedPlaylist,
            previewPlayback,
            youtubePlayback
        )
    );
    section.append(card);
    return section;
}

// Render principal: ensambla header, avisos, búsqueda, playlists y estadísticas.
export function renderApp(root, state) {
    document.documentElement.dataset.theme = state.theme;
    document.body.classList.add("has-youtube-dock");
    document.body.classList.toggle(
        "has-youtube-player",
        state.youtubePlayback.status !== "idle"
    );

    const main = createElement("main", "app-shell");

    const header = createElement("header", "app-header");
    header.append(
        createElement("h1", "app-title", "Mi Setlist"),
        createElement(
            "p",
            "app-subtitle",
            "Organiza tus playlists y escucha tu música al instante"
        ),
        renderThemeToggle(state.theme)
    );
    main.append(header);

    const notices = createElement("div", "app-notices");

    if (state.storageWarning) {
        const warning = createElement(
            "p",
            "storage-warning",
            state.storageWarning
        );
        warning.setAttribute("role", "alert");
        warning.setAttribute("aria-live", "assertive");
        notices.append(warning);
    }

    main.append(notices);

    const confirmationModal = renderConfirmation(state.confirmation);    

    if (confirmationModal) {
        main.append(confirmationModal);
    }

    const addSongModal = renderAddSongDialog(
        state.addSongDialog,
        state.playlists,
        state.feedback,
        state.feedbackType
    );

    if (addSongModal) {
        main.append(addSongModal);
    }

    const mainColumn = createElement("div", "app-main-column");
    const sidebar = createElement("aside", "app-sidebar");
    sidebar.setAttribute("aria-label", "Estadísticas y playlists");

    const form = createElement("form", "playlist-form");
    form.id = "playlist-form";

    const label = createElement("label", "", "Nombre de la playlist");
    label.htmlFor = "playlist-name";

    const input = createElement("input", "playlist-input");
    input.id = "playlist-name";
    input.name = "playlistName";
    input.type = "text";

    const button = createElement("button", "create-button", "Crear playlist");
    button.type = "submit";

    form.append(label, input, button);
    mainColumn.append(form, renderSearch(state.search));

    if (state.feedback && !state.addSongDialog) {
        const feedback = createElement("p", "feedback", state.feedback);
        feedback.id = "playlist-feedback";
        feedback.setAttribute(
            "role",
            state.feedbackType === "error" ? "alert" : "status"
        );
        feedback.setAttribute("aria-live", "polite");
        notices.append(feedback);
    }

    sidebar.append(renderStatistics(getMusicStatistics(state.playlists)));
    sidebar.append(renderPlaylists(
        state.playlists,
        state.selectedPlaylistId,
        state.previewPlayback,
        state.youtubePlayback
    ));
    main.append(mainColumn, sidebar);
    const playbackPlaylist = state.playlists.find(
        (playlist) => playlist.id === state.youtubePlayback.playlistId
    );
    main.append(renderYouTubePlayerDock(
        playbackPlaylist,
        state.youtubePlayback
    ));
    root.replaceChildren(main);
}