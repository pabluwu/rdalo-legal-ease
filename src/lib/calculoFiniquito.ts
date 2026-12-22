/**
 * Calculo de finiquito e indemnizaciones. Implementa "Especificacion calculadora
 * de finiquito e indemnizaciones" (abogados de Acuerdalo, diciembre de 2026):
 * aviso previo, indemnizacion por anos de servicio con sus recargos (arts. 161,
 * 163, 168 y 171 del Codigo del Trabajo), feriado proporcional y nulidad del
 * despido (art. 162).
 *
 * Es una funcion pura, sin React: la prueban los casos FA-01, FA-02 y FI-01 a
 * FI-04 de la especificacion en `scripts/test-calculo-finiquito.mjs`.
 *
 * Las fechas son strings ISO (AAAA-MM-DD) y se operan en UTC, sin zona horaria.
 * Se calcula con decimales; cada partida se redondea al peso al mostrar y el
 * total suma las partidas ya redondeadas.
 */
import { CONSTANTES as CONSTANTES_ALIMENTOS } from "./calculoAlimentos";
import { FESTIVOS_CHILE } from "./festivosChile";

export const CONSTANTES = {
  /** UF del ultimo dia del mes anterior al pago (referencia: 30-11-2026). */
  UF_PAGO: 41439.89,
  /** Tope mensual de la base para aviso previo y anos de servicio, en UF. */
  TOPE_UF: 90,
  /** Maximo de anos que se pagan. */
  MAX_ANOS: 11,
  /** Ingreso minimo; solo valida la gratificacion. Se reutiliza el de alimentos. */
  IMR: CONSTANTES_ALIMENTOS.IMR,
  /** Tope mensual de la gratificacion del art. 50: IMR x 4,75 / 12. */
  TOPE_GRAT_MES: (CONSTANTES_ALIMENTOS.IMR * 4.75) / 12,
  /** Dias habiles de feriado que se ganan por mes trabajado. */
  DIAS_FERIADO_MES: 1.25,
  /** Recargo por defecto del autodespido por N.o 1 o 5, en %. */
  PCT_171_DEFECTO: 80,
} as const;

export type CodigoCausal =
  | "159"
  | "160"
  | "161"
  | "168a"
  | "168b"
  | "168c"
  | "168d"
  | "171-7"
  | "171-1-5";

export type Causal = {
  RES: CodigoCausal;
  texto: string;
  /** Corresponde indemnizacion sustitutiva del aviso previo. */
  aviso: boolean;
  /** Corresponde indemnizacion por anos de servicio. */
  anos: boolean;
  /** Recargo sobre la indemnizacion (0,30 = 30 %); "PCT_171" lo fija el usuario. */
  recargo: number | "PCT_171";
};

export const CAUSALES: readonly Causal[] = [
  { RES: "159", texto: "Renuncia, mutuo acuerdo o vencimiento de plazo", aviso: false, anos: false, recargo: 0 },
  { RES: "160", texto: "Despido por art. 160 (no impugnado)", aviso: false, anos: false, recargo: 0 },
  { RES: "161", texto: "Necesidades de la empresa o desahucio", aviso: true, anos: true, recargo: 0 },
  { RES: "168a", texto: "Art. 161 declarado improcedente", aviso: true, anos: true, recargo: 0.3 },
  { RES: "168b", texto: "Art. 159 injustificado o sin causal", aviso: true, anos: true, recargo: 0.5 },
  { RES: "168c", texto: "Art. 160 declarado indebido", aviso: true, anos: true, recargo: 0.8 },
  { RES: "168d", texto: "Art. 160 N.º 1, 5 o 6 sin motivo plausible", aviso: true, anos: true, recargo: 1 },
  { RES: "171-7", texto: "Autodespido por incumplimiento grave (N.º 7)", aviso: true, anos: true, recargo: 0.5 },
  { RES: "171-1-5", texto: "Autodespido por N.º 1 o 5", aviso: true, anos: true, recargo: "PCT_171" },
];

export type FilaRemuneracion = {
  nombre: string;
  /** Monto bruto mensual. */
  monto: number;
  /** Incluir en la base de calculo. */
  incluir: boolean;
};

export type EntradaFiniquito = {
  /** Fecha de inicio del contrato (ISO). */
  F_INICIO: string;
  /** Fecha de termino (ISO), >= F_INICIO. */
  F_TERMINO: string;
  RES: CodigoCausal;
  /** Se aviso con 30 dias de anticipacion. Por defecto false. */
  AVISO_DADO?: boolean;
  REM: FilaRemuneracion[];
  /** Dias trabajados del ultimo mes no pagados (0 a 31). */
  DIAS_MES?: number;
  /** Dias habiles de feriado pendientes de anos anteriores. */
  FER_PEND?: number;
  /** Dias de feriado progresivo. */
  PROG?: number;
  /** Fecha de la ultima anualidad (ISO). Por defecto, desde F_INICIO. */
  F_ULT_ANIV?: string;
  /** Recargo del autodespido N.o 1 o 5, 0 a 80. Por defecto 80. */
  PCT_171?: number;
  COTIZ_IMPAGAS?: boolean;
  /** Fecha de pago de las cotizaciones (ISO); convalida la nulidad. */
  F_CONVALIDA?: string;
  /** Remuneraciones u otras sumas impagas. */
  ADEUDADO?: number;
  /** UF del pago; por defecto CONSTANTES.UF_PAGO. */
  UF_PAGO?: number;
  /** Feriado en dias corridos ya calculado; si viene, no se calcula. */
  FER_CORR?: number;
  /** Festivos a usar; por defecto FESTIVOS_CHILE. */
  FESTIVOS?: readonly string[];
};

