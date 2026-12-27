/**
 * `FAQPage` a partir de las preguntas que la página ya muestra.
 *
 * Google retiró los resultados enriquecidos de FAQ en mayo de 2026, pero el
 * marcado lo siguen leyendo Bing/Copilot y los asistentes que citan páginas.
 * Las citas en IA que registra Clarity (sep–dic 2026) caen solo en páginas con
 * `FAQPage`.
 *
 * `text` tiene que decir lo mismo que la respuesta visible: el chequeo
 * `scripts/check-faq.mjs` falla el build si una frase del marcado no aparece
 * en el HTML de la página.
 */
export type FaqItem = { question: string; text: string };

export function buildFaqJsonLd(items: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.text },
    })),
  };
}
