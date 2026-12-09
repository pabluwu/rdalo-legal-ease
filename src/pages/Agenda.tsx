import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AgendaCita from "@/components/AgendaCita";
import Seo from "@/seo/Seo";
import { buildBreadcrumbJsonLd } from "@/seo/breadcrumbJsonLd";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: "Inicio", path: "/" },
  { name: "Agenda tu hora", path: "/agenda" },
]);

const Agenda = () => {
  return (
    <main className="min-h-screen bg-background font-outfit">
      <Seo
        title="Agenda tu hora | Acuérdalo"
        description="Agenda en línea una consulta legal de 30 minutos con Acuérdalo, estudio jurídico online en Chile. Elige día y hora, por videollamada o teléfono."
        jsonLd={breadcrumbJsonLd}
      />
      <Navbar />
      <div className="pt-16">
        <header className="bg-gradient-to-b from-primary/5 to-background">
          <div className="max-w-6xl mx-auto px-6 py-12">
            <Breadcrumb className="mb-6">
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link to="/">Inicio</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>Agenda tu hora</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground">Agenda tu hora</h1>
            <p className="text-lg text-muted-foreground max-w-3xl mt-4">
              Consulta legal de 30 minutos por videollamada o teléfono, por $20.000. Elige un día y una hora
              disponibles, déjanos tus datos y te contactaremos para confirmar.
            </p>
          </div>
        </header>

        <section className="max-w-6xl mx-auto px-6 pb-20">
          <AgendaCita />
        </section>
        <Footer />
      </div>
    </main>
  );
};

export default Agenda;
