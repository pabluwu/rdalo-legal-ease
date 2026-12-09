// Avisa a IndexNow (Bing, Yandex, Seznam, Naver...) de las URLs del sitio tras
// cada deploy. ~94 % del tráfico de búsqueda llega por el ecosistema Bing, así
// que ahí es donde importa enterarse de los cambios sin esperar al rastreo.
// Ver PLAN-SEO-OCT-2026.md.
//
// Uso:  node scripts/indexnow.mjs [dist] [--dry-run]
//
// --dry-run imprime el payload y no hace ninguna petición.
//
// Nunca falla el deploy: si IndexNow responde error o no hay red, avisa en el
// log y sale con 0. La clave es pública por diseño (se sirve en /<clave>.txt).
import { readFile } from "node:fs/promises";
import { join } from "node:path";

const HOST = "acuerdalo.cl";
const CLAVE = "2a05021d0ff53cba31d603bf35f9f3fa";
const UBICACION_CLAVE = `https://${HOST}/${CLAVE}.txt`;
const ENDPOINT = "https://api.indexnow.org/indexnow";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const raiz = args.find((a) => !a.startsWith("--")) ?? "dist";

async function main() {
  const xml = await readFile(join(raiz, "sitemap.xml"), "utf8");
  const urlList = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
  if (urlList.length === 0) {
    console.warn("indexnow: el sitemap no tiene URLs, nada que enviar");
    return;
  }

  const payload = { host: HOST, key: CLAVE, keyLocation: UBICACION_CLAVE, urlList };

  if (dryRun) {
    console.log(`indexnow (dry-run): POST ${ENDPOINT}`);
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  // IndexNow valida la clave descargando el fichero; si no responde 200 el
  // envío se rechazará, así que se comprueba antes y se avisa con claridad.
  try {
    const r = await fetch(UBICACION_CLAVE);
    const cuerpo = (await r.text()).trim();
    if (r.status !== 200 || cuerpo !== CLAVE) {
      console.warn(`indexnow: AVISO, ${UBICACION_CLAVE} responde ${r.status}; no se envía`);
      return;
    }
  } catch (e) {
    console.warn(`indexnow: AVISO, no se pudo comprobar la clave (${e.message}); no se envía`);
    return;
  }

  try {
    const r = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify(payload),
    });
    const ok = r.status === 200 || r.status === 202;
    console.log(`indexnow: HTTP ${r.status} (${urlList.length} URLs) ${ok ? "OK" : "AVISO: respuesta inesperada"}`);
    if (!ok) console.warn(await r.text());
  } catch (e) {
    console.warn(`indexnow: AVISO, fallo de red (${e.message})`);
  }
}

main().catch((e) => console.warn(`indexnow: AVISO, ${e.message}`));
