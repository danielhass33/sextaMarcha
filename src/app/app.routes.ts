import { Routes } from "@angular/router";

export const routes: Routes = [
  {
    path: "",
    title: "Sexta Marcha | Hub automotivo",
    loadComponent: () =>
      import("./pages/home.component").then((m) => m.HomeComponent),
  },
  {
    path: "educacao-no-transito",
    title: "Educação no Trânsito | Sexta Marcha",
    loadComponent: () =>
      import("./pages/education.component").then((m) => m.EducationComponent),
  },
  {
    path: "educacao-no-transito/cursos/:id",
    title: "Detalhes do curso | Sexta Marcha",
    loadComponent: () => import("./pages/course-detail.component").then(m => m.CourseDetailComponent),
  },
  { path: "parceiros", redirectTo: "cadastro-despachante", pathMatch: "full" },
  {
    path: "cadastro-despachante",
    title: "Seja Parceiro | Sexta Marcha",
    loadComponent: () =>
      import("./pages/partner-signup.component").then(
        (m) => m.PartnerSignupComponent,
      ),
  },
  {
    path: "portal",
    title: "Portal do Despachante | Sexta Marcha",
    loadComponent: () =>
      import("./pages/portal.component").then((m) => m.PortalComponent),
  },
  {
    path: "portal/:section",
    title: "Portal do Despachante | Sexta Marcha",
    loadComponent: () => import("./pages/portal.component").then(m => m.PortalComponent),
  },
  {
    path: "homologacao",
    title: "Catálogo de homologação | Sexta Marcha",
    loadComponent: () =>
      import("./pages/homologation-catalog.component").then(
        (m) => m.HomologationCatalogComponent,
      ),
  },
  {
    path: "comprar/:token",
    title: "Finalizar inscrição | Educação no Trânsito",
    loadComponent: () => import("./pages/checkout.component").then(m => m.CheckoutComponent),
  },
  {
    path: "solucoes/:slug",
    title: "Soluções | Sexta Marcha",
    loadComponent: () =>
      import("./pages/service-detail.component").then(
        (m) => m.ServiceDetailComponent,
      ),
  },
  {
    path: "master",
    title: "Painel Master | Sexta Marcha",
    loadComponent: () =>
      import("./pages/master.component").then((m) => m.MasterComponent),
  },
  { path: "oferta/:token", title: "Inscrição | Educação no Trânsito", loadComponent: () => import("./pages/student-offer.component").then(m => m.StudentOfferComponent) },
  { path: "**", redirectTo: "" },
];
