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

// Guía con fecha de vencimiento: la ventana de la Ley 21.850 cierra el 15-04-2027.
// Después de esa fecha hay que reescribirla como guía de convenios TGR en general,
// sin cambiar la URL (por eso el slug no lleva año ni número de ley).

const faqs = [
  {
    id: "hasta-cuando",
    question: "¿Hasta cuándo se puede pedir la condonación de la TGR?",
    answer:
      "Hasta el 15 de abril de 2027 para deudas fiscales y territoriales. Es una ventana de 180 días corridos desde la publicación de la Ley 21.850 y la Tesorería la describe como sin prórroga. El convenio CAE Total tiene un plazo distinto: hasta el 15 de enero de 2027.",
  },
  {
    id: "capital",
    question: "¿La condonación perdona la deuda completa?",
    answer:
      "No. Se condonan intereses y multas, nunca el capital. El impuesto o la contribución adeudada se paga entero, al contado o en cuotas.",
  },
  {
    id: "empresa-grande",
    question: "¿Puede acogerse una empresa grande?",
    answer:
      "No. El beneficio es solo para personas naturales y para micro, pequeñas y medianas empresas según la Ley N° 20.416.",
  },
  {
    id: "cuota-atrasada",
    question: "¿Qué pasa si me atraso en una cuota del convenio?",
    answer:
      "El convenio caduca y se pierde la condonación: vuelven los intereses y multas originales. La Tesorería aplica la caducidad de forma automática el día 5 de cada mes.",
  },
  {
    id: "deuda-2026",
    question: "¿Sirve para impuestos que vencieron en 2026?",
    answer:
      "No. Solo entran deudas fiscales con vencimiento anterior al 31 de diciembre de 2025.",
  },
];

const faqJsonLd = buildFaqJsonLd(
  faqs.map((faq) => ({ question: faq.question, text: faq.answer })),
);

const articleJsonLd = buildArticleJsonLd({
  headline: "Condonación de deudas TGR: convenio o pago al contado hasta el 15 de abril de 2027",
  description:
    "Quién puede acogerse a la condonación de intereses y multas de la Tesorería por la Ley 21.850, cuánto se condona al contado o con convenio en 48 cuotas, y cómo postular.",
  path: "/guias/convenio-y-condonacion-tgr",
  datePublished: "2026-12-09",
  dateModified: "2026-12-09",
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: "Inicio", path: "/" },
  { name: "Guías", path: "/guias" },
  { name: "Condonación de deudas TGR", path: "/guias/convenio-y-condonacion-tgr" },
]);

