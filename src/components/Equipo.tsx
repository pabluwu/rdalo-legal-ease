import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { ABOGADOS } from "@/lib/contacto";

const Equipo = () => {
  return (
    <section id="equipo" className="py-20 px-6">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-foreground">
            Nuestro equipo
          </h2>
          <p className="text-lg text-muted-foreground font-light max-w-2xl mx-auto">
            Abogados de la Universidad Andrés Bello. Son quienes leen tu caso y te responden.
          </p>
        </motion.div>

        <div className="grid gap-8 sm:grid-cols-3 max-w-4xl mx-auto">
          {ABOGADOS.map((abogado, index) => (
            <motion.div
              key={abogado.email}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="text-center"
            >
              <img
                src={abogado.foto}
                alt={`${abogado.nombre}, ${abogado.cargo.toLowerCase()} de Acuérdalo`}
                width={640}
                height={800}
                loading="lazy"
                decoding="async"
                className="w-full max-w-[240px] mx-auto aspect-[4/5] h-auto rounded-2xl object-cover shadow-soft"
              />
              <p className="mt-4 text-lg font-semibold text-foreground">{abogado.nombre}</p>
              <p className="text-sm text-muted-foreground">{abogado.cargo}</p>
            </motion.div>
          ))}
        </div>

        <div className="text-center mt-10">
          <Link
            to="/quienes-somos"
            className="inline-flex items-center gap-2 text-primary font-medium hover:underline"
          >
            Conoce más sobre nosotros
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Equipo;