export type Antiguedad = {
  a: number;
  m: number;
  d: number;
  /** Hay fraccion superior a 6 meses. */
  extra: 0 | 1;
  ANOS_PAGO: number;
};

/** F1 a F6 de la especificacion. */
export type CodigoAlertaFiniquito = "F1" | "F2" | "F3" | "F4" | "F5" | "F6";

export const MENSAJES_ALERTA_FINIQUITO: Record<CodigoAlertaFiniquito, string> = {
  F1: "La remuneración supera 90 UF; aviso previo y años de servicio se calculan con el tope.",
  F2: "Se pagan como máximo 11 años.",
  F3: "Con menos de un año no corresponde indemnización por años de servicio.",
  F4: "La gratificación ingresada supera el tope mensual legal.",
  F5: "La nulidad sigue corriendo hasta que se paguen las cotizaciones; ingresa una fecha estimada.",
  F6: "El total no incluye reajustes ni intereses.",
};

export type ResultadoFiniquito = {
  antiguedad: Antiguedad;
  BASE: number;
  TOPE: number;
  BASE_T: number;
  DIA: number;
  UF_PAGO: number;
  BASE_UF: number;
  BASE_T_UF: number;
  TOPE_UF: number;
  FER_HAB: number;
  FER_CORR: number;
  NULIDAD_DIAS: number;
  /** Partidas ya redondeadas al peso. */
  REM_DIAS: number;
  FERIADO: number;
  AVISO: number;
  IAS: number;
  RECARGO: number;
  NULIDAD: number;
  ADEUDADO: number;
  /** Suma de las partidas redondeadas. */
  TOTAL: number;
  alertas: CodigoAlertaFiniquito[];
};

// ---------------------------------------------------------------- fechas (UTC)

const MS_DIA = 86_400_000;

const aUTC = (iso: string): number => {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};

const aISO = (ms: number): string => new Date(ms).toISOString().slice(0, 10);

/** Dias corridos entre dos fechas ISO (fin - inicio). */
export const diasCorridos = (inicio: string, fin: string): number =>
  Math.round((aUTC(fin) - aUTC(inicio)) / MS_DIA);

/** Suma meses a una fecha ISO; si el dia no existe en el mes destino, usa el ultimo. */
export function sumarMeses(iso: string, meses: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const indice = y * 12 + (m - 1) + meses;
  const anio = Math.floor(indice / 12);
  const mes = indice % 12;
  const ultimo = new Date(Date.UTC(anio, mes + 1, 0)).getUTCDate();
  return aISO(Date.UTC(anio, mes, Math.min(d, ultimo)));
}

/** Anos, meses y dias completos entre dos fechas ISO (inicio <= fin). */
export function diferenciaFechas(
  inicio: string,
  fin: string,
): { a: number; m: number; d: number } {
  const [y1, m1, d1] = inicio.split("-").map(Number);
  const [y2, m2, d2] = fin.split("-").map(Number);
  let meses = (y2 - y1) * 12 + (m2 - m1);
  if (d2 < d1) meses -= 1;
  // El borde de dia por mes corto (ej. 31 de enero) se resuelve con el ancla.
  let ancla = sumarMeses(inicio, meses);
  if (aUTC(ancla) > aUTC(fin)) {
    meses -= 1;
    ancla = sumarMeses(inicio, meses);
  }
  meses = Math.max(meses, 0);
  return {
    a: Math.floor(meses / 12),
    m: meses % 12,
    d: Math.max(diasCorridos(ancla, fin), 0),
  };
}

/** 4.1 Antiguedad y anos que se pagan. */
export function antiguedad(inicio: string, fin: string): Antiguedad {
  const { a, m, d } = diferenciaFechas(inicio, fin);
  const extra = m > 6 || (m === 6 && d > 0) ? 1 : 0;
  const ANOS_PAGO = a >= 1 ? Math.min(CONSTANTES.MAX_ANOS, a + extra) : 0;
  return { a, m, d, extra, ANOS_PAGO };
}

/**
 * 4.4 Convierte dias habiles de feriado en dias corridos. El conteo parte el
 * dia siguiente al termino; sabados, domingos y festivos suman corridos pero
 * no habiles. La fraccion se suma como dia corrido.
 */
