// Verifica que cada respuesta del FAQPage diga lo mismo que la página.
//
// El marcado se escribe aparte del contenido visible y ya se desincronizó una
// vez: el JSON-LD de la calculadora siguió diciendo $529.000 cuando la página
// ya decía otra cosa (PLAN-SEO.md). Google y los asistentes que leen el marcado
// esperan que la respuesta esté en la página; si no, es marcado engañoso.
//
// Por cada HTML de dist/ con FAQPage: quita las etiquetas del <body>, normaliza
// espacios y comprueba que cada frase de cada respuesta aparezca tal cual.
// Falla el build si alguna no aparece.
import { readFile, readdir } from "node:fs/promises";
import { join, relative } from "node:path";

const raiz = process.argv[2] ?? "dist";

const BLOQUES =
  /<\/?(p|div|li|ul|ol|br|h[1-6]|section|article|aside|header|footer|main|nav|table|tr|td|th|dt|dd|summary|details|button)\b[^>]*>/gi;

function decodificar(s) {
  return s
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, "&");
}

function normalizar(s) {
  return s.replace(/\s+/g, " ").replace(/\s+([.,;:)])/g, "$1").replace(/\(\s+/g, "(").trim();
}

/** Texto visible del body: bloques separan con espacio, inline se pega. */
function textoVisible(html) {
  const body = html.match(/<body[^>]*>([\s\S]*)<\/body>/i)?.[1] ?? html;
  const sinScripts = body
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ");
  return normalizar(decodificar(sinScripts.replace(BLOQUES, " ").replace(/<[^>]+>/g, "")));
}

function frases(texto) {
  return normalizar(texto)
    .split(/(?<=[.?!])\s+/)
    .map((f) => f.trim())
    .filter(Boolean);
}

function faqsDe(html) {
  const bloques = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)];
  const out = [];
  for (const [, json] of bloques) {
    let datos;
    try {
      datos = JSON.parse(json);
    } catch {
      continue;
    }
    for (const nodo of [datos].flat()) {
      if (nodo?.["@type"] === "FAQPage") out.push(...(nodo.mainEntity ?? []));
    }
  }
  return out;
}

async function htmls(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await htmls(p)));
    else if (e.name.endsWith(".html")) out.push(p);
  }
  return out;
}

let fallos = 0;
let paginas = 0;
for (const fichero of await htmls(raiz)) {
  const html = await readFile(fichero, "utf8");
  const preguntas = faqsDe(html);
  if (!preguntas.length) continue;
  paginas++;
  const visible = textoVisible(html);
  for (const q of preguntas) {
    const nombre = normalizar(q.name ?? "");
    if (!visible.includes(nombre)) {
      fallos++;
      console.error(`✗ ${relative(raiz, fichero)} — pregunta no visible: «${nombre}»`);
    }
    for (const f of frases(q.acceptedAnswer?.text ?? "")) {
      if (!visible.includes(f)) {
        fallos++;
        console.error(`✗ ${relative(raiz, fichero)} — «${nombre}»\n    frase no visible: «${f}»`);
      }
    }
  }
}

if (fallos) {
  console.error(`\ncheck-faq: ${fallos} frase(s) del FAQPage no aparecen en la página.`);
  process.exit(1);
}
console.log(`check-faq: ${paginas} páginas con FAQPage, todas las respuestas coinciden con el texto visible.`);
