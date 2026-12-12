document.addEventListener('DOMContentLoaded', () => {
    const playlistInput = document.getElementById('playlist-input');
    const loadButton = document.getElementById('load-button');
    const video = document.getElementById('video');

    if (Hls.isSupported() && video) {
        const hls = new Hls({
            enableWorker: true,
            lowLatencyMode: true
        });

        loadButton.addEventListener('click', () => {
            const targetUrl = playlistInput.value.trim();
            if (!targetUrl) return;

            // Envolve a URL com proxy Allorigins para contornar CORS
            const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(targetUrl)}`;

            fetch(proxyUrl)
                .then(response => {
                    if (!response.ok) throw new Error('Falha ao buscar playlist');
                    return response.text();
                })
                .then(m3uContent => {
                    // Extrai a primeira URL válida de stream do M3U
                    const lines = m3uContent.split('\n');
                    let streamUrl = null;

                    for (let i = 0; i < lines.length; i++) {
                        const line = lines[i].trim();
                        if (line && !line.startsWith('#')) {
                            streamUrl = line;
                            break;
                        }
                    }

                    if (!streamUrl) throw new Error('Nenhum stream encontrado na playlist');

                    hls.loadSource(streamUrl);
                    hls.attachMedia(video);
                    hls.on(Hls.Events.MANIFEST_PARSED, () => {
                        video.play().catch(e => console.warn('Autoplay bloqueado:', e));
                    });
                })
                .catch(err => {
                    console.error('Erro ao processar IPTV:', err);
                    alert('Não foi possível carregar o stream. Verifique o console.');
                });
        });
    } else if (video && video.canPlayType('application/vnd.apple.mpegurl')) {
        // Fallback nativo para Safari
        loadButton.addEventListener('click', () => {
            video.src = playlistInput.value;
            video.addEventListener('loadedmetadata', () => video.play());
        });
    }
});

