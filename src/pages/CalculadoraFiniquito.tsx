import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import AsistenteLegal from "@/components/AsistenteLegal";
import AuthorByline from "@/components/AuthorByline";
import CtaCaptacion, { type PreguntaCta } from "@/components/CtaCaptacion";
import CalculadoraFiniquitoForm, {
  type CalculoFiniquitoMostrado,
} from "@/components/CalculadoraFiniquitoForm";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import Seo from "@/seo/Seo";
import { buildBreadcrumbJsonLd } from "@/seo/breadcrumbJsonLd";
import { buildArticleJsonLd } from "@/seo/articleJsonLd";
import { registrarCalculoGenerico, registrarEvento } from "@/analytics/clarity";
import { tramoAnios, tramoMontoGrande } from "@/analytics/tramos";
import { waLink } from "@/lib/contacto";
import { CONSTANTES } from "@/lib/calculoFiniquito";
import { formatoCLP } from "@/lib/montos";

const TOPE_UF = CONSTANTES.TOPE_UF;
const MAX_ANOS = CONSTANTES.MAX_ANOS;

/** Total sobre el cual el caso amerita revisión aunque la causal sea simple. */
const UMBRAL_MONTO_FUERTE = 3_000_000;

const CAUSALES_DESPIDO = new Set(["161", "168a", "168b", "168c", "168d", "171-7", "171-1-5"]);

