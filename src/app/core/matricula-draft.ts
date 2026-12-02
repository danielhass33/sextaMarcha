import { EnrollmentCourse, StudentEnrollment } from "../models/enrollment.model";

/** Rascunho local da matrícula. Não tem bloco financeiro e não sai desta tela. */
export interface MatriculaAluno {
  idoferta: string;
  idcurso: string;
  idcfc: string;
  idturma: string;
  idatendente: string;
  valor_contrato: string;
  nome: string;
  documentoaluno: string;
  email: string;
  celular: string;
  cep: string;
  endereco: string;
  numero: string;
  bairro: string;
  estado: string;
  cidade: string;
  complemento: string;
  pais: string;
  rg: string;
  data_nasc: string;
  cnh: string;
  categoria: string;
  renach: string;
}

export interface MatriculaEnvelope {
  matriculas: MatriculaAluno[];
}

function digits(value: string): string {
  return value.replace(/\D/g, "");
}

export function buildMatriculaEnvelope(
  student: StudentEnrollment,
  course: EnrollmentCourse,
  extras: { rg: string; renach: string },
): MatriculaEnvelope {
  const address = student.address;
  const envelope: MatriculaEnvelope = {
    matriculas: [
      {
        idoferta: course.integration.idoferta,
        idcurso: course.integration.idcurso,
        idcfc: course.integration.idcfc,
        idturma: course.integration.idturma,
        idatendente: course.integration.idatendente,
        valor_contrato: (course.priceCents / 100).toFixed(2),
        nome: student.fullName.trim(),
        documentoaluno: digits(student.document),
        email: student.email.trim().toLowerCase(),
        celular: digits(student.phone),
        cep: digits(address.zipCode),
        endereco: address.street.trim(),
        numero: address.number.trim(),
        bairro: address.district.trim(),
        estado: address.state.trim().toUpperCase(),
        cidade: address.city.trim(),
        complemento: address.complement.trim(),
        pais: "Brasil",
        rg: extras.rg.trim(),
        data_nasc: student.dateOfBirth,
        cnh: digits(student.cnh),
        categoria: student.cnhCategory.trim().toUpperCase(),
        renach: extras.renach.trim(),
      },
    ],
  };

  if (matriculaHasFinanceiro(envelope)) {
    throw new Error("A matrícula não pode levar bloco financeiro.");
  }

  return envelope;
}

export function matriculaHasFinanceiro(value: unknown): boolean {
  return JSON.stringify(value).includes('"financeiro"');
}
