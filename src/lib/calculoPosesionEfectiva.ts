/**
 * Calculo del costo de una posesion efectiva (Chile). Implementa
 * "Especificacion calculadora de posesion efectiva" (abogados de Acuerdalo,
 * diciembre de 2026): derecho del Registro Civil, derechos del Conservador de
 * Bienes Raices, gastos del usuario e impuesto a la herencia por asignatario.
 *
 * Es una funcion pura, sin React: la prueban los casos PE-01 a PE-04 de la
 * especificacion en `scripts/test-calculo-posesion.mjs`.
 *
 * Se calcula con decimales y se redondea solo al mostrar (pesos al entero,
 * UTA y UTM con 2 decimales, cuotas en % con 2 decimales).
 */

/**
 * Constantes editables. UTM y UTA cambian cada mes: el frontend las trae de una
 * API y las pasa por la entrada; estos valores son el respaldo.
 */
export const CONSTANTES = {
  /** UTM del mes de pago (noviembre de 2026), en pesos. */
  UTM: 72440,
  /** UTA del mes del fallecimiento (noviembre de 2026; UTM x 12), en pesos. */
  UTA: 869280,
  /** Limites de los tramos de la masa de bienes, en UTA: hasta 15 y hasta 45. */
  RC_TRAMO: [15, 45],
  /** Derecho del Registro Civil por tramo (1, 2, 3), en UTM. Solo intestadas. */
  RC_DERECHO: [0, 1.6, 2.5],
  /** Inscripcion de la posesion efectiva, por cada Conservador. */
  CBR_FIJO_PE: 2000,
  /** Inscripcion especial de herencia, por inmueble. */
  CBR_FIJO_IEH: 2000,
  /** Inscripcion del testamento, por cada Conservador (solo testadas). */
  CBR_FIJO_TEST: 2500,
  /** Recargo sobre el avaluo en Conservadores con recargo alto (2 por mil). */
  CBR_POR_MIL_ALTO: 0.002,
  /** Recargo sobre el avaluo en los demas Conservadores (3 por mil). */
  CBR_POR_MIL_BASE: 0.003,
  /** Tope del avaluo sobre el que se calcula el recargo. */
  CBR_TOPE_BASE: 128_000_000,
  /** Bajo este avaluo solo se cobra el derecho fijo. */
  CBR_MIN_RECARGO: 320_000,
  /** Factor de los derechos del Conservador por tramo (rebaja 100 % / 50 % / 0 %). */
  CBR_FACTOR: [0, 0.5, 1],
  /** Tabla del impuesto (4.6): desde y hasta en UTM, tasa y rebaja en UTM. */
  TABLA_IMPUESTO: [
    { desde: 0, hasta: 960, tasa: 0.01, rebaja: 0 },
    { desde: 960, hasta: 1920, tasa: 0.025, rebaja: 14.4 },
    { desde: 1920, hasta: 3840, tasa: 0.05, rebaja: 62.4 },
    { desde: 3840, hasta: 5760, tasa: 0.075, rebaja: 158.4 },
    { desde: 5760, hasta: 7680, tasa: 0.1, rebaja: 302.4 },
    { desde: 7680, hasta: 9600, tasa: 0.15, rebaja: 686.4 },
    { desde: 9600, hasta: 14400, tasa: 0.2, rebaja: 1166.4 },
    { desde: 14400, hasta: Infinity, tasa: 0.25, rebaja: 1886.4 },
  ],
  /** Exencion por asignatario, en UTM. */
  EXENCION: { directo: 600, colateral: 60, otro: 0 },
  /** Recargo del impuesto por asignatario (0, 20 %, 40 %). */
  RECARGO_IMP: { directo: 0, colateral: 0.2, otro: 0.4 },
} as const;

/** Conservadores donde el recargo es de 2 por mil (en los demas, 3 por mil). */
export const CBR_RECARGO_ALTO = [
  "Santiago",
  "Valparaíso",
  "Viña del Mar",
  "San Miguel",
] as const;

