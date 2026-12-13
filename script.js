export default {
  async fetch(request) {
    const url = new URL(request.url);
    const target = url.searchParams.get("url");

    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
          "Access-Control-Allow-Headers": "*",
        },
      });
    }

    if (!target) {
      return new Response("Falta o parametro ?url=", { status: 400 });
    }

    const response = await fetch(target, {
      headers: {
        "User-Agent": "IPTVSmartersPro"
      }
    });

    const newHeaders = new Headers(response.headers);
    newHeaders.set("Access-Control-Allow-Origin", "*");
    newHeaders.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");

    return new Response(response.body, {
      status: response.status,
      headers: newHeaders,
    });
  },
};
