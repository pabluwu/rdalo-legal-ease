import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calculator,
  AlertCircle,
  MessageCircle,
  Mail,
  Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import AsistenteLegal from "@/components/AsistenteLegal";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import ModalCalculadora, { WizardData } from "@/components/ModalCalculadora";
import CalculadoraAlimentosForm, {
  type CalculoMostrado,
} from "@/components/CalculadoraAlimentosForm";
import { useToast } from "@/hooks/use-toast";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import Seo from "@/seo/Seo";
import { registrarCalculo, registrarEvento } from "@/analytics/clarity";
import AuthorByline from "@/components/AuthorByline";
import { buildBreadcrumbJsonLd } from "@/seo/breadcrumbJsonLd";
import { buildArticleJsonLd } from "@/seo/articleJsonLd";
import { waLink } from "@/lib/contacto";
import { CONSTANTES, calcularAlimentos, minimoLegal } from "@/lib/calculoAlimentos";
import { formatoCLP } from "@/lib/montos";

// Fuente unica del ingreso minimo: vive en `calculoAlimentos.ts` y de ahi derivan
// el calculo, la tabla de minimos, los ejemplos y el JSON-LD de FAQ. Al cambiarlo
// se actualiza toda la pagina. Antes el codigo usaba 539.000 y el texto decia
// 529.000, de modo que la pagina se contradecia a si misma.
// OJO: la especificacion de los abogados (dic-2026) indica "Ley 21.830, vigente
// desde el 1 de mayo de 2026"; el comentario anterior decia 21 de septiembre.
// El monto es el mismo ($553.553); falta confirmar la fecha de vigencia.
const INGRESO_MINIMO = CONSTANTES.IMR;

// Tramos para analitica. Se registra el rango, nunca la cifra exacta: sirve igual
// para saber con que sueldos e ingresos se usa la calculadora, sin guardar la
// situacion economica de nadie. El prefijo numerico es para que ordenen bien en
// los informes.
const tramoIngreso = (ingresos: number) => {
  if (ingresos < INGRESO_MINIMO) return "1_bajo_el_minimo";
  if (ingresos < 800_000) return "2_minimo_a_800k";
  if (ingresos < 1_200_000) return "3_800k_a_1200k";
  if (ingresos < 2_000_000) return "4_1200k_a_2000k";
  if (ingresos < 3_000_000) return "5_2000k_a_3000k";
  return "6_sobre_3000k";
};

const tramoMonto = (monto: number) => {
  if (monto < 300_000) return "1_bajo_300k";
  if (monto < 500_000) return "2_300k_a_500k";
  if (monto < 800_000) return "3_500k_a_800k";
  if (monto < 1_500_000) return "4_800k_a_1500k";
  return "5_sobre_1500k";
};

/**
 * Monto que da la calculadora cuando solo se conocen el ingreso de quien paga y
 * el numero de hijos (sin gastos): el minimo legal del art. 3, acotado por el
 * tope del 50 % del art. 7. La tabla "segun sueldo" se genera con esta funcion,
 * de modo que no puede contradecir a la calculadora.
 */
const montoSoloMinimo = (ingresos: number, hijos: number) =>
  calcularAlimentos({
    A: ingresos,
    OTRAS: 0,
    B: 0,
    n: hijos,
    G: [],
    HOGAR: 0,
    ADULTOS: 1,
    CUID: false,
    PC: 0,
  }).SUGERIDO;

/** Tope del 50 % para un ingreso, sin otras pensiones. */
const topeDe = (ingresos: number) => ingresos * CONSTANTES.PCT_TOPE;

/**
 * Sueldos de la tabla "segun sueldo". Salen de las consultas reales de Search
 * Console ("si gano 700 cuanto debo pagar de pension alimenticia", "si gano un
 * millon cuanto pago de pension alimenticia", "si gano 800 cuanto debes pagar").
 */
const SUELDOS_TABLA = [500_000, 700_000, 800_000, 1_000_000, 1_500_000, 2_000_000];

