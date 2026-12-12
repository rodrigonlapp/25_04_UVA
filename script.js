document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    connectAndLoad();
  });
});

async function connectAndLoad() {
  const serverUrl = document.getElementById('serverUrl').value.replace(/\/$/, '');
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();

  // Monta a URL da lista M3U no padrão Xtream
  const m3uUrl = `${serverUrl}/get.php?username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}&type=m3u_plus&output=ts`;
  const proxiedUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(m3uUrl)}`;

  const errorMsg = document.getElementById('error-msg');
  errorMsg.textContent = 'Carregando lista...';

  try {
    const response = await fetch(proxiedUrl);
    if (!response.ok) throw new Error('Falha ao baixar a lista.');

    const m3uContent = await response.text();
    parseM3UAndPopulate(m3uContent);

    document.getElementById('login-screen').style.display = 'none';
    document.getElementById('player-screen').style.display = 'block';
  } catch (error) {
    console.error('Erro:', error);
    errorMsg.textContent = 'Erro ao conectar. Verifique os dados.';
  }
}

function parseM3UAndPopulate(m3u) {
  const lines = m3u.split('\n');
  const channelList = document.getElementById('channel-list');
  channelList.innerHTML = '';

  for (let i = 0; i < lines.length; i++) {
    if (lines[i].startsWith('#EXTINF')) {
      const titleMatch = lines[i].match(/,(.*)$/);
      const channelName = titleMatch ? titleMatch[1] : `Canal ${i}`;
      const streamUrl = lines[i + 1] ? lines[i + 1].trim() : '';

      if (streamUrl && !streamUrl.startsWith('#')) {
        const li = document.createElement('li');
        li.textContent = channelName;
        li.dataset.url = streamUrl;
        
        li.addEventListener('click', () => startPlayback(streamUrl));
        channelList.appendChild(li);
        i++; // Pula a linha do stream no loop
      }
    }
  }
}

function startPlayback(url) {
  const video = document.getElementById('videoPlayer');

  if (Hls.isSupported()) {
    const hls = new Hls({ enableWorker: true, lowLatencyMode: true });
    hls.loadSource(url);
    hls.attachMedia(video);
    hls.on(Hls.Events.MANIFEST_PARSED, () => {
      video.play().catch(e => console.warn('Play pausado:', e));
    });
  } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
    video.src = url;
    video.addEventListener('loadedmetadata', () => video.play());
  }
}
