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

function createElement(tagName, className = "", text = "") {
    const element = document.createElement(tagName);

    if (className) {
        element.className = className;
    }

    element.textContent = text;
    return element;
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

// HU-01/HU-03: representa el formulario y resultados disponibles para agregar.
function renderSearch(search, playlists) {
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
            const select = createElement("select", "playlist-select");
            select.id = `playlist-select-${index}`;
            select.name = `playlist-${index}`;
            select.disabled = playlists.length === 0;

            const placeholder = createElement(
                "option",
                "",
                playlists.length === 0
                    ? "Crea una playlist primero"
                    : "Selecciona una playlist"
            );
            placeholder.value = "";
            placeholder.disabled = true;
            placeholder.selected = true;
            select.append(placeholder);

            playlists.forEach((playlist) => {
                const option = createElement("option", "", playlist.name);
                option.value = playlist.id;
                select.append(option);
            });

            const label = createElement("label", "", "Agregar a playlist");
            label.htmlFor = select.id;

            const addButton = createElement("button", "add-song-button", "Agregar");
            addButton.type = "button";
            addButton.dataset.action = "add-song";
            addButton.dataset.songIndex = String(index);
            addButton.setAttribute(
                "aria-label",
                `Agregar ${song.trackName} a la playlist seleccionada`
            );

            const actions = createElement("div", "song-actions");
            actions.append(label, select, addButton);
            item.append(actions);

            list.append(item);
        });

        section.append(list);
    }

    return section;
}

// HU-04: convierte la fecha guardada en un instante de ordenación.
function getAddedAtTime(song) {
    const timestamp = song.addedAt instanceof Date
        ? song.addedAt.getTime()
        : new Date(song.addedAt).getTime();

    return Number.isFinite(timestamp) ? timestamp : 0;
}

// HU-04: devuelve una copia ordenada según la preferencia de la playlist.
function getSortedSongs(playlist) {
    const songs = [...playlist.songs];

    if (playlist.sortBy === "title") {
        return songs.sort((first, second) =>
            first.trackName.localeCompare(second.trackName, "es", {
                sensitivity: "base"
            })
        );
    }

    return songs.sort((first, second) => {
        const firstTime = getAddedAtTime(first);
        const secondTime = getAddedAtTime(second);

        return playlist.sortBy === "oldest"
            ? firstTime - secondTime
            : secondTime - firstTime;
    });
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

// HU-03/HU-04: identifica una canción conservando compatibilidad con datos antiguos.
function isSameRenderSong(firstSong, secondSong) {
    if (firstSong.trackId !== null && secondSong.trackId !== null) {
        return firstSong.trackId === secondSong.trackId;
    }

    return firstSong.trackName.trim().toLowerCase()
        === secondSong.trackName.trim().toLowerCase()
        && firstSong.artistName.trim().toLowerCase()
        === secondSong.artistName.trim().toLowerCase();
}

// HU-04/HU-05/HU-09: representa el contenido completo y controles de una playlist.
function renderPlaylistDetails(playlist, previewPlayback) {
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

    getSortedSongs(playlist).forEach((song) => {
        const songIndex = playlist.songs.findIndex(
            (itemSong) => isSameRenderSong(itemSong, song)
        );
        const isCurrentPreview = previewPlayback.playlistId === playlist.id
            && previewPlayback.songIndex === songIndex;
        const isPlaying = isCurrentPreview && previewPlayback.status === "playing";
        const isUnavailable = isCurrentPreview
            && previewPlayback.status === "unavailable";
        const item = createElement(
            "li",
            isPlaying ? "playlist-detail-song is-playing" : "playlist-detail-song"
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

// Render principal: ensambla header, avisos, búsqueda, playlists y estadísticas.
export function renderApp(root, state) {
    document.documentElement.dataset.theme = state.theme;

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
    mainColumn.append(form, renderSearch(state.search, state.playlists));

    if (state.feedback) {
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

    const section = createElement("section", "playlists-section");
    section.append(createElement("h2", "section-title", "Mis playlists"));

    if (state.playlists.length === 0) {
        section.append(createElement(
            "p",
            "empty-state",
            "Todavía no tienes playlists. Crea una para empezar."
        ));
    } else {
        const list = createElement("ul", "playlist-list");

    state.playlists.forEach((playlist) => {
    const item = createElement("li", "playlist-card");
    const isSelected = state.selectedPlaylistId === playlist.id;

    const selectButton = createElement(
        "button",
        "playlist-open-button",
        playlist.name
    );
    selectButton.type = "button";
    selectButton.dataset.action = "select-playlist";
    selectButton.dataset.playlistId = playlist.id;
    selectButton.setAttribute("aria-expanded", String(isSelected));
    selectButton.setAttribute("aria-label", `Ver playlist ${playlist.name}`);
    const removeButton = createElement(
    "button",
    "remove-playlist-button",
    "Eliminar"
    );
    removeButton.type = "button";
    removeButton.dataset.action = "remove-playlist";
    removeButton.dataset.playlistId = playlist.id;
    removeButton.setAttribute(
        "aria-label",
        `Eliminar playlist ${playlist.name}`
    );

    const cardActions = createElement("div", "playlist-card-actions");
    cardActions.append(selectButton, removeButton);
    item.append(cardActions);
    //item.append(selectButton);
    item.append(createElement(
    "p",
    "playlist-duration",
    `Duración total: ${formatPlaylistDuration(playlist)}`
    ));

    if (isSelected) {
        item.append(renderPlaylistDetails(playlist, state.previewPlayback));
    } else if (playlist.songs.length === 0) {
        item.append(createElement(
            "p",
            "empty-state",
            "Esta playlist está vacía."
        ));
    } else {
        const preview = createElement("ul", "playlist-songs");

        playlist.songs.forEach((song) => {
            const songItem = createElement("li", "playlist-song");
            songItem.append(
                createElement("span", "playlist-song-title", song.trackName),
                createElement("span", "playlist-song-artist", song.artistName)
            );
            preview.append(songItem);
        });

        item.append(preview);
    }

    list.append(item);
});

        section.append(list);
    }

    sidebar.append(section);
    main.append(mainColumn, sidebar);
    root.replaceChildren(main);
}