/**
 * Recebe a matrícula só depois do pagamento simulado.
 * O mock não segue para o Oráculo. A resposta leva só o HTTP e o código de acesso.
 */
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";

import { pagamentoMockAceito } from "./pagamento-mock.ts";
import {
  credencialDoAmbiente,
  enviarMatricula,
  matriculaHasFinanceiro,
  type MatriculaBody,
} from "./oraculo-matricula.ts";

function responder(res: ServerResponse, http: number, acesso = "") {
  const payload: { http: number; acesso?: string } = { http };
  if (acesso) payload.acesso = acesso;
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify(payload));
}

async function lerCorpo(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(Buffer.from(chunk));
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : null;
}

function codigoDeAcesso(body: unknown): string {
  if (!body || typeof body !== "object") return "";
  const token = (body as { token?: unknown }).token;
  return typeof token === "string" ? token : "";
}

export async function tratarMatricula(
  body: unknown,
): Promise<{ http: number; acesso: string }> {
  if (!body || typeof body !== "object" || Array.isArray(body) || matriculaHasFinanceiro(body)) {
    return { http: 422, acesso: "" };
  }
  const pedido = body as { pagamento?: unknown; matriculas?: MatriculaBody["matriculas"] };
  if (!pagamentoMockAceito(pedido.pagamento) || !pedido.matriculas) {
    return { http: 422, acesso: "" };
  }
  const matricula: MatriculaBody = { matriculas: pedido.matriculas };
  if (matriculaHasFinanceiro(matricula)) {
    return { http: 422, acesso: "" };
  }
  const credencial = credencialDoAmbiente();
  if (!credencial) return { http: 503, acesso: "" };
  const resultado = await enviarMatricula(matricula, credencial);
  const acesso = resultado.status === 201 ? codigoDeAcesso(resultado.body) : "";
  return { http: resultado.status, acesso };
}

export function criarServidorMatricula() {
  return createServer(async (req, res) => {
    if (req.method !== "POST" || req.url?.split("?")[0] !== "/matricula") {
      res.writeHead(404).end();
      return;
    }
    try {
      const body = await lerCorpo(req);
      const resultado = await tratarMatricula(body);
      responder(res, resultado.http, resultado.acesso);
    } catch {
      responder(res, 0);
    }
  });
}

const executadoDireto = process.argv[1]?.includes("servir-matricula");
if (executadoDireto) {
  criarServidorMatricula().listen(8787, "127.0.0.1");
}
