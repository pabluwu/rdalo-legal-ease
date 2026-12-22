# Seguimiento semanal — calculadora de pensión

> **Qué se mide:** la **posición** de `/calculadora-pension` en sus consultas cabeza.
> **Qué no se mide como señal:** los clics.
>
> Entre mayo y septiembre de 2026 la calculadora sumó **3 clics en 22 semanas**. Una
> semana con 1 clic y la siguiente con 0 no es una caída del 100 %, es ruido. La posición
> media sí se mueve de forma legible semana a semana, y se movió antes que los clics
> cuando la página se hundió en mayo: la posición ya estaba en 33 el 10 de mayo, cuando
> los clics todavía podían pasar por casualidad.
>
> Los clics se miran una vez al mes, como confirmación, no como señal semanal.

---

## Rutina de los lunes (5 minutos)

1. Search Console → **Rendimiento** → *Resultados de búsqueda*.
2. Filtro **Página** → *URL exacta* → `https://acuerdalo.cl/calculadora-pension`.
3. **Fecha** → *Personalizado* → lunes a domingo de la semana que acaba de cerrar.
4. Pestaña **Consultas** → botón **EXPORTAR** → *Descargar CSV* (baja un `.zip`).
5. En este repositorio:

```bash
python3 scripts/seo-posiciones.py ~/Downloads/acuerdalo.cl-Performance-on-Search-AAAA-MM-DD.zip
```

El script añade una fila por consulta seguida a `seo-posiciones.csv`. Es idempotente: si
se repite la misma semana, avisa y no duplica. Para ver la serie completa:

```bash
python3 scripts/seo-posiciones.py --tendencia
```

El `.zip` descargado no hace falta guardarlo: el histórico vive en el CSV.

> ⚠️ **El filtro de página importa.** Sin él, el export mezcla la calculadora con las
> guías de divorcio, que están en posición 70-90 y arrastran la media hacia abajo. La
> "posición media del sitio" de 48 en mayo no describe a ninguna página real.

---

## Línea base (export del 2 de octubre de 2026, 12 meses)

Posición de las consultas que se siguen. Son los números con los que hay que comparar las
primeras semanas tras el deploy de octubre.

| Consulta | Impresiones | Posición |
|---|---:|---:|
| calculadora de pensión de alimentos chile | 116 | 7,7 |
| calculadora de pensión de alimentos | 84 | 12,0 / 37,7 ⁽¹⁾ |
| calculo pension alimentos | 17 | 39,8 |
| calcular pension de alimentos | 52 | 21,2 |
| **porcentaje de pensión alimenticia por 3 hijos** | 28 | **9,2** |
| **porcentaje de pensión alimenticia por 1 hijos** | 7 | **4,3** |
| porcentaje de pensión alimenticia por 2 hijos | 5 | 35,4 |
| **cuanto debe pagar de pension alimenticia segun su sueldo** | 10 | **1,0** |
| **cálculo pensión alimenticia según sueldo** | 7 | **1,0** |
| **tabla para calcular pension de alimentos** | 4 | **1,8** |
| como se saca el porcentaje de pension alimenticia | 6 | 3,0 |

⁽¹⁾ Google reporta por separado la consulta con tilde y sin tilde. El script las normaliza
al registrar, pero en la interfaz aparecen como dos filas.

**Página completa:** 4.209 impresiones, 60 clics, posición media 8,81 (12 meses).

### Cómo leer las posiciones 1-3 con pocas impresiones

Las cuatro consultas en negrita con posición ≈1 tienen entre 4 y 10 impresiones. Una
posición 1 sobre 4 impresiones no significa "estamos primeros": significa que esa consulta
se buscó 4 veces, probablemente de forma muy específica y con poca competencia, y ahí
salimos arriba. **No** son victorias consolidadas.

Lo que sí es señal es el **patrón**: de las 255 consultas del export, 99 están en posición
10 o mejor, y **50 de ellas** son de la familia "porcentaje / según sueldo / tabla / cuánto
por N hijos", con pocas impresiones cada una. Sumadas valen más que la consulta cabeza, y es el tipo de demanda
que una página con tablas y respuestas directas puede capturar sin pelear contra bcn.cl.
Por eso se siguen como grupo, no una a una.

---

## Umbrales de decisión

