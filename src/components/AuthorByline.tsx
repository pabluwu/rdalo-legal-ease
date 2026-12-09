import { Link } from "react-router-dom";

/** Quién firma la guía. Debe coincidir con el `author` de su `Article` JSON-LD. */
export type Autor = "michelle" | "miguel";

const FIRMAS: Record<Autor, { nombre: string; cargo: string }> = {
  michelle: {
    nombre: "Michelle Alvarez Villalón",
    cargo: "Abogada de Familia (Universidad Andrés Bello)",
  },
  miguel: {
    nombre: "Miguel Reyes Rojas",
    cargo: "Abogado (Universidad Andrés Bello)",
  },
};

type AuthorBylineProps = {
  updatedAt: string;
  autor?: Autor;
  /** Reemplaza el cargo por defecto, p. ej. en guías fuera de la especialidad del autor. */
  cargo?: string;
};

const AuthorByline = ({ updatedAt, autor = "michelle", cargo }: AuthorBylineProps) => (
  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
    <span>
      Escrito por{" "}
      <Link to="/quienes-somos" className="text-primary hover:underline font-medium">
        {FIRMAS[autor].nombre}
      </Link>
      , {cargo ?? FIRMAS[autor].cargo}
    </span>
    <span aria-hidden="true">·</span>
    <span>Actualizado el {updatedAt}</span>
  </div>
);

export default AuthorByline;
