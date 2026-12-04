/**
 * Cliente server-to-server de POST /api/set/matricula.
 * A credencial entra por variável de ambiente e não fica no código.
 */

export const MATRICULA_URL =
  "https://icetran.alfamaoraculo.com.br/api/set/matricula";

export interface CredencialOraculo {
  email: string;
  senha: string;
}

export interface MatriculaAluno {
  idoferta: string;
  idcurso: string;
  idcfc: string;
  idturma: string;
  idatendente: string;
  documentoaluno: string;
  nome: string;
  email: string;
  celular: string;
  data_nasc: string;
  rg: string;
  cnh: string;
  categoria: string;
  renach: string;
  cep: string;
  endereco: string;
  numero: string;
  bairro: string;
  cidade: string;
  estado: string;
  pais: string;
  externo: 1;
}

export interface MatriculaBody {
  matriculas: MatriculaAluno;
}

export interface ResultadoMatricula {
  status: number;
  body: unknown;
}

const OBRIGATORIOS: (keyof MatriculaAluno)[] = [
  "idoferta",
  "idcurso",
  "idcfc",
  "idturma",
  "idatendente",
  "documentoaluno",
  "nome",
  "email",
  "celular",
  "data_nasc",
  "cep",
  "endereco",
  "numero",
  "bairro",
  "cidade",
  "estado",
  "pais",
  "externo",
];

export function credencialDoAmbiente(
  env: NodeJS.ProcessEnv = process.env,
): CredencialOraculo | null {
  const email = env.ORACULO_EMAIL?.trim() ?? "";
  const senha = env.ORACULO_SENHA?.trim() ?? "";
  if (!email || !senha) return null;
  return { email, senha };
}

export function validarLocal(
  url: string,
  credencial: CredencialOraculo | null,
  body: MatriculaBody,
): string[] {
  const missing: string[] = [];
  if (url !== MATRICULA_URL) missing.push("url");
  if (!credencial?.email) missing.push("email");
  if (!credencial?.senha) missing.push("senha");

  const aluno = body?.matriculas;
  if (!aluno || typeof aluno !== "object" || Array.isArray(aluno)) {
    missing.push("matriculas");
    return missing;
  }

  for (const field of OBRIGATORIOS) {
    const value = aluno[field];
    if (value === undefined || value === null || value === "") {
      missing.push(field);
    }
  }
  if (aluno.externo !== 1) missing.push("externo");
  if (!aluno.numero || aluno.numero === "0") missing.push("numero");
  if (/^[A-Za-z]{2}$/.test(aluno.estado ?? "")) missing.push("estado");
  if (aluno.pais !== "Brasil") missing.push("pais");
  if (matriculaHasFinanceiro(body)) missing.push("financeiro");
  if (Object.prototype.hasOwnProperty.call(aluno, "valor_contrato")) {
    missing.push("valor_contrato");
  }
  return missing;
}

export function matriculaHasFinanceiro(value: unknown): boolean {
  return JSON.stringify(value).toLowerCase().includes("financeiro");
}

export function acessoDiretoUrl(token: string): string {
  const url = new URL(
    "https://icetran.alfamaoraculo.com.br/api/get/aluno/logarAluno",
  );
  url.searchParams.set("token", token);
  return url.toString();
}

export async function enviarMatricula(
  body: MatriculaBody,
  credencial: CredencialOraculo,
): Promise<ResultadoMatricula> {
  const missing = validarLocal(MATRICULA_URL, credencial, body);
  if (missing.length) {
    throw new Error(`Matrícula incompleta: ${missing.join(", ")}`);
  }

  const response = await fetch(MATRICULA_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      EMAIL: credencial.email,
      SENHA: credencial.senha,
    },
    body: JSON.stringify(body),
  });

  const raw = await response.text();
  let parsed: unknown = null;
  try {
    parsed = raw ? JSON.parse(raw) : null;
  } catch {
    parsed = null;
  }
  return { status: response.status, body: parsed };
}