Marcas para no quedarse mirando el gráfico sin decidir nada.

| Cuándo | Qué mirar | Qué hacer |
|---|---|---|
| **Semanas 1-2** tras el deploy | ¿Google volvió a rastrear? Inspección de URL → *Último rastreo* | Si sigue con fecha vieja, solicitar indexación otra vez |
| **Semanas 2-4** | "calculadora de pensión de alimentos chile" | Si no se mueve de 7-8, el problema no era el título |
| **Semanas 4-8** | Las consultas de cola larga de la tabla | Si suben y suman impresiones, las secciones funcionan |
| **Semanas 8-12** | Impresiones de la página completa | Volver a ~2.000/mes sería recuperar el nivel de abril |
| **Cualquier momento** | Una sección de cola larga pasa de ~150 impresiones/mes de forma sostenida | Ahí sí conviene sacarla a página propia (ver PLAN-SEO.md, Fase 5) |

---

## Histórico

`seo-posiciones.csv` — una fila por semana y consulta, generada por el script. Se versiona
en el repositorio a propósito: es el único registro de posiciones que sobrevive a los
16 meses de retención de Search Console.

---

## Revisión de indexación del 14-dic-2026

**Google (Search Console → Indexación, actualizado el 10-dic):** 9 páginas indexadas y 11 sin indexar.

| Motivo | URL | Lectura |
| --- | --- | --- |
| Página con redirección (6) | URLs antiguas | Esperado. |
| 404 (1) | `/cdn-cgi/l/email-protection` | Artefacto de Cloudflare Email Obfuscation, no es una página del sitio. Desaparece al desactivarlo en el panel. |
| Duplicada sin canónica (1) | `https://api-michelle.acuerdalo.cl/` | Subdominio de API. No es del sitio; sin acción. |
| Rastreada, sin indexar (1) | `https://api.acuerdalo.cl/` | Subdominio de API, rastreado el 4-dic. Sin acción. |
| Descubierta, sin indexar (2) | `/guias/visitas-y-cuidado-personal`, `/quienes-somos` | **Son las dos páginas reales pendientes.** Nunca rastreadas (último rastreo N/D). |

Conclusión: de las 11 URLs del sitemap faltan por indexar en Google solo `/guias/visitas-y-cuidado-personal` y `/quienes-somos`; el resto de lo «sin indexar» son redirecciones antiguas y subdominios de API.

**Bing (URL Inspection):**
- `/guias/finiquito` y `/guias/convenio-y-condonacion-tgr`: **indexadas** («Indexed successfully»). IndexNow funcionó.
- La copia indexada marca «Meta Description too long or too short» y 3 imágenes sin `alt`. En el HTML actual las descripciones miden 153-154 caracteres y las 3 imágenes tienen `alt`. La prueba **Live URL** de la guía TGR (14-dic) da «No SEO/GEO issues found», así que los avisos vienen de una copia anterior de Bing.
- Sitemap: 11 URLs descubiertas, rastreado el 12-dic. Rendimiento de Bing: 30 impresiones y 0 clics desde el 10-dic (la propiedad se importó el 9-dic).

**Acciones derivadas**
- [x] Indexación solicitada el 14-dic en Search Console para `/quienes-somos` y `/guias/visitas-y-cuidado-personal`. Google no detectaba ninguna página de referencia para `/quienes-somos` (solo el sitemap), y la guía de visitas solo aparece enlazada desde `/guias/medidas-de-proteccion/marco-teorico`.
- [x] Enlaces internos revisados el 14-dic: no hacen falta más. `/quienes-somos` está en la navbar, el footer y el home; la guía de visitas, en el footer, el FAQ, `/guias` y varias guías. Que Google no detecte una página de referencia se debe a que aún no las ha rastreado. Revisar el estado el 21-dic.
- [x] Cloudflare Web Analytics desactivado (comprobado en producción el 14-dic: sin `cloudflareinsights`).
- [x] Email Obfuscation desactivado en Cloudflare y caché purgada (comprobado el 14-dic: 0 enlaces `email-protection` en home, `/quienes-somos` y guías). El 404 de `/cdn-cgi/l/email-protection` saldrá del informe de Search Console cuando Google lo vuelva a rastrear.
- [ ] Opcional: bloquear `api*.acuerdalo.cl` a los buscadores (`X-Robots-Tag: noindex`) para que dejen de aparecer en el informe.

