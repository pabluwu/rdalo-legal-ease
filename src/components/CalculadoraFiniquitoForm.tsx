import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, Check, ChevronDown, Copy, Info, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useIndicadores } from "@/hooks/useIndicadores";
import {
  CAUSALES,
  CONSTANTES,
  MENSAJES_ALERTA_FINIQUITO,
  antiguedad,
  calcularFiniquito,
  sumarMeses,
  type CodigoCausal,
  type ResultadoFiniquito,
} from "@/lib/calculoFiniquito";
import { formatearMiles, formatoCLP, montoOCero, parseMontoCLP } from "@/lib/montos";
import { copiarAlPortapapeles, filaResumen } from "@/lib/resumenTexto";

export type CalculoFiniquitoMostrado = {
  resultado: ResultadoFiniquito;
  causal: CodigoCausal;
  causalTexto: string;
  avisoDado: boolean;
  cotizImpagas: boolean;
  /** Texto plano del cálculo (el mismo de "Copiar resumen"). */
  resumen: string;
  /** La UF usada es la constante de referencia, no la de la API ni una escrita a mano. */
  ufReferencial: boolean;
};

type Props = {
  /** Se llama (con pausa) cuando hay datos suficientes y el resultado cambia. */
  onCalculo: (calculo: CalculoFiniquitoMostrado | null) => void;
};

type Fila = { id: number; nombre: string; monto: string; incluir: boolean };

const FILAS_INICIALES: Omit<Fila, "id">[] = [
  { nombre: "Sueldo base", monto: "", incluir: true },
  { nombre: "Gratificación mensual", monto: "", incluir: true },
  { nombre: "Comisiones", monto: "", incluir: true },
  { nombre: "Bonos mensuales", monto: "", incluir: true },
  { nombre: "Horas extraordinarias", monto: "", incluir: false },
  { nombre: "Asignación familiar", monto: "", incluir: false },
  { nombre: "Aguinaldos o bonos anuales", monto: "", incluir: false },
  { nombre: "Colación", monto: "", incluir: false },
  { nombre: "Movilización", monto: "", incluir: false },
];

const campoBase =
  "h-12 text-base font-medium rounded-xl bg-muted/30 border-none focus-visible:ring-2 focus-visible:ring-primary";

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const fechaValida = (iso: string) =>
  ISO.test(iso) && !Number.isNaN(Date.parse(iso)) && iso >= "1981-08-14" && iso <= "2100-01-01";

const formatoFecha = (iso: string) => {
  const [y, m, d] = iso.split("-");
  return `${d}-${m}-${y}`;
};

/** Último día del mes anterior a la fecha de término (la UF que corresponde al pago). */
const ultimoDiaMesAnterior = (iso: string) => {
  const [y, m] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, 0)).toISOString().slice(0, 10);
};

const decimal = (valor: number, dec = 2) =>
  valor.toLocaleString("es-CL", { minimumFractionDigits: dec, maximumFractionDigits: dec });

const Linea = ({
  etiqueta,
  detalle,
  valor,
}: {
  etiqueta: string;
  detalle?: string;
  valor: number;
}) => (
  <div className="flex items-baseline justify-between gap-4 py-2 border-b border-border/50 last:border-0">
    <div>
      <p className="text-sm font-medium text-foreground">{etiqueta}</p>
      {detalle && <p className="text-xs text-muted-foreground">{detalle}</p>}
    </div>
    <p className="text-sm font-semibold tabular-nums whitespace-nowrap">{formatoCLP(valor)}</p>
  </div>
);

