/**
 * Recebe a matrícula só depois do pagamento simulado.
 * A credencial fica no ambiente e a resposta não devolve o corpo do Oráculo.
 */
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";

import {
  credencialDoAmbiente,
  enviarMatricula,
  matriculaHasFinanceiro,
  type MatriculaBody,
} from "./oraculo-matricula.ts";

function responder(res: ServerResponse, http: number) {
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ http }));
}

async function lerCorpo(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(Buffer.from(chunk));
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : null;
}

export async function tratarMatricula(
  body: unknown,
): Promise<number> {
  if (!body || typeof body !== "object" || matriculaHasFinanceiro(body)) {
    return 422;
  }
  const credencial = credencialDoAmbiente();
  if (!credencial) return 503;
  const resultado = await enviarMatricula(body as MatriculaBody, credencial);
  return resultado.status;
}

export function criarServidorMatricula() {
  return createServer(async (req, res) => {
    if (req.method !== "POST" || req.url?.split("?")[0] !== "/matricula") {
      res.writeHead(404).end();
      return;
    }
    try {
      const body = await lerCorpo(req);
      responder(res, await tratarMatricula(body));
    } catch {
      responder(res, 0);
    }
  });
}

const executadoDireto = process.argv[1]?.includes("servir-matricula");
if (executadoDireto) {
  criarServidorMatricula().listen(8787, "127.0.0.1");
}
