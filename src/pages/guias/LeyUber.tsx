import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AuthorByline from "@/components/AuthorByline";
import Seo from "@/seo/Seo";
import { buildArticleJsonLd } from "@/seo/articleJsonLd";
import AsistenteLegal from "@/components/AsistenteLegal";
import { buildBreadcrumbJsonLd } from "@/seo/breadcrumbJsonLd";
import { buildFaqJsonLd } from "@/seo/faqJsonLd";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { waLink } from "@/lib/contacto";

// Guía que hay que actualizar en dos momentos: (1) cuando el reglamento (decreto del MTT,
// que la prensa identifica como DS N° 95 de 2026) se publique en el Diario Oficial, para
// reemplazar los plazos relativos por fechas reales y confirmar los datos que hoy solo
// vienen de prensa (clase de licencia, seguros, requisitos del auto); y (2) cuando la ley
// rija, para pasar la redacción a presente. La URL no lleva año ni número para no envejecer.

const faqs = [
  {
    id: "cuando-vigencia",
    question: "¿Cuándo entra en vigencia la Ley Uber?",
    answer:
      "Empieza a regir 30 días después de que su reglamento se publique en el Diario Oficial. La Contraloría tomó razón del reglamento el 10 de diciembre de 2026 y, según la prensa, aún no se publicaba al 15 de diciembre. Mientras no se publique, la ley no rige.",
  },
  {
    id: "licencia",
    question: "¿Qué licencia necesito para trabajar en una app de transporte?",
    answer:
      "La ley exige licencia profesional, pero solo desde que pasen los primeros 12 meses de vigencia. La ley no dice qué clase es y la prensa se contradice (A1, A2 o A3), por eso conviene esperar el texto publicado del reglamento antes de renovar o sacar una licencia.",
  },
  {
    id: "sin-inscripcion",
    question: "¿Qué pasa si no me inscribo?",
    answer:
      "Prestar el servicio sin estar inscrito puede significar suspensión de la licencia de conducir por 6 meses, multa de 5 a 50 UTM y retiro del vehículo, que queda al menos 15 días en custodia. Quienes ya trabajan en una app tienen los primeros seis meses de vigencia para inscribirse a través de la plataforma.",
  },
  {
    id: "antiguedad",
    question: "¿Qué antigüedad puede tener mi auto?",
    answer:
      "La ley la deja como máximo igual a la de los taxis y remite el detalle al reglamento. Según lo informado sobre el reglamento, la primera inscripción admitiría vehículos de hasta 5 años y la operación llegaría hasta los 15 años, sin cilindrada mínima. Son datos de prensa que debes confirmar en el decreto publicado.",
  },
  {
    id: "pasajero-multa",
    question: "¿Me pueden multar como pasajero?",
    answer:
      "Sí, si aceptas el servicio a sabiendas de que el conductor o la empresa no están inscritos: la multa va de 1 a 3 UTM, y de 3 a 5 UTM si entorpeces la fiscalización.",
  },
  {
    id: "relacion-laboral",
    question: "¿Soy trabajador de la app?",
    answer:
      "La Ley 21.553 no lo define. Que un conductor quede bajo la Ley 21.431 de plataformas digitales, bajo un contrato de trabajo común o como independiente depende de cómo se desarrolle el trabajo en cada caso. Es un punto en que conviene asesorarse con tus antecedentes a la vista.",
  },
];

const faqJsonLd = buildFaqJsonLd(
  faqs.map((faq) => ({ question: faq.question, text: faq.answer })),
);

const articleJsonLd = buildArticleJsonLd({
  headline: "Ley Uber en Chile: cuándo entra en vigencia y qué exige a conductores, autos y apps",
  description:
    "Qué es la Ley 21.553, en qué estado está su reglamento, qué piden a conductores y autos, qué multas contempla y cómo reclamar si eres pasajero.",
  path: "/guias/ley-uber",
  datePublished: "2026-12-15",
  dateModified: "2026-12-15",
  autor: "miguel",
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: "Inicio", path: "/" },
  { name: "Guías", path: "/guias" },
  { name: "Ley Uber", path: "/guias/ley-uber" },
]);

