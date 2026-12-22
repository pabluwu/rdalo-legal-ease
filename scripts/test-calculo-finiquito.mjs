#!/usr/bin/env node
/**
 * Casos de prueba FA-01, FA-02 y FI-01 a FI-04 de la "Especificacion calculadora
 * de finiquito e indemnizaciones". No hay vitest en el proyecto: se empaqueta el
 * modulo con esbuild y se ejecuta con node.
 *
 *   npm run test:finiquito
 */
import { build } from "esbuild";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const carpeta = mkdtempSync(join(tmpdir(), "calc-finiquito-"));
const salida = join(carpeta, "calculoFiniquito.mjs");

await build({
  entryPoints: [join(raiz, "src/lib/calculoFiniquito.ts")],
  outfile: salida,
  bundle: true,
  format: "esm",
  platform: "node",
  logLevel: "error",
});

const { calcularFiniquito, antiguedad, habilesACorridos } = await import(pathToFileURL(salida).href);
rmSync(carpeta, { recursive: true, force: true });

let fallos = 0;
const comprobar = (id, campo, obtenido, esperado) => {
  const igual = JSON.stringify(obtenido) === JSON.stringify(esperado);
  if (!igual) {
    fallos++;
    console.error(`  FALLA ${id} ${campo}: obtenido ${JSON.stringify(obtenido)}, esperado ${JSON.stringify(esperado)}`);
  }
};

// FA-01: antiguedad
const fa01 = [
  ["2020-04-01", "2026-12-11", [6, 8, 10], 7],
  ["2023-06-15", "2026-12-14", [3, 5, 29], 3],
  ["2020-06-11", "2026-12-11", [6, 6, 0], 6],
  ["2020-06-10", "2026-12-11", [6, 6, 1], 7],
  ["2012-01-01", "2026-12-11", [14, 11, 10], 11],
  ["2026-03-01", "2026-12-11", [0, 9, 10], 0],
];
for (const [ini, fin, amd, anos] of fa01) {
  const r = antiguedad(ini, fin);
  comprobar(`FA-01 ${ini}..${fin}`, "a,m,d", [r.a, r.m, r.d], amd);
  comprobar(`FA-01 ${ini}..${fin}`, "ANOS_PAGO", r.ANOS_PAGO, anos);
}

// FA-02: habiles a corridos (viernes 2026-12-11, 10 habiles; el 25 es festivo)
comprobar("FA-02", "FER_CORR", habilesACorridos("2026-12-11", 10), 17);

