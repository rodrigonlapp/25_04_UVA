document.addEventListener('DOMContentLoaded', () => {
    const connectBtn = document.getElementById('connect-btn');
    const video = document.getElementById('video-player');
    const channelList = document.getElementById('channel-list');
    const loginScreen = document.getElementById('login-screen');
    const errorMsg = document.getElementById('error-msg');

    const hls = new Hls({ enableWorker: true, lowLatencyMode: true });

    connectBtn.addEventListener('click', async () => {
        const serverUrl = document.getElementById('server-url').value.replace(/\/$/, '');
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value.trim();

        if (!serverUrl || !username || !password) {
            errorMsg.textContent = 'Preencha todos os campos';
            return;
        }

        errorMsg.textContent = 'Conectando...';

        try {
            const apiEndpoint = `${serverUrl}/player_api.php?username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}&action=get_live_streams`;
            const proxiedUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(apiEndpoint)}`;

            const response = await fetch(proxiedUrl);
            if (!response.ok) throw new Error('Falha ao autenticar no servidor');

            const channels = await response.json();
            
            if (!Array.isArray(channels) || channels.length === 0) {
                throw new Error('Nenhum canal encontrado na conta');
            }

            channelList.innerHTML = '';
            channels.forEach(ch => {
                if (ch.stream_id && ch.name) {
                    const btn = document.createElement('button');
                    btn.className = 'channel-item';
                    btn.textContent = ch.name;
                    btn.addEventListener('click', () => {
                        const streamUrl = `${serverUrl}/live/${username}/${password}/${ch.stream_id}.m3u8`;
                        playStream(streamUrl);
                    });
                    channelList.appendChild(btn);
                }
            });

            loginScreen.style.display = 'none';
        } catch (err) {
            console.error(err);
            errorMsg.textContent = 'Erro ao conectar. Verifique os dados.';
        }
    });

    function playStream(url) {
        if (Hls.isSupported()) {
            hls.loadSource(url);
            hls.attachMedia(video);
            hls.on(Hls.Events.MANIFEST_PARSED, () => video.play());
        } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
            video.src = url;
            video.addEventListener('loadedmetadata', () => video.play());
        }
    }
});
