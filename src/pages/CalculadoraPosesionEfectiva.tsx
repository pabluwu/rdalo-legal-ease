import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import AsistenteLegal from "@/components/AsistenteLegal";
import CalculadoraPosesionForm, {
  type CalculoPosesion,
} from "@/components/CalculadoraPosesionForm";
import CtaCaptacion from "@/components/CtaCaptacion";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import AuthorByline from "@/components/AuthorByline";
import Seo from "@/seo/Seo";
import { buildBreadcrumbJsonLd } from "@/seo/breadcrumbJsonLd";
import { buildArticleJsonLd } from "@/seo/articleJsonLd";
import { registrarCalculoGenerico, registrarEvento } from "@/analytics/clarity";
import { waLink } from "@/lib/contacto";
import { CONSTANTES } from "@/lib/calculoPosesionEfectiva";
import { formatoCLP } from "@/lib/montos";

// Todas las cifras del texto salen de CONSTANTES: al actualizar la UTM, la UTA o
// los tramos en `calculoPosesionEfectiva.ts` se actualizan el calculo, el texto
// y el JSON-LD de las preguntas frecuentes a la vez.
const { UTM, UTA, RC_TRAMO, RC_DERECHO, EXENCION, RECARGO_IMP, CBR_FACTOR } = CONSTANTES;
const [TRAMO_1, TRAMO_2] = RC_TRAMO;
const num = (n: number) => n.toLocaleString("es-CL", { maximumFractionDigits: 2 });
const pct = (f: number) => `${num(f * 100)} %`;
const derechoRC = (tramo: 1 | 2 | 3) => RC_DERECHO[tramo - 1];

const TABLA_TRAMOS = [
  {
    tramo: 1,
    masa: `Hasta ${TRAMO_1} UTA (${formatoCLP(TRAMO_1 * UTA)})`,
    rc: "Sin costo",
    cbr: "Sin costo",
  },
  {
    tramo: 2,
    masa: `Sobre ${TRAMO_1} y hasta ${TRAMO_2} UTA (${formatoCLP(TRAMO_2 * UTA)})`,
    rc: `${num(derechoRC(2))} UTM (${formatoCLP(derechoRC(2) * UTM)})`,
    cbr: `${pct(CBR_FACTOR[1])} del arancel`,
  },
  {
    tramo: 3,
    masa: `Sobre ${TRAMO_2} UTA`,
    rc: `${num(derechoRC(3))} UTM (${formatoCLP(derechoRC(3) * UTM)})`,
    cbr: `${pct(CBR_FACTOR[2])} del arancel`,
  },
];