const CondonacionTgr = () => {
  return (
    <main className="min-h-screen bg-background font-outfit">
      <Seo
        title="Condonación de deudas TGR 2027: convenio y plazos | Acuérdalo"
        description="Condonación de hasta 100% de intereses y 80% de multas en Tesorería (Ley 21.850). Quién califica, convenio en 48 cuotas y plazo al 15 de abril de 2027."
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
                  <BreadcrumbPage>Condonación de deudas TGR</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>

            <div className="space-y-4">
              <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">
                Guías legales · Tributario
              </p>
              <h1 className="text-4xl md:text-5xl font-bold text-foreground">
                Condonación de deudas TGR: convenio o pago al contado hasta el 15 de abril de 2027
              </h1>
              <p className="text-lg text-muted-foreground max-w-3xl">
                La Ley de Reconstrucción abrió una ventana para pagar deudas con la Tesorería
                sin la mayor parte de los intereses y multas. Qué deudas entran, cuánto se
                ahorra al contado o en cuotas, y qué errores hacen perder el beneficio.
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
                Qué es y hasta cuándo
              </a>
              <a className="text-primary hover:underline" href="#quien-puede">
                Quién puede acogerse
              </a>
              <a className="text-primary hover:underline" href="#contado-o-convenio">
                Contado o convenio
              </a>
              <a className="text-primary hover:underline" href="#ejemplo">
                Ejemplo de cálculo
              </a>
              <a className="text-primary hover:underline" href="#caducidad">
                Cómo se pierde el beneficio
              </a>
              <a className="text-primary hover:underline" href="#cae">
                Deudas del CAE
              </a>
              <a className="text-primary hover:underline" href="#como-postular">
                Cómo postular
              </a>
              <a className="text-primary hover:underline" href="#cobranza-judicial">
                Si ya hay cobranza judicial
              </a>
            </div>
          </div>
        </nav>

        <div className="max-w-5xl mx-auto px-6 py-12 grid gap-10 lg:grid-cols-[1fr_280px]">
          <article className="space-y-10">
            <section id="que-es" className="scroll-mt-24">
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                1. Qué es la condonación de la Ley de Reconstrucción y hasta cuándo rige
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                La{" "}
                <a
                  href="https://www.bcn.cl/leychile/navegar?idNorma=1229250"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline"
                >
                  Ley N° 21.850
                </a>
                , para la Reconstrucción Nacional y el Desarrollo Económico y Social, se publicó
                en el Diario Oficial el 17 de octubre de 2026. Entre otras medidas, autoriza a la
                Tesorería General de la República (TGR) a condonar intereses y multas de deudas
                fiscales y territoriales atrasadas.
              </p>
              <p className="text-muted-foreground leading-relaxed mt-4">
                El beneficio es transitorio: dura 180 días corridos desde la publicación, es
                decir, <strong className="text-foreground">hasta el 15 de abril de 2027</strong>.
                La propia Tesorería lo presenta como una ventana sin prórroga. Coincide con la
                Operación Renta, así que conviene no dejarlo para la última semana.
              </p>
            </section>

            <section id="quien-puede" className="scroll-mt-24">
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                2. Quién puede acogerse y qué deudas entran
              </h2>
              <ul className="list-disc list-outside ml-5 text-muted-foreground space-y-2">
                <li>
                  <strong className="text-foreground">Personas naturales</strong>, con o sin
                  actividad comercial.
                </li>
                <li>
                  <strong className="text-foreground">Micro, pequeñas y medianas empresas</strong>{" "}
                  según la{" "}
                  <a
                    href="https://www.bcn.cl/leychile/navegar?idLey=20416"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary underline"
                  >
                    Ley N° 20.416
                  </a>
                  . Las grandes empresas quedan fuera.
                </li>
                <li>
                  Deudas <strong className="text-foreground">fiscales</strong> (impuestos girados
                  por la TGR, como IVA o renta impagos) y{" "}
                  <strong className="text-foreground">territoriales</strong> (contribuciones de
                  bienes raíces).
                </li>
                <li>
                  Solo deudas con vencimiento <strong className="text-foreground">anterior al 31
                  de diciembre de 2025</strong>. Lo que venció en 2026 no entra.
                </li>
              </ul>
              <p className="text-muted-foreground leading-relaxed mt-4">
                La condonación alcanza a intereses y multas. El capital, es decir, el impuesto o
                la contribución que no se pagó, se paga completo.
              </p>
            </section>

            <section id="contado-o-convenio" className="scroll-mt-24">
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                3. Pago al contado o convenio en cuotas: cuánto se condona
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left border border-border rounded-xl">
                  <thead className="bg-muted/40 text-foreground">
                    <tr>
                      <th className="p-3 font-semibold">Modalidad</th>
                      <th className="p-3 font-semibold">Intereses</th>
                      <th className="p-3 font-semibold">Multas</th>
                      <th className="p-3 font-semibold">Condiciones</th>
                    </tr>
                  </thead>
                  <tbody className="text-muted-foreground">
                    <tr className="border-t border-border">
                      <td className="p-3 font-medium text-foreground">Pago al contado</td>
                      <td className="p-3 whitespace-nowrap">hasta 100 %</td>
                      <td className="p-3 whitespace-nowrap">hasta 80 %</td>
                      <td className="p-3">Un solo pago</td>
                    </tr>
                    <tr className="border-t border-border">
                      <td className="p-3 font-medium text-foreground">Convenio</td>
                      <td className="p-3 whitespace-nowrap">hasta 95 %</td>
                      <td className="p-3 whitespace-nowrap">hasta 75 %</td>
                      <td className="p-3">
                        Pie del 10 % de la deuda neta y saldo en hasta 48 cuotas mensuales
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-muted-foreground leading-relaxed mt-4">
                Cada contribuyente puede tener hasta tres convenios de este tipo, pero no
                simultáneos. Si tienes liquidez, el contado ahorra más; si no, el convenio
                permite ordenar la deuda a cuatro años sin perder casi nada de la rebaja.
              </p>
            </section>

            <section id="ejemplo" className="scroll-mt-24">
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                4. Ejemplo: cuánto se paga en cada caso
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Una persona debe $2.000.000 de impuesto, más $600.000 de intereses y $300.000 de
                multas: $2.900.000 en total.
              </p>
              <ul className="list-disc list-outside ml-5 text-muted-foreground space-y-2">
                <li>
                  <strong className="text-foreground">Al contado:</strong> paga el capital, cero
                  intereses y el 20 % de las multas. Total: $2.060.000.
                </li>
                <li>
                  <strong className="text-foreground">Con convenio:</strong> paga el capital, el
                  5 % de los intereses ($30.000) y el 25 % de las multas ($75.000). Total:
                  $2.105.000, con un pie de $200.000 y el resto en hasta 48 cuotas.
                </li>
              </ul>
              <p className="text-muted-foreground leading-relaxed mt-4">
                Es un ejemplo simplificado: la Tesorería aplica reajustes y el monto exacto lo
                informa al tramitar el convenio. La diferencia entre ambas opciones suele ser
                menor que el costo de quedarse fuera del beneficio.
              </p>
              {/* Pendiente: simulador propio de condonación (contado vs. convenio). Hoy no
                  existe; cuando esté, enlazarlo aquí y en el recuadro lateral. */}
            </section>

            <section id="caducidad" className="scroll-mt-24">
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                5. Cómo se pierde el beneficio
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Basta con atrasarse o pagar incompleta una sola cuota para que el convenio
                caduque. La Tesorería lo hace de forma automática el día 5 de cada mes y, en ese
                momento, la condonación se revoca: vuelven a cobrarse los intereses y multas
                originales sobre el saldo.
              </p>
              <p className="text-muted-foreground leading-relaxed mt-4">
                Antes de firmar, calcula la cuota con un margen realista. Un convenio a 48 meses
                que no se puede sostener termina costando más que uno a menos plazo.
              </p>
            </section>

            <section id="cae" className="scroll-mt-24">
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                6. Deudas del CAE: plazo distinto
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Para el Crédito con Aval del Estado, la Tesorería habilitó un convenio propio, el
                «CAE Total», en hasta 48 cuotas. Su plazo es más corto:{" "}
                <strong className="text-foreground">hasta el 15 de enero de 2027</strong>. No
                considera el comportamiento de pago anterior ni exige un límite de renta. Antes de
                pagar el pie, confirma con la Tesorería qué rebaja aplica a tu caso.
              </p>
            </section>

            <section id="como-postular" className="scroll-mt-24">
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                7. Cómo postular paso a paso
              </h2>
              <ol className="list-decimal list-outside ml-5 text-muted-foreground space-y-2">
                <li>
                  Entra a la sección{" "}
                  <a
                    href="https://tgr.gob.cl/ley-de-reconstruccion-alivio-financiero-y-regularizacion-de-deudas/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary underline"
                  >
                    Ley de Reconstrucción de la TGR
                  </a>
                  . El trámite es solo por internet.
                </li>
                <li>
                  Ingresa con ClaveÚnica si eres persona natural. Desde el 2 de diciembre de
                  2026 la Clave Tributaria del SII queda solo para empresas.
                </li>
                <li>
                  Elige convenio fiscal (impuestos) o territorial (contribuciones) y revisa qué
                  deudas aparecen a tu nombre y cuánto se condona.
                </li>
                <li>
                  Escoge contado o número de cuotas. El convenio se activa al pagar el pie, que
                  es la primera cuota.
                </li>
                <li>Guarda el comprobante y agenda el pago de cada cuota antes del día 5.</li>
              </ol>
              <p className="text-muted-foreground leading-relaxed mt-4">
                Si tienes 65 años o más y debes contribuciones de tu vivienda principal, mira
                también la exención que rige desde el 1 de enero de 2027: se solicita hasta el
                31 de diciembre de 2026 y exige no tener deudas de contribuciones, así que
                regularizar primero puede abrir esa puerta.
              </p>
            </section>

            <section id="cobranza-judicial" className="scroll-mt-24">
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                8. Si la deuda ya está en cobranza judicial o con embargo
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                La Tesorería cobra sus deudas con un procedimiento ejecutivo propio, que puede
                terminar en embargo y remate de bienes. Si tu deuda ya está en esa etapa,
                revisa en el portal de la TGR si aparece habilitada para el convenio y, si no aparece,
                no la des por perdida: la TGR tiene además una vía de condonación excepcional
                que se solicita por separado.
              </p>
              <p className="text-muted-foreground leading-relaxed mt-4">
                Es el caso en que más conviene asesorarse: hay que revisar si parte de la deuda
                está prescrita, si los giros son correctos y qué bienes son inembargables antes
                de comprometer un pago.
              </p>
            </section>

            <section id="faq" className="scroll-mt-24">
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                Preguntas frecuentes sobre la condonación TGR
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
                <li>Plazo: 15 de abril de 2027 (CAE: 15 de enero).</li>
                <li>Personas naturales y mipymes, deudas vencidas antes de 2026.</li>
                <li>Contado: hasta 100 % de intereses y 80 % de multas.</li>
                <li>Convenio: pie 10 %, 48 cuotas, hasta 95 % y 75 %.</li>
                <li>Una cuota atrasada hace caer la condonación.</li>
              </ul>
            </div>
            <div className="rounded-2xl border border-border bg-muted/40 p-6">
              <h2 className="text-base font-semibold text-foreground mb-3">
                ¿Tienes cobranza o embargo?
              </h2>
              <p className="text-sm text-muted-foreground mb-4">
                Revisamos tu deuda con la Tesorería y te decimos qué opción conviene antes de
                que cierre el plazo.
              </p>
              <a
                href={waLink("Hola, necesito orientación sobre una deuda con la TGR")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                Consulta legal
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

export default CondonacionTgr;
