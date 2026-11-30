/**
 * Base de la API del sitio. En desarrollo se puede apuntar a una API local con
 * VITE_API_URL=http://localhost:3000; en producción queda api.acuerdalo.cl.
 */
export const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? "https://api.acuerdalo.cl";
