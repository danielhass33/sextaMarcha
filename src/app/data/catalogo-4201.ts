import type { EnrollmentCourse } from "../models/enrollment.model";

/** Tabela 7.1 do manual. Cada linha é um curso com os códigos que vão juntos. */
interface LinhaCatalogo {
  title: string;
  idcurso: string;
  idoferta: string;
  idturma: string;
  idcfc: string;
  idatendente: string;
}

const TABELA_71: readonly LinhaCatalogo[] = [
  {
    title: "Reciclagem para Condutores Infratores (RCI)",
    idcurso: "118",
    idoferta: "204",
    idturma: "682",
    idcfc: "4201",
    idatendente: "7",
  },
  {
    title: "Preventivo de Reciclagem",
    idcurso: "135",
    idoferta: "204",
    idturma: "682",
    idcfc: "4201",
    idatendente: "7",
  },
  {
    title: "Condutores de Veículos de Transporte de Produtos Perigosos",
    idcurso: "120",
    idoferta: "180",
    idturma: "652",
    idcfc: "4201",
    idatendente: "7",
  },
  {
    title: "Atualização — Transporte de Produtos Perigosos",
    idcurso: "121",
    idoferta: "180",
    idturma: "652",
    idcfc: "4201",
    idatendente: "7",
  },
  {
    title: "Condutores de Veículo de Transporte Coletivo de Passageiros",
    idcurso: "122",
    idoferta: "180",
    idturma: "652",
    idcfc: "4201",
    idatendente: "7",
  },
  {
    title: "Atualização — Transporte Coletivo de Passageiros",
    idcurso: "124",
    idoferta: "180",
    idturma: "652",
    idcfc: "4201",
    idatendente: "7",
  },
  {
    title: "Condutores de Veículos de Emergência",
    idcurso: "125",
    idoferta: "180",
    idturma: "652",
    idcfc: "4201",
    idatendente: "7",
  },
  {
    title: "Atualização — Veículos de Emergência",
    idcurso: "126",
    idoferta: "180",
    idturma: "652",
    idcfc: "4201",
    idatendente: "7",
  },
  {
    title: "Condutores de Veículos de Transporte de Escolares",
    idcurso: "127",
    idoferta: "180",
    idturma: "652",
    idcfc: "4201",
    idatendente: "7",
  },
  {
    title: "Atualização — Transporte de Escolares",
    idcurso: "128",
    idoferta: "180",
    idturma: "652",
    idcfc: "4201",
    idatendente: "7",
  },
  {
    title: "Condutores de Veículo de Transporte de Carga Indivisível",
    idcurso: "129",
    idoferta: "180",
    idturma: "652",
    idcfc: "4201",
    idatendente: "7",
  },
  {
    title: "Atualização — Transporte de Carga Indivisível",
    idcurso: "130",
    idoferta: "180",
    idturma: "652",
    idcfc: "4201",
    idatendente: "7",
  },
];

export const CATALOGO_4201: readonly EnrollmentCourse[] = TABELA_71.map(
  (linha) => ({
    id: linha.idcurso,
    title: linha.title,
    referenceCode: linha.idcurso,
    priceCents: null,
    integration: {
      idcurso: linha.idcurso,
      idoferta: linha.idoferta,
      idturma: linha.idturma,
      idcfc: linha.idcfc,
      idatendente: linha.idatendente,
    },
  }),
);