const faqs = [
  {
    question: "¿Cómo se saca el porcentaje de pensión alimenticia?",
    answer:
      `No hay un porcentaje fijo. El tribunal pondera las necesidades de los hijos y la capacidad económica de ambos padres, dentro de dos límites de la Ley N° 14.908: un mínimo (art. 3) de 40% del ingreso mínimo (${formatoCLP(INGRESO_MINIMO)}) para un hijo y 30% por cada uno cuando son dos o más, y un tope (art. 7) del 50% de las rentas de quien paga. La calculadora reparte las necesidades de los hijos según los ingresos de cada padre y después revisa ambos límites.`,
  },
  {
    question: "¿Cuánto es el porcentaje de pensión alimenticia por 2 hijos?",
    answer:
      `Con dos hijos el mínimo es 30% del ingreso mínimo por cada uno, es decir ${formatoCLP(minimoLegal(2))} en total. La pensión no puede superar el 50% de los ingresos de quien paga, así que ese mínimo solo se cumple completo si esa persona gana al menos ${formatoCLP(minimoLegal(2) / CONSTANTES.PCT_TOPE)} líquidos. Sobre el mínimo, el monto depende de las necesidades de los hijos y de los ingresos de ambos padres.`,
  },
  {
    question: "¿Cuánto es el porcentaje de pensión alimenticia por 3 hijos?",
    answer:
      `Con tres hijos el mínimo es 30% del ingreso mínimo por cada uno, es decir ${formatoCLP(minimoLegal(3))} en total, y se cumple completo si quien paga gana al menos ${formatoCLP(minimoLegal(3) / CONSTANTES.PCT_TOPE)} líquidos, porque el tope es el 50% de sus ingresos. Ese total se reparte entre los tres hijos según sus necesidades; los gastos extraordinarios se fijan aparte.`,
  },
  {
    question: "¿Cómo se reparten el gasto el padre y la madre?",
    answer:
      "Ambos padres contribuyen a la mantención de los hijos en proporción a sus facultades económicas (art. 230 del Código Civil). Se suman los gastos propios de cada hijo y la cuota de los gastos comunes del hogar que les corresponde, y se aplica a ese total la proporción de ingresos de quien paga. Si el otro progenitor ejerce el cuidado personal, el tribunal puede reconocerle ese cuidado como un aporte en especie, lo que aumenta la parte en dinero de quien paga.",
  },
  {
    question: "¿La pensión de alimentos se calcula sobre el sueldo bruto o el líquido?",
    answer:
      "Sobre el líquido: el porcentaje se aplica a lo que la persona efectivamente recibe, descontadas las cotizaciones previsionales y de salud obligatorias. Los descuentos voluntarios, como un crédito de consumo o un ahorro previsional voluntario, no se restan del ingreso considerado.",
  },
  {
    question: "¿Cuánto es la pensión mínima por un hijo?",
    answer:
      `Para un hijo el mínimo legal es el 40% de un ingreso mínimo mensual, esto es ${formatoCLP(minimoLegal(1))} al mes. El tribunal puede fijar un monto mayor si las necesidades del hijo o los ingresos de quien paga lo justifican, o rebajarlo si esa persona acredita que no tiene medios.`,
  },
  {
    question: "¿Qué ingresos se consideran para el cálculo?",
    answer:
      "Se consideran todos los ingresos: sueldo base, gratificaciones, bonos, horas extra, honorarios, e incluso rentas por arriendos o inversiones. El tribunal evalúa la capacidad económica total, no solo la liquidación de sueldo.",
  },
  {
    question: "¿Qué incluye la pensión de alimentos?",
    answer:
      "Cubre lo necesario para la subsistencia y el desarrollo del hijo: alimentación, vestuario, salud, educación, vivienda y recreación básica. Los gastos extraordinarios, como una cirugía o la matrícula anual, suelen fijarse aparte y repartirse entre ambos padres.",
  },
  {
    question: "¿Qué pasa si no me pagan la pensión de alimentos?",
    answer:
      "Se puede pedir la liquidación de la deuda ante el tribunal. El deudor ingresa al Registro Nacional de Deudores de Pensiones de Alimentos y proceden la retención de remuneraciones, la retención de la devolución de impuestos y apremios como el arraigo, el arresto nocturno y la suspensión de la licencia de conducir.",
  },
  {
    question: "¿Se puede aumentar o rebajar la pensión después?",
    answer:
      "Sí. El monto no es definitivo: puede revisarse cuando cambian las circunstancias, por ejemplo si aumentan las necesidades del hijo, mejora la situación económica del alimentante o este pierde su trabajo. Requiere mediación previa y prueba documental del cambio.",
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer,
    },
  })),
};

const articleJsonLd = buildArticleJsonLd({
  headline: "Calculadora de pensión de alimentos en Chile",
  description:
    "Cómo se calcula la pensión de alimentos en Chile: mínimo legal por número de hijos, tope del 50 %, reparto de necesidades entre ambos padres, qué ingresos se consideran y qué incluye.",
  path: "/calculadora-pension",
  datePublished: "2025-12-05",
  dateModified: "2026-12-14",
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: "Inicio", path: "/" },
  { name: "Calculadora de pensión de alimentos", path: "/calculadora-pension" },
]);

