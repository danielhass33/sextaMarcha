export interface CourseOffer {
  id: string;
  courseId: string;
  title: string;
  referenceCode: string;
  state: string | null;
  priceCents: number;
  currency: "BRL";
  environment: "sandbox" | "production";
  status: "active" | "inactive";
  integration: {
    idoferta: string;
    idcurso: string;
    idcfc: string;
    idturma: string;
    idatendente: string;
  };
}

export const COURSE_OFFERS: ReadonlyArray<CourseOffer> = [
  {
    id: "118sc-icetran",
    courseId: "reciclagem",
    title: "Curso de Reciclagem para Condutores Infratores | Santa Catarina",
    referenceCode: "118sc-icetran",
    state: "SC",
    priceCents: 12000,
    currency: "BRL",
    environment: "sandbox",
    status: "active",
    integration: {
      idoferta: "198",
      idcurso: "118",
      idcfc: "1647",
      idturma: "676",
      idatendente: "2",
    },
  },
  ...[{"id": "mopp", "title": "MOPP — Produtos Perigosos"}, {"id": "coletivo", "title": "Transporte Coletivo de Passageiros"}, {"id": "escolar", "title": "Transporte Escolar"}, {"id": "emergencia", "title": "Transporte de Emergência"}, {"id": "indivisivel", "title": "Transporte de Cargas Indivisíveis"}, {"id": "mototaxi", "title": "Formação de Mototaxista"}, {"id": "motofrete", "title": "Formação de Motofretista"}, {"id": "reciclagem", "title": "Reciclagem para Condutores Infratores"}, {"id": "preventiva", "title": "Reciclagem Preventiva"}, {"id": "atualizacao", "title": "Atualização de Cursos Especializados"}, {"id": "taxista", "title": "Formação de Taxista"}, {"id": "antt", "title": "TAC e Responsável Técnico — ANTT"}].map((c): CourseOffer => ({id: `demo-${c.id}`, courseId:c.id,title:c.title,referenceCode:`demo-${c.id}`,state:null,priceCents:0,currency:"BRL",environment:"sandbox",status:"active",integration:{idoferta:"",idcurso:"",idcfc:"",idturma:"",idatendente:""}})),
];

export function getActiveOffer(offerId: string): CourseOffer | undefined {
  return COURSE_OFFERS.find(
    (offer) => offer.id === offerId && offer.status === "active",
  );
}

export function publicOffer(offer: CourseOffer) {
  return {
    id: offer.id,
    courseId: offer.courseId,
    title: offer.title,
    state: offer.state,
    priceCents: offer.priceCents,
    currency: offer.currency,
    environment: offer.environment,
    status: offer.status,
  };
}
