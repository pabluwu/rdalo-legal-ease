/**
 * Festivos legales de Chile, en fechas ISO (AAAA-MM-DD). Los usa
 * `calculoFiniquito.ts` para convertir los dias habiles de feriado en dias
 * corridos: sabados, domingos y festivos no cuentan como habiles.
 *
 * IMPORTANTE:
 * - Hay que actualizar esta lista cada ano (y agregar los festivos
 *   extraordinarios que decrete la ley, por ejemplo jornadas electorales).
 * - Esta lista es el mejor conocimiento disponible; debe verificarla un
 *   abogado contra el calendario oficial de feriados antes de publicar.
 * - Si una fecha cae fuera de los anos listados, el calculo solo descontara
 *   fines de semana.
 */
export const FESTIVOS_CHILE: readonly string[] = [
  // 2026
  "2026-01-01", // Ano Nuevo
  "2026-04-03", // Viernes Santo
  "2026-04-04", // Sabado Santo
  "2026-05-01", // Dia del Trabajo
  "2026-05-21", // Glorias Navales
  "2026-06-21", // Dia de los Pueblos Indigenas
  "2026-06-29", // San Pedro y San Pablo
  "2026-07-16", // Virgen del Carmen
  "2026-08-15", // Asuncion de la Virgen
  "2026-09-18", // Independencia Nacional
  "2026-09-19", // Glorias del Ejercito
  "2026-10-12", // Encuentro de Dos Mundos
  "2026-10-31", // Dia de las Iglesias Evangelicas y Protestantes
  "2026-11-01", // Todos los Santos
  "2026-12-08", // Inmaculada Concepcion
  "2026-12-25", // Navidad (el 31-12 no es festivo legal general)

  // 2027
  "2027-01-01", // Ano Nuevo
  "2027-03-26", // Viernes Santo
  "2027-03-27", // Sabado Santo
  "2027-05-01", // Dia del Trabajo
  "2027-05-21", // Glorias Navales
  "2027-06-21", // Dia de los Pueblos Indigenas
  "2027-06-28", // San Pedro y San Pablo (trasladado al lunes mas cercano)
  "2027-07-16", // Virgen del Carmen
  "2027-08-15", // Asuncion de la Virgen
  "2027-09-18", // Independencia Nacional
  "2027-09-19", // Glorias del Ejercito
  "2027-10-11", // Encuentro de Dos Mundos (trasladado al lunes)
  "2027-10-31", // Dia de las Iglesias Evangelicas y Protestantes
  "2027-11-01", // Todos los Santos
  "2027-12-08", // Inmaculada Concepcion
  "2027-12-25", // Navidad
];
