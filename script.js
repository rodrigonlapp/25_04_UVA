document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('login-form') || document.querySelector('form');
  const loginBtn = document.getElementById('login-btn') || document.querySelector('button');

  const handleLogin = (e) => {
    if (e) e.preventDefault();
    connectAndLoad();
  };

  if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
  }
  if (loginBtn) {
    loginBtn.addEventListener('click', handleLogin);
  }
});

async function connectAndLoad() {
  // Captura os inputs pelo ID ou pela ordem na tela (1º: URL, 2º: Usuário, 3º: Senha)
  const inputs = document.querySelectorAll('input');
  const serverInput = document.getElementById('serverUrl') || document.getElementById('server') || inputs[0];
  const userInput = document.getElementById('username') || document.getElementById('user') || inputs[1];
  const passInput = document.getElementById('password') || document.getElementById('pass') || inputs[2];

  if (!serverInput || !userInput || !passInput) {
    alert('Campos de login não encontrados na página.');
    return;
  }

  let serverUrl = serverInput.value.trim().replace(/\/$/, '');
  if (serverUrl && !serverUrl.startsWith('http')) {
    serverUrl = 'http://' + serverUrl;
  }
  const username = userInput.value.trim();
  const password = passInput.value.trim();

  if (!serverUrl || !username || !password) {
    showStatus('Preencha todos os campos.', true);
    return;
  }

  showStatus('Conectando e baixando lista...', false);

  // Monta a URL M3U padrão Xtream e passa pelo proxy CORS
  const m3uUrl = `${serverUrl}/get.php?username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}&type=m3u_plus&output=m3u8`;
  const proxiedUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(m3uUrl)}`;

  try {
    const response = await fetch(proxiedUrl);
    if (!response.ok) throw new Error('Servidor não respondeu.');

    const m3uContent = await response.text();
    if (!m3uContent.includes('#EXTM3U')) {
      throw new Error('Dados inválidos ou lista vazia.');
    }

    parseM3UAndPopulate(m3uContent);

    const loginScreen = document.getElementById('login-screen') || document.getElementById('login-container');
    const playerScreen = document.getElementById('player-screen') || document.getElementById('player-container');

    if (loginScreen) loginScreen.style.display = 'none';
    if (playerScreen) playerScreen.style.display = 'block';
  } catch (error) {
    console.error('Erro na conexão:', error);
    showStatus('Erro ao conectar. Verifique os dados.', true);
  }
}

function showStatus(msg, isError) {
  const errorEl = document.getElementById('error-msg') || document.getElementById('status');
  if (errorEl) {
    errorEl.textContent = msg;
    errorEl.style.color = isError ? '#ef4444' : '#22c55e';
  } else if (isError) {
    alert(msg);
  }
}

function parseM3UAndPopulate(m3u) {
  const lines = m3u.split('\n');
  const channelList = document.getElementById('channel-list') || document.querySelector('ul');
  if (!channelList) return;

  channelList.innerHTML = '';

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line.startsWith('#EXTINF')) {
      const titleMatch = line.match(/,(.*)$/);
      const channelName = titleMatch ? titleMatch[1].trim() : `Canal ${i}`;
      const streamUrl = lines[i + 1] ? lines[i + 1].trim() : '';

      if (streamUrl && !streamUrl.startsWith('#')) {
        const li = document.createElement('li');
        li.textContent = channelName;
        li.style.cursor = 'pointer';
        li.addEventListener('click', () => startPlayback(streamUrl));
        channelList.appendChild(li);
        i++;
      }
    }
  }
}

function startPlayback(url) {
  const video = document.getElementById('videoPlayer') || document.querySelector('video');
  if (!video) return;

  if (typeof Hls !== 'undefined' && Hls.isSupported()) {
    if (window.hlsInstance) {
      window.hlsInstance.destroy();
    }
    const hls = new Hls({ enableWorker: true, lowLatencyMode: true });
    window.hlsInstance = hls;
    hls.loadSource(url);
    hls.attachMedia(video);
    hls.on(Hls.Events.MANIFEST_PARSED, () => {
      video.play().catch(e => console.warn('Autoplay bloqueado:', e));
    });
  } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
    video.src = url;
    video.addEventListener('loadedmetadata', () => video.play());
  }
}
