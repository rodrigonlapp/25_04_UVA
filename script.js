document.addEventListener('DOMContentLoaded', () => {
    const loadButton = document.getElementById('load-button');
    const playlistInput = document.getElementById('playlist-url');
    const video = document.getElementById('video-player');
    const errorMsg = document.getElementById('error-msg');
    const loginScreen = document.getElementById('login-screen');

    if (Hls.isSupported() && video) {
        const hls = new Hls({
            enableWorker: true,
            lowLatencyMode: true
        });

        loadButton.addEventListener('click', () => {
            const targetUrl = playlistInput.value.trim();
            if (!targetUrl) return;

            errorMsg.textContent = 'Carregando...';

            // Proxy + User-Agent para contornar bloqueios do servidor de IPTV
            const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(targetUrl)}`;

            fetch(proxyUrl, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
                }
            })
            .then(response => {
                if (!response.ok) throw new Error('Falha ao buscar playlist');
                return response.text();
            })
            .then(m3uContent => {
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

                loginScreen.style.display = 'none';

                hls.loadSource(streamUrl);
                hls.attachMedia(video);
                hls.on(Hls.Events.MANIFEST_PARSED, () => {
                    video.play().catch(e => console.warn('Autoplay bloqueado:', e));
                });
            })
            .catch(err => {
                console.error('Erro ao processar IPTV:', err);
                errorMsg.textContent = 'Erro ao carregar lista. Verifique o console.';
            });
        });
    } else if (video && video.canPlayType('application/vnd.apple.mpegurl')) {
        loadButton.addEventListener('click', () => {
            const targetUrl = playlistInput.value.trim();
            if (targetUrl) {
                loginScreen.style.display = 'none';
                video.src = targetUrl;
                video.addEventListener('loadedmetadata', () => video.play());
            }
        });
    }
});