const faqs = [
  {
    question: "¿Qué incluye un finiquito?",
    answer:
      "Depende de cómo terminó el contrato. Siempre incluye las remuneraciones de los días trabajados y no pagados, y el feriado proporcional (vacaciones) pendiente. Si hubo despido por necesidades de la empresa u otra causal que da derecho, se suman la indemnización sustitutiva del aviso previo y la indemnización por años de servicio. En una renuncia voluntaria solo corresponden las remuneraciones pendientes y el feriado proporcional.",
  },
  {
    question: "¿Hay un tope en la indemnización por años de servicio?",
    answer: `Sí, dos. La remuneración mensual que se usa para el aviso previo y los años de servicio tiene un tope de ${TOPE_UF} UF, y se pagan como máximo ${MAX_ANOS} años de servicio. El feriado proporcional y los días trabajados se calculan con la remuneración completa, sin ese tope.`,
  },
  {
    question: "¿Cuánto tiempo tengo para demandar por despido injustificado?",
    answer:
      "Tienes 60 días hábiles contados desde la separación para reclamar ante el Juzgado de Letras del Trabajo (art. 168 del Código del Trabajo). Si antes presentas un reclamo ante la Inspección del Trabajo, el plazo se suspende mientras dura. Pasado ese plazo, el derecho a pedir el recargo se pierde, por eso conviene revisar el finiquito antes de firmarlo.",
  },
  {
    question: "¿Cómo se calcula el feriado proporcional?",
    answer:
      "Se ganan 1,25 días hábiles de feriado por cada mes trabajado (15 días al año). Se suman los días pendientes de años anteriores, los proporcionales desde la última anualidad y el feriado progresivo si corresponde. Esos días hábiles se convierten en días corridos, porque los sábados, domingos y festivos que caen en el periodo también se pagan, y se multiplican por el valor del día (remuneración dividida en 30).",
  },
  {
    question: "¿Cómo se calcula el aviso previo?",
    answer: `Si el empleador te despide por necesidades de la empresa y no te avisó con 30 días de anticipación y por escrito, debe pagarte una indemnización sustitutiva equivalente a una remuneración mensual, con tope de ${TOPE_UF} UF. Si el aviso se dio a tiempo, no corresponde. En la renuncia voluntaria no hay aviso previo que pagar.`,
  },
  {
    question: "¿Qué son los recargos de 30 %, 50 % y 80 %?",
    answer:
      "Si el tribunal declara que el despido fue injustificado, indebido o improcedente, la indemnización por años de servicio se aumenta: 30 % cuando se invocó necesidades de la empresa sin justificación, 50 % cuando se invocó el art. 159 sin causa o sin causal, y 80 % cuando se invocó una causal del art. 160 que no era efectiva. Si el despido se basó en los números 1, 5 o 6 del art. 160 sin motivo plausible, el recargo es de 100 %. En el autodespido el recargo es de 50 % por incumplimiento grave y de hasta 80 % en los casos de los números 1 y 5.",
  },
  {
    question: "¿Qué es la nulidad del despido?",
    answer:
      "Si al terminar el contrato el empleador no tenía pagadas las cotizaciones previsionales, el despido no produce el efecto de poner término al contrato (art. 162 del Código del Trabajo). Mientras no las pague, debe seguir pagando las remuneraciones y demás prestaciones desde el despido hasta la fecha en que convalide, es decir, cuando entera las cotizaciones. La calculadora lo estima como el valor diario de tu remuneración por los días corridos entre el término y esa fecha.",
  },
  {
    question: "¿El resultado incluye reajustes e intereses?",
    answer:
      "No. Los reajustes e intereses (arts. 63 y 173 del Código del Trabajo) dependen de las tablas de IPC y de interés, y se suman al momento del pago. El total es bruto, antes de descuentos de cotizaciones e impuestos, y es una referencia: no reemplaza la revisión de un abogado.",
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

const articleJsonLd = buildArticleJsonLd({
  headline: "Calculadora de finiquito e indemnizaciones en Chile",
  description:
    "Cómo se calcula un finiquito en Chile: aviso previo, indemnización por años de servicio con su tope de 90 UF y 11 años, feriado proporcional, recargos del art. 168 y nulidad del despido.",
  autor: "miguel",
  path: "/calculadora-finiquito",
  datePublished: "2026-12-14",
  dateModified: "2026-12-14",
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: "Inicio", path: "/" },
  { name: "Calculadora de finiquito", path: "/calculadora-finiquito" },
]);

const indice = [
  { href: "#que-incluye", texto: "Qué incluye un finiquito" },
  { href: "#indemnizaciones", texto: "Aviso previo y años de servicio" },
  { href: "#feriado", texto: "Feriado proporcional" },
  { href: "#recargos", texto: "Recargos del despido injustificado" },
  { href: "#nulidad", texto: "Nulidad del despido" },
  { href: "#preguntas-frecuentes", texto: "Preguntas frecuentes" },
];

const preguntasCaso = (causal: string): PreguntaCta[] => [
  {
    id: "firmado",
    pregunta: "¿Ya firmaste el finiquito?",
    opciones: ["No, todavía no", "Sí, con reserva de derechos", "Sí, sin reserva", "No me lo han ofrecido"],
  },
  {
    id: "carta",
    pregunta: CAUSALES_DESPIDO.has(causal)
      ? "¿Te despidieron con carta de aviso?"
      : "¿Te entregaron algún documento al terminar?",
    opciones: ["Sí, con carta", "No, fue de palabra", "Prefiero explicarlo"],
  },
  {
    id: "contrato",
    pregunta: "¿Tenías contrato de trabajo escrito?",
    opciones: ["Sí", "No", "No estoy seguro"],
  },
  {
    id: "cotizaciones",
    pregunta: "¿Te pagaban las cotizaciones al día?",
    opciones: ["Sí", "No, había atrasos", "No lo sé"],
  },
];

const CalculadoraFiniquito = () => {
  const [calculo, setCalculo] = useState<CalculoFiniquitoMostrado | null>(null);
  const ultimoRegistro = useRef("");

  const alCalcular = (nuevo: CalculoFiniquitoMostrado | null) => {
    setCalculo(nuevo);
    if (!nuevo) return;
    const etiquetas = {
      tramo_total: tramoMontoGrande(nuevo.resultado.TOTAL),
      tramo_anios: tramoAnios(nuevo.resultado.antiguedad.a),
      causal: nuevo.causal,
    };
    // Una vez por combinación de tramos: el formulario recalcula en vivo.
    const clave = JSON.stringify(etiquetas);
    if (clave === ultimoRegistro.current) return;
    ultimoRegistro.current = clave;
    registrarCalculoGenerico("calculo_finiquito", etiquetas);
  };

  const fuerte =
    calculo !== null &&
    (CAUSALES_DESPIDO.has(calculo.causal) ||
      calculo.cotizImpagas ||
      calculo.resultado.TOTAL > UMBRAL_MONTO_FUERTE);

  const total = calculo ? formatoCLP(calculo.resultado.TOTAL) : "";
  const esDespido = calculo !== null && CAUSALES_DESPIDO.has(calculo.causal);

  return (
    <main className="min-h-screen bg-background">
      <Seo
        title="Calculadora de finiquito Chile 2026 | Gratis"
        description="Calcula gratis tu finiquito en Chile 2026: aviso previo, años de servicio, feriado proporcional, recargos y nulidad del despido. Con el tope de 90 UF y 11 años."
        canonical="https://acuerdalo.cl/calculadora-finiquito"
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
                Calculadora de finiquito e indemnizaciones en Chile
              </h1>
              <p className="text-muted-foreground max-w-2xl mx-auto mb-4">
                Ingresa las fechas del contrato, cómo terminó y tu remuneración: el resultado
                aparece al instante, con el detalle de cada partida y el tope de {TOPE_UF} UF y{" "}
                {MAX_ANOS} años.
              </p>
              <div className="flex justify-center">
                <AuthorByline autor="miguel" updatedAt="14 de diciembre de 2026" />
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
              <CalculadoraFiniquitoForm onCalculo={alCalcular} />

              {calculo && (
                <CtaCaptacion
                  origen="finiquito"
                  nivel={fuerte ? "fuerte" : "suave"}
                  titulo={
                    fuerte ? "Revisa tu finiquito antes de firmar" : "¿Quieres que revisen tu finiquito?"
                  }
                  texto={
                    esDespido
                      ? "Si te despidieron, tienes 60 días hábiles desde la separación para reclamar. Un abogado revisa tu caso, te dice si el cálculo corresponde y qué conviene hacer antes de firmar."
                      : fuerte
                        ? "Hay montos importantes o cotizaciones impagas en juego. Un abogado puede revisar tu caso y decirte qué te corresponde antes de firmar."
                        : "Es una referencia. Si algo no te cuadra en el documento que te ofrecen, podemos revisarlo contigo antes de que firmes."
                  }
                  resumen={calculo.resumen}
                  mensajeWhatsApp={`Hola, calculé mi finiquito en acuerdalo.cl. Causal: ${calculo.causalTexto}. Total estimado: ${total}. Me gustaría que revisen mi caso.`}
                  preguntas={preguntasCaso(calculo.causal)}
                  etiquetaCaso="NUEVA PRE-EVALUACIÓN DE FINIQUITO"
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
              {indice.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className="text-primary hover:underline">
                    {item.texto}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div id="que-incluye" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl md:text-3xl font-bold">Qué incluye un finiquito</h2>
            <p className="text-muted-foreground leading-relaxed">
              El finiquito es el documento que cierra la relación laboral y detalla lo que el
              empleador debe pagar. Siempre incluye las remuneraciones de los días trabajados
              sin pagar y el feriado proporcional. Según la causal de término se agregan la
              indemnización sustitutiva del aviso previo y la indemnización por años de
              servicio, con sus recargos cuando el despido es declarado injustificado. Si
              firmas sin reserva de derechos, puede ser más difícil reclamar después: la
              calculadora te sirve para comparar tu cifra con la del documento.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Para el paso a paso del trámite, revisa la{" "}
              <Link to="/guias/finiquito" className="text-primary hover:underline">
                guía de finiquito
              </Link>
              .
            </p>
          </div>

          <div id="indemnizaciones" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl md:text-3xl font-bold">
              Aviso previo e indemnización por años de servicio
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              Ambas se calculan con la remuneración mensual del último periodo, con un tope de{" "}
              {TOPE_UF} UF. La indemnización por años de servicio paga un mes por cada año
              completo, y una fracción superior a seis meses cuenta como un año más, hasta un
              máximo de {MAX_ANOS} años. No corresponden en la renuncia voluntaria, el mutuo
              acuerdo, el vencimiento del plazo ni el despido por una causal del art. 160 que
              nadie impugna. Con menos de un año de servicio tampoco hay indemnización por
              años.
            </p>
          </div>

          <div id="feriado" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl md:text-3xl font-bold">Feriado proporcional</h2>
            <p className="text-muted-foreground leading-relaxed">
              Se ganan {CONSTANTES.DIAS_FERIADO_MES.toLocaleString("es-CL")} días hábiles por
              cada mes trabajado. La calculadora parte desde tu última anualidad, suma los
              días pendientes de años anteriores y el feriado progresivo, y convierte todo a
              días corridos considerando fines de semana y festivos. Ese resultado se paga
              con el valor del día, sin tope.
            </p>
          </div>

          <div id="recargos" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl md:text-3xl font-bold">
              Recargos del despido injustificado
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              Cuando el tribunal declara que el despido no tuvo justificación, la
              indemnización por años de servicio se recarga: 30 % si se invocó la necesidad de
              la empresa sin fundamento, 50 % si se invocó el art. 159 sin causa o sin
              causal, 80 % si la causal del art. 160 no era efectiva y 100 % cuando se
              imputaron hechos de los números 1, 5 o 6 del art. 160 sin motivo plausible. Para
              reclamar tienes 60 días hábiles desde la separación (art. 168): es el plazo más
              importante de todo el proceso.
            </p>
          </div>

          <div id="nulidad" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl md:text-3xl font-bold">Nulidad del despido</h2>
            <p className="text-muted-foreground leading-relaxed">
              Si al despedirte el empleador no había pagado tus cotizaciones previsionales,
              el despido es nulo según el art. 162: debe pagarte las remuneraciones de todo
              el periodo hasta que convalide el pago de las cotizaciones. Es la partida que
              más puede crecer, porque corre cada día. Si tu caso puede tener nulidad, es
              especialmente útil que lo revise un abogado.
            </p>
          </div>

          <div id="preguntas-frecuentes" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl md:text-3xl font-bold">
              Preguntas frecuentes sobre el finiquito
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
              Este cálculo es referencial y no incluye reajustes ni intereses, indemnizaciones
              pactadas en contrato o convenio colectivo, contratos por obra o faena ni
              trabajadoras de casa particular. Si tu caso es de familia, tenemos también la{" "}
              <Link to="/calculadora-pension" className="text-primary underline">
                calculadora de pensión de alimentos
              </Link>
              .
            </p>
          </div>
        </section>
      </article>

      <AsistenteLegal tema="general" />

      <div className="mt-4 text-center mb-8">
        <p className="mb-4 text-muted-foreground">
          ¿Quieres saber qué te corresponde según tu caso?
        </p>
        <Button asChild size="lg">
          <a
            target="_blank"
            rel="noopener noreferrer"
            href={waLink(
              "Hola, acabo de usar la calculadora de finiquito y me gustaría una consulta profesional.",
            )}
            onClick={() => registrarEvento("whatsapp_click", { origen: "cta_calculadora_finiquito" })}
          >
            Consultar por mi caso
          </a>
        </Button>
      </div>

      <Footer />
    </main>
  );
};

export default CalculadoraFiniquito;
