import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!body.includes('"unhandled":true') || !body.includes('"message":"HTTPError"')) {
    return response;
  }

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    const url = new URL(request.url);
    // Mesma origem no navegador, tanto no dev (Vite) quanto no container compilado.
    if (url.pathname.startsWith('/api/')) {
      const headers = new Headers();
      for (const nome of ['content-type', 'cookie', 'origin', 'x-gemeos-client']) {
        const valor = request.headers.get(nome);
        if (valor) headers.set(nome, valor);
      }
      try {
        const resposta = await fetch(`http://api:3000${url.pathname.slice(4)}${url.search}`, {
          method: request.method, headers,
          body: ['GET', 'HEAD'].includes(request.method) ? undefined : await request.arrayBuffer(),
          redirect: 'manual', signal: AbortSignal.timeout(15000),
        });
        const saida = new Headers(resposta.headers);
        for (const nome of ['content-encoding', 'content-length', 'transfer-encoding', 'connection']) saida.delete(nome);
        saida.set('Cache-Control', 'no-store');
        return new Response(resposta.body, { status: resposta.status, headers: saida });
      } catch {
        return Response.json({ mensagem: 'API indisponível. Tente novamente.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
      }
    }
    try {
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};