export type TipoSucesion = "intestada" | "testada";
export type TipoBien = "inmueble" | "vehiculo" | "cuenta" | "otro";
export type Parentesco = "directo" | "colateral" | "otro";
/** 1: hijos (con o sin conyuge); 2: conyuge o ascendientes; manual: ASIG. */
export type Orden = 1 | 2 | "manual";

export type Bien = {
  nombre?: string;
  tipo: TipoBien;
  /** Avaluo fiscal (inmuebles), tasacion fiscal (vehiculos) o saldo/valor. */
  valor: number;
  /** Pertenece a la sociedad conyugal; cuenta el 50 %. */
  social?: boolean;
  /** Conservador donde esta inscrito (solo inmuebles). */
  cbr?: string;
};

export type Asignatario = {
  nombre: string;
  /** Porcentaje de la herencia, 0 a 100. */
  porcentaje: number;
  parentesco: Parentesco;
};

export type EntradaPosesion = {
  tipo: TipoSucesion;
  bienes: Bien[];
  DEUDAS?: number;
  /** Gastos de ultima enfermedad y funeral adeudados. */
  GASTOS?: number;
  /** Honorarios de abogado. */
  HONOR?: number;
  /** Publicaciones y gastos judiciales. */
  PUBLIC?: number;
  OTROS?: number;
  /** Intestada: orden de herederos; por defecto "manual" si hay asignatarios. */
  orden?: Orden;
  nHijos?: number;
  conyuge?: boolean;
  ascendientes?: boolean;
  /** Asignatarios en modo manual o testada. */
  asignatarios?: Asignatario[];
  /** UTM del mes de pago; por defecto CONSTANTES.UTM. */
  UTM?: number;
  /** UTA del mes del fallecimiento; por defecto CONSTANTES.UTA. */
  UTA?: number;
};

/** P1 a P7 de la especificacion. */
export type CodigoAlerta = "P1" | "P2" | "P3" | "P4" | "P5" | "P6" | "P7";

export type ResultadoAsignatario = {
  nombre: string;
  parentesco: Parentesco;
  /** Cuota, 0 a 1. */
  cuota: number;
  VALOR: number;
  VALOR_UTM: number;
  /** Exencion aplicada, en UTM. */
  EXENCION: number;
  /** Monto liquido sujeto a impuesto, en UTM. */
  LIQ: number;
  /** Tasa del tramo (0 si no hay base). */
  tasa: number;
  /** Recargo por parentesco, 0 a 1. */
  recargo: number;
  IMP_UTM: number;
  IMP: number;
};

export type ResultadoPosesion = {
  UTM: number;
  UTA: number;
  MASA: number;
  MASA_UTA: number;
  /** 1, 2 o 3. */
  TRAMO: 1 | 2 | 3;
  RC: number;
  /** Cantidad de Conservadores distintos. */
  N_CBR: number;
  PE_CBR: number;
  TEST_CBR: number;
  IEH: number;
  /** Factor de rebaja de los derechos del Conservador (0, 0.5 o 1). */
  factor: number;
  CBR: number;
  OTROS_G: number;
  COSTOS: number;
  LIQUIDO: number;
  asignatarios: ResultadoAsignatario[];
  /** Suma de los porcentajes de los asignatarios. */
  SUMA_PCT: number;
  IMPUESTO_TOTAL: number;
  TOTAL: number;
  alertas: CodigoAlerta[];
};

export const MENSAJES_ALERTA: Record<CodigoAlerta, string> = {
  P1: "La posesión efectiva se tramita en tribunal con abogado; no se cobra el derecho del Registro Civil.",
  P2: "Masa hasta 15 UTA: el Registro Civil y el Conservador no cobran.",
  P3: "Masa entre 15 y 45 UTA: el Conservador cobra el 50 %.",
  P4: "Los porcentajes de los asignatarios deben sumar 100 %.",
  P5: "El impuesto se declara y paga ante el SII; ingresa la UTA del mes del fallecimiento.",
  P6: "El recargo del Conservador se calcula con el tope de $128.000.000.",
  P7: "Cifras referenciales: no incluyen copias, certificados ni cobros propios de cada Conservador o notaría.",
};

