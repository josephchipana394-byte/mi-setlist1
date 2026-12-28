let iframeApiPromise = null;

export const youtubePlayerStates = {
    ended: 0,
    playing: 1,
    paused: 2,
    buffering: 3,
    cued: 5
};

function loadIframeApi() {
    if (globalThis.YT?.Player) {
        return Promise.resolve(globalThis.YT);
    }

    if (iframeApiPromise) {
        return iframeApiPromise;
    }

    iframeApiPromise = new Promise((resolve, reject) => {
        const previousCallback = globalThis.onYouTubeIframeAPIReady;
        const script = document.createElement("script");
        script.src = "https://www.youtube.com/iframe_api";
        script.async = true;
        script.onerror = () => {
            iframeApiPromise = null;
            reject(new Error("No se pudo cargar el reproductor de YouTube."));
        };

        globalThis.onYouTubeIframeAPIReady = () => {
            if (typeof previousCallback === "function") {
                previousCallback();
            }

            if (!globalThis.YT?.Player) {
                reject(new Error("El reproductor de YouTube no está disponible."));
                return;
            }

            resolve(globalThis.YT);
        };

        document.head.append(script);
    });

    return iframeApiPromise;
}

// HU-11 CA-02/CA-05: inicializa el reproductor oficial y sus eventos.
export async function createYouTubePlayer(element, handlers) {
    const YT = await loadIframeApi();

    return new Promise((resolve) => {
        new YT.Player(element, {
            width: "100%",
            height: "200",
            playerVars: {
                playsinline: 1,
                rel: 0,
                origin: window.location.origin
            },
            events: {
                onReady: (event) => {
                    handlers.onReady?.(event.target);
                    resolve(event.target);
                },
                onStateChange: (event) => {
                    handlers.onStateChange?.(event.data, event.target);
                },
                onError: (event) => {
                    handlers.onError?.(event.data, event.target);
                }
            }
        });
    });
}
