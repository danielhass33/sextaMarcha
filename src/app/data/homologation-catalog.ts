import { CATALOGO_4201 } from "./catalogo-4201";
import { EnrollmentCourse } from "../models/enrollment.model";

/** Catálogo da escola 4201, copiado da tabela 7.1. */
export const KNOWN_OFFERS: readonly EnrollmentCourse[] = CATALOGO_4201;

export interface CatalogCourse {
  id: string;
  title: string;
  offer: EnrollmentCourse;
}

export function catalogCourses(): CatalogCourse[] {
  return KNOWN_OFFERS.map((offer) => ({
    id: offer.id,
    title: offer.title,
    offer,
  }));
}

export function offerByReference(reference: string): EnrollmentCourse | null {
  return KNOWN_OFFERS.find((offer) => offer.referenceCode === reference) ?? null;
}
