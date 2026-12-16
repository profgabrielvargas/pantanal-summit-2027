const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbws-gmTm7stAHvkbkLja94Py3514F4LmMGBOn6bfkfhEfi3HF-6T-0cZLranEWK24sv/exec';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/') && request.method === 'POST') {
      try {
        const body = await request.text();
        const upstream = await fetch(APPS_SCRIPT_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
          body,
          redirect: 'follow'
        });
        const raw = await upstream.text();
        let result;
        try { result = JSON.parse(raw); }
        catch (_) {
          return json({ sucesso:false, mensagem:'O serviço de inscrições retornou uma resposta inválida.' }, 502);
        }
        return json(result, upstream.ok ? 200 : upstream.status);
      } catch (error) {
        return json({ sucesso:false, mensagem:'Falha de comunicação com o serviço de inscrições. Tente novamente.' }, 502);
      }
    }
    return env.ASSETS.fetch(request);
  }
};
function json(data, status) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type':'application/json; charset=UTF-8', 'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff' }
  });
}
