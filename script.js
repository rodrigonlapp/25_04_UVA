async function loadPlayerData() {
  const serverUrl = document.getElementById('serverUrl').value.replace(/\/$/, '');
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;

  const loginUrl = `${serverUrl}/player_api.php?username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`;

  try {
    const response = await fetch(loginUrl);
    const data = await response.json();
    if (data.user_info && data.user_info.auth === 1) {
      console.log('Login bem-sucedido:', data.user_info);
      // Prosseguir para carregar os canais...
    } else {
      alert('Erro na autenticação: Verifique usuário e senha.');
    }
  } catch (error) {
    console.error('Erro de conexão:', error);
    alert('Erro ao conectar ao servidor. Verifique a URL.');
  }
}
