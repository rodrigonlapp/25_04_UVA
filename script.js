document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const loadButton = loginForm.querySelector('.btn-primary');
    const video = document.getElementById('video') || document.getElementById('video-player');

    if (Hls.isSupported() && video) {
        const hls = new Hls({
            enableWorker: true,
            lowLatencyMode: true
        });

        loginForm.addEventListener('submit', (e) => {
            e.preventDefault(); // Impede o recarregamento da página
            
            const targetUrl = document.getElementById('playlist-url').value.trim();
            if (!targetUrl) return;

            // Envolve a URL com proxy Allorigins para contornar CORS
            const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(targetUrl)}`;

            fetch(proxyUrl)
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

                    // Esconde a tela de login ao carregar
                    document.getElementById('login-screen').style.display = 'none';

                    hls.loadSource(streamUrl);
                    hls.attachMedia(video);
                    hls.on(Hls.Events.MANIFEST_PARSED, () => {
                        video.play().catch(e => console.warn('Autoplay bloqueado:', e));
                    });
                })
                .catch(err => {
                    console.error('Erro ao processar IPTV:', err);
                    const errorMsg = document.getElementById('error-msg');
                    if (errorMsg) errorMsg.textContent = 'Erro ao carregar lista. Verifique o console.';
                });
        });
    } else if (video && video.canPlayType('application/vnd.apple.mpegurl')) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const targetUrl = document.getElementById('playlist-url').value.trim();
            if (targetUrl) {
                document.getElementById('login-screen').style.display = 'none';
                video.src = targetUrl;
                video.addEventListener('loadedmetadata', () => video.play());
            }
        });
    }
});