export function habilesACorridos(
  fTermino: string,
  ferHab: number,
  festivos: readonly string[] = FESTIVOS_CHILE,
): number {
  const entero = Math.floor(ferHab);
  const fraccion = ferHab - entero;
  const feriados = new Set(festivos);
  let fecha = aUTC(fTermino);
  let habiles = 0;
  let corridos = 0;
  while (habiles < entero) {
    fecha += MS_DIA;
    corridos += 1;
    const diaSemana = new Date(fecha).getUTCDay(); // 0 domingo, 6 sabado
    if (diaSemana !== 0 && diaSemana !== 6 && !feriados.has(aISO(fecha))) habiles += 1;
  }
  return corridos + fraccion;
}

// --------------------------------------------------------------------- calculo

const noNegativo = (valor: number | undefined) =>
  valor !== undefined && Number.isFinite(valor) && valor > 0 ? valor : 0;

export function calcularFiniquito(entrada: EntradaFiniquito): ResultadoFiniquito {
  const causal = CAUSALES.find((c) => c.RES === entrada.RES) ?? CAUSALES[0];
  const UF_PAGO = entrada.UF_PAGO ?? CONSTANTES.UF_PAGO;

  // 4.1 Antiguedad
  const ant = antiguedad(entrada.F_INICIO, entrada.F_TERMINO);

  // 4.2 Base de calculo
  const BASE = entrada.REM.reduce(
    (suma, fila) => (fila.incluir ? suma + noNegativo(fila.monto) : suma),
    0,
  );
  const TOPE = CONSTANTES.TOPE_UF * UF_PAGO;
  const BASE_T = Math.min(BASE, TOPE);
  const DIA = BASE / 30;

  // 4.3 Partidas
  const DIAS_MES = Math.min(Math.trunc(noNegativo(entrada.DIAS_MES)), 31);
  const REM_DIAS = DIA * DIAS_MES;

  const fUltAniv =
    entrada.F_ULT_ANIV ?? sumarMeses(entrada.F_INICIO, ant.a * 12);
  const prop = diferenciaFechas(fUltAniv, entrada.F_TERMINO);
  const meses = prop.a * 12 + prop.m;
  const FER_HAB =
    noNegativo(entrada.FER_PEND) +
    meses * CONSTANTES.DIAS_FERIADO_MES +
    prop.d * (CONSTANTES.DIAS_FERIADO_MES / 30) +
    noNegativo(entrada.PROG);
  const FER_CORR =
    entrada.FER_CORR ??
    habilesACorridos(entrada.F_TERMINO, FER_HAB, entrada.FESTIVOS ?? FESTIVOS_CHILE);
  const FERIADO = DIA * FER_CORR;

  const AVISO = causal.aviso && !entrada.AVISO_DADO ? BASE_T : 0;
  const IAS = causal.anos ? BASE_T * ant.ANOS_PAGO : 0;
  const pct171 = Math.min(
    Math.max(entrada.PCT_171 ?? CONSTANTES.PCT_171_DEFECTO, 0),
    80,
  );
  const recargo = causal.recargo === "PCT_171" ? pct171 / 100 : causal.recargo;
  const RECARGO = IAS * recargo;

  const NULIDAD_DIAS =
    entrada.COTIZ_IMPAGAS && entrada.F_CONVALIDA
      ? Math.max(diasCorridos(entrada.F_TERMINO, entrada.F_CONVALIDA), 0)
      : 0;
  const NULIDAD = DIA * NULIDAD_DIAS;
  const ADEUDADO = noNegativo(entrada.ADEUDADO);

  // Redondeo: cada partida al peso; el total suma las partidas redondeadas.
  const partidas = {
    REM_DIAS: Math.round(REM_DIAS),
    FERIADO: Math.round(FERIADO),
    AVISO: Math.round(AVISO),
    IAS: Math.round(IAS),
    RECARGO: Math.round(RECARGO),
    NULIDAD: Math.round(NULIDAD),
    ADEUDADO: Math.round(ADEUDADO),
  };
  const TOTAL = Object.values(partidas).reduce((suma, v) => suma + v, 0);

  // 6. Alertas
  const alertas: CodigoAlertaFiniquito[] = [];
  if (BASE > TOPE) alertas.push("F1");
  if (ant.a >= 1 && ant.a + ant.extra > CONSTANTES.MAX_ANOS) alertas.push("F2");
  if (ant.a < 1 && causal.anos) alertas.push("F3");
  if (
    entrada.REM.some(
      (f) => /gratificaci/i.test(f.nombre) && f.monto > CONSTANTES.TOPE_GRAT_MES,
    )
  )
    alertas.push("F4");
  if (entrada.COTIZ_IMPAGAS && !entrada.F_CONVALIDA) alertas.push("F5");
  alertas.push("F6");

  return {
    antiguedad: ant,
    BASE,
    TOPE,
    BASE_T,
    DIA,
    UF_PAGO,
    BASE_UF: BASE / UF_PAGO,
    BASE_T_UF: BASE_T / UF_PAGO,
    TOPE_UF: CONSTANTES.TOPE_UF,
    FER_HAB,
    FER_CORR,
    NULIDAD_DIAS,
    ...partidas,
    TOTAL,
    alertas,
  };
}
