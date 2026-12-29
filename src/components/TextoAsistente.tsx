import { Fragment, type ReactNode } from "react";

/**
 * Pinta el Markdown básico que devuelve el asistente: párrafos, títulos, listas,
 * negrita y cursiva. Genera nodos de React, nunca HTML, así que el texto del
 * modelo no puede inyectar nada.
 */

const enLinea = (texto: string): ReactNode[] =>
  texto.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g).map((parte, i) => {
    if (/^\*\*[^*]+\*\*$/.test(parte)) {
      return (
        <strong key={i} className="font-semibold">
          {parte.slice(2, -2)}
        </strong>
      );
    }
    if (/^\*[^*]+\*$/.test(parte)) return <em key={i}>{parte.slice(1, -1)}</em>;
    // La respuesta llega por fragmentos: una negrita aún sin cerrar no muestra sus asteriscos.
    return <Fragment key={i}>{parte.replace(/\*\*/g, "")}</Fragment>;
  });

type Bloque =
  | { tipo: "parrafo" | "titulo"; texto: string }
  | { tipo: "vinetas" | "numeros"; items: string[]; inicio: number };

const separar = (texto: string): Bloque[] => {
  const bloques: Bloque[] = [];
  let cortado = true;

  for (const linea of texto.split("\n")) {
    const limpia = linea.trim();
    const ultimo = bloques[bloques.length - 1];
    if (!limpia) {
      cortado = true;
      continue;
    }

    const titulo = limpia.match(/^#{1,6}\s+(.+)$/);
    const vineta = limpia.match(/^[*\-•]\s+(.+)$/);
    const numero = limpia.match(/^(\d+)[.)]\s+(.+)$/);

    if (titulo) {
      bloques.push({ tipo: "titulo", texto: titulo[1] });
    } else if (vineta || numero) {
      const tipo = vineta ? "vinetas" : "numeros";
      const item = vineta ? vineta[1] : numero![2];
      // Una línea en blanco entre ítems no parte la lista.
      if (ultimo?.tipo === tipo) ultimo.items.push(item);
      else bloques.push({ tipo, items: [item], inicio: numero ? Number(numero[1]) : 1 });
    } else if (!cortado && ultimo?.tipo === "parrafo") {
      ultimo.texto += ` ${limpia}`;
    } else {
      bloques.push({ tipo: "parrafo", texto: limpia });
    }
    cortado = false;
  }
  return bloques;
};

const TextoAsistente = ({ texto }: { texto: string }) => (
  <div className="space-y-3">
    {separar(texto).map((b, i) => {
      if ("texto" in b) {
        return (
          <p key={i} className={b.tipo === "titulo" ? "font-semibold" : undefined}>
            {enLinea(b.texto)}
          </p>
        );
      }

      const items = b.items.map((item, j) => <li key={j}>{enLinea(item)}</li>);
      return b.tipo === "vinetas" ? (
        <ul key={i} className="list-disc space-y-1.5 pl-5">
          {items}
        </ul>
      ) : (
        <ol key={i} start={b.inicio} className="list-decimal space-y-1.5 pl-5">
          {items}
        </ol>
      );
    })}
  </div>
);

export default TextoAsistente;
