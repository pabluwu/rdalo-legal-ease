#!/usr/bin/env node
/**
 * Casos de prueba AL-01 a AL-04 de la "Especificacion calculadora de alimentos".
 * No hay vitest en el proyecto: se empaqueta el modulo con esbuild y se ejecuta
 * con node.
 *
 *   npm run test:calculo
 */
import { build } from "esbuild";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const carpeta = mkdtempSync(join(tmpdir(), "calc-alimentos-"));
const salida = join(carpeta, "calculoAlimentos.mjs");

await build({
  entryPoints: [join(raiz, "src/lib/calculoAlimentos.ts")],
  outfile: salida,
  bundle: true,
  format: "esm",
  platform: "node",
  logLevel: "error",
});

const { calcularAlimentos } = await import(pathToFileURL(salida).href);
rmSync(carpeta, { recursive: true, force: true });

const base = { OTRAS: 0, B: 0, HOGAR: 0, ADULTOS: 1, CUID: false, PC: 0, IMR: 553553 };

const casos = [
  {
    id: "AL-01",
    entrada: { ...base, A: 1_200_000, B: 700_000, n: 2, G: [250_000, 180_000], HOGAR: 650_000, CUID: true, PC: 20 },
    esperado: { N: 863333, pA: 63.16, propA: 83.16, CARGA: 717930, MINIMO: 332132, TOPE: 600000, SUGERIDO: 600000, POR_HIJO: [324324, 275676], alertas: ["A2"] },
  },
  {
    id: "AL-02",
    entrada: { ...base, A: 1_300_000, B: 450_000, n: 3, G: [90_000, 80_000, 60_000], HOGAR: 420_000 },
    esperado: { N: 545000, pA: 74.29, propA: 74.29, CARGA: 404857, MINIMO: 498198, TOPE: 650000, SUGERIDO: 498198, POR_HIJO: [178254, 169113, 150830], alertas: ["A1"] },
  },
  {
    id: "AL-03",
    entrada: { ...base, A: 1_800_000, OTRAS: 250_000, B: 600_000, n: 2, G: [220_000, 200_000], HOGAR: 600_000 },
    esperado: { N: 820000, pA: 75, propA: 75, CARGA: 615000, MINIMO: 332132, TOPE: 650000, SUGERIDO: 615000, POR_HIJO: [315000, 300000], alertas: [] },
  },
  {
    id: "AL-04",
    entrada: { ...base, A: 600_000, B: 0, n: 2, G: [150_000, 150_000], HOGAR: 300_000 },
    esperado: { N: 500000, pA: 100, propA: 100, CARGA: 500000, MINIMO: 332132, TOPE: 300000, SUGERIDO: 300000, POR_HIJO: [150000, 150000], alertas: ["A2", "A3"] },
  },
];

let fallos = 0;
const comprobar = (id, campo, obtenido, esperado) => {
  const igual = Array.isArray(esperado)
    ? JSON.stringify(obtenido) === JSON.stringify(esperado)
    : obtenido === esperado;
  if (!igual) {
    fallos++;
    console.error(`  FALLA ${id} ${campo}: obtenido ${JSON.stringify(obtenido)}, esperado ${JSON.stringify(esperado)}`);
  }
};

for (const { id, entrada, esperado } of casos) {
  const r = calcularAlimentos(entrada);
  const pesos = (x) => Math.round(x);
  const pct = (x) => Math.round(x * 10000) / 100;
  comprobar(id, "N", pesos(r.N), esperado.N);
  comprobar(id, "pA %", pct(r.pA), esperado.pA);
  comprobar(id, "propA %", pct(r.propA), esperado.propA);
  comprobar(id, "CARGA", pesos(r.CARGA), esperado.CARGA);
  comprobar(id, "MINIMO", pesos(r.MINIMO), esperado.MINIMO);
  comprobar(id, "TOPE", pesos(r.TOPE), esperado.TOPE);
  comprobar(id, "SUGERIDO", pesos(r.SUGERIDO), esperado.SUGERIDO);
  comprobar(id, "POR_HIJO", r.POR_HIJO.map(pesos), esperado.POR_HIJO);
  comprobar(id, "alertas", r.alertas, esperado.alertas);
  console.log(`${id}: ${fallos === 0 ? "ok" : "revisar"}`);
}

// Entrada minima (solo ingreso y numero de hijos): rige el minimo legal.
const rapido = calcularAlimentos({ ...base, A: 800_000, n: 1, G: [] });
comprobar("rapido", "SUGERIDO", Math.round(rapido.SUGERIDO), 221421);
comprobar("rapido", "alertas", rapido.alertas, ["A1"]);
const sinIngreso = calcularAlimentos({ ...base, A: 0, n: 2, G: [] });
comprobar("A=0", "alertas", sinIngreso.alertas, ["A4"]);

if (fallos) {
  console.error(`\n${fallos} comprobaciones fallaron.`);
  process.exit(1);
}
console.log("\nTodos los casos de la especificacion pasan.");