const CalculadoraPension = () => {
  const [esPensionado, setEsPensionado] = useState<string>("no");
  const [tieneIngresoExtra, setTieneIngresoExtra] = useState<string>("no");
  const [calculo, setCalculo] = useState<CalculoMostrado | null>(null);
  /** Monto sugerido que muestran el modal y el asistente. */
  const resultado = calculo ? calculo.resultado.SUGERIDO : null;
  const cantidadHijos = calculo ? calculo.alimentarios : 1;
  const [showModal, setShowModal] = useState(false);
  const [showPensionadoWarning, setShowPensionadoWarning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  // El titulo del 21 de abril de 2026 cambio "calculadora de pension de alimentos
  // chile" —la consulta que traia el 100% de los clics— por "Ley Papito Corazon",
  // un apodo coloquial que casi nadie busca. La pagina perdio su posicion en las
  // semanas siguientes. Estos textos vuelven a la consulta real y suman el gancho
  // de clic (gratis, segun sueldo y numero de hijos). Ver PLAN-SEO.md, Fase 5.
  const pageTitle = "Calculadora de pensión de alimentos Chile 2026 | Gratis";

  const pageH1 = "Calculadora de pensión de alimentos en Chile";

  const pageDescription =
    "Calcula gratis la pensión de alimentos en Chile 2026 según tu sueldo y el número de hijos. Resultado al instante con los porcentajes de la Ley N° 14.908.";

  /** Caso especial: demandado pensionado sin otros ingresos requiere abogado. */
  const puedeCalcular = () => {
    if (esPensionado === "si" && tieneIngresoExtra === "no") {
      setShowPensionadoWarning(true);
      setCalculo(null);
      return false;
    }
    return true;
  };

  const alMostrarCalculo = (nuevo: CalculoMostrado) => {
    setCalculo(nuevo);
    registrarCalculo({
      hijos: nuevo.alimentarios,
      tramoIngreso: tramoIngreso(nuevo.ingresoAlimentante),
      tramoResultado: tramoMonto(nuevo.resultado.SUGERIDO),
      // Rige el minimo legal en vez del calculo por necesidades.
      aplicaMinimoLegal: nuevo.resultado.CARGA < nuevo.resultado.MINIMO,
      esPensionado: esPensionado === "si",
    });
  };

  /** "Quiero que revisen mi caso": abre el modal con el monto ya calculado. */
  const alConsultar = (monto: number, hijos: number) => {
    setCalculo((previo) =>
      previo ? { ...previo, alimentarios: hijos } : previo,
    );
    setShowModal(true);
    registrarEvento("revision_solicitada", { hijos: String(hijos) });
  };

  const handleWizardSubmit = async (data: WizardData) => {
    setIsSubmitting(true);
    try {
      const response = await fetch("https://api.acuerdalo.cl/api/contacto", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nombre: data.contacto.nombre,
          correo: data.contacto.email,
          telefono: data.contacto.whatsapp,
          mensaje: [
            "NUEVA PRE-EVALUACIÓN DE PENSIÓN",
            "--------------------------------",
            `Monto Estimado: ${formatCurrency(data.montoCalculado)}`,
            `Número de Hijos: ${data.numeroHijos}`,
            "",
            "DATOS DEL CASO:",
            `- Rol: ${data.respuestas.rol}`,
            `- Gastos Extraordinarios: ${data.respuestas.gastosExtraordinarios}`,
            `- Situación Laboral: ${data.respuestas.situacionLaboral}`,
            `- Acuerdo Previo: ${data.respuestas.acuerdoPrevio}`,
            "",
            "CONTACTO:",
            `- Nombre: ${data.contacto.nombre}`,
            `- WhatsApp: ${data.contacto.whatsapp}`,
            `- Email: ${data.contacto.email}`
          ].join("\n"),
        }),
      });

      if (response.ok) {
        toast({
          title: "¡Recibido!",
          description: "Un especialista revisará tu caso y te contactará a la brevedad.",
        });
        setShowModal(false);
      } else {
        throw new Error("Error en la solicitud");
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo enviar la información. Por favor intenta nuevamente.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("es-CL", {
      style: "currency",
      currency: "CLP",
      minimumFractionDigits: 0,
    }).format(value);
  };

  return (
    <main className="min-h-screen bg-background">
      <Seo
        title={pageTitle}
        description={pageDescription}
        canonical="https://acuerdalo.cl/calculadora-pension"
        jsonLd={[articleJsonLd, faqSchema, breadcrumbJsonLd]}
      />
      <Navbar />

      <article>
      {/* Hero simplified for "App feel" */}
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
              Calcula gratis cuánto corresponde según el ingreso de quien paga y el número de
              hijos, con el mínimo y el tope que fija la Ley N° 14.908. Si agregas los gastos
              de los hijos, el cálculo se ajusta a sus necesidades.
            </p>
            <div className="flex justify-center">
              <AuthorByline updatedAt="14 de diciembre de 2026" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Calculadora: ingreso y numero de hijos bastan; los gastos afinan el calculo */}
      <section className="pb-12">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="max-w-xl mx-auto"
          >
            <CalculadoraAlimentosForm
              onCalculo={alMostrarCalculo}
              onConsultar={alConsultar}
              puedeCalcular={puedeCalcular}
              antesDelBoton={
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 rounded-2xl bg-muted/20">
                    <Label className="text-sm font-medium">¿El demandado es pensionado?</Label>
                    <RadioGroup
                      value={esPensionado}
                      onValueChange={setEsPensionado}
                      className="flex bg-background p-1 rounded-xl border border-border"
                    >
                      <div className={`flex items-center px-4 py-1.5 rounded-lg transition-all ${esPensionado === "no" ? "bg-primary text-primary-foreground shadow-sm" : "hover:bg-muted"}`}>
                        <RadioGroupItem value="no" id="no-pensionado" className="sr-only" />
                        <Label htmlFor="no-pensionado" className="text-sm font-bold cursor-pointer">No</Label>
                      </div>
                      <div className={`flex items-center px-4 py-1.5 rounded-lg transition-all ${esPensionado === "si" ? "bg-primary text-primary-foreground shadow-sm" : "hover:bg-muted"}`}>
                        <RadioGroupItem value="si" id="si-pensionado" className="sr-only" />
                        <Label htmlFor="si-pensionado" className="text-sm font-bold cursor-pointer">Sí</Label>
                      </div>
                    </RadioGroup>
                  </div>

                  <AnimatePresence>
                    {esPensionado === "si" && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="p-4 rounded-2xl bg-amber-50 border border-amber-100 space-y-4"
                      >
                        <Label className="text-sm font-semibold text-amber-900">
                          ¿Tiene ingresos adicionales además de la pensión?
                        </Label>
                        <RadioGroup
                          value={tieneIngresoExtra}
                          onValueChange={setTieneIngresoExtra}
                          className="flex gap-2"
                        >
                          <div className={`flex-1 flex items-center justify-center p-3 rounded-xl border transition-all cursor-pointer ${tieneIngresoExtra === "si" ? "bg-amber-600 text-white border-amber-600" : "bg-white border-amber-200 text-amber-900"}`}>
                            <RadioGroupItem value="si" id="si-extra" className="sr-only" />
                            <Label htmlFor="si-extra" className="font-bold cursor-pointer text-sm">Sí, tiene otros</Label>
                          </div>
                          <div className={`flex-1 flex items-center justify-center p-3 rounded-xl border transition-all cursor-pointer ${tieneIngresoExtra === "no" ? "bg-amber-600 text-white border-amber-600" : "bg-white border-amber-200 text-amber-900"}`}>
                            <RadioGroupItem value="no" id="no-extra" className="sr-only" />
                            <Label htmlFor="no-extra" className="font-bold cursor-pointer text-sm">No, solo pensión</Label>
                          </div>
                        </RadioGroup>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              }
            />
          </motion.div>
        </div>
      </section>

      {/* SEO content pushed lower */}
      <section className="mt-8 mb-4 max-w-3xl mx-auto px-4 space-y-10">
        {/* Indice. Cada seccion de abajo responde un grupo de consultas concreto de
            Search Console; el ancla permite enlazarla desde las guias y desde fuera
            sin crear todavia una URL nueva. Ver PLAN-SEO.md, Fase 5. */}
        <nav
          aria-label="Contenido de esta página"
          className="rounded-2xl border border-border bg-muted/30 p-5"
        >
          {/* <p> y no <h2>: el indice no es una seccion de contenido y no debe
              aparecer en el esquema de encabezados de la pagina. */}
          <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">
            En esta página
          </p>
          <ul className="grid gap-2 sm:grid-cols-2 text-sm">
            <li>
              <a href="#como-se-calcula" className="text-primary hover:underline">
                Cómo se calcula
              </a>
            </li>
            <li>
              <a href="#metodo-de-calculo" className="text-primary hover:underline">
                Paso a paso del cálculo
              </a>
            </li>
            <li>
              <a href="#porcentaje-por-hijos" className="text-primary hover:underline">
                Porcentaje por 1, 2 o 3 hijos
              </a>
            </li>
            <li>
              <a href="#segun-sueldo" className="text-primary hover:underline">
                Tabla según sueldo
              </a>
            </li>
            <li>
              <a href="#bruto-o-liquido" className="text-primary hover:underline">
                ¿Sueldo bruto o líquido?
              </a>
            </li>
            <li>
              <a href="#que-ingresos" className="text-primary hover:underline">
                Qué ingresos se consideran
              </a>
            </li>
            <li>
              <a href="#preguntas-frecuentes" className="text-primary hover:underline">
                Preguntas frecuentes
              </a>
            </li>
          </ul>
        </nav>

        <div id="como-se-calcula" className="space-y-4 scroll-mt-24">
          <h2 className="text-2xl md:text-3xl font-bold">
            Cómo se calcula la pensión de alimentos en Chile
          </h2>
          <p className="text-muted-foreground leading-relaxed">
            La pensión de alimentos se fija según dos cosas: las necesidades del hijo o
            hija y la capacidad económica de quien debe pagarla. La{" "}
            <a
              href="https://www.bcn.cl/leychile/navegar?idNorma=27977"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              Ley N° 14.908
            </a>{" "}
            no entrega una fórmula cerrada, pero sí un piso y un techo que el tribunal
            debe respetar: un mínimo presunto (art. 3) y un tope del 50 % de las rentas de
            quien paga (art. 7). La calculadora aplica esos dos límites y, si le entregas
            los gastos de los hijos, calcula además cuánto de esas necesidades le
            corresponde a cada padre. El detalle del procedimiento, los requisitos y la
            jurisprudencia están en la{" "}
            <Link
              to="/guias/pension-de-alimentos"
              className="text-primary hover:underline"
            >
              guía de pensión de alimentos
            </Link>
            .
          </p>
        </div>

        <div id="metodo-de-calculo" className="space-y-4 scroll-mt-24">
          <h2 className="text-2xl md:text-3xl font-bold">
            Paso a paso: cómo llega la calculadora al monto
          </h2>
          <ol className="list-decimal ml-5 space-y-2 text-muted-foreground">
            <li>
              <strong className="text-foreground">Necesidad de los hijos.</strong> Suma el
              gasto propio de cada hijo (colegio, salud, alimentación, vestuario,
              movilización) y la cuota de los gastos comunes del hogar que les
              corresponde: arriendo o dividendo, luz, agua, gas e internet divididos por
              todas las personas que viven en él.
            </li>
            <li>
              <strong className="text-foreground">Proporción de ingresos.</strong> Divide
              el ingreso líquido de quien paga por la suma de los ingresos de ambos padres
              y aplica esa proporción a la necesidad total (art. 230 del Código Civil).
            </li>
            <li>
              <strong className="text-foreground">Cuidado personal (opcional).</strong> Si
              lo consideras un aporte, el valor que le asignes se descuenta de la parte en
              dinero del padre que cuida y la diferencia pasa a quien paga. La ley no fija
              ese porcentaje: lo pondera cada tribunal.
            </li>
            <li>
              <strong className="text-foreground">Mínimo del art. 3.</strong> Si el
              resultado queda bajo el mínimo presunto, se propone el mínimo.
            </li>
            <li>
              <strong className="text-foreground">Tope del art. 7.</strong> Si supera el
              50 % de los ingresos de quien paga, descontadas las otras pensiones que ya
              paga, se ajusta al tope.
            </li>
            <li>
              <strong className="text-foreground">Reparto por hijo.</strong> El monto se
              distribuye en proporción a la necesidad de cada hijo.
            </li>
          </ol>
          <p className="text-sm text-muted-foreground">
            Sin gastos ingresados, el resultado es el mínimo legal acotado por el tope. Para
            fundar una demanda o una propuesta de acuerdo, los gastos deben acreditarse con
            boletas, contratos de colegio o arriendo y cuentas: sin respaldo, el tribunal
            tiende a acercarse al mínimo.
          </p>
        </div>

        <div id="porcentaje-por-hijos" className="space-y-4 scroll-mt-24">
          <h2 className="text-2xl md:text-3xl font-bold">
            Porcentaje de pensión alimenticia por 1, 2 o 3 hijos
          </h2>
          <p className="text-muted-foreground leading-relaxed">
            El mínimo legal se mide sobre el ingreso mínimo mensual, hoy{" "}
            {formatoCLP(INGRESO_MINIMO)}: 40 % para un hijo y 30 % por cada hijo cuando son
            dos o más. Sobre ese piso el monto sube según las necesidades de los hijos y
            los ingresos de ambos padres, siempre con el límite del 50 % de las rentas de
            quien paga.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border border-border rounded-xl overflow-hidden">
              <caption className="sr-only">
                Mínimo legal de pensión de alimentos según número de hijos
              </caption>
              <thead className="bg-muted/50">
                <tr>
                  <th scope="col" className="text-left p-3 font-semibold">
                    Número de hijos
                  </th>
                  <th scope="col" className="text-left p-3 font-semibold">
                    Mínimo por hijo
                  </th>
                  <th scope="col" className="text-left p-3 font-semibold">
                    Mínimo total
                  </th>
                  <th scope="col" className="text-left p-3 font-semibold">
                    Ingreso necesario para cumplirlo completo
                  </th>
                </tr>
              </thead>
              <tbody>
                {[1, 2, 3, 4].map((hijos) => (
                  <tr key={hijos} className="border-t border-border">
                    <td className="p-3">
                      {hijos} {hijos === 1 ? "hijo" : "hijos"}
                    </td>
                    <td className="p-3 text-muted-foreground">
                      {formatoCLP(minimoLegal(hijos) / hijos)}{" "}
                      <span className="text-xs">
                        ({hijos === 1 ? "40" : "30"} % del ingreso mínimo)
                      </span>
                    </td>
                    <td className="p-3 font-medium">{formatoCLP(minimoLegal(hijos))}</td>
                    <td className="p-3 text-muted-foreground">
                      {formatoCLP(minimoLegal(hijos) / CONSTANTES.PCT_TOPE)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm text-muted-foreground">
            La última columna sale del tope: como la pensión no puede pasar del 50 % de los
            ingresos de quien paga, el mínimo solo cabe completo si esa persona gana al
            menos el doble. Si gana menos, el mínimo y el tope entran en conflicto: el
            tribunal decide, y puede rebajar el mínimo si se acredita que no hay medios
            para pagarlo.
          </p>

          <div className="space-y-4">
            <h3 className="text-xl font-semibold">
              Porcentaje de pensión alimenticia por 1 hijo
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              Por un hijo el mínimo legal es el 40 % de un ingreso mínimo mensual, hoy{" "}
              {formatoCLP(minimoLegal(1))}. Con un sueldo líquido de {formatoCLP(800000)} el
              tope del 50 % es {formatoCLP(topeDe(800000))}, así que el mínimo se aplica
              completo; sobre él, el monto depende de las necesidades del hijo.
            </p>
          </div>

          <div className="space-y-4">
            <h3 className="text-xl font-semibold">
              Porcentaje de pensión alimenticia por 2 hijos
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              Por dos hijos el mínimo es 30 % del ingreso mínimo por cada uno:{" "}
              {formatoCLP(minimoLegal(2) / 2)} cada uno y {formatoCLP(minimoLegal(2))} en
              total. Con un sueldo líquido de {formatoCLP(800000)} el tope es{" "}
              {formatoCLP(topeDe(800000))}, por lo que el mínimo cabe completo.
            </p>
          </div>

          <div className="space-y-4">
            <h3 className="text-xl font-semibold">
              Porcentaje de pensión alimenticia por 3 hijos
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              Por tres hijos el mínimo es 30 % por cada uno, es decir{" "}
              {formatoCLP(minimoLegal(3))} en total. Para que ese mínimo quepa bajo el tope
              se necesitan ingresos líquidos de al menos{" "}
              {formatoCLP(minimoLegal(3) / CONSTANTES.PCT_TOPE)}; con un sueldo de{" "}
              {formatoCLP(800000)} el tope es {formatoCLP(topeDe(800000))} y queda bajo el
              mínimo. Los gastos extraordinarios se fijan aparte.
            </p>
          </div>
        </div>

        <div id="segun-sueldo" className="space-y-4 scroll-mt-24">
          <h2 className="text-2xl md:text-3xl font-bold">
            Pensión de alimentos según sueldo: tabla 2026
          </h2>
          <p className="text-muted-foreground leading-relaxed">
            La tabla aplica el mismo cálculo que la calculadora de arriba cuando solo se
            conocen el sueldo y el número de hijos: el mínimo legal, nunca por sobre el
            tope del 50 % del sueldo. Es el piso: con los gastos reales de los hijos el
            monto puede ser mayor. Los valores son referenciales y se calculan sobre el
            sueldo líquido.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border border-border rounded-xl overflow-hidden">
              <caption className="sr-only">
                Pensión de alimentos referencial según sueldo mensual y número de hijos
              </caption>
              <thead className="bg-muted/50">
                <tr>
                  <th scope="col" className="text-left p-3 font-semibold">
                    Sueldo mensual
                  </th>
                  <th scope="col" className="text-left p-3 font-semibold">
                    Tope (50 %)
                  </th>
                  <th scope="col" className="text-left p-3 font-semibold">
                    1 hijo
                  </th>
                  <th scope="col" className="text-left p-3 font-semibold">
                    2 hijos
                  </th>
                  <th scope="col" className="text-left p-3 font-semibold">
                    3 hijos
                  </th>
                </tr>
              </thead>
              <tbody>
                {SUELDOS_TABLA.map((sueldo) => (
                  <tr key={sueldo} className="border-t border-border">
                    <th scope="row" className="text-left p-3 font-medium">
                      {formatoCLP(sueldo)}
                    </th>
                    <td className="p-3 text-muted-foreground">{formatoCLP(topeDe(sueldo))}</td>
                    {[1, 2, 3].map((hijos) => (
                      <td key={hijos} className="p-3 text-muted-foreground">
                        {formatoCLP(montoSoloMinimo(sueldo, hijos))}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm text-muted-foreground">
            Cuando el mínimo de la tabla es mayor que el tope, la celda muestra el tope: es
            el caso en que el mínimo legal ({formatoCLP(minimoLegal(1))} por un hijo,{" "}
            {formatoCLP(minimoLegal(2))} por dos) supera el 50 % del sueldo y el tribunal
            debe decidir. Si quien debe pagar no tiene trabajo formal, el tribunal igual
            puede fijar pensión estimando su capacidad económica; ese escenario está
            explicado en la{" "}
            <Link
              to="/guias/pension-de-alimentos"
              className="text-primary hover:underline"
            >
              guía de pensión de alimentos
            </Link>
            .
          </p>
        </div>

        <div id="bruto-o-liquido" className="space-y-4 scroll-mt-24">
          <h3 className="text-xl font-semibold">
            ¿La pensión se calcula sobre el sueldo bruto o el líquido?
          </h3>
          <p className="text-muted-foreground leading-relaxed">
            Sobre el líquido. El porcentaje se aplica a lo que la persona efectivamente
            recibe, descontadas las cotizaciones previsionales y de salud obligatorias, no
            sobre el sueldo bruto del contrato. Los descuentos voluntarios —un crédito de
            consumo, un ahorro previsional voluntario, una cuota social— no se restan: de
            lo contrario bastaría con endeudarse para bajar la pensión. Por eso esta
            calculadora pide los ingresos líquidos.
          </p>
        </div>

        <div id="que-ingresos" className="space-y-4 scroll-mt-24">
          <h3 className="text-xl font-semibold">Qué ingresos se consideran</h3>
          <p className="text-muted-foreground leading-relaxed">
            No solo el sueldo base. El tribunal evalúa la capacidad económica completa:
          </p>
          <ul className="list-disc ml-5 space-y-2 text-muted-foreground">
            <li>Sueldo líquido, gratificaciones, bonos y horas extra.</li>
            <li>Honorarios y trabajos a boleta.</li>
            <li>Rentas de arriendo, inversiones y utilidades de sociedades.</li>
            <li>
              Ingresos informales, que pueden acreditarse por movimientos bancarios,
              nivel de vida o prueba testimonial.
            </li>
          </ul>
        </div>

        <div className="space-y-4">
          <h3 className="text-xl font-semibold">Qué incluye la pensión de alimentos</h3>
          <p className="text-muted-foreground leading-relaxed">
            Cubre lo necesario para la subsistencia y el desarrollo del hijo o hija:
            alimentación, vestuario, salud, educación, vivienda y recreación básica. Los
            gastos extraordinarios —una cirugía, la matrícula anual, un tratamiento
            prolongado— no se entienden incluidos y suelen fijarse aparte, repartidos
            entre ambos padres. La{" "}
            <Link
              to="/guias/pension-de-alimentos"
              className="text-primary hover:underline"
            >
              guía de pensión de alimentos
            </Link>{" "}
            detalla qué se ha considerado gasto extraordinario en la práctica.
          </p>
        </div>

        <div className="space-y-4">
          <h3 className="text-xl font-semibold">Qué pasa si no se paga</h3>
          <p className="text-muted-foreground leading-relaxed">
            El incumplimiento se persigue pidiendo la liquidación de la deuda al tribunal.
            A partir de ahí operan el Registro Nacional de Deudores de Pensiones de
            Alimentos, la retención de remuneraciones y de la devolución de impuestos, y
            medidas de apremio como el arraigo, el arresto nocturno y la suspensión de la
            licencia de conducir. La{" "}
            <a
              href="https://www.bcn.cl/leychile/navegar?idLey=21389"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              Ley N° 21.389
            </a>{" "}
            reforzó estos mecanismos. El procedimiento de cobro, paso a paso, está en
            la{" "}
            <Link
              to="/guias/pension-de-alimentos"
              className="text-primary hover:underline"
            >
              guía de pensión de alimentos
            </Link>
            .
          </p>
        </div>

        <div className="space-y-4">
          <h3 className="text-xl font-semibold">Cómo se tramita, paso a paso</h3>
          <ol className="list-decimal ml-5 space-y-2 text-muted-foreground">
            <li>
              <strong className="text-foreground">Mediación previa obligatoria.</strong>{" "}
              Antes de demandar hay que pasar por un centro de mediación familiar.
            </li>
            <li>
              <strong className="text-foreground">Demanda ante el tribunal de familia</strong>{" "}
              del domicilio del alimentario, si la mediación fracasa.
            </li>
            <li>
              <strong className="text-foreground">Alimentos provisorios.</strong> El juez
              puede fijar un monto desde el inicio, mientras se tramita la causa.
            </li>
            <li>
              <strong className="text-foreground">Audiencia y prueba</strong> de ingresos y
              necesidades.
            </li>
            <li>
              <strong className="text-foreground">Sentencia</strong> que fija el monto
              definitivo y su forma de pago.
            </li>
          </ol>
          <p className="text-muted-foreground leading-relaxed">
            Cada etapa, con plazos y documentos, está desarrollada en la{" "}
            <Link
              to="/guias/pension-de-alimentos"
              className="text-primary hover:underline"
            >
              guía de pensión de alimentos en Chile
            </Link>
            .
          </p>
        </div>

        <div className="space-y-4">
          <h3 className="text-xl font-semibold">Se puede aumentar o rebajar después</h3>
          <p className="text-muted-foreground leading-relaxed">
            El monto no queda congelado. Puede revisarse cuando cambian las
            circunstancias: si aumentan las necesidades del hijo, si mejora la situación
            económica de quien paga o si esa persona pierde su trabajo. También requiere
            mediación previa y prueba documental del cambio.
          </p>
        </div>

        <div id="preguntas-frecuentes" className="space-y-4 scroll-mt-24">
          <h2 className="text-2xl md:text-3xl font-bold">
            Preguntas frecuentes sobre el cálculo de pensión
          </h2>
          <div className="space-y-4">
            {faqs.map((faq) => (
              <div
                key={faq.question}
                className="rounded-xl border border-border bg-card p-5"
              >
                <h3 className="font-semibold mb-2">{faq.question}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-muted/30 p-5 space-y-3">
          <p className="text-sm text-muted-foreground">
            Este cálculo es referencial. El tribunal puede fijar un monto distinto según
            el nivel de vida del hijo, los gastos de educación y salud, y la capacidad
            económica de ambos padres.
          </p>
          <p className="text-sm text-muted-foreground">
            Para el detalle legal completo, revisa la{" "}
            <Link to="/guias/pension-de-alimentos" className="text-primary underline">
              guía de pensión de alimentos
            </Link>
            . Si tu caso también involucra{" "}
            <Link to="/divorcio-en-chile" className="text-primary underline">
              divorcio
            </Link>
            ,{" "}
            <Link
              to="/guias/visitas-y-cuidado-personal"
              className="text-primary underline"
            >
              visitas y cuidado personal
            </Link>{" "}
            o{" "}
            <Link to="/guias/medidas-de-proteccion" className="text-primary underline">
              medidas de protección
            </Link>
            , tenemos guías para cada uno.
          </p>
        </div>
      </section>
      </article>

      {/* Visible siempre, no solo tras calcular: escondido tras el resultado casi
          nadie llegaba a verlo, y su cáscara estática es contenido indexable.
          Cuando ya hay cifra se le pasa como contexto para respuestas del caso. */}
      <AsistenteLegal
        tema="calculadora"
        montoCalculado={resultado ?? undefined}
        cantidadHijos={resultado !== null ? cantidadHijos : undefined}
        ingresoMensual={calculo ? calculo.ingresoAlimentante : undefined}
      />

      <div className="mt-4 text-center mb-8">
        <p className="mb-4 text-muted-foreground">
          ¿Quieres saber el monto exacto según tu caso?
        </p>

        <Button asChild size="lg">
          <a target="_blank" rel="noopener noreferrer" href={waLink("Hola, acabo de usar la calculadora de pensión y me gustaría una consulta profesional.")} onClick={() => registrarEvento("whatsapp_click", { origen: "cta_calculadora" })}>Consultar por mi caso</a>
        </Button>
      </div>

      {/* Modal de resultado con Wizard */}
      <ModalCalculadora
        open={showModal}
        onOpenChange={setShowModal}
        montoCalculado={resultado || 0}
        numeroHijos={cantidadHijos}
        onSubmit={handleWizardSubmit}
      />

      {/* Modal para pensionados sin ingreso extra */}
      <Dialog
        open={showPensionadoWarning}
        onOpenChange={setShowPensionadoWarning}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center">Caso Especial</DialogTitle>
          </DialogHeader>

          <div className="py-6">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center">
                <AlertCircle className="w-8 h-8 text-amber-600" />
              </div>
            </div>

            <p className="text-center text-muted-foreground mb-6">
              Cuando el demandado es pensionado y no tiene ingresos adicionales,
              el cálculo de pensión de alimentos requiere un análisis especial
              que debe ser revisado por un abogado, ya que existen
              consideraciones legales particulares.
            </p>

            <div className="space-y-4">
              <Button asChild className="w-full py-6" size="lg">
                <a
                  href={waLink("Hola, necesito consultar sobre pensión de alimentos para un caso donde el demandado es pensionado.")}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle className="w-5 h-5 mr-2" />
                  Consultar con un Abogado
                </a>
              </Button>

              <Button
                variant="outline"
                className="w-full"
                onClick={() => setShowPensionadoWarning(false)}
              >
                Volver a la calculadora
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Footer />
    </main>
  );
};

export default CalculadoraPension;