const noNegativo = (valor: number | undefined) =>
  valor !== undefined && Number.isFinite(valor) && valor > 0 ? valor : 0;

const normalizarTexto = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim()
    .toLowerCase();

/** Conservador con recargo de 2 por mil (sin distinguir tildes ni mayusculas). */
export const tieneRecargoAlto = (cbr: string | undefined) =>
  !!cbr && CBR_RECARGO_ALTO.some((c) => normalizarTexto(c) === normalizarTexto(cbr));

export type CuotasIntestada = {
  orden: 1 | 2;
  nHijos?: number;
  conyuge?: boolean;
  ascendientes?: boolean;
};

/**
 * Cuotas automaticas de la sucesion intestada (seccion 3). Todos los
 * asignatarios son de parentesco directo. Devuelve cuotas entre 0 y 1.
 */
export function cuotasIntestada(entrada: CuotasIntestada): Asignatario[] {
  const directo: Parentesco = "directo";
  const asig = (nombre: string, cuota: number): Asignatario => ({
    nombre,
    porcentaje: cuota * 100,
    parentesco: directo,
  });

  if (entrada.orden === 1) {
    const N = Math.max(Math.trunc(noNegativo(entrada.nHijos)) || 1, 1);
    const lista: Asignatario[] = [];
    let cuotaHijo = 1 / N;
    if (entrada.conyuge) {
      const cuotaConyuge = N === 1 ? 1 / 2 : Math.max(2 / (N + 2), 1 / 4);
      lista.push(asig("Cónyuge", cuotaConyuge));
      cuotaHijo = (1 - cuotaConyuge) / N;
    }
    for (let k = 1; k <= N; k++) {
      lista.push(asig(N === 1 ? "Hijo" : `Hijo ${k}`, cuotaHijo));
    }
    return lista;
  }

  // Orden 2
  if (entrada.conyuge && entrada.ascendientes) {
    return [asig("Cónyuge", 2 / 3), asig("Ascendientes", 1 / 3)];
  }
  if (entrada.conyuge) return [asig("Cónyuge", 1)];
  if (entrada.ascendientes) return [asig("Ascendientes", 1)];
  return [];
}

