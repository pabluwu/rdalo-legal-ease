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

const CODIGO_DEL_TRABAJO = "https://www.bcn.cl/leychile/navegar?idNorma=207436";

const faqs = [
  {
    id: "plazo-pago",
    question: "¿Cuánto tiempo tiene el empleador para pagar el finiquito?",
    answer:
      "Diez días hábiles desde la separación para otorgar el finiquito y dejar el pago a disposición del trabajador (artículo 177 del Código del Trabajo). Se cuentan de lunes a sábado, sin domingos ni festivos.",
  },
  {
    id: "obligado-firmar",
    question: "¿Estoy obligado a firmar el finiquito?",
    answer:
      "No. Si no estás de acuerdo con los montos o con la causal puedes no firmar y reclamar en la Inspección del Trabajo, o firmar con reserva de derechos para recibir lo que no se discute y demandar el resto.",
  },
  {
    id: "plazo-fijo",
    question: "¿Me corresponde indemnización si terminó mi contrato a plazo fijo?",
    answer:
      "Por regla general no: al vencer el plazo se pagan remuneraciones pendientes y feriado proporcional, pero no años de servicio. Distinto es si el contrato ya se había transformado en indefinido por una segunda renovación o por seguir trabajando después del vencimiento.",
  },
  {
    id: "firma-online",
    question: "¿Se puede firmar el finiquito por internet?",
    answer:
      "Sí. El empleador puede proponerlo en el portal Mi DT de la Dirección del Trabajo y el trabajador lo acepta, con o sin reserva de derechos, o lo rechaza con su ClaveÚnica.",
  },
  {
    id: "plazo-demandar",
    question: "¿Cuánto tiempo tengo para demandar si el despido fue injustificado?",
    answer:
      "Sesenta días hábiles desde la separación. Un reclamo ante la Inspección del Trabajo suspende ese plazo, pero en ningún caso se puede demandar pasados noventa días hábiles desde el despido.",
  },
];

const faqJsonLd = buildFaqJsonLd(
  faqs.map((faq) => ({ question: faq.question, text: faq.answer })),
);

const articleJsonLd = buildArticleJsonLd({
  headline: "Finiquito en Chile: plazos, qué te deben pagar y cómo firmar con reserva de derechos",
  description:
    "Qué incluye el finiquito según la causal de término, el plazo de 10 días hábiles para pagarlo, cómo se firma ante ministro de fe o en Mi DT y qué hacer si no te pagan.",
  path: "/guias/finiquito",
  datePublished: "2026-12-09",
  dateModified: "2026-12-09",
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: "Inicio", path: "/" },
  { name: "Guías", path: "/guias" },
  { name: "Finiquito", path: "/guias/finiquito" },
]);

