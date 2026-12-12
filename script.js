document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("login-form");
  const channelList = document.getElementById("channel-list");
  const videoElement = document.getElementById("video-player");
  const hls = new Hls();

  // Gerenciamento de Login
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const playlistUrl = document.getElementById("playlist-url").value;
    loadPlaylist(playlistUrl);
  });

  // Carregar e processar a lista M3U com Proxy AllOrigins
  async function loadPlaylist(url) {
    try {
      // Proxy robusto para contornar bloqueios CORS
      const proxiedUrl = "https://api.allorigins.win/raw?url=" + encodeURIComponent(url);
      const response = await fetch(proxiedUrl);
      
      if (!response.ok) throw new Error("Não foi possível acessar a lista.");
      
      const data = await response.text();
      parseM3U(data);
      document.getElementById("login-screen").style.display = "none";
    } catch (error) {
      document.getElementById("error-msg").textContent = error.message;
    }
  }

  // Parse simples do formato M3U
  function parseM3U(data) {
    const lines = data.split("\n");
    channelList.innerHTML = "";

    for (let i = 0; i < lines.length; i++) {
      if (lines[i].startsWith("#EXTINF")) {
        const title = lines[i].split(",")[1]?.trim() || "Canal sem nome";
        const streamUrl = lines[i + 1]?.trim();

        if (streamUrl && streamUrl.startsWith("http")) {
          createChannelButton(title, streamUrl);
        }
      }
    }
  }

  // Criar elemento visual do canal
  function createChannelButton(title, url) {
    const button = document.createElement("button");
    button.className = "channel-item";
    button.textContent = title;
    button.addEventListener("click", () => playChannel(url));
    channelList.appendChild(button);
  }

  // Reproduzir o canal selecionado
  function playChannel(url) {
    if (Hls.isSupported()) {
      hls.loadSource(url);
      hls.attachMedia(videoElement);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        videoElement.play();
      });
    } else if (videoElement.canPlayType("application/vnd.apple.mpegurl")) {
      videoElement.src = url;
      videoElement.addEventListener("loadedmetadata", () => {
        videoElement.play();
      });
    }
  }
});
