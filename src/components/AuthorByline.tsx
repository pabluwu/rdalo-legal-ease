import { Link } from "react-router-dom";
import { ABOGADOS } from "@/lib/contacto";

/** Quién firma la guía. Debe coincidir con el `author` de su `Article` JSON-LD. */
export type Autor = "michelle" | "miguel" | "daniella";

const FIRMAS: Record<Autor, (typeof ABOGADOS)[number]> = {
  miguel: ABOGADOS[0],
  michelle: ABOGADOS[1],
  daniella: ABOGADOS[2],
};

type AuthorBylineProps = {
  updatedAt: string;
  autor?: Autor;
};

const AuthorByline = ({ updatedAt, autor = "michelle" }: AuthorBylineProps) => {
  const firma = FIRMAS[autor];
  return (
    <div className="flex items-center gap-3 text-sm text-muted-foreground">
      <img
        src={firma.miniatura}
        alt={firma.nombre}
        width={56}
        height={56}
        className="h-14 w-14 rounded-full object-cover shrink-0"
      />
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span>
          Escrito por{" "}
          <Link to="/quienes-somos" className="text-primary hover:underline font-medium">
            {firma.nombre}
          </Link>
          , {firma.cargo} (Universidad Andrés Bello)
        </span>
        <span aria-hidden="true">·</span>
        <span>Actualizado el {updatedAt}</span>
      </div>
    </div>
  );
};

export default AuthorByline;