const Finiquito = () => {
  return (
    <main className="min-h-screen bg-background font-outfit">
      <Seo
        title="Finiquito en Chile: plazos, pago y reserva de derechos | Acuérdalo"
        description="Qué incluye tu finiquito según la causal, el plazo de 10 días hábiles para pagarlo, cómo firmar con reserva de derechos y qué hacer si no te pagan."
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
                  <BreadcrumbPage>Finiquito</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>

            <div className="space-y-4">
              <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">
                Guías legales · Laboral
              </p>
              <h1 className="text-4xl md:text-5xl font-bold text-foreground">
                Finiquito en Chile: plazos, qué te deben pagar y cómo firmar con reserva de
                derechos
              </h1>
              <p className="text-lg text-muted-foreground max-w-3xl">
                Escrita para el trabajador: qué debe incluir tu finiquito según cómo terminó el
                contrato, cuánto tiempo tiene el empleador para pagarlo y qué revisar antes de
                firmar, porque después es difícil reclamar.
              </p>
              <AuthorByline updatedAt="9 de diciembre de 2026" />
            </div>
          </div>
        </header>

        <nav aria-label="En esta guía" className="border-y border-border bg-card">
          <div className="max-w-5xl mx-auto px-6 py-6">
            <p className="text-sm font-semibold text-foreground mb-3">En esta guía</p>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 text-sm">
              <a className="text-primary hover:underline" href="#que-es">
                Qué es el finiquito
              </a>
              <a className="text-primary hover:underline" href="#plazo">
                Plazo para pagarlo
              </a>
              <a className="text-primary hover:underline" href="#que-incluye">
                Qué incluye según la causal
              </a>
              <a className="text-primary hover:underline" href="#plazo-fijo">
                Contratos a plazo fijo
              </a>
              <a className="text-primary hover:underline" href="#como-se-firma">
                Cómo se firma
              </a>
              <a className="text-primary hover:underline" href="#reserva">
                Reserva de derechos
              </a>
              <a className="text-primary hover:underline" href="#no-pagan">
                Si no te pagan
              </a>
              <a className="text-primary hover:underline" href="#injustificado">
                Si el despido fue injustificado
              </a>
              <a className="text-primary hover:underline" href="#checklist">
                Antes de firmar
              </a>
            </div>
          </div>
        </nav>

        <div className="max-w-5xl mx-auto px-6 py-12 grid gap-10 lg:grid-cols-[1fr_280px]">
          <article className="space-y-10">
            <section id="que-es" className="scroll-mt-24">
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                1. Qué es el finiquito y por qué importa lo que firmas
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                El finiquito es el documento con que trabajador y empleador dejan constancia del
                término del contrato y de los pagos que se hacen por ese término. Lo regula el
                artículo 177 del{" "}
                <a
                  href={CODIGO_DEL_TRABAJO}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline"
                >
                  Código del Trabajo
                </a>
                .
              </p>
              <p className="text-muted-foreground leading-relaxed mt-4">
                Una vez firmado y ratificado ante un ministro de fe, tiene poder liberatorio: se
                entiende que el empleador ya no te debe nada más por lo que aparece en él. Por
                eso el momento de revisar montos y causal es antes de firmar, no después.
              </p>
            </section>

            <section id="plazo" className="scroll-mt-24">
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                2. Plazo: 10 días hábiles desde el término
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                El empleador debe otorgar el finiquito y dejar el pago a tu disposición dentro
                de <strong className="text-foreground">10 días hábiles contados desde la
                separación</strong>. Se cuentan de lunes a sábado, sin domingos ni festivos.
                Según la Dirección del Trabajo, puedes reclamar aunque ese plazo todavía esté
                corriendo. El detalle del trámite está en la{" "}
                <a
                  href="https://www.chileatiende.gob.cl/fichas/33522-finiquito-de-termino-de-contrato-de-trabajo"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline"
                >
                  ficha de finiquito de ChileAtiende
                </a>
                .
              </p>
            </section>

            <section id="que-incluye" className="scroll-mt-24">
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                3. Qué debe incluir según cómo terminó el contrato
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Siempre corresponden las remuneraciones pendientes y el feriado proporcional
                (las vacaciones ganadas y no tomadas, artículo 73). Lo demás depende de la
                causal:
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left border border-border rounded-xl">
                  <thead className="bg-muted/40 text-foreground">
                    <tr>
                      <th className="p-3 font-semibold">Causal</th>
                      <th className="p-3 font-semibold">Años de servicio</th>
                      <th className="p-3 font-semibold">Aviso previo</th>
                    </tr>
                  </thead>
                  <tbody className="text-muted-foreground">
                    <tr className="border-t border-border">
                      <td className="p-3">
                        <span className="font-medium text-foreground">Renuncia o mutuo acuerdo</span>{" "}
                        (art. 159 N° 1 y 2)
                      </td>
                      <td className="p-3">No, salvo pacto</td>
                      <td className="p-3">No</td>
                    </tr>
                    <tr className="border-t border-border">
                      <td className="p-3">
                        <span className="font-medium text-foreground">
                          Vencimiento del plazo o fin de la obra
                        </span>{" "}
                        (art. 159 N° 4 y 5)
                      </td>
                      <td className="p-3">No</td>
                      <td className="p-3">No</td>
                    </tr>
                    <tr className="border-t border-border">
                      <td className="p-3">
                        <span className="font-medium text-foreground">
                          Necesidades de la empresa o desahucio
                        </span>{" "}
                        (art. 161)
                      </td>
                      <td className="p-3">Sí, con un año o más de antigüedad</td>
                      <td className="p-3">Sí, si no hubo aviso con 30 días</td>
                    </tr>
                    <tr className="border-t border-border">
                      <td className="p-3">
                        <span className="font-medium text-foreground">
                          Despido disciplinario
                        </span>{" "}
                        (art. 160)
                      </td>
                      <td className="p-3">No</td>
                      <td className="p-3">No</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-muted-foreground leading-relaxed mt-4">
                La indemnización por años de servicio (artículo 163) equivale a 30 días de la
                última remuneración mensual por cada año trabajado y fracción superior a seis
                meses, con un tope de 330 días (11 años). Para el cálculo, la remuneración
                mensual se limita a 90 UF (artículo 172). La indemnización sustitutiva del aviso
                previo es una remuneración mensual adicional.
              </p>
              <p className="text-muted-foreground leading-relaxed mt-4">
                En el despido por necesidades de la empresa, el empleador puede descontar de la
                indemnización lo que aportó al seguro de cesantía. Revisa que ese descuento
                aparezca detallado.
              </p>
              <p className="text-muted-foreground leading-relaxed mt-4">
                Para estimar tu caso con tus fechas y remuneraciones, usa la{" "}
                <Link to="/calculadora-finiquito" className="text-primary hover:underline">
                  calculadora de finiquito e indemnizaciones
                </Link>
                .
              </p>
            </section>

            <section id="plazo-fijo" className="scroll-mt-24">
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                4. Contratos a plazo fijo: cuándo pasan a ser indefinidos
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Diciembre y marzo concentran los términos de contratos a plazo fijo y de
                temporada. Al vencer el plazo no hay indemnización por años de servicio, pero
                antes de aceptar esa causal revisa si el contrato seguía siendo realmente a
                plazo. Según el artículo 159 N° 4, se transforma en indefinido:
              </p>
              <ul className="list-disc list-outside ml-5 text-muted-foreground mt-4 space-y-2">
                <li>con la segunda renovación;</li>
                <li>
                  si seguiste trabajando, con conocimiento del empleador, después de vencido el
                  plazo;
                </li>
                <li>
                  y la ley presume indefinido al trabajador que prestó servicios discontinuos en
                  virtud de más de dos contratos a plazo durante doce meses o más en un período
                  de quince meses.
                </li>
              </ul>
              <p className="text-muted-foreground leading-relaxed mt-4">
                El plazo fijo no puede exceder un año, o dos en el caso de gerentes y
                profesionales o técnicos titulados. Si tu contrato ya era indefinido, terminarlo
                «por vencimiento del plazo» es un despido mal fundado.
              </p>
            </section>

            <section id="como-se-firma" className="scroll-mt-24">
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                5. Cómo se firma: ministro de fe o Mi DT
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Para que el finiquito tenga valor debe firmarse ante un ministro de fe: un
                inspector del trabajo, un notario, un oficial del Registro Civil o el secretario
                municipal, según la{" "}
                <a
                  href="https://www.chileatiende.gob.cl/fichas/1393-ratificacion-de-un-finiquito-de-trabajo"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline"
                >
                  ficha de ChileAtiende
                </a>
                .
              </p>
              <p className="text-muted-foreground leading-relaxed mt-4">
                También puede hacerse en línea. El empleador carga la propuesta en el portal Mi
                DT y tú la revisas con tu ClaveÚnica: puedes aceptarla, aceptarla con reserva de
                derechos o rechazarla. Tras la ratificación electrónica, el empleador tiene 5
                días hábiles para pagar.
              </p>
            </section>

            <section id="reserva" className="scroll-mt-24">
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                6. Reserva de derechos: firmar sin renunciar a reclamar
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Si estás de acuerdo con una parte del finiquito pero no con otra —la causal, un
                monto, horas extra impagas—, puedes firmar con reserva de derechos. Consiste en
                escribir, antes de tu firma y de forma específica, qué te reservas para reclamar.
                Por ejemplo: «Me reservo el derecho a demandar por despido injustificado y por el
                cobro de horas extraordinarias».
              </p>
              <p className="text-muted-foreground leading-relaxed mt-4">
                Una reserva genérica, como «me reservo todos mis derechos», puede no ser
                suficiente. Sé concreto y conserva una copia del documento firmado.
              </p>
            </section>

            <section id="no-pagan" className="scroll-mt-24">
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                7. Si no te pagan el finiquito o te deben cotizaciones
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Si pasan los 10 días hábiles sin finiquito o sin pago, puedes presentar un
                reclamo en la Inspección del Trabajo, que cita a ambas partes a una audiencia de
                conciliación. Si no hay acuerdo, queda abierta la demanda ante el Juzgado de
                Letras del Trabajo.
              </p>
              <p className="text-muted-foreground leading-relaxed mt-4">
                Revisa también tus cotizaciones previsionales en tu AFP. Si el empleador no las
                tenía pagadas al despedirte, el despido no produce el efecto de poner término al
                contrato (artículo 162): el empleador debe seguir pagando remuneraciones hasta
                que regularice las cotizaciones.
              </p>
            </section>

            <section id="injustificado" className="scroll-mt-24">
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                8. Si crees que el despido fue injustificado
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Tienes <strong className="text-foreground">60 días hábiles</strong> desde la
                separación para demandar (artículo 168). El reclamo ante la Inspección suspende
                ese plazo, pero nunca puede demandarse pasados 90 días hábiles desde el
                despido.
              </p>
              <p className="text-muted-foreground leading-relaxed mt-4">
                Si el juez declara injustificado el despido, la indemnización por años de
                servicio se aumenta con un recargo que depende de la causal invocada: 30 % si se
                usó necesidades de la empresa, 50 % si se usó una causal del artículo 159 o no
                se invocó ninguna, y 80 % si se usó una causal del artículo 160. Llega al 100 %
                cuando el despido se fundó en ciertas causales del artículo 160 sin motivo
                plausible.
              </p>
            </section>

            <section id="checklist" className="scroll-mt-24">
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                9. Antes de firmar, revisa esto
              </h2>
              <ol className="list-decimal list-outside ml-5 text-muted-foreground space-y-2">
                <li>Que la causal sea la que realmente ocurrió.</li>
                <li>Que los días de feriado proporcional cuadren con tus vacaciones tomadas.</li>
                <li>
                  Que la base de cálculo incluya lo que ganabas de forma regular, no solo el
                  sueldo base.
                </li>
                <li>Que las cotizaciones estén pagadas al último mes trabajado.</li>
                <li>Que el descuento del seguro de cesantía, si lo hay, venga detallado.</li>
                <li>Si algo no cuadra, firma con reserva específica o no firmes.</li>
              </ol>
            </section>

            <section id="faq" className="scroll-mt-24">
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                Preguntas frecuentes sobre el finiquito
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
                <li>Pago dentro de 10 días hábiles desde el término.</li>
                <li>Feriado proporcional siempre; años de servicio según la causal.</li>
                <li>Firma ante ministro de fe o en Mi DT.</li>
                <li>Reserva de derechos escrita y específica.</li>
                <li>60 días hábiles para demandar (máximo 90).</li>
              </ul>
            </div>
            <div className="rounded-2xl border border-border bg-muted/40 p-6">
              <h2 className="text-base font-semibold text-foreground mb-3">
                ¿Te ofrecieron un finiquito?
              </h2>
              <p className="text-sm text-muted-foreground mb-4">
                Revisamos tu finiquito antes de que lo firmes y te decimos si los montos y la
                causal están bien.
              </p>
              <a
                href={waLink("Hola, quiero que revisen mi finiquito antes de firmar")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                Revisar mi finiquito
              </a>
            </div>
            <div className="rounded-2xl border border-border bg-card p-6">
              <h2 className="text-base font-semibold text-foreground mb-3">Más guías</h2>
              <ul className="text-sm text-primary space-y-2">
                <li>
                  <Link className="hover:underline" to="/guias/convenio-y-condonacion-tgr">
                    Condonación de deudas TGR
                  </Link>
                </li>
                <li>
                  <Link className="hover:underline" to="/guias/ley-uber">
                    Ley Uber: vigencia, requisitos y multas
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

export default Finiquito;
