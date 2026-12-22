import type { ComponentType } from "react";
import type { RouteRecord } from "vite-react-ssg";
import Layout from "./Layout";

// Páginas con carga diferida (code splitting por ruta). vite-react-ssg resuelve cada
// `lazy` durante el prerenderizado, así que el HTML estático sigue saliendo completo.
// react-router espera `{ Component }`, de ahí el `.then(page)` sobre el export default.
const page = (m: { default: ComponentType }) => ({ Component: m.default });

export const routes: RouteRecord[] = [
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, lazy: () => import("./pages/Index").then(page) },
      { path: "calculadora-pension", lazy: () => import("./pages/CalculadoraPension").then(page) },
      { path: "calculadora-finiquito", lazy: () => import("./pages/CalculadoraFiniquito").then(page) },
      {
        path: "calculadora-posesion-efectiva",
        lazy: () => import("./pages/CalculadoraPosesionEfectiva").then(page),
      },
      { path: "quienes-somos", lazy: () => import("./pages/QuienesSomos").then(page) },
      { path: "agenda", lazy: () => import("./pages/Agenda").then(page) },
      { path: "divorcio-en-chile", lazy: () => import("./pages/DivorcioEnChile").then(page) },
      // Las URLs viejas (/guias/*/marco-teorico y /guias/divorcio) se redirigen con 301
      // desde nginx: no existen como rutas de la app. Ver PLAN-SEO.md.
      { path: "guias", lazy: () => import("./pages/guias/GuiasIndex").then(page) },
      {
        path: "guias/pension-de-alimentos",
        lazy: () => import("./pages/guias/PensionAlimentosIndex").then(page),
      },
      {
        path: "guias/visitas-y-cuidado-personal",
        lazy: () => import("./pages/guias/VisitasCuidadoPersonalIndex").then(page),
      },
      {
        path: "guias/medidas-de-proteccion",
        lazy: () => import("./pages/guias/MedidasProteccionIndex").then(page),
      },
      {
        path: "guias/convenio-y-condonacion-tgr",
        lazy: () => import("./pages/guias/CondonacionTgr").then(page),
      },
      { path: "guias/finiquito", lazy: () => import("./pages/guias/Finiquito").then(page) },
      { path: "guias/ley-uber", lazy: () => import("./pages/guias/LeyUber").then(page) },
      // Ruta estática, prerenderizada, servida como página de error real (ver config nginx)
      { path: "404", lazy: () => import("./pages/NotFound").then(page) },
      // Fallback de cliente para navegación interna a rutas inexistentes
      { path: "*", lazy: () => import("./pages/NotFound").then(page) },
    ],
  },
];
