/** Retorno local da homologação. Não chama o Oráculo e não envia financeiro. */
export const EDUCATIONAL_PORTAL_URL = "https://aularemota.icetran.com.br/";

export interface MockCourseAccess {
  matricula: string;
  login: string;
  password: string;
  portalUrl: string;
}

export function mockCourseAccess(
  email: string,
  document: string,
): MockCourseAccess {
  const digits = document.replace(/\D/g, "");
  const tail = (digits.slice(-6) || "000000").padStart(6, "0");
  const login =
    email
      .trim()
      .toLowerCase()
      .split("@")[0]
      .replace(/[^a-z0-9.]/g, "") || "aluno";

  return {
    matricula: `118${tail}`,
    login,
    password: `Aula${tail}`,
    portalUrl: EDUCATIONAL_PORTAL_URL,
  };
}
