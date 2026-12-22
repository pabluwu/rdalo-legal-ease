#!/usr/bin/env node
/**
 * Casos de prueba PE-01 a PE-04 de la "Especificacion calculadora de posesion
 * efectiva". No hay vitest en el proyecto: se empaqueta el modulo con esbuild y
 * se ejecuta con node.
 *
 *   npm run test:posesion
 *
 * La especificacion da los resultados redondeados al peso (UTM con 2 decimales),
 * asi que se comparan los pesos redondeados con tolerancia de +-1 peso (por si
 * el redondeo de la especificacion difiere en un peso) y las UTM con +-0,01.
 */
import { build } from "esbuild";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const carpeta = mkdtempSync(join(tmpdir(), "calc-posesion-"));
const salida = join(carpeta, "calculoPosesionEfectiva.mjs");

await build({
  entryPoints: [join(raiz, "src/lib/calculoPosesionEfectiva.ts")],
  outfile: salida,
  bundle: true,
  format: "esm",
  platform: "node",
  logLevel: "error",
});

const { calcularPosesionEfectiva, cuotasIntestada } = await import(pathToFileURL(salida).href);
rmSync(carpeta, { recursive: true, force: true });

const base = { UTM: 72440, UTA: 869280 };

const casos = [
  {
    id: "PE-01",
    entrada: {
      ...base,
      tipo: "intestada",
      bienes: [
        { nombre: "Casa", tipo: "inmueble", valor: 60_000_000, social: true, cbr: "Quillota" },
        { nombre: "Cuenta de ahorro", tipo: "cuenta", valor: 8_000_000 },
        { nombre: "Automóvil", tipo: "vehiculo", valor: 6_000_000, social: true },
      ],
      DEUDAS: 2_000_000,
      GASTOS: 1_500_000,
      orden: "manual",
      asignatarios: [
        { nombre: "Cónyuge", porcentaje: 50, parentesco: "directo" },
        { nombre: "Hijo 1", porcentaje: 25, parentesco: "directo" },
        { nombre: "Hijo 2", porcentaje: 25, parentesco: "directo" },
      ],
    },
    esperado: {
      MASA: 41_000_000, MASA_UTA: 47.17, TRAMO: 3, RC: 181_100,
      PE_CBR: 2_000, TEST_CBR: 0, IEH: 47_000, factor: 1, CBR: 49_000,
      COSTOS: 230_100, LIQUIDO: 37_269_900,
      asig: [
        { VALOR: 18_634_950, LIQ: 0, IMP: 0 },
        { VALOR: 9_317_475, LIQ: 0, IMP: 0 },
        { VALOR: 9_317_475, LIQ: 0, IMP: 0 },
      ],
      IMPUESTO_TOTAL: 0, TOTAL: 230_100,
    },
  },
  {
    id: "PE-02",
    // La especificacion usa 33,33 % por hijo pero sus valores (122.228.967) son
    // LIQUIDO / 3 exacto: se usa el modo automatico (viudo, 3 hijos, cuota 1/3).
    entrada: {
      ...base,
      tipo: "intestada",
      bienes: [
        { nombre: "Departamento", tipo: "inmueble", valor: 250_000_000, cbr: "Santiago" },
        { nombre: "Inversiones", tipo: "cuenta", valor: 120_000_000 },
      ],
      GASTOS: 3_000_000,
      orden: 1,
      nHijos: 3,
      conyuge: false,
    },
    esperado: {
      MASA: 370_000_000, MASA_UTA: 425.64, TRAMO: 3, RC: 181_100,
      PE_CBR: 2_000, TEST_CBR: 0, IEH: 130_000, factor: 1, CBR: 132_000,
      COSTOS: 313_100, LIQUIDO: 366_686_900,
      asig: [
        { VALOR: 122_228_967, LIQ: 1087.31, IMP: 925_988 },
        { VALOR: 122_228_967, LIQ: 1087.31, IMP: 925_988 },
        { VALOR: 122_228_967, LIQ: 1087.31, IMP: 925_988 },
      ],
      IMPUESTO_TOTAL: 2_777_964, TOTAL: 3_091_064,
    },
  },
  {
    id: "PE-03",
    entrada: {
      ...base,
      tipo: "intestada",
      bienes: [
        { nombre: "Sitio", tipo: "inmueble", valor: 11_000_000, cbr: "Quillota" },
        { nombre: "Cuenta RUT", tipo: "cuenta", valor: 900_000 },
      ],
      orden: 1,
      nHijos: 1,
      conyuge: true,
    },
    esperado: {
      MASA: 11_900_000, MASA_UTA: 13.69, TRAMO: 1, RC: 0,
      PE_CBR: 2_000, TEST_CBR: 0, IEH: 18_500, factor: 0, CBR: 0,
      COSTOS: 0, LIQUIDO: 11_900_000,
      asig: [
        { VALOR: 5_950_000, LIQ: 0, IMP: 0 },
        { VALOR: 5_950_000, LIQ: 0, IMP: 0 },
      ],
      IMPUESTO_TOTAL: 0, TOTAL: 0,
    },
  },
  {
    id: "PE-04",
    entrada: {
      ...base,
      tipo: "testada",
      bienes: [
        { nombre: "Casa", tipo: "inmueble", valor: 60_000_000, cbr: "Quillota" },
        { nombre: "Depósito a plazo", tipo: "cuenta", valor: 12_000_000 },
      ],
      GASTOS: 1_000_000,
      HONOR: 1_500_000,
      PUBLIC: 120_000,
      asignatarios: [
        { nombre: "Hermano (heredero)", porcentaje: 70, parentesco: "colateral" },
        { nombre: "Amigo (legatario)", porcentaje: 30, parentesco: "otro" },
      ],
    },
    esperado: {
      MASA: 72_000_000, MASA_UTA: 82.83, TRAMO: 3, RC: 0,
      PE_CBR: 2_000, TEST_CBR: 2_500, IEH: 92_000, factor: 1, CBR: 96_500,
      COSTOS: 1_716_500, LIQUIDO: 69_283_500,
      asig: [
        { VALOR: 48_498_450, LIQ: 609.5, IMP: 529_825 },
        { VALOR: 20_785_050, LIQ: 286.93, IMP: 290_991 },
      ],
      IMPUESTO_TOTAL: 820_815, TOTAL: 2_537_315,
    },
  },
];