---

## Serie semanal (lunes a domingo)

Una fila por semana, para ver cómo cambia el sitio entero. La posición de las consultas
de la calculadora sigue en `seo-posiciones.csv`.

| Semana | Google impr. | Google clics | Google pos. | Calculadora (impr. · pos.) | Indexadas Google | Bing impr. · clics | Sesiones Clarity desde buscadores | Sesiones calculadora |
| --- | ---: | ---: | ---: | --- | ---: | --- | ---: | ---: |
| 7–13 dic | 222 | 3 | 28,7 | 101 · 17,3 (2 clics) | 9 | 36 · 0 ⁽¹⁾ | 3 | 7 |
| 14–20 dic | 428 | 2 | 14,3 | 105 · 10,8 (0 clics) | 12 | 169 · 4 | 7 | 9 |

⁽¹⁾ Bing solo tiene datos desde el 10-dic (propiedad importada el 9-dic).

---

## Revisión semanal del 22-dic-2026 (semana 14–20 dic)

**Lo principal:** la guía `/guias/ley-uber`, publicada el 15-dic, ya es la página con más
impresiones de Google (186, posición 6,2, 2 clics). Las impresiones del sitio casi se
duplicaron (222 → 428) y la posición media pasó de 28,7 a 14,3, sobre todo por esa guía.

**Google por página**

| Página | Impr. | Clics | Pos. | Semana anterior |
| --- | ---: | ---: | ---: | --- |
| `/guias/ley-uber` | 186 | 2 | 6,2 | nueva |
| `/calculadora-pension` | 105 | 0 | 10,8 | 101 · 17,3 |
| `/guias/convenio-y-condonacion-tgr` | 52 | 0 | 12,0 | 22 · 10,1 |
| `/guias/finiquito` | 39 | 0 | 31,6 | 29 · 25,3 |
| `/guias/visitas-y-cuidado-personal` | 19 | 0 | 34,8 | sin impresiones |
| `/divorcio-en-chile` | 11 | 0 | 78,0 | 25 · 74,3 |
| `/guias/pension-de-alimentos` | 4 | 0 | 68,2 | 14 · 69,4 |

- Móvil: posición 6,8 (292 impr.). Escritorio: 31,1 (133 impr.).
- Calculadora: la página sube de 17,3 a 10,8, pero de las consultas que se siguen solo
  «calculadora de pensión de alimentos» tuvo impresiones (1, posición 38). La mejora
  viene de consultas que Google no muestra.
- Ley Uber: las consultas son «ley uber» (8,5), «cuándo sale / cuándo rige la ley uber»
  (6–10). CTR 1,1 % en posición 6: bajo para esa posición.

**Indexación (Search Console):** 12 indexadas y 0 «descubierta, sin indexar».
`/quienes-somos` y `/guias/visitas-y-cuidado-personal` ya entraron (indexación
solicitada el 14-dic). Las 9 sin indexar son las 6 redirecciones antiguas, el 404 de
`/cdn-cgi/l/email-protection` y los subdominios de API.

**Bing:** 169 impresiones y 4 clics (los 4 el 14 y 15-dic). Las impresiones diarias
bajan desde el pico del 16-dic (40 → 12 el 20-dic): revisar si sigue la próxima semana.

**Clarity:** 55 sesiones directas, 6 de Bing, 1 de Google, 2 de Instagram. 9 sesiones en
la calculadora. Los eventos propios (`calculo_pension`, `whatsapp_click`) no se ven desde
la conexión de Clarity: hay que mirarlos en el panel.

**Acciones**
- [ ] Ley Uber: la Contraloría tomó razón del reglamento (Decreto 95/2026 del MTT) el
  10-dic, pero al 22-dic no aparece publicado en el Diario Oficial. El día que se publique,
  actualizar la guía con la fecha de publicación y de vigencia (publicación + 30 días), y
  llevar esa fecha al título y la descripción.
- [ ] Ley Uber: si el CTR sigue bajo 2 % con la posición en 6, probar un título que
  responda «cuándo rige».
- [ ] `/divorcio-en-chile` sigue en posición 74–78: decidir si se reescribe.
- [ ] Bing: confirmar si la baja de impresiones diarias continúa.
