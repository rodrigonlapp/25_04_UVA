# IPTV Player (PWA)

Player IPTV completo com suporte a:

- **Xtream Codes** (URL + usuário + senha)
- **Lista M3U / M3U8** (arquivo ou URL)
- Seções: **TV ao Vivo**, **Filmes**, **Séries** e **Favoritos**
- Categorias, busca e favoritos salvos localmente

## Como usar no celular (Android)

### Forma mais fácil (recomendado):

1. Copie a pasta `iptv-player` para o celular (ou hospede os arquivos em qualquer lugar)
2. Abra o arquivo `index.html` no **Chrome**
3. Toque no menu do Chrome (⋮) → **Instalar aplicativo** ou **Adicionar à tela inicial**
4. Pronto! Ele vai aparecer como um app normal.

### Alternativa – transformar em APK de verdade

Você pode usar ferramentas gratuitas como:

- [PWA Builder](https://www.pwabuilder.com/) (cole a URL onde o player estiver hospedado)
- Apps como "HTML to APK" / "WebViewGold" / "Website 2 APK Builder"

## Observações importantes

- Alguns servidores IPTV bloqueiam requisições do navegador (CORS). Se isso acontecer, a conexão pode falhar.
- O player usa **hls.js** para reproduzir streams HLS (.m3u8).
- Favoritos e contas ficam salvos no navegador (localStorage).
- Uso apenas com conteúdo que você tenha direito de assistir.

## Estrutura

- `index.html` → aplicativo completo
- `manifest.json` → permite instalar como PWA
