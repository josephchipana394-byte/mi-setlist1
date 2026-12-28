function getAddedAtTime(song) {
    const timestamp = song.addedAt instanceof Date
        ? song.addedAt.getTime()
        : new Date(song.addedAt).getTime();

    return Number.isFinite(timestamp) ? timestamp : 0;
}

// HU-04/HU-11: devuelve canciones con sus índices originales en el orden actual.
export function getSortedSongEntries(playlist) {
    const entries = playlist.songs.map((song, index) => ({ song, index }));

    if (playlist.sortBy === "title") {
        return entries.sort((first, second) =>
            first.song.trackName.localeCompare(second.song.trackName, "es", {
                sensitivity: "base"
            })
        );
    }

    return entries.sort((first, second) => {
        const firstTime = getAddedAtTime(first.song);
        const secondTime = getAddedAtTime(second.song);

        return playlist.sortBy === "oldest"
            ? firstTime - secondTime
            : secondTime - firstTime;
    });
}