const CalculadoraFiniquitoForm = ({ onCalculo }: Props) => {
  const { toast } = useToast();
  const siguienteId = useRef(FILAS_INICIALES.length);

  const [fInicio, setFInicio] = useState("");
  const [fTermino, setFTermino] = useState("");
  const [causalRes, setCausalRes] = useState<CodigoCausal>("161");
  const [avisoDado, setAvisoDado] = useState(false);
  const [pct171, setPct171] = useState(String(CONSTANTES.PCT_171_DEFECTO));
  const [filas, setFilas] = useState<Fila[]>(() =>
    FILAS_INICIALES.map((f, id) => ({ ...f, id })),
  );

  const [avanzado, setAvanzado] = useState(false);
  const [diasMes, setDiasMes] = useState("");
  const [ferPend, setFerPend] = useState("");
  const [prog, setProg] = useState("");
  const [fUltAnivManual, setFUltAnivManual] = useState<string | null>(null);
  const [cotizImpagas, setCotizImpagas] = useState(false);
  const [fConvalida, setFConvalida] = useState("");
  const [adeudado, setAdeudado] = useState("");
  const [ufTexto, setUfTexto] = useState("");

  const [copiado, setCopiado] = useState(false);

  const causal = CAUSALES.find((c) => c.RES === causalRes) ?? CAUSALES[0];
  const fechasOk =
    fechaValida(fInicio) && fechaValida(fTermino) && fTermino >= fInicio;
  const fechasInvertidas = fechaValida(fInicio) && fechaValida(fTermino) && fTermino < fInicio;

  // UF del último día del mes anterior al término; si falla, valor referencial.
  const indicadores = useIndicadores({
    fecha: fechaValida(fTermino) ? ultimoDiaMesAnterior(fTermino) : undefined,
  });
  const ufManual = parseMontoCLP(ufTexto);
  const ufManualOk = Number.isFinite(ufManual) && ufManual > 0;
  const ufApi = indicadores.uf?.valor ?? null;
  const ufUsada = ufManualOk ? ufManual : (ufApi ?? CONSTANTES.UF_PAGO);
  const ufReferencial = !ufManualOk && ufApi === null;

  const fUltAnivCalculada = useMemo(() => {
    if (!fechasOk) return "";
    return sumarMeses(fInicio, antiguedad(fInicio, fTermino).a * 12);
  }, [fechasOk, fInicio, fTermino]);
  const fUltAniv = fUltAnivManual ?? fUltAnivCalculada;
  const fUltAnivOk = fechaValida(fUltAniv) && fUltAniv <= fTermino && fUltAniv >= fInicio;

  const rem = useMemo(
    () => filas.map((f) => ({ nombre: f.nombre, monto: montoOCero(f.monto), incluir: f.incluir })),
    [filas],
  );
  const hayBase = rem.some((f) => f.incluir && f.monto > 0);

  const entrada = useMemo(
    () => ({
      F_INICIO: fInicio,
      F_TERMINO: fTermino,
      RES: causalRes,
      AVISO_DADO: avisoDado,
      REM: rem,
      DIAS_MES: parseInt(diasMes, 10) || 0,
      FER_PEND: parseFloat(ferPend.replace(",", ".")) || 0,
      PROG: parseInt(prog, 10) || 0,
      F_ULT_ANIV: fUltAnivOk ? fUltAniv : undefined,
      PCT_171: Math.min(Math.max(parseFloat(pct171.replace(",", ".")) || 0, 0), 80),
      COTIZ_IMPAGAS: cotizImpagas,
      F_CONVALIDA: cotizImpagas && fechaValida(fConvalida) ? fConvalida : undefined,
      ADEUDADO: montoOCero(adeudado),
      UF_PAGO: ufUsada,
    }),
    [
      fInicio,
      fTermino,
      causalRes,
      avisoDado,
      rem,
      diasMes,
      ferPend,
      prog,
      fUltAnivOk,
      fUltAniv,
      pct171,
      cotizImpagas,
      fConvalida,
      adeudado,
      ufUsada,
    ],
  );

  const resultado = useMemo(
    () => (fechasOk && hayBase ? calcularFiniquito(entrada) : null),
    [fechasOk, hayBase, entrada],
  );

  const alertas = resultado?.alertas.filter((a) => a !== "F6") ?? [];

  const textoResumen = useMemo(() => {
    if (!resultado) return "";
    const r = resultado;
    const a = r.antiguedad;
    const lineas = [
      "Cálculo referencial de finiquito (acuerdalo.cl)",
      filaResumen("Causal", causal.texto),
      filaResumen("Periodo", `${formatoFecha(fInicio)} al ${formatoFecha(fTermino)}`),
      filaResumen(
        "Antigüedad",
        `${a.a} años, ${a.m} meses, ${a.d} días (se pagan ${a.ANOS_PAGO} años)`,
      ),
      filaResumen("Base de cálculo", `${formatoCLP(r.BASE)} (${decimal(r.BASE_UF)} UF)`),
      filaResumen(
        "Base topeada",
        `${formatoCLP(r.BASE_T)} (tope ${r.TOPE_UF} UF = ${formatoCLP(r.TOPE)})`,
      ),
      filaResumen("UF usada", `${decimal(r.UF_PAGO)}${ufReferencial ? " (valor referencial)" : ""}`),
      "",
      filaResumen("Remuneración de días trabajados", formatoCLP(r.REM_DIAS)),
      filaResumen(
        `Feriado proporcional (${decimal(r.FER_HAB)} días hábiles, ${decimal(r.FER_CORR)} corridos)`,
        formatoCLP(r.FERIADO),
      ),
      filaResumen("Indemnización sustitutiva del aviso previo", formatoCLP(r.AVISO)),
      filaResumen("Indemnización por años de servicio", formatoCLP(r.IAS)),
      filaResumen("Recargo", formatoCLP(r.RECARGO)),
      filaResumen(`Nulidad del despido (${r.NULIDAD_DIAS} días)`, formatoCLP(r.NULIDAD)),
      filaResumen("Remuneraciones adeudadas", formatoCLP(r.ADEUDADO)),
      "",
      filaResumen("TOTAL", `${formatoCLP(r.TOTAL)} (sin reajustes ni intereses)`),
    ];
    alertas.forEach((c) => lineas.push(`Aviso: ${MENSAJES_ALERTA_FINIQUITO[c]}`));
    lineas.push("Es una referencia y no reemplaza la revisión de un abogado.");
    return lineas.join("\n");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resultado, causal.texto, fInicio, fTermino, ufReferencial]);

  // Emite al padre con una pausa, para no disparar analítica en cada tecla.
  const onCalculoRef = useRef(onCalculo);
  onCalculoRef.current = onCalculo;
  useEffect(() => {
    if (!resultado) {
      onCalculoRef.current(null);
      return;
    }
    const t = setTimeout(
      () =>
        onCalculoRef.current({
          resultado,
          causal: causalRes,
          causalTexto: causal.texto,
          avisoDado,
          cotizImpagas,
          resumen: textoResumen,
          ufReferencial,
        }),
      1200,
    );
    return () => clearTimeout(t);
  }, [resultado, causalRes, causal.texto, avisoDado, cotizImpagas, textoResumen, ufReferencial]);

  const copiar = async () => {
    if (await copiarAlPortapapeles(textoResumen)) {
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } else {
      toast({
        title: "No se pudo copiar",
        description: "Tu navegador bloqueó el acceso al portapapeles.",
        variant: "destructive",
      });
    }
  };

  const cambiarFila = (id: number, cambio: Partial<Fila>) =>
    setFilas((prev) => prev.map((f) => (f.id === id ? { ...f, ...cambio } : f)));

  const agregarFila = () => {
    const id = siguienteId.current++;
    setFilas((prev) => [...prev, { id, nombre: "", monto: "", incluir: true }]);
  };

  const gratifAlta = alertas.includes("F4");
  const r = resultado;

  return (
    <div className="bg-card rounded-[2.5rem] shadow-2xl border border-border/50 p-6 md:p-10 space-y-6">
      {/* Fechas */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="f-inicio" className="text-sm font-semibold text-foreground">
            Inicio del contrato
          </Label>
          <Input
            id="f-inicio"
            type="date"
            value={fInicio}
            min="1981-08-14"
            max={fTermino || undefined}
            onChange={(e) => {
              setFInicio(e.target.value);
              setFUltAnivManual(null);
            }}
            className={campoBase}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="f-termino" className="text-sm font-semibold text-foreground">
            Término del contrato
          </Label>
          <Input
            id="f-termino"
            type="date"
            value={fTermino}
            min={fInicio || undefined}
            onChange={(e) => setFTermino(e.target.value)}
            className={campoBase}
          />
        </div>
      </div>
      {fechasInvertidas && (
        <p role="alert" className="text-sm text-destructive">
          La fecha de término no puede ser anterior al inicio del contrato.
        </p>
      )}

      {/* Causal */}
      <div className="space-y-1.5">
        <Label htmlFor="causal" className="text-sm font-semibold text-foreground">
          ¿Cómo terminó la relación laboral?
        </Label>
        <select
          id="causal"
          value={causalRes}
          onChange={(e) => setCausalRes(e.target.value as CodigoCausal)}
          className={`${campoBase} w-full px-3`}
        >
          {CAUSALES.map((c) => (
            <option key={c.RES} value={c.RES}>
              {c.texto}
            </option>
          ))}
        </select>
      </div>

      {causal.recargo === "PCT_171" && (
        <div className="space-y-1.5">
          <Label htmlFor="pct171" className="text-sm font-medium text-foreground">
            Recargo sobre la indemnización por años (%)
          </Label>
          <Input
            id="pct171"
            type="number"
            min={0}
            max={80}
            value={pct171}
            onChange={(e) => setPct171(e.target.value)}
            className={`${campoBase} w-32`}
          />
          <p className="text-xs text-muted-foreground">
            Va de 0 a 80 %: lo fija el tribunal. Por defecto, el máximo.
          </p>
        </div>
      )}

      {causal.aviso && (
        <div className="flex items-center justify-between gap-3 rounded-xl bg-muted/30 p-4">
          <Label htmlFor="aviso-dado" className="text-sm font-medium cursor-pointer">
            ¿Te avisaron por escrito con 30 días de anticipación?
          </Label>
          <Switch id="aviso-dado" checked={avisoDado} onCheckedChange={setAvisoDado} />
        </div>
      )}

      {/* Remuneración */}
      <div className="space-y-3">
        <div>
          <p className="text-sm font-semibold text-foreground">Remuneración mensual (bruta)</p>
          <p className="text-xs text-muted-foreground">
            Marca lo que entra en la base de cálculo. En remuneraciones variables, usa el
            promedio de los últimos 3 meses.
          </p>
        </div>
        <ul className="space-y-2">
          {filas.map((f) => (
            <li key={f.id} className="flex items-center gap-2">
              <Checkbox
                checked={f.incluir}
                onCheckedChange={(v) => cambiarFila(f.id, { incluir: v === true })}
                aria-label={`Incluir ${f.nombre || "partida"} en la base`}
                className="h-5 w-5"
              />
              <Input
                aria-label="Nombre de la partida"
                value={f.nombre}
                placeholder="Nombre"
                onChange={(e) => cambiarFila(f.id, { nombre: e.target.value })}
                className="h-11 flex-1 min-w-0 rounded-xl bg-muted/30 border-none text-sm"
              />
              <div className="relative w-32 sm:w-40 shrink-0">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                  $
                </span>
                <Input
                  aria-label={`Monto de ${f.nombre || "la partida"}`}
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="0"
                  value={f.monto}
                  onChange={(e) => cambiarFila(f.id, { monto: formatearMiles(e.target.value) })}
                  className="h-11 pl-7 rounded-xl bg-muted/30 border-none text-sm font-semibold"
                />
              </div>
              <button
                type="button"
                onClick={() => setFilas((prev) => prev.filter((x) => x.id !== f.id))}
                aria-label={`Quitar ${f.nombre || "partida"}`}
                className="p-2 text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
        <Button type="button" variant="ghost" size="sm" onClick={agregarFila} className="gap-1">
          <Plus className="h-4 w-4" />
          Agregar partida
        </Button>
      </div>

      {/* Avanzado */}
      <div className="rounded-2xl border border-border">
        <button
          type="button"
          onClick={() => setAvanzado((a) => !a)}
          aria-expanded={avanzado}
          aria-controls="finiquito-avanzado"
          className="w-full flex items-center justify-between gap-3 p-4 text-left"
        >
          <span>
            <span className="block text-sm font-semibold text-foreground">
              Más datos (opcional)
            </span>
            <span className="block text-xs text-muted-foreground">
              Días impagos del último mes, feriado pendiente, feriado progresivo, cotizaciones
              impagas (nulidad del despido) y sumas adeudadas.
            </span>
          </span>
          <ChevronDown
            className={`h-5 w-5 shrink-0 text-muted-foreground transition-transform ${avanzado ? "rotate-180" : ""}`}
          />
        </button>
        <AnimatePresence initial={false}>
          {avanzado && (
            <motion.div
              id="finiquito-avanzado"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="p-4 pt-0 space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="dias-mes" className="text-sm font-medium">
                      Días trabajados del último mes sin pagar
                    </Label>
                    <Input
                      id="dias-mes"
                      type="number"
                      min={0}
                      max={31}
                      value={diasMes}
                      placeholder="0"
                      onChange={(e) => setDiasMes(e.target.value)}
                      className={campoBase}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="fer-pend" className="text-sm font-medium">
                      Días hábiles de feriado pendientes de años anteriores
                    </Label>
                    <Input
                      id="fer-pend"
                      type="number"
                      min={0}
                      step="0.5"
                      value={ferPend}
                      placeholder="0"
                      onChange={(e) => setFerPend(e.target.value)}
                      className={campoBase}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="prog" className="text-sm font-medium">
                      Días de feriado progresivo
                    </Label>
                    <Input
                      id="prog"
                      type="number"
                      min={0}
                      value={prog}
                      placeholder="0"
                      onChange={(e) => setProg(e.target.value)}
                      className={campoBase}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="f-ult-aniv" className="text-sm font-medium">
                      Fecha de la última anualidad
                    </Label>
                    <Input
                      id="f-ult-aniv"
                      type="date"
                      value={fUltAniv}
                      onChange={(e) => setFUltAnivManual(e.target.value)}
                      className={campoBase}
                    />
                    <p className="text-xs text-muted-foreground">
                      Se calcula desde el inicio del contrato; cámbiala si corresponde.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-muted/30 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <Label htmlFor="cotiz" className="text-sm font-medium cursor-pointer">
                      Había cotizaciones previsionales impagas al terminar
                    </Label>
                    <Switch id="cotiz" checked={cotizImpagas} onCheckedChange={setCotizImpagas} />
                  </div>
                  {cotizImpagas && (
                    <div className="space-y-1.5">
                      <Label htmlFor="f-convalida" className="text-sm font-medium">
                        Fecha en que se pagaron (o fecha estimada)
                      </Label>
                      <Input
                        id="f-convalida"
                        type="date"
                        value={fConvalida}
                        min={fTermino || undefined}
                        onChange={(e) => setFConvalida(e.target.value)}
                        className={`${campoBase} bg-background`}
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="adeudado" className="text-sm font-medium">
                    Remuneraciones u otras sumas adeudadas
                  </Label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground">
                      $
                    </span>
                    <Input
                      id="adeudado"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      placeholder="0"
                      value={adeudado}
                      onChange={(e) => setAdeudado(formatearMiles(e.target.value))}
                      className={`${campoBase} pl-9`}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="uf" className="text-sm font-medium">
                    Valor de la UF (se obtiene sola; puedes corregirla)
                  </Label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground">
                      $
                    </span>
                    <Input
                      id="uf"
                      type="text"
                      inputMode="decimal"
                      autoComplete="off"
                      placeholder={decimal(ufApi ?? CONSTANTES.UF_PAGO)}
                      value={ufTexto}
                      onChange={(e) => setUfTexto(e.target.value.replace(/[^\d.,]/g, ""))}
                      className={`${campoBase} pl-9`}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Se usa la UF del último día del mes anterior al término.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {!r && (
        <p role="status" className="flex gap-2 text-sm text-muted-foreground">
          <Info className="h-4 w-4 mt-0.5 shrink-0" />
          <span>
            El resultado aparece apenas ingreses las dos fechas y al menos una partida de
            remuneración incluida.
          </span>
        </p>
      )}

      {r && (
        <div role="status" aria-live="polite" className="space-y-5 pt-2">
          <div className="rounded-2xl bg-primary/5 border border-primary/20 p-6 text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Total estimado
            </p>
            <p className="text-4xl md:text-5xl font-extrabold text-primary my-2">
              {formatoCLP(r.TOTAL)}
            </p>
            <p className="text-sm text-muted-foreground">sin reajustes ni intereses</p>
          </div>

          {alertas.map((codigo) => (
            <div
              key={codigo}
              className="flex gap-2 rounded-xl bg-amber-50 border border-amber-200 p-3 text-sm text-amber-900"
            >
              <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
              <span>
                {MENSAJES_ALERTA_FINIQUITO[codigo]}
                {codigo === "F4" && gratifAlta
                  ? ` (máximo ${formatoCLP(CONSTANTES.TOPE_GRAT_MES)} al mes)`
                  : ""}
              </span>
            </div>
          ))}

          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-muted/30 p-3 col-span-2 sm:col-span-1">
              <dt className="text-muted-foreground">Antigüedad</dt>
              <dd className="font-semibold">
                {r.antiguedad.a} años, {r.antiguedad.m} meses, {r.antiguedad.d} días
              </dd>
              <dd className="text-xs text-muted-foreground">
                Se pagan {r.antiguedad.ANOS_PAGO} años
              </dd>
            </div>
            <div className="rounded-xl bg-muted/30 p-3 col-span-2 sm:col-span-1">
              <dt className="text-muted-foreground">Base de cálculo</dt>
              <dd className="font-semibold">
                {formatoCLP(r.BASE)} · {decimal(r.BASE_UF)} UF
              </dd>
              <dd className="text-xs text-muted-foreground">
                Topeada: {formatoCLP(r.BASE_T)} (tope {r.TOPE_UF} UF = {formatoCLP(r.TOPE)})
              </dd>
            </div>
          </dl>

          <div className="rounded-xl border border-border px-4 py-2">
            <Linea
              etiqueta="Días trabajados del último mes"
              detalle={`${entrada.DIAS_MES} días`}
              valor={r.REM_DIAS}
            />
            <Linea
              etiqueta="Feriado proporcional"
              detalle={`${decimal(r.FER_HAB)} días hábiles · ${decimal(r.FER_CORR)} corridos`}
              valor={r.FERIADO}
            />
            {causal.aviso && (
              <Linea
                etiqueta="Indemnización sustitutiva del aviso previo"
                detalle={avisoDado ? "Se avisó con anticipación: no corresponde" : "Un mes de la base topeada"}
                valor={r.AVISO}
              />
            )}
            {causal.anos && (
              <Linea
                etiqueta="Indemnización por años de servicio"
                detalle={`${r.antiguedad.ANOS_PAGO} años sobre la base topeada`}
                valor={r.IAS}
              />
            )}
            {r.RECARGO > 0 && <Linea etiqueta="Recargo legal" valor={r.RECARGO} />}
            {cotizImpagas && (
              <Linea
                etiqueta="Nulidad del despido (art. 162)"
                detalle={`${r.NULIDAD_DIAS} días de remuneración`}
                valor={r.NULIDAD}
              />
            )}
            {r.ADEUDADO > 0 && (
              <Linea etiqueta="Remuneraciones adeudadas" valor={r.ADEUDADO} />
            )}
            <div className="flex items-baseline justify-between gap-4 pt-3">
              <p className="text-sm font-bold">Total</p>
              <p className="text-lg font-extrabold text-primary tabular-nums">
                {formatoCLP(r.TOTAL)}
              </p>
            </div>
          </div>

          <p className="flex gap-2 text-xs text-muted-foreground">
            <Info className="h-4 w-4 shrink-0" />
            <span>
              {MENSAJES_ALERTA_FINIQUITO.F6} Valores brutos, antes de descuentos. UF usada:{" "}
              ${decimal(r.UF_PAGO)}
              {ufReferencial ? " (valor referencial)" : ""}.
            </span>
          </p>

          <Button type="button" variant="outline" onClick={copiar} className="w-full h-12 rounded-xl">
            {copiado ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
            {copiado ? "Copiado" : "Copiar resumen"}
          </Button>
        </div>
      )}
    </div>
  );
};

export default CalculadoraFiniquitoForm;
