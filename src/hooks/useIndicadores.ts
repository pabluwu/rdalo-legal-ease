import { useEffect, useState } from "react";
import { API_BASE } from "@/lib/api";

export type Indicador = { valor: number; fecha: string };

export type Indicadores = {
  uf: Indicador | null;
  utm: Indicador | null;
  uta: Indicador | null;
  cargando: boolean;
  error: boolean;
};

const VACIO: Indicadores = { uf: null, utm: null, uta: null, cargando: true, error: false };

const normalizar = (x: unknown): Indicador | null => {
  if (!x || typeof x !== "object") return null;
  const { valor, fecha } = x as { valor?: unknown; fecha?: unknown };
  const n = typeof valor === "number" ? valor : Number(valor);
  if (!Number.isFinite(n) || n <= 0) return null;
  return { valor: n, fecha: typeof fecha === "string" ? fecha : "" };
};

/**
 * UF, UTM y UTA desde la API. Nunca lanza: si falla devuelve null en cada
 * indicador y las calculadoras usan sus constantes como "valor referencial".
 * El fetch ocurre solo en useEffect, por lo que es seguro en el prerenderizado.
 */
export function useIndicadores(opciones: { fecha?: string } = {}): Indicadores {
  const { fecha } = opciones;
  const [estado, setEstado] = useState<Indicadores>(VACIO);

  useEffect(() => {
    const controlador = new AbortController();
    const url = `${API_BASE}/api/indicadores${fecha ? `?fecha=${encodeURIComponent(fecha)}` : ""}`;
    setEstado((e) => (e.cargando ? e : { ...e, cargando: true }));

    (async () => {
      try {
        const resp = await fetch(url, { signal: controlador.signal });
        // Un 404 puede traer igualmente algunos indicadores; se intenta leer.
        const datos = (await resp.json().catch(() => null)) as Record<string, unknown> | null;
        const uf = normalizar(datos?.uf);
        const utm = normalizar(datos?.utm);
        const uta = normalizar(datos?.uta);
        setEstado({ uf, utm, uta, cargando: false, error: !resp.ok && !uf && !utm && !uta });
      } catch {
        if (controlador.signal.aborted) return;
        setEstado({ uf: null, utm: null, uta: null, cargando: false, error: true });
      }
    })();

    return () => controlador.abort();
  }, [fecha]);

  return estado;
}
