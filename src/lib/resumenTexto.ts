/** Línea "Etiqueta: valor" para armar el texto de "Copiar resumen". */
export const filaResumen = (etiqueta: string, valor: string | number): string =>
  `${etiqueta}: ${valor}`;

/** Copia al portapapeles. Devuelve false si el navegador lo bloquea. */
export async function copiarAlPortapapeles(texto: string): Promise<boolean> {
  try {
    if (typeof navigator === "undefined" || !navigator.clipboard) return false;
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    return false;
  }
}