const BCN = "https://www.bcn.cl/leychile/navegar?idNorma=1191380";
const ext = { target: "_blank", rel: "noopener noreferrer", className: "text-primary underline" } as const;

const LeyUber = () => {
  return (
    <main className="min-h-screen bg-background font-outfit">
      <Seo
        title="Ley Uber: cuándo rige y qué piden a conductores | Acuérdalo"
        description="Ley Uber (Ley 21.553): estado del reglamento, cuándo empieza a regir, qué exige a conductores y autos de apps de transporte en Chile y multas en UTM."
        robots="index,follow"
        jsonLd={[articleJsonLd, breadcrumbJsonLd, faqJsonLd]}
      />
      <Navbar />
      <div className="pt-16">
        <header className="bg-gradient-to-b from-primary/5 to-background">
          <div className="max-w-5xl mx-auto px-6 py-12">
            <Breadcrumb className="mb-6">
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link to="/">Inicio</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link to="/guias">Guías</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>Ley Uber</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>

            <div className="space-y-4">
              <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">
                Guías legales · Transporte
              </p>
              <h1 className="text-4xl md:text-5xl font-bold text-foreground">
                Ley Uber en Chile: cuándo entra en vigencia y qué exige a conductores, autos y apps
              </h1>
              <p className="text-lg text-muted-foreground max-w-3xl">
                La «Ley Uber» es la Ley 21.553, publicada en 2023 pero que todavía no rige:
                empezará a regir 30 días después de que se publique su reglamento en
                el Diario Oficial. La Contraloría ya tomó razón de ese reglamento el 10 de
                diciembre de 2026; falta su publicación. Aquí está qué exige, qué plazos
                tendrás y qué multas contempla.
              </p>
              <AuthorByline autor="miguel" updatedAt="15 de diciembre de 2026" />
            </div>
          </div>
        </header>

        <nav aria-label="En esta guía" className="border-y border-border bg-card">
          <div className="max-w-5xl mx-auto px-6 py-6">
            <p className="text-sm font-semibold text-foreground mb-3">En esta guía</p>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 text-sm">
              <a className="text-primary hover:underline" href="#que-es">Qué es la Ley Uber</a>
              <a className="text-primary hover:underline" href="#cuando-rige">Cuándo entra en vigencia</a>
              <a className="text-primary hover:underline" href="#conductores">Requisitos para conductores</a>
              <a className="text-primary hover:underline" href="#vehiculos">Requisitos del auto</a>
              <a className="text-primary hover:underline" href="#empresas">Obligaciones de las apps</a>
              <a className="text-primary hover:underline" href="#pasajeros">Derechos del pasajero</a>
              <a className="text-primary hover:underline" href="#multas">Multas</a>
              <a className="text-primary hover:underline" href="#laboral-tributario">Situación laboral y boletas</a>
              <a className="text-primary hover:underline" href="#checklist">Checklist para conductores</a>
              <a className="text-primary hover:underline" href="#faq">Preguntas frecuentes</a>
            </div>
          </div>
        </nav>

        <div className="max-w-5xl mx-auto px-6 py-12 grid gap-10 lg:grid-cols-[1fr_280px]">
          <article className="space-y-10">
            <section id="que-es" className="scroll-mt-24">
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                1. Qué es la Ley Uber (Ley 21.553) y qué es una EAT
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                La{" "}
                <a href={BCN} {...ext}>Ley N° 21.553</a>
                , que «regula a las aplicaciones de transporte remunerado de pasajeros y los
                servicios que a través de ellas se presten», se publicó en el Diario Oficial el
                19 de abril de 2023. Según la Biblioteca del Congreso Nacional (BCN) no ha sido
                modificada. Lo nuevo no es una ley distinta, sino su reglamento. Por la sigla de las empresas que
                regula también se la conoce como «ley EAT».
              </p>
              <p className="text-muted-foreground leading-relaxed mt-4">
                El artículo 1 llama{" "}
                <strong className="text-foreground">empresa de aplicación de transporte (EAT)</strong>{" "}
                a toda persona jurídica que ofrece una plataforma digital que conecta a un
                pasajero con el conductor de un vehículo de transporte menor de pasajeros a
                cambio de una tarifa. La ley las trata como empresas de transporte remunerado de
                pasajeros. Cuando rija, las apps y sus conductores deberán inscribirse en un
                registro público a cargo de la Subsecretaría de Transportes.
              </p>
            </section>

            <section id="cuando-rige" className="scroll-mt-24">
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                2. Cuándo entra en vigencia: reglamento, publicación y plazos
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                El artículo transitorio primero de la ley dispone que rige «en los treinta días
                posteriores a la total tramitación y publicación» de su reglamento. Los nueve
                meses que la ley daba al Ministerio de Transportes (MTT) para dictarlo vencieron
                en 2024, y el texto pasó varias veces por Contraloría. La prensa informa que la
                Contraloría tomó razón del reglamento actual el 10 de diciembre de 2026 y ordenó
                publicarlo «a la brevedad» (
                <a href="https://www.df.cl/empresas/industria/contraloria-da-luz-verde-al-reglamento-de-la-ley-uber-y-ordena-publicarlo-a" {...ext}>DF</a>,{" "}
                <a href="https://www.emol.com/noticias/Nacional/2026/12/10/1219613/contraloria-toma-razon-ley-uber.html" {...ext}>Emol</a>,{" "}
                <a href="https://www.pauta.cl/actualidad/2026/12/10/luz-verde-a-la-ley-uber-cuando-entrara-en-vigencia-y-que-cambiara-para-conductores-de-aplicaciones.html" {...ext}>Pauta</a>
                ).
              </p>
              <p className="text-muted-foreground leading-relaxed mt-4">
                <strong className="text-foreground">
                  Al 15 de diciembre de 2026 no encontramos una publicación en el Diario Oficial,
                  así que la ley todavía no rige.
                </strong>{" "}
                Según informa{" "}
                <a href="https://www.elmostrador.cl/datos-utiles/2026/12/15/usas-uber-o-aplicaciones-de-transporte-conoce-estas-son-las-nuevas-reglas-y-prohibiciones" {...ext}>El Mostrador</a>
                , el decreto sería el N° 95 de 2026 del MTT. Cuando se publique, la vigencia (V)
                será la fecha de publicación más 30 días, y de ahí se cuentan estos plazos, que
                fijan los artículos transitorios segundo y tercero de la ley:
              </p>
              <div className="overflow-x-auto mt-4">
                <table className="w-full text-sm text-left border border-border rounded-xl">
                  <thead className="bg-muted/40 text-foreground">
                    <tr>
                      <th className="p-3 font-semibold">Qué</th>
                      <th className="p-3 font-semibold">Plazo desde la vigencia (V)</th>
                      <th className="p-3 font-semibold">Qué significa</th>
                    </tr>
                  </thead>
                  <tbody className="text-muted-foreground">
                    <tr className="border-t border-border">
                      <td className="p-3 font-medium text-foreground">Inscripción de quienes ya trabajan</td>
                      <td className="p-3">Primeros 6 meses</td>
                      <td className="p-3">Las EAT deben inscribir a los conductores y vehículos que ya prestan servicio.</td>
                    </tr>
                    <tr className="border-t border-border">
                      <td className="p-3 font-medium text-foreground">Licencia profesional</td>
                      <td className="p-3">Exigible después de 12 meses</td>
                      <td className="p-3">Durante el primer año no es obligatoria.</td>
                    </tr>
                    <tr className="border-t border-border">
                      <td className="p-3 font-medium text-foreground">Nuevos conductores</td>
                      <td className="p-3">Suspensión de altas por 18 meses</td>
                      <td className="p-3">Después de la inscripción inicial, solo se admiten reemplazos de quienes se den de baja.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-muted-foreground leading-relaxed mt-4">
                El plazo de gracia es asimétrico: quien ya trabaja en una app tiene una ventana de
                seis meses para inscribirse, y quien llegue después puede quedar esperando con el
                cupo cerrado. Actualizaremos esta guía con fechas exactas cuando se publique el
                decreto.
              </p>
              <p className="text-muted-foreground leading-relaxed mt-4">
                Mientras no rija, hay un proyecto de ley (boletín 18223) que propone suspender
                temporalmente las sanciones a conductores de apps. Según informa la{" "}
                <a href="https://www.camara.cl/cms/2026/12/02/comision-analiza-exencion-temporal-de-sanciones-para-conductores-de-apps/" {...ext}>Cámara de Diputados</a>
                , a comienzos de diciembre estaba en comisión; es solo un proyecto y no hay
                constancia de que se haya aprobado.
              </p>
            </section>

            <section id="conductores" className="scroll-mt-24">
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                3. Requisitos para conductores
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Según el artículo 6 de la ley y sus transitorios:
              </p>
              <ul className="list-disc list-outside ml-5 text-muted-foreground space-y-2">
                <li>
                  <strong className="text-foreground">Licencia profesional</strong>, exigible desde
                  el mes 12 de vigencia. La ley no indica la clase y la prensa ha informado
                  versiones distintas, por lo que no la damos por confirmada hasta leer el
                  reglamento publicado.
                </li>
                <li>
                  <strong className="text-foreground">Certificado de antecedentes para fines
                  especiales</strong>, que la app pide cada seis meses, sin anotaciones por delitos
                  sexuales, por la Ley 20.000 (drogas) ni por los artículos 193, 195 y 196 de la
                  Ley de Tránsito.
                </li>
                <li>
                  <strong className="text-foreground">Inscripción en una región</strong>: el
                  conductor toma pasajeros y empieza viajes en la región donde está inscrito, salvo
                  viajes cuyo destino sea esa región.
                </li>
                <li>
                  Solo puede <strong className="text-foreground">aceptar un nuevo viaje con el
                  vehículo detenido</strong> y sin pasajero.
                </li>
              </ul>
            </section>

            <section id="vehiculos" className="scroll-mt-24">
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                4. Requisitos del auto
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                La ley (arts. 3 y 7) fija revisión técnica cada seis meses, distintivo
                obligatorio y requisitos de seguridad, antigüedad y tecnología al menos
                equivalentes a los de los taxis básicos. Solo pueden registrarse vehículos de
                personas naturales, propietarias o meras tenedoras, con un máximo de dos por
                persona, que pueden operar en distintas apps.
              </p>
              <p className="text-muted-foreground leading-relaxed mb-4">
                El detalle técnico lo fija el reglamento. <strong className="text-foreground">Según
                lo informado sobre el reglamento</strong> (
                <a href="https://www.emol.com/noticias/Nacional/2026/12/10/1219613/contraloria-toma-razon-ley-uber.html" {...ext}>Emol</a>,{" "}
                <a href="https://www.cnnchile.com/pais/ley-uber-contraloria-aprueba-reglamento-requisitos-conductores-vehiculos/" {...ext}>CNN Chile</a>
                ), el auto tendría que cumplir:
              </p>
              <ul className="list-disc list-outside ml-5 text-muted-foreground space-y-2">
                <li>Cuatro ruedas, cuatro puertas, aire acondicionado o climatizador, alzavidrios eléctricos y cierre centralizado.</li>
                <li>Capacidad de hasta nueve ocupantes, incluido el conductor.</li>
                <li>Primera inscripción con hasta 5 años de antigüedad y operación hasta los 15 años; sin cilindrada mínima.</li>
                <li>Distintivo con código QR y foto del conductor.</li>
                <li>Seguros para pasajeros, conductores y terceros; los montos no están confirmados en fuentes oficiales.</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed mt-4">
                Son datos de prensa: confírmalos en el decreto publicado antes de invertir en un
                auto o cambiar el que tienes.
              </p>
            </section>

            <section id="empresas" className="scroll-mt-24">
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                5. Obligaciones de las apps (EAT)
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Para operar, la app debe estar constituida en Chile, tener giro de transporte
                remunerado de pasajeros, inscribirse en el Registro y contar con seguros y con
                medios permanentes para consultas, reclamos y denuncias (arts. 2 y 4). Una vez
                inscrita, el artículo 5 le exige, entre otras cosas:
              </p>
              <ul className="list-disc list-outside ml-5 text-muted-foreground space-y-2">
                <li>Informar al pasajero el recorrido, el tiempo y el costo estimado, y los datos y la calificación del conductor y del vehículo.</li>
                <li>Informar la tarifa antes del viaje con peajes incluidos; no puede variar salvo cambio de ruta del pasajero o imprevistos.</li>
                <li>Operar solo con conductores y vehículos inscritos y conformes.</li>
                <li>Publicar términos y condiciones accesibles. <strong className="text-foreground">Los bloqueos de cuentas solo pueden aplicarse por causales definidas, con información previa y posibilidad de apelar.</strong></li>
                <li>Permitir el monitoreo del viaje por el pasajero o un tercero y ofrecer un medio de reporte de emergencia.</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed mt-4">
                Además, debe pedir cada seis meses el certificado de antecedentes de sus
                conductores (art. 6) y entregar al MTT datos de operación (art. 10). Los
                servicios compartidos, de ruta fija con pasajeros sin relación entre sí, quedan
                prohibidos para las EAT (art. 9).
              </p>
            </section>

            <section id="pasajeros" className="scroll-mt-24">
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                6. Derechos del pasajero y cómo reclamar
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Además de la información previa y las garantías de seguridad del artículo 5, el
                artículo 16 somete los contratos entre pasajeros y plataformas a la Ley del
                Consumidor (19.496). Si tienes un problema, el orden razonable es: reclamar por
                el canal de la app, que es obligatorio; luego presentar un reclamo ante el SERNAC;
                y, si se trata de una infracción de la Ley Uber, acudir al juzgado de policía
                local o denunciar al MTT. La ley no describe un procedimiento paso a paso, por lo
                que no hay plazos de respuesta garantizados.
              </p>
              <p className="text-muted-foreground leading-relaxed mt-4">
                Ojo: el pasajero que acepta el servicio a sabiendas de que el conductor no está
                inscrito arriesga una multa (art. 14, ver sección de multas).
              </p>
            </section>

            <section id="multas" className="scroll-mt-24">
              <h2 className="text-2xl font-semibold text-foreground mb-4">7. Multas y sanciones</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Todas las multas son a beneficio fiscal y las aplica el juez de policía local de
                la comuna donde ocurrió la infracción. Los registros audiovisuales constituyen
                presunción de que se cometió (art. 15). Los montos están en UTM; su valor en
                pesos es el de la fecha de pago.
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left border border-border rounded-xl">
                  <thead className="bg-muted/40 text-foreground">
                    <tr>
                      <th className="p-3 font-semibold">Quién</th>
                      <th className="p-3 font-semibold">Infracción</th>
                      <th className="p-3 font-semibold">Sanción</th>
                    </tr>
                  </thead>
                  <tbody className="text-muted-foreground">
                    <tr className="border-t border-border">
                      <td className="p-3 font-medium text-foreground">App (EAT)</td>
                      <td className="p-3">Grave: operar sin inscripción, información falsa, vehículos o conductores no conformes, no usar el distintivo (art. 11)</td>
                      <td className="p-3">10 a 100 UTM; reincidencia en un año: 20 a 200 UTM</td>
                    </tr>
                    <tr className="border-t border-border">
                      <td className="p-3 font-medium text-foreground">App (EAT)</td>
                      <td className="p-3">Leve</td>
                      <td className="p-3">3 a 20 UTM</td>
                    </tr>
                    <tr className="border-t border-border">
                      <td className="p-3 font-medium text-foreground">App (EAT)</td>
                      <td className="p-3">Más de 10 infracciones graves en un año</td>
                      <td className="p-3">Revocación y cancelación del Registro</td>
                    </tr>
                    <tr className="border-t border-border">
                      <td className="p-3 font-medium text-foreground">Conductor</td>
                      <td className="p-3">Grave</td>
                      <td className="p-3">3 a 10 UTM; reincidencia: 6 a 20 UTM</td>
                    </tr>
                    <tr className="border-t border-border">
                      <td className="p-3 font-medium text-foreground">Conductor</td>
                      <td className="p-3">Leve</td>
                      <td className="p-3">1 a 3 UTM</td>
                    </tr>
                    <tr className="border-t border-border">
                      <td className="p-3 font-medium text-foreground">Conductor o app</td>
                      <td className="p-3">Alterar el cobro o adulterar la geolocalización (art. 13)</td>
                      <td className="p-3">3 a 20 UTM; la app debe dar de baja al reincidente</td>
                    </tr>
                    <tr className="border-t border-border">
                      <td className="p-3 font-medium text-foreground">Conductor sin inscripción</td>
                      <td className="p-3">Prestar el servicio igualmente (art. 14)</td>
                      <td className="p-3">Suspensión de licencia por 6 meses, multa de 5 a 50 UTM y retiro del vehículo, con al menos 15 días en custodia</td>
                    </tr>
                    <tr className="border-t border-border">
                      <td className="p-3 font-medium text-foreground">Pasajero</td>
                      <td className="p-3">Aceptar el servicio a sabiendas de que no está inscrito</td>
                      <td className="p-3">1 a 3 UTM; 3 a 5 UTM si entorpece la fiscalización</td>
                    </tr>
                    <tr className="border-t border-border">
                      <td className="p-3 font-medium text-foreground">Quien promueva apps no autorizadas</td>
                      <td className="p-3">Facultar o promover su uso</td>
                      <td className="p-3">10 a 100 UTM, duplicada en reincidencia, y cancelación de la patente comercial</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-muted-foreground leading-relaxed mt-4">
                Texto completo en el{" "}
                <a href={BCN} {...ext}>articulado de la ley en BCN</a>.
              </p>
            </section>

            <section id="laboral-tributario" className="scroll-mt-24">
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                8. Situación laboral y boletas
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                <strong className="text-foreground">Relación laboral.</strong> La Ley 21.553 no
                dice si los conductores son dependientes o independientes ni se remite a la{" "}
                <a href="https://www.bcn.cl/leychile/navegar?idLey=21431" {...ext}>Ley 21.431</a>{" "}
                sobre trabajadores de plataformas digitales. Lo que sí hace es obligar a la app a
                fijar causales y un procedimiento de apelación antes de bloquear una cuenta, lo
                que da una protección de procedimiento, no una protección laboral. Qué régimen se
                aplica depende de los hechos de cada caso. Si necesitas saber qué te
                corresponde, por ejemplo si te desvincularon, revisa también la{" "}
                <Link className="text-primary underline" to="/guias/finiquito">guía de finiquito</Link>.
              </p>
              <p className="text-muted-foreground leading-relaxed mt-4">
                <strong className="text-foreground">Impuestos.</strong> La ley exige a la app inicio
                de actividades con giro de transporte en el SII y ordena al MTT informar cada año
                al SII los datos del Registro, pero no regula el IVA ni la renta. Uber informa que
                emite la boleta de honorarios del conductor y retiene un porcentaje que se destina
                a cotizaciones (
                <a href="https://www.uber.com/es-CL/blog/retencion-de-impuestos-socios-conductores" {...ext}>fuente de la propia empresa</a>
                ); revisa tu situación tributaria con los antecedentes de tu caso. Si tienes deudas
                con la Tesorería, mira la{" "}
                <Link className="text-primary underline" to="/guias/convenio-y-condonacion-tgr">guía de condonación de deudas TGR</Link>.
              </p>
            </section>

            <section id="checklist" className="scroll-mt-24">
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                9. Checklist para conductores
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Exigencias que fija la ley:
              </p>
              <ul className="list-disc list-outside ml-5 text-muted-foreground space-y-2">
                <li>Licencia profesional vigente, exigible desde el mes 12 de vigencia.</li>
                <li>Certificado de antecedentes para fines especiales sin anotaciones relevantes, renovado cada seis meses a través de la app.</li>
                <li>Inscripción en el Registro a través de la app, dentro de los primeros seis meses de vigencia.</li>
                <li>Conducir solo con la plataforma y el vehículo en que estás inscrito, y en tu región.</li>
                <li>Revisión técnica aprobada cada seis meses y distintivo visible.</li>
                <li>No más de dos vehículos registrados por persona.</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed mt-4 mb-2">
                Según lo informado sobre el reglamento, y por confirmar cuando se publique:
              </p>
              <ul className="list-disc list-outside ml-5 text-muted-foreground space-y-2">
                <li>Antigüedad del auto dentro de los límites de 5 años de primera inscripción y 15 de operación.</li>
                <li>Equipamiento: cuatro puertas, aire acondicionado, alzavidrios eléctricos y cierre centralizado.</li>
                <li>Seguros para pasajeros, conductores y terceros.</li>
                <li>Autorización del dueño, si el auto no está a tu nombre.</li>
              </ul>
            </section>

            <section id="faq" className="scroll-mt-24">
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                Preguntas frecuentes sobre la Ley Uber
              </h2>
              <div className="space-y-6">
                {faqs.map((faq) => (
                  <div key={faq.id} className="border border-border rounded-xl p-5 bg-card">
                    <h3 className="text-lg font-semibold text-foreground mb-2">{faq.question}</h3>
                    <p className="text-muted-foreground leading-relaxed">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </section>
          </article>

          <aside className="space-y-6">
            <div className="rounded-2xl border border-border bg-card p-6">
              <h2 className="text-base font-semibold text-foreground mb-3">Puntos clave</h2>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>La ley rige 30 días después de publicarse su reglamento.</li>
                <li>Al 15 de diciembre de 2026 aún no se publica: no rige.</li>
                <li>Inscripción de quienes ya trabajan: primeros 6 meses.</li>
                <li>Licencia profesional: exigible tras 12 meses de vigencia.</li>
                <li>Multas de 1 a 200 UTM según quién infrinja.</li>
              </ul>
            </div>
            <div className="rounded-2xl border border-border bg-muted/40 p-6">
              <h2 className="text-base font-semibold text-foreground mb-3">
                ¿Manejas en una app?
              </h2>
              <p className="text-sm text-muted-foreground mb-4">
                Te decimos qué tener listo para la inscripción y qué hacer si te bloquearon la cuenta o te cursaron una multa.
              </p>
              <a
                href={waLink("Hola, manejo en una app y tengo dudas sobre la Ley Uber")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                Escríbenos por WhatsApp
              </a>
            </div>
            <div className="rounded-2xl border border-border bg-card p-6">
              <h2 className="text-base font-semibold text-foreground mb-3">Más guías</h2>
              <ul className="text-sm text-primary space-y-2">
                <li>
                  <Link className="hover:underline" to="/guias/finiquito">
                    Finiquito: plazos, firma y reserva de derechos
                  </Link>
                </li>
                <li>
                  <Link className="hover:underline" to="/guias/convenio-y-condonacion-tgr">
                    Condonación de deudas TGR
                  </Link>
                </li>
                <li>
                  <Link className="hover:underline" to="/guias">
                    Todas las guías legales
                  </Link>
                </li>
              </ul>
            </div>
          </aside>
        </div>

        <AsistenteLegal tema="general" />

        <Footer />
      </div>
    </main>
  );
};

export default LeyUber;
