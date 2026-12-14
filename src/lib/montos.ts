/**
 * Convierte lo que escribe la persona a un monto en pesos. En Chile el punto es
 * separador de miles ("800.000") y la coma el decimal ("800,5"). `parseFloat`
 * sobre "800.000" daba 800 y el calculo caia en silencio al minimo legal.
 * Devuelve NaN si no hay ningun digito.
 */
export const parseMontoCLP = (texto: string): number => {
  const limpio = texto.replace(/[^\d,]/g, "");
  if (!/\d/.test(limpio)) return NaN;
  return parseFloat(limpio.replace(",", "."));
};

/** Como `parseMontoCLP`, pero un campo vacio o sin digitos vale 0. */
export const montoOCero = (texto: string): number => {
  const monto = parseMontoCLP(texto);
  return Number.isFinite(monto) ? monto : 0;
};

/** Muestra el monto con puntos de miles mientras se escribe ("800000" -> "800.000"). */
export const formatearMiles = (texto: string): string => {
  const soloDigitos = texto.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
  return soloDigitos.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export const formatoCLP = (valor: number): string =>
  new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    minimumFractionDigits: 0,
  }).format(Math.round(valor));

/** Porcentaje con 2 decimales y coma: 0.6316 -> "63,16 %". */
export const formatoPorcentaje = (fraccion: number): string =>
  `${(fraccion * 100).toLocaleString("es-CL", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} %`;