export function calcularPosesionEfectiva(
  entrada: EntradaPosesion,
): ResultadoPosesion {
  const UTM = entrada.UTM && entrada.UTM > 0 ? entrada.UTM : CONSTANTES.UTM;
  const UTA = entrada.UTA && entrada.UTA > 0 ? entrada.UTA : CONSTANTES.UTA;
  const testada = entrada.tipo === "testada";
  const aporteBien = (b: Bien) => noNegativo(b.valor) * (b.social ? 0.5 : 1);

  // 4.1 Masa de bienes
  const MASA = entrada.bienes.reduce((s, b) => s + aporteBien(b), 0);
  const MASA_UTA = MASA / UTA;
  const TRAMO: 1 | 2 | 3 =
    MASA_UTA <= CONSTANTES.RC_TRAMO[0]
      ? 1
      : MASA_UTA <= CONSTANTES.RC_TRAMO[1]
        ? 2
        : 3;

  // 4.2 Registro Civil
  const RC = testada ? 0 : CONSTANTES.RC_DERECHO[TRAMO - 1] * UTM;

  // 4.3 Conservador de Bienes Raices
  const inmuebles = entrada.bienes.filter((b) => b.tipo === "inmueble");
  const N_CBR = new Set(inmuebles.map((b) => normalizarTexto(b.cbr ?? ""))).size;
  const PE_CBR = CONSTANTES.CBR_FIJO_PE * N_CBR;
  const TEST_CBR = testada ? CONSTANTES.CBR_FIJO_TEST * N_CBR : 0;
  let IEH = 0;
  let superaTope = false;
  for (const b of inmuebles) {
    const aporte = aporteBien(b);
    if (aporte > CONSTANTES.CBR_TOPE_BASE) superaTope = true;
    const base = Math.min(aporte, CONSTANTES.CBR_TOPE_BASE);
    const pm = tieneRecargoAlto(b.cbr)
      ? CONSTANTES.CBR_POR_MIL_ALTO
      : CONSTANTES.CBR_POR_MIL_BASE;
    IEH +=
      base < CONSTANTES.CBR_MIN_RECARGO
        ? CONSTANTES.CBR_FIJO_IEH
        : CONSTANTES.CBR_FIJO_IEH + (base * pm) / 2;
  }
  const factor = CONSTANTES.CBR_FACTOR[TRAMO - 1];
  const CBR = (PE_CBR + TEST_CBR + IEH) * factor;

  // 4.4 Costos del tramite
  const OTROS_G =
    noNegativo(entrada.HONOR) + noNegativo(entrada.PUBLIC) + noNegativo(entrada.OTROS);
  const COSTOS = RC + CBR + OTROS_G;

  // 4.5 Acervo liquido y asignaciones
  const LIQUIDO = Math.max(
    0,
    MASA - noNegativo(entrada.DEUDAS) - noNegativo(entrada.GASTOS) - COSTOS,
  );
  const manual =
    testada || entrada.orden === "manual" || entrada.orden === undefined;
  const asignatarios: Asignatario[] = manual
    ? (entrada.asignatarios ?? [])
    : cuotasIntestada({
        orden: entrada.orden as 1 | 2,
        nHijos: entrada.nHijos,
        conyuge: entrada.conyuge,
        ascendientes: entrada.ascendientes,
      });
  const SUMA_PCT = asignatarios.reduce((s, a) => s + noNegativo(a.porcentaje), 0);

  // 4.6 Impuesto por asignatario
  const resultados: ResultadoAsignatario[] = asignatarios.map((a) => {
    const cuota = noNegativo(a.porcentaje) / 100;
    const VALOR = LIQUIDO * cuota;
    const VALOR_UTM = VALOR / UTM;
    const EXENCION = CONSTANTES.EXENCION[a.parentesco];
    const LIQ = Math.max(0, VALOR_UTM - EXENCION);
    const fila = CONSTANTES.TABLA_IMPUESTO.find((f) => LIQ > f.desde && LIQ <= f.hasta);
    const BASE = LIQ > 0 && fila ? LIQ * fila.tasa - fila.rebaja : 0;
    const recargo = CONSTANTES.RECARGO_IMP[a.parentesco];
    const IMP_UTM = BASE * (1 + recargo);
    return {
      nombre: a.nombre,
      parentesco: a.parentesco,
      cuota,
      VALOR,
      VALOR_UTM,
      EXENCION,
      LIQ,
      tasa: LIQ > 0 && fila ? fila.tasa : 0,
      recargo,
      IMP_UTM,
      IMP: IMP_UTM * UTM,
    };
  });
  const IMPUESTO_TOTAL = resultados.reduce((s, r) => s + r.IMP, 0);

  // 4.7 Total
  const TOTAL = COSTOS + IMPUESTO_TOTAL;

  // 6. Alertas
  const alertas: CodigoAlerta[] = [];
  if (testada) alertas.push("P1");
  if (TRAMO === 1) alertas.push("P2");
  if (TRAMO === 2) alertas.push("P3");
  if (Math.abs(SUMA_PCT - 100) > 0.005) alertas.push("P4");
  if (IMPUESTO_TOTAL > 0) alertas.push("P5");
  if (superaTope) alertas.push("P6");
  alertas.push("P7");

  return {
    UTM,
    UTA,
    MASA,
    MASA_UTA,
    TRAMO,
    RC,
    N_CBR,
    PE_CBR,
    TEST_CBR,
    IEH,
    factor,
    CBR,
    OTROS_G,
    COSTOS,
    LIQUIDO,
    asignatarios: resultados,
    SUMA_PCT,
    IMPUESTO_TOTAL,
    TOTAL,
    alertas,
  };
}
