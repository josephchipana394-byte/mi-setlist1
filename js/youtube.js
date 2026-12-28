const SEARCH_ENDPOINT = "https://youtube.googleapis.com/youtube/v3/search";
const searchCache = new Map();
let apiKeyPromise;

function normalizeText(value) {
    return value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLocaleLowerCase("es")
        .replace(/[^\p{L}\p{N}]+/gu, " ")
        .trim();
}

function getTokenCoverage(requiredText, candidateText) {
    const requiredTokens = normalizeText(requiredText)
        .split(/\s+/)
        .filter(Boolean);
    const candidateTokens = new Set(
        normalizeText(candidateText).split(/\s+/).filter(Boolean)
    );

    if (requiredTokens.length === 0) {
        return 0;
    }

    const matchedTokens = requiredTokens.filter(
        (token) => candidateTokens.has(token)
    );

    return matchedTokens.length / requiredTokens.length;
}

function rankCandidate(item, song) {
    const title = item.snippet.title;
    const channelTitle = item.snippet.channelTitle;
    const description = item.snippet.description ?? "";
    const titleCoverage = getTokenCoverage(song.trackName, title);
    const artistCoverage = song.artistName === "Artista desconocido"
        ? 0
        : getTokenCoverage(
            song.artistName,
            `${title} ${channelTitle}`
        );
    const albumCoverage = song.collectionName
        ? getTokenCoverage(
            song.collectionName,
            `${title} ${description}`
        )
        : 0;

    return {
        videoId: item.id.videoId,
        title,
        channelTitle,
        thumbnailUrl: item.snippet.thumbnails?.medium?.url
            ?? item.snippet.thumbnails?.default?.url
            ?? "",
        score: titleCoverage * 4 + artistCoverage * 4 + albumCoverage,
        isConfident: titleCoverage >= 0.8 && artistCoverage >= 0.75
    };
}

async function loadApiKey() {
    if (!apiKeyPromise) {
        apiKeyPromise = (async () => {
            const configUrl = new URL("./config.local.js", import.meta.url);
            const response = await fetch(configUrl);

            if (response.status === 404) {
                throw new Error(
                    "Falta js/config.local.js. Cópialo desde js/config.example.js y configura una clave de YouTube."
                );
            }

            if (!response.ok) {
                throw new Error(
                    `No se pudo cargar la configuración local de YouTube (HTTP ${response.status}).`
                );
            }

            const config = await import(configUrl.href);
            const key = config.YOUTUBE_API_KEY;

            if (typeof key !== "string" || !key.trim()) {
                throw new Error(
                    "Configura YOUTUBE_API_KEY en js/config.local.js."
                );
            }

            return key.trim();
        })();
    }

    return apiKeyPromise;
}

function getSearchCacheKey(song) {
    return [
        song.trackName,
        song.artistName,
        song.collectionName ?? ""
    ].map(normalizeText).join("|");
}

// HU-11 CA-01: busca candidatos insertables y solo recomienda coincidencias sólidas.
export async function searchYouTubeVideos(song) {
    const cacheKey = getSearchCacheKey(song);

    if (searchCache.has(cacheKey)) {
        return searchCache.get(cacheKey);
    }

    const apiKey = await loadApiKey();
    const params = new URLSearchParams({
        part: "snippet",
        q: [
            song.trackName,
            song.artistName,
            song.collectionName
        ].filter(Boolean).join(" "),
        type: "video",
        videoEmbeddable: "true",
        maxResults: "5"
    });

    let response;

    try {
        response = await fetch(`${SEARCH_ENDPOINT}?${params}`, {
            headers: {
                "X-Goog-Api-Key": apiKey
            }
        });
    } catch {
        throw new Error(
            "No se pudo conectar con YouTube. Revisa tu conexión e inténtalo de nuevo."
        );
    }

    if (response.status === 403) {
        throw new Error(
            "YouTube rechazó la búsqueda. Verifica la clave, sus restricciones y la cuota diaria."
        );
    }

    if (!response.ok) {
        throw new Error(
            `La búsqueda en YouTube falló (HTTP ${response.status}).`
        );
    }

    let data;

    try {
        data = await response.json();
    } catch {
        throw new Error("YouTube devolvió una respuesta que no se pudo leer.");
    }

    if (!data || !Array.isArray(data.items)) {
        throw new Error("YouTube devolvió datos inesperados.");
    }

    const candidates = data.items
        .filter((item) =>
            item
            && item.id?.kind === "youtube#video"
            && typeof item.id.videoId === "string"
            && typeof item.snippet?.title === "string"
            && typeof item.snippet?.channelTitle === "string"
        )
        .map((item) => rankCandidate(item, song))
        .sort((first, second) => second.score - first.score);

    const confidentCandidates = candidates.filter(
        (candidate) => candidate.isConfident
    );
    const recommended = confidentCandidates.length === 1
        || (
            confidentCandidates.length > 1
            && confidentCandidates[0].score - confidentCandidates[1].score >= 1
        )
        ? confidentCandidates[0]
        : null;

    const result = { candidates, recommended };
    searchCache.set(cacheKey, result);
    return result;
}

export function getYouTubeSearchUrl(song) {
    const query = [
        song.trackName,
        song.artistName,
        song.collectionName
    ].filter(Boolean).join(" ");

    return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}
