import { courses, Course } from "./courses";
import { ICETRAN_TEST_COURSE } from "./icetran-test-course";
import { EnrollmentCourse } from "../models/enrollment.model";

/** Ofertas que já estão no código. O catálogo real da ICETRAN não foi recebido. */
export const KNOWN_OFFERS: readonly EnrollmentCourse[] = [ICETRAN_TEST_COURSE];

export interface CatalogCourse {
  course: Course;
  offer: EnrollmentCourse | null;
}

export function catalogCourses(): CatalogCourse[] {
  return courses.map((course) => ({
    course,
    offer:
      KNOWN_OFFERS.find((offer) => course.offers.includes(offer.referenceCode)) ??
      null,
  }));
}

export function offerByReference(reference: string): EnrollmentCourse | null {
  return KNOWN_OFFERS.find((offer) => offer.referenceCode === reference) ?? null;
}