const faqs = [
  {
    question: "¿Qué es la posesión efectiva?",
    answer:
      "Es el trámite que reconoce legalmente a los herederos de una persona fallecida y les permite disponer de sus bienes. Con la resolución se inscriben a nombre de los herederos los inmuebles y vehículos, y se puede retirar el dinero de las cuentas del fallecido. Sin ella, los bienes siguen a nombre del causante.",
  },
  {
    question: "¿Cuál es la diferencia entre sucesión testada e intestada?",
    answer:
      "La sucesión es testada cuando el fallecido dejó testamento, e intestada cuando no lo dejó. En la intestada la ley fija quiénes heredan y en qué cuotas: primero los hijos y el cónyuge, luego el cónyuge o los ascendientes, y después los hermanos y otros parientes. En la testada heredan quienes designa el testamento, respetando las legítimas de los herederos forzosos.",
  },
  {
    question: "¿La posesión efectiva se tramita en el Registro Civil o en un tribunal?",
    answer:
      "La intestada se tramita en el Registro Civil, de forma digital con ClaveÚnica o en una oficina, sin abogado. La testada se tramita ante el juzgado civil con un abogado, y luego se inscribe el testamento en el Conservador de Bienes Raíces. Por eso la calculadora no cobra el derecho del Registro Civil en las sucesiones testadas y sí suma los gastos de abogado y publicaciones que ingreses.",
  },
  {
    question: "¿Cuánto cuesta la posesión efectiva según el valor de los bienes?",
    answer:
      `El costo depende de la masa de bienes medida en UTA. Hasta ${TRAMO_1} UTA (${formatoCLP(TRAMO_1 * UTA)}) el Registro Civil y el Conservador no cobran. Entre ${TRAMO_1} y ${TRAMO_2} UTA el Registro Civil cobra ${num(derechoRC(2))} UTM (${formatoCLP(derechoRC(2) * UTM)}) y el Conservador cobra el ${pct(CBR_FACTOR[1])} de su arancel. Sobre ${TRAMO_2} UTA el Registro Civil cobra ${num(derechoRC(3))} UTM (${formatoCLP(derechoRC(3) * UTM)}) y el Conservador su arancel completo. Cifras calculadas con una UTM de ${formatoCLP(UTM)} y una UTA de ${formatoCLP(UTA)}.`,
  },
  {
    question: "¿Hay que pagar impuesto a la herencia? ¿Quién está exento?",
    answer:
      `Sí, aunque muchas herencias no pagan nada. Cada heredero tiene una exención: ${num(EXENCION.directo)} UTM si es pariente directo (hijos, cónyuge, padres), ${num(EXENCION.colateral)} UTM si es colateral de segundo a cuarto grado (hermanos, sobrinos) y ninguna para el resto. Lo que supera la exención paga una tasa progresiva que parte en 1 %, y en los herederos colaterales el impuesto se recarga un ${pct(RECARGO_IMP.colateral)}, y en los demás un ${pct(RECARGO_IMP.otro)}. Se calcula por heredero sobre su parte, después de descontar las deudas y los gastos.`,
  },
  {
    question: "¿Cuánto tiempo hay para pedir la posesión efectiva y declarar el impuesto?",
    answer:
      "La ley no fija un plazo para pedir la posesión efectiva, pero conviene hacerlo pronto: mientras no se tramita no se pueden vender ni inscribir los bienes. El impuesto a la herencia, en cambio, tiene plazo: se declara ante el SII dentro de los dos años siguientes al fallecimiento; después se pagan reajustes, intereses y multas. Por eso la calculadora usa la UTA del mes del fallecimiento.",
  },
  {
    question: "¿Qué documentos se necesitan para pedir la posesión efectiva?",
    answer:
      "El certificado de defunción, las cédulas de identidad de los herederos y los certificados que acreditan el parentesco (nacimiento y matrimonio). Para la lista de bienes conviene reunir el certificado de avalúo fiscal de los inmuebles, la tasación fiscal de los vehículos, los saldos de las cuentas y el detalle de las deudas. En las sucesiones testadas se agrega una copia autorizada del testamento.",
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer },
  })),
};

const pageTitle = "Calculadora de posesión efectiva Chile 2026 | Costo y impuesto";
const pageH1 = "Calculadora de costo de posesión efectiva en Chile";
const pageDescription =
  "Calcula el costo de la posesión efectiva en Chile 2026: Registro Civil, Conservador de Bienes Raíces e impuesto a la herencia por heredero. Resultado al instante.";

const articleJsonLd = buildArticleJsonLd({
  headline: pageH1,
  description:
    "Cuánto cuesta la posesión efectiva en Chile: derecho del Registro Civil, aranceles del Conservador de Bienes Raíces, impuesto a la herencia, exenciones, plazos y documentos.",
  path: "/calculadora-posesion-efectiva",
  datePublished: "2026-12-14",
  dateModified: "2026-12-14",
  autor: "daniella",
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: "Inicio", path: "/" },
  { name: "Calculadora de posesión efectiva", path: "/calculadora-posesion-efectiva" },
]);

// Tramos para analitica: solo el rango, nunca cifras exactas.
const etiquetaTramo = (tramo: 1 | 2 | 3) =>
  tramo === 1 ? "1_hasta_15_uta" : tramo === 2 ? "2_15_a_45_uta" : "3_sobre_45_uta";

const textoTramo = (tramo: 1 | 2 | 3) =>
  tramo === 1
    ? `hasta ${TRAMO_1} UTA`
    : tramo === 2
      ? `entre ${TRAMO_1} y ${TRAMO_2} UTA`
      : `sobre ${TRAMO_2} UTA`;

const PREGUNTAS_CTA = [
  { id: "testamento", pregunta: "¿Hay testamento?", opciones: ["Sí", "No", "No sé"] },
  { id: "inmuebles", pregunta: "¿Hay inmuebles?", opciones: ["Sí", "No"] },
  {
    id: "herederos",
    pregunta: "¿Hay herederos menores de edad o que viven en el extranjero?",
    opciones: ["Menores de edad", "En el extranjero", "Ambos", "Ninguno"],
  },
  {
    id: "tiempo",
    pregunta: "¿Hace cuánto falleció?",
    opciones: ["Menos de 6 meses", "6 meses a 2 años", "Más de 2 años"],
  },
];

