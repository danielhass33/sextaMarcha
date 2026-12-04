import type { EnrollmentCourse, StudentEnrollment } from "../models/enrollment.model";

/** Corpo de POST /api/set/matricula. Sem bloco financeiro. */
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

export interface MatriculaEnvelope {
  matriculas: MatriculaAluno;
}

const ESTADOS: Record<string, string> = {
  AC: "Acre",
  AL: "Alagoas",
  AP: "Amapá",
  AM: "Amazonas",
  BA: "Bahia",
  CE: "Ceará",
  DF: "Distrito Federal",
  ES: "Espírito Santo",
  GO: "Goiás",
  MA: "Maranhão",
  MT: "Mato Grosso",
  MS: "Mato Grosso do Sul",
  MG: "Minas Gerais",
  PA: "Pará",
  PB: "Paraíba",
  PR: "Paraná",
  PE: "Pernambuco",
  PI: "Piauí",
  RJ: "Rio de Janeiro",
  RN: "Rio Grande do Norte",
  RS: "Rio Grande do Sul",
  RO: "Rondônia",
  RR: "Roraima",
  SC: "Santa Catarina",
  SP: "São Paulo",
  SE: "Sergipe",
  TO: "Tocantins",
};

function digits(value: string): string {
  return value.replace(/\D/g, "");
}

export function estadoPorExtenso(value: string): string {
  const trimmed = value.trim();
  if (/^[A-Za-z]{2}$/.test(trimmed)) {
    const name = ESTADOS[trimmed.toUpperCase()];
    if (!name) throw new Error("Estado inválido.");
    return name;
  }
  if (trimmed.length < 4) throw new Error("Estado inválido.");
  return trimmed;
}

export function buildMatriculaEnvelope(
  student: StudentEnrollment,
  course: EnrollmentCourse,
  extras: { rg: string; renach: string },
): MatriculaEnvelope {
  const address = student.address;
  const numero = address.number.trim();
  if (!numero || numero === "0") throw new Error("Número inválido.");

  const envelope: MatriculaEnvelope = {
    matriculas: {
      idoferta: course.integration.idoferta,
      idcurso: course.integration.idcurso,
      idcfc: course.integration.idcfc,
      idturma: course.integration.idturma,
      idatendente: course.integration.idatendente,
      documentoaluno: digits(student.document),
      nome: student.fullName.trim(),
      email: student.email.trim().toLowerCase(),
      celular: digits(student.phone),
      data_nasc: student.dateOfBirth,
      rg: extras.rg.trim(),
      cnh: digits(student.cnh),
      categoria: student.cnhCategory.trim().toUpperCase(),
      renach: extras.renach.trim(),
      cep: digits(address.zipCode),
      endereco: address.street.trim(),
      numero,
      bairro: address.district.trim(),
      cidade: address.city.trim(),
      estado: estadoPorExtenso(address.state),
      pais: "Brasil",
      externo: 1,
    },
  };

  if (matriculaHasFinanceiro(envelope)) {
    throw new Error("A matrícula não pode levar bloco financeiro.");
  }

  return envelope;
}

export function matriculaHasFinanceiro(value: unknown): boolean {
  return JSON.stringify(value).toLowerCase().includes("financeiro");
}