let fallos = 0;
const falla = (id, campo, obtenido, esperado) => {
  fallos++;
  console.error(`  FALLA ${id} ${campo}: obtenido ${JSON.stringify(obtenido)}, esperado ${JSON.stringify(esperado)}`);
};
// Pesos: redondeados, con tolerancia de +-1 peso.
const pesos = (id, campo, obtenido, esperado) => {
  if (Math.abs(Math.round(obtenido) - esperado) > 1) falla(id, campo, Math.round(obtenido), esperado);
};
// UTA y UTM: 2 decimales, tolerancia de +-0,01.
const dec2 = (id, campo, obtenido, esperado) => {
  if (Math.abs(obtenido - esperado) > 0.011) falla(id, campo, Math.round(obtenido * 100) / 100, esperado);
};
const exacto = (id, campo, obtenido, esperado) => {
  if (obtenido !== esperado) falla(id, campo, obtenido, esperado);
};

for (const { id, entrada, esperado: e } of casos) {
  const antes = fallos;
  const r = calcularPosesionEfectiva(entrada);
  pesos(id, "MASA", r.MASA, e.MASA);
  dec2(id, "MASA_UTA", r.MASA_UTA, e.MASA_UTA);
  exacto(id, "TRAMO", r.TRAMO, e.TRAMO);
  pesos(id, "RC", r.RC, e.RC);
  pesos(id, "PE_CBR", r.PE_CBR, e.PE_CBR);
  pesos(id, "TEST_CBR", r.TEST_CBR, e.TEST_CBR);
  pesos(id, "IEH", r.IEH, e.IEH);
  exacto(id, "factor", r.factor, e.factor);
  pesos(id, "CBR", r.CBR, e.CBR);
  pesos(id, "COSTOS", r.COSTOS, e.COSTOS);
  pesos(id, "LIQUIDO", r.LIQUIDO, e.LIQUIDO);
  exacto(id, "asignatarios", r.asignatarios.length, e.asig.length);
  e.asig.forEach((a, k) => {
    const o = r.asignatarios[k];
    if (!o) return;
    pesos(id, `asig ${k + 1} VALOR`, o.VALOR, a.VALOR);
    dec2(id, `asig ${k + 1} LIQ`, o.LIQ, a.LIQ);
    pesos(id, `asig ${k + 1} IMP`, o.IMP, a.IMP);
  });
  pesos(id, "IMPUESTO_TOTAL", r.IMPUESTO_TOTAL, e.IMPUESTO_TOTAL);
  pesos(id, "TOTAL", r.TOTAL, e.TOTAL);
  console.log(`${id}: ${fallos === antes ? "ok" : "revisar"}`);
}

// Tabla de cuotas automaticas (seccion 3).
const cuotas = (p) => cuotasIntestada(p).map((a) => Math.round(a.porcentaje * 100) / 100);
const igualLista = (id, obtenido, esperado) => {
  if (JSON.stringify(obtenido) !== JSON.stringify(esperado)) falla(id, "cuotas", obtenido, esperado);
};
igualLista("cuotas orden 1 sin conyuge", cuotas({ orden: 1, nHijos: 4 }), [25, 25, 25, 25]);
igualLista("cuotas conyuge y 1 hijo", cuotas({ orden: 1, nHijos: 1, conyuge: true }), [50, 50]);
igualLista("cuotas conyuge y 2 hijos", cuotas({ orden: 1, nHijos: 2, conyuge: true }), [50, 25, 25]);
igualLista("cuotas conyuge y 6 hijos", cuotas({ orden: 1, nHijos: 6, conyuge: true }), [25, 12.5, 12.5, 12.5, 12.5, 12.5, 12.5]);
igualLista("cuotas orden 2 conyuge y ascendientes", cuotas({ orden: 2, conyuge: true, ascendientes: true }), [66.67, 33.33]);
igualLista("cuotas orden 2 solo conyuge", cuotas({ orden: 2, conyuge: true }), [100]);
igualLista("cuotas orden 2 solo ascendientes", cuotas({ orden: 2, ascendientes: true }), [100]);

// Alertas: P4 con porcentajes que no suman 100.
const p4 = calcularPosesionEfectiva({
  ...base,
  tipo: "testada",
  bienes: [{ tipo: "cuenta", valor: 1_000_000 }],
  asignatarios: [{ nombre: "A", porcentaje: 60, parentesco: "directo" }],
});
if (!p4.alertas.includes("P4") || !p4.alertas.includes("P1")) falla("alertas", "P1/P4", p4.alertas, "P1,P4");

if (fallos) {
  console.error(`\n${fallos} comprobaciones fallaron.`);
  process.exit(1);
}
console.log("\nTodos los casos de la especificacion pasan.");
