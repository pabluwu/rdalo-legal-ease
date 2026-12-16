/**
 * Contacto centralizado de Acuérdalo. Cualquier número o correo que se muestre
 * o enlace en el sitio sale de aquí.
 */
type Abogado = {
  nombre: string;
  /** Título visible, sin especialidad: "Abogado" o "Abogada". */
  cargo: string;
  /** Sin teléfono, el contacto se muestra solo con correo y LinkedIn. */
  telefono?: string;
  wa?: string;
  email: string;
  linkedin: string;
  /** Ruta en /public, recorte 4:5 de 640×800. */
  foto: string;
  /** Recorte cuadrado de 112 px para la firma de las guías. */
  miniatura: string;
};

export const ABOGADOS: Abogado[] = [
  {
    nombre: "Miguel Reyes Rojas",
    cargo: "Abogado",
    telefono: "+56 9 8242 3082",
    wa: "56982423082",
    email: "miguelreyes@acuerdalo.cl",
    linkedin: "https://www.linkedin.com/in/miguel-reyes-abogado/",
    foto: "/equipo/miguel-reyes.jpg",
    miniatura: "/equipo/miguel-reyes-mini.jpg",
  },
  {
    nombre: "Michelle Álvarez Villalón",
    cargo: "Abogada",
    telefono: "+56 9 9775 7311",
    wa: "56997757311",
    email: "michellealvarez@acuerdalo.cl",
    linkedin: "https://www.linkedin.com/in/michelle-%C3%A1lvarez-7629202a2/",
    foto: "/equipo/michelle-alvarez.jpg",
    miniatura: "/equipo/michelle-alvarez-mini.jpg",
  },
  {
    nombre: "Daniella Carter Manterola",
    cargo: "Abogada",
    telefono: "+56 9 4049 3997",
    wa: "56940493997",
    email: "daniellacarter@acuerdalo.cl",
    linkedin: "https://www.linkedin.com/in/daniella-carter-manterola-52887743a/",
    foto: "/equipo/daniella-carter.jpg",
    miniatura: "/equipo/daniella-carter-mini.jpg",
  },
];

export const INSTAGRAM = "https://www.instagram.com/acuerdalo.cl/";

export const WHATSAPP_PRINCIPAL = ABOGADOS[1].wa!; // Michelle; cambiar aquí si se prefiere a Miguel

export const waLink = (texto?: string, numero: string = WHATSAPP_PRINCIPAL) =>
  `https://wa.me/${numero}${texto ? `?text=${encodeURIComponent(texto)}` : ""}`;

/** "+56 9 9775 7311" -> "tel:+56997757311" */
export const telLink = (telefono: string) => `tel:${telefono.replace(/\s/g, "")}`;
