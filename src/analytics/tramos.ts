/**
 * Tramos para analítica: se registra el rango, nunca la cifra exacta. El prefijo
 * numérico hace que ordenen bien en los informes de Clarity.
 */

export const tramoMontoGrande = (monto: number): string => {
  if (monto < 1_000_000) return "1_bajo_1M";
  if (monto < 3_000_000) return "2_1M_a_3M";
  if (monto < 6_000_000) return "3_3M_a_6M";
  if (monto < 12_000_000) return "4_6M_a_12M";
  if (monto < 30_000_000) return "5_12M_a_30M";
  return "6_sobre_30M";
};

/** Para sueldos y remuneraciones mensuales. */
export const tramoSueldo = (monto: number): string => {
  if (monto < 600_000) return "1_bajo_600k";
  if (monto < 1_000_000) return "2_600k_a_1M";
  if (monto < 2_000_000) return "3_1M_a_2M";
  if (monto < 4_000_000) return "4_2M_a_4M";
  return "5_sobre_4M";
};

/** Para antigüedad laboral en años. */
export const tramoAnios = (anios: number): string => {
  if (anios < 1) return "1_bajo_1";
  if (anios < 3) return "2_1_a_3";
  if (anios < 6) return "3_3_a_6";
  if (anios < 11) return "4_6_a_11";
  return "5_sobre_11";
};

/** Para cantidades pequeñas (herederos, bienes, etc.). */
export const tramoCantidad = (n: number): string => {
  if (n <= 1) return "1_uno";
  if (n <= 3) return "2_dos_a_tres";
  if (n <= 6) return "3_cuatro_a_seis";
  return "4_siete_o_mas";
};