const CalculadoraPosesionEfectiva = () => {
  const [calculo, setCalculo] = useState<CalculoPosesion | null>(null);

  const alCalcular = (nuevo: CalculoPosesion) => {
    setCalculo(nuevo);
    if (nuevo.nuevo) {
      registrarCalculoGenerico("calculo_posesion", {
        tramo_masa: etiquetaTramo(nuevo.resultado.TRAMO),
        tipo: nuevo.tipo,
        hay_impuesto: nuevo.resultado.IMPUESTO_TOTAL > 0 ? "si" : "no",
      });
    }
  };

  const cta = (() => {
    if (!calculo) return null;
    const { resultado, tipo, manual } = calculo;
    const fuerte =
      tipo === "testada" ||
      resultado.TRAMO === 3 ||
      resultado.IMPUESTO_TOTAL > 0 ||
      manual;
    const descripcion = `sucesión ${tipo}, masa ${textoTramo(resultado.TRAMO)}`;
    return {
      nivel: fuerte ? ("fuerte" as const) : ("suave" as const),
      titulo: fuerte
        ? "Te tramitamos la posesión efectiva"
        : "El trámite es gratuito o barato: te ayudamos a hacerlo bien",
      texto: fuerte
        ? tipo === "testada"
          ? "Con testamento la posesión efectiva se tramita en tribunal y requiere abogado. Nos hacemos cargo del trámite completo y de la inscripción en el Conservador."
          : resultado.IMPUESTO_TOTAL > 0
            ? "Tu herencia puede pagar impuesto y requiere inscripciones en el Conservador. Nos encargamos del trámite y de la declaración ante el SII."
            : "Con este patrimonio o este reparto de herederos conviene que un abogado revise el caso. Nos encargamos del trámite completo."
        : "Con este patrimonio el trámite en el Registro Civil es gratuito o de bajo costo. Si prefieres no equivocarte con los documentos ni las inscripciones, lo hacemos por ti.",
      mensajeWhatsApp: `Hola, usé la calculadora de posesión efectiva (${descripcion}) y me gustaría que me ayuden con el trámite.`,
    };
  })();

  return (
    <main className="min-h-screen bg-background">
      <Seo
        title={pageTitle}
        description={pageDescription}
        canonical="https://acuerdalo.cl/calculadora-posesion-efectiva"
        jsonLd={[articleJsonLd, faqSchema, breadcrumbJsonLd]}
      />
      <Navbar />

      <article>
        <section className="pt-20 pb-6 md:pt-32 md:pb-10 bg-gradient-to-b from-primary/5 to-background">
          <div className="container mx-auto px-4 text-center">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <h1 className="text-2xl md:text-4xl font-extrabold text-foreground tracking-tight mb-2">
                {pageH1}
              </h1>
              <p className="text-muted-foreground max-w-2xl mx-auto mb-4">
                Calcula cuánto cuesta la posesión efectiva según los bienes y los herederos: el
                derecho del Registro Civil, los derechos del Conservador de Bienes Raíces y el
                impuesto a la herencia de cada heredero.
              </p>
              <div className="flex justify-center">
                <AuthorByline updatedAt="14 de diciembre de 2026" autor="daniella" />
              </div>
            </motion.div>
          </div>
        </section>

        <section className="pb-12">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="max-w-xl mx-auto space-y-6"
            >
              <CalculadoraPosesionForm onCalculo={alCalcular} />

              {calculo && cta && (
                <CtaCaptacion
                  origen="posesion"
                  nivel={cta.nivel}
                  titulo={cta.titulo}
                  texto={cta.texto}
                  resumen={calculo.resumen}
                  mensajeWhatsApp={cta.mensajeWhatsApp}
                  preguntas={PREGUNTAS_CTA}
                  etiquetaCaso="NUEVA PRE-EVALUACIÓN DE POSESIÓN EFECTIVA"
                />
              )}
            </motion.div>
          </div>
        </section>

        <section className="mt-8 mb-4 max-w-3xl mx-auto px-4 space-y-10">
          <nav
            aria-label="Contenido de esta página"
            className="rounded-2xl border border-border bg-muted/30 p-5"
          >
            <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">
              En esta página
            </p>
            <ul className="grid gap-2 sm:grid-cols-2 text-sm">
              {[
                ["#que-es", "Qué es la posesión efectiva"],
                ["#testada-o-intestada", "Testada o intestada"],
                ["#donde-se-tramita", "Registro Civil o tribunal"],
                ["#tramos-de-la-masa", `Tramos de la masa: ${TRAMO_1} y ${TRAMO_2} UTA`],
                ["#impuesto-herencia", "Impuesto a la herencia y exenciones"],
                ["#plazos", "Plazos"],
                ["#que-se-necesita", "Qué se necesita"],
                ["#preguntas-frecuentes", "Preguntas frecuentes"],
              ].map(([href, texto]) => (
                <li key={href}>
                  <a href={href} className="text-primary hover:underline">
                    {texto}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div id="que-es" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl md:text-3xl font-bold">Qué es la posesión efectiva</h2>
            <p className="text-muted-foreground leading-relaxed">
              La posesión efectiva es el trámite que declara quiénes son los herederos de una
              persona fallecida y les da el derecho a administrar y disponer de su herencia.
              Sin ella no se pueden inscribir a nombre de los herederos los inmuebles ni los
              vehículos, ni vender los bienes del fallecido. La calculadora estima cuánto
              cuesta el trámite y cuánto impuesto a la herencia corresponde a cada heredero.
              Para el procedimiento completo, revisa nuestras{" "}
              <Link to="/guias" className="text-primary hover:underline">
                guías legales
              </Link>
              .
            </p>
          </div>

          <div id="testada-o-intestada" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl md:text-3xl font-bold">
              Sucesión testada e intestada
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              Si el fallecido dejó testamento, la sucesión es testada. Si no lo dejó, es
              intestada y la ley decide quiénes heredan: los hijos y el cónyuge, luego el
              cónyuge o los ascendientes, y después los hermanos y otros parientes. La
              calculadora aplica las cuotas automáticas cuando heredan hijos, cónyuge o
              ascendientes, y te deja ingresar a mano a los demás herederos o a los que
              nombra el testamento.
            </p>
          </div>

          <div id="donde-se-tramita" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl md:text-3xl font-bold">
              Registro Civil o tribunal: dónde se tramita
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              La posesión efectiva intestada se pide en el Registro Civil, sin abogado, y
              paga un derecho que depende del valor de los bienes. La testada se tramita en
              un tribunal civil con abogado, no paga derecho en el Registro Civil, y exige
              además inscribir el testamento en el Conservador de Bienes Raíces. Después de
              la resolución, los inmuebles se inscriben a nombre de los herederos en el
              Conservador donde están registrados.
            </p>
          </div>

          <div id="tramos-de-la-masa" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl md:text-3xl font-bold">
              Tramos de la masa de bienes: {TRAMO_1} y {TRAMO_2} UTA
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              La masa es el valor de los bienes del fallecido, contando solo el 50 % de los
              bienes de la sociedad conyugal. Se mide en UTA del mes del fallecimiento y
              define cuánto cobran el Registro Civil y el Conservador. Las cifras de la tabla
              usan una UTM de {formatoCLP(UTM)} y una UTA de {formatoCLP(UTA)}.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border border-border rounded-xl overflow-hidden">
                <caption className="sr-only">
                  Costo del Registro Civil y del Conservador según el tramo de la masa
                </caption>
                <thead className="bg-muted/50">
                  <tr>
                    <th scope="col" className="text-left p-3 font-semibold">Tramo</th>
                    <th scope="col" className="text-left p-3 font-semibold">Masa de bienes</th>
                    <th scope="col" className="text-left p-3 font-semibold">Registro Civil</th>
                    <th scope="col" className="text-left p-3 font-semibold">Conservador</th>
                  </tr>
                </thead>
                <tbody>
                  {TABLA_TRAMOS.map((t) => (
                    <tr key={t.tramo} className="border-t border-border">
                      <th scope="row" className="text-left p-3 font-medium">{t.tramo}</th>
                      <td className="p-3 text-muted-foreground">{t.masa}</td>
                      <td className="p-3 text-muted-foreground">{t.rc}</td>
                      <td className="p-3 text-muted-foreground">{t.cbr}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm text-muted-foreground">
              El derecho del Registro Civil se cobra solo en las sucesiones intestadas. El
              arancel del Conservador incluye la inscripción de la posesión efectiva, la
              inscripción especial de herencia de cada inmueble y, en las sucesiones testadas,
              la inscripción del testamento.
            </p>
          </div>

          <div id="impuesto-herencia" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl md:text-3xl font-bold">
              Impuesto a la herencia y exenciones
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              El impuesto se calcula por heredero sobre lo que recibe, después de descontar
              las deudas, los gastos y los costos del trámite. A cada uno se le resta una
              exención: {num(EXENCION.directo)} UTM si es pariente directo,{" "}
              {num(EXENCION.colateral)} UTM si es colateral de segundo a cuarto grado, y nada
              si no tiene parentesco. Sobre el excedente rige una tasa progresiva y un
              recargo según el parentesco: {pct(RECARGO_IMP.directo)} para los directos,{" "}
              {pct(RECARGO_IMP.colateral)} para los colaterales y {pct(RECARGO_IMP.otro)} para
              los demás. En la mayoría de las herencias de hijos y cónyuge con patrimonio
              moderado, el impuesto es cero.
            </p>
          </div>

          <div id="plazos" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl md:text-3xl font-bold">Plazos</h2>
            <p className="text-muted-foreground leading-relaxed">
              No hay un plazo legal para pedir la posesión efectiva, pero mientras no se
              tramita los bienes quedan inmovilizados. El impuesto a la herencia se declara
              ante el SII dentro de los dos años siguientes al fallecimiento; pasado ese
              plazo se agregan reajustes, intereses y multas. Si el fallecimiento fue hace
              más tiempo, conviene revisar el caso antes de tramitar.
            </p>
          </div>

          <div id="que-se-necesita" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl md:text-3xl font-bold">Qué se necesita</h2>
            <ul className="list-disc ml-5 space-y-2 text-muted-foreground">
              <li>Certificado de defunción y cédulas de identidad de los herederos.</li>
              <li>Certificados de nacimiento y matrimonio que acrediten el parentesco.</li>
              <li>Certificado de avalúo fiscal de los inmuebles y tasación fiscal de los vehículos.</li>
              <li>Saldos de las cuentas bancarias y el detalle de las deudas del fallecido.</li>
              <li>En sucesiones testadas, copia autorizada del testamento.</li>
            </ul>
          </div>

          <div id="preguntas-frecuentes" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl md:text-3xl font-bold">
              Preguntas frecuentes sobre la posesión efectiva
            </h2>
            <div className="space-y-4">
              {faqs.map((faq) => (
                <div key={faq.question} className="rounded-xl border border-border bg-card p-5">
                  <h3 className="font-semibold mb-2">{faq.question}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-muted/30 p-5 space-y-3">
            <p className="text-sm text-muted-foreground">
              Este cálculo es referencial: no incluye copias, certificados ni cobros propios de
              cada Conservador o notaría, ni bienes con exención especial, legados con cargas o
              bienes en el extranjero.
            </p>
            <p className="text-sm text-muted-foreground">
              Para más detalle, revisa nuestras{" "}
              <Link to="/guias" className="text-primary underline">
                guías legales
              </Link>
              . Si estás en medio de un caso de familia, usa también la{" "}
              <Link to="/calculadora-pension" className="text-primary underline">
                calculadora de pensión de alimentos
              </Link>
              .
            </p>
          </div>
        </section>
      </article>

      <AsistenteLegal tema="calculadora" />

      <div className="mt-4 text-center mb-8">
        <p className="mb-4 text-muted-foreground">
          ¿Quieres que te ayudemos con la posesión efectiva de tu caso?
        </p>
        <Button asChild size="lg">
          <a
            target="_blank"
            rel="noopener noreferrer"
            href={waLink(
              "Hola, acabo de usar la calculadora de posesión efectiva y me gustaría una consulta profesional.",
            )}
            onClick={() => registrarEvento("whatsapp_click", { origen: "cta_calculadora_posesion" })}
          >
            Consultar por mi caso
          </a>
        </Button>
      </div>

      <Footer />
    </main>
  );
};

export default CalculadoraPosesionEfectiva;
