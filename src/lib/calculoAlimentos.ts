/**
 * Calculo de pension de alimentos. Implementa "Especificacion calculadora de
 * alimentos" (abogados de Acuerdalo, diciembre de 2026), que ordena los limites
 * de la Ley 14.908 (art. 3: minimo presunto; art. 7: tope del 50% de las rentas)
 * y el reparto de necesidades entre ambos padres (art. 230 del Codigo Civil).
 *
 * Es una funcion pura, sin React: la prueban los casos AL-01 a AL-04 de la
 * especificacion en `scripts/test-calculo-alimentos.mjs`.
 *
 * Se calcula con decimales y se redondea solo al mostrar.
 */

/**
 * Constantes que cambian por ley. IMR es la unica que se actualiza, normalmente
 * una vez al ano: cambiarla aqui actualiza toda la pagina (calculo, textos,
 * tablas y JSON-LD).
 */
export const CONSTANTES = {
  /** Ingreso minimo remuneracional (18 a 65 anos), en pesos. Ley 21.830, vigente desde el 1 de mayo de 2026. */
  IMR: 553553,
  /** Porcentaje minimo del IMR cuando hay un solo alimentario. */
  PCT_MIN_1: 0.4,
  /** Porcentaje minimo del IMR por cada alimentario cuando son dos o mas. */
  PCT_MIN_2: 0.3,
  /** Maximo de los ingresos del alimentante (art. 7 de la Ley 14.908). */
  PCT_TOPE: 0.5,
} as const;

export const MAX_ALIMENTARIOS = 10;

export type EntradaAlimentos = {
  /** Ingreso liquido mensual del alimentante. */
  A: number;
  /** Otras pensiones que ya paga el alimentante. */
  OTRAS: number;
  /** Ingreso liquido mensual del otro progenitor. */
  B: number;
  /** Numero de alimentarios (1 a 10). */
  n: number;
  /** Gasto mensual propio de cada hijo; se usan los primeros n. */
  G: number[];
  /** Gastos comunes del hogar (arriendo o dividendo, luz, agua, gas, internet). */
  HOGAR: number;
  /** Adultos que viven en ese hogar (minimo 1). */
  ADULTOS: number;
  /** Considerar el cuidado personal como aporte. */
  CUID: boolean;
  /** Valor del cuidado, como % de la necesidad total (0 a 100). */
  PC: number;
  /** Valor mensual de la UTM; solo para mostrar el resultado en UTM. */
  UTM?: number;
  /** Ingreso minimo a usar; por defecto CONSTANTES.IMR. */
  IMR?: number;
};

/** A1 a A4 de la especificacion. */
export type CodigoAlerta = "A1" | "A2" | "A3" | "A4";

export type ResultadoAlimentos = {
  PROPIOS: number;
  /** Gasto comun por persona del hogar. */
  CUOTA_P: number;
  /** Necesidad de cada hijo: su gasto propio mas la cuota de gastos comunes. */
  NEC: number[];
  /** Necesidad total. */
  N: number;
  /** Proporcion de ingresos del alimentante, 0 a 1. */
  pA: number;
  /** Proporcion del alimentante tras valorar el cuidado personal, 0 a 1. */
  propA: number;
  /** Aporte del alimentante segun necesidades. */
  CARGA: number;
  MINIMO: number;
  /** Minimo presunto por cada hijo: IMR x pctMin. */
  MINIMO_POR_HIJO: number;
  TOPE: number;
  SUGERIDO: number;
  /** Reparto del sugerido por hijo, en proporcion a su necesidad. */
  POR_HIJO: number[];
  SUGERIDO_UTM: number | null;
  /** SUGERIDO / A, 0 a 1. Null si A = 0. */
  PCT_INGRESO: number | null;
  PROMEDIO: number;
  alertas: CodigoAlerta[];
};

export const MENSAJES_ALERTA: Record<CodigoAlerta, string> = {
  A1: "El aporte según necesidades queda bajo el mínimo legal; se propone el mínimo.",
  A2: "El monto supera el 50 % de los ingresos disponibles; se ajusta al tope.",
  A3: "El mínimo legal es mayor que el tope del 50 %. El tribunal decidirá; puede rebajarse el mínimo si se acredita falta de medios.",
  A4: "Ingresa el ingreso del alimentante para calcular.",
};