// FI: la fecha de ultima anualidad se fija para que los meses proporcionales
// coincidan con la especificacion (sin dias sueltos).
const fi = [
  {
    id: "FI-01",
    entrada: {
      F_INICIO: "2020-04-01", F_TERMINO: "2026-12-11", F_ULT_ANIV: "2026-04-11",
      RES: "161", AVISO_DADO: false,
      REM: [
        { nombre: "Sueldo base", monto: 1_100_000, incluir: true },
        { nombre: "Gratificación mensual", monto: 219_115, incluir: true },
        { nombre: "Bono mensual", monto: 80_000, incluir: true },
        { nombre: "Colación y movilización", monto: 60_000, incluir: false },
      ],
      DIAS_MES: 12, FER_PEND: 0, PROG: 0, FER_CORR: 14, UF_PAGO: 41439.89,
    },
    esperado: { BASE: 1399115, BASE_T: 1399115, amd: [6, 8, 10], ANOS_PAGO: 7, REM_DIAS: 559646, FER_HAB: 10, FERIADO: 652920, AVISO: 1399115, IAS: 9793805, NULIDAD_DIAS: 0, RECARGO: 0, ADEUDADO: 0, NULIDAD: 0, TOTAL: 12405486 },
  },
  {
    id: "FI-02",
    entrada: {
      F_INICIO: "2013-10-01", F_TERMINO: "2026-12-01", F_ULT_ANIV: "2026-12-01",
      RES: "168c", AVISO_DADO: false,
      REM: [
        { nombre: "Sueldo base", monto: 3_800_000, incluir: true },
        { nombre: "Gratificación mensual", monto: 219_115, incluir: true },
        { nombre: "Comisiones", monto: 480_000, incluir: true },
        { nombre: "Otros", monto: 220_000, incluir: false },
      ],
      DIAS_MES: 0, FER_PEND: 15, PROG: 0, FER_CORR: 21, UF_PAGO: 41439.89,
    },
    esperado: { BASE: 4499115, BASE_T: 3729590, amd: [13, 2, 0], ANOS_PAGO: 11, REM_DIAS: 0, FER_HAB: 15, FERIADO: 3149381, AVISO: 3729590, IAS: 41025491, NULIDAD_DIAS: 0, RECARGO: 32820393, ADEUDADO: 0, NULIDAD: 0, TOTAL: 80724855 },
  },
  {
    id: "FI-03",
    entrada: {
      F_INICIO: "2023-06-15", F_TERMINO: "2026-12-14", F_ULT_ANIV: "2026-08-14",
      RES: "171-7", AVISO_DADO: false,
      REM: [
        { nombre: "Sueldo base", monto: 780_000, incluir: true },
        { nombre: "Gratificación mensual", monto: 195_000, incluir: true },
        { nombre: "Colación", monto: 40_000, incluir: false },
      ],
      DIAS_MES: 0, FER_PEND: 0, PROG: 0, FER_CORR: 7, UF_PAGO: 41439.89,
      COTIZ_IMPAGAS: true, F_CONVALIDA: "2027-03-14", ADEUDADO: 1_950_000,
    },
    esperado: { BASE: 975000, BASE_T: 975000, amd: [3, 5, 29], ANOS_PAGO: 3, REM_DIAS: 0, FER_HAB: 5, FERIADO: 227500, AVISO: 975000, IAS: 2925000, NULIDAD_DIAS: 90, RECARGO: 1462500, ADEUDADO: 1950000, NULIDAD: 2925000, TOTAL: 10465000 },
  },
  {
    id: "FI-04",
    entrada: {
      F_INICIO: "2024-09-10", F_TERMINO: "2026-12-10", F_ULT_ANIV: "2026-09-10",
      RES: "159", AVISO_DADO: true,
      REM: [{ nombre: "Sueldo base", monto: 900_000, incluir: true }],
      DIAS_MES: 20, FER_PEND: 3, PROG: 0, FER_CORR: 8.75, UF_PAGO: 41439.89,
    },
    esperado: { BASE: 900000, BASE_T: 900000, amd: [2, 3, 0], ANOS_PAGO: 2, REM_DIAS: 600000, FER_HAB: 6.75, FERIADO: 262500, AVISO: 0, IAS: 0, NULIDAD_DIAS: 0, RECARGO: 0, ADEUDADO: 0, NULIDAD: 0, TOTAL: 862500 },
  },
];

for (const { id, entrada, esperado } of fi) {
  const antes = fallos;
  const r = calcularFiniquito(entrada);
  comprobar(id, "BASE", Math.round(r.BASE), esperado.BASE);
  comprobar(id, "BASE_T", Math.round(r.BASE_T), esperado.BASE_T);
  comprobar(id, "a,m,d", [r.antiguedad.a, r.antiguedad.m, r.antiguedad.d], esperado.amd);
  comprobar(id, "ANOS_PAGO", r.antiguedad.ANOS_PAGO, esperado.ANOS_PAGO);
  comprobar(id, "FER_HAB", Math.round(r.FER_HAB * 100) / 100, esperado.FER_HAB);
  comprobar(id, "NULIDAD_DIAS", r.NULIDAD_DIAS, esperado.NULIDAD_DIAS);
  for (const k of ["REM_DIAS", "FERIADO", "AVISO", "IAS", "RECARGO", "NULIDAD", "ADEUDADO", "TOTAL"]) {
    comprobar(id, k, r[k], esperado[k]);
  }
  console.log(`${id}: ${fallos === antes ? "ok" : "revisar"}`);
}

if (fallos) {
  console.error(`\n${fallos} comprobaciones fallaron.`);
  process.exit(1);
}
console.log("\nTodos los casos de la especificacion pasan.");