const noNegativo = (valor: number) =>
  Number.isFinite(valor) && valor > 0 ? valor : 0;

/** Numero de alimentarios dentro del rango permitido (1 a 10). */
export const normalizarAlimentarios = (n: number) =>
  Math.min(Math.max(Math.trunc(Number.isFinite(n) ? n : 1) || 1, 1), MAX_ALIMENTARIOS);

/** Porcentaje minimo del IMR por hijo segun el numero de alimentarios. */
export const porcentajeMinimo = (n: number) =>
  n === 1 ? CONSTANTES.PCT_MIN_1 : CONSTANTES.PCT_MIN_2;

/** Minimo presunto total (art. 3) para n alimentarios. */
export const minimoLegal = (n: number, imr: number = CONSTANTES.IMR) =>
  imr * porcentajeMinimo(n) * n;

export function calcularAlimentos(entrada: EntradaAlimentos): ResultadoAlimentos {
  const imr = entrada.IMR ?? CONSTANTES.IMR;
  const n = normalizarAlimentarios(entrada.n);
  const A = noNegativo(entrada.A);
  const B = noNegativo(entrada.B);
  const OTRAS = noNegativo(entrada.OTRAS);
  const HOGAR = noNegativo(entrada.HOGAR);
  const ADULTOS = Math.max(Math.trunc(noNegativo(entrada.ADULTOS)) || 1, 1);
  const PC = Math.min(noNegativo(entrada.PC), 100);
  const G = Array.from({ length: n }, (_, k) => noNegativo(entrada.G[k] ?? 0));

  // 1. Necesidad
  const PROPIOS = G.reduce((suma, g) => suma + g, 0);
  const CUOTA_P = HOGAR / (n + ADULTOS);
  const NEC = G.map((g) => g + CUOTA_P);
  const N = PROPIOS + CUOTA_P * n;

  // 2. Proporcion de ingresos
  const pA = A + B > 0 ? A / (A + B) : 1;
  let propA = pA;

  // 3. Cuidado personal (opcional): se descuenta de la parte en dinero del otro
  // progenitor y la diferencia se traslada al alimentante.
  if (entrada.CUID && N > 0) {
    const restoB = Math.max(0, N * (1 - pA) - (N * PC) / 100);
    propA = (N - restoB) / N;
  }
  const CARGA = N * propA;

  // 4. Limites
  const MINIMO_POR_HIJO = imr * porcentajeMinimo(n);
  const MINIMO = MINIMO_POR_HIJO * n;
  const TOPE = Math.max(0, A * CONSTANTES.PCT_TOPE - OTRAS);

  // 5. Resultado
  let SUGERIDO = Math.max(CARGA, MINIMO);
  const superaTope = SUGERIDO > TOPE;
  if (superaTope) SUGERIDO = TOPE;

  // 6. Reparto por hijo
  const POR_HIJO = NEC.map((nec) => (N > 0 ? (SUGERIDO * nec) / N : SUGERIDO / n));

  // 7. Conversion opcional
  const SUGERIDO_UTM =
    entrada.UTM && entrada.UTM > 0 ? SUGERIDO / entrada.UTM : null;

  const alertas: CodigoAlerta[] = [];
  if (A === 0) {
    alertas.push("A4");
  } else {
    if (CARGA < MINIMO) alertas.push("A1");
    if (superaTope) alertas.push("A2");
    if (MINIMO > TOPE) alertas.push("A3");
  }

  return {
    PROPIOS,
    CUOTA_P,
    NEC,
    N,
    pA,
    propA,
    CARGA,
    MINIMO,
    MINIMO_POR_HIJO,
    TOPE,
    SUGERIDO,
    POR_HIJO,
    SUGERIDO_UTM,
    PCT_INGRESO: A > 0 ? SUGERIDO / A : null,
    PROMEDIO: SUGERIDO / n,
    alertas,
  };
}
