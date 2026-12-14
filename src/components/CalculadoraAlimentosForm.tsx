import { useMemo, useState, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calculator,
  AlertTriangle,
  Info,
  ChevronDown,
  Copy,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import {
  CONSTANTES,
  MAX_ALIMENTARIOS,
  MENSAJES_ALERTA,
  calcularAlimentos,
  normalizarAlimentarios,
  type ResultadoAlimentos,
} from "@/lib/calculoAlimentos";
import {
  formatearMiles,
  formatoCLP,
  formatoPorcentaje,
  montoOCero,
  parseMontoCLP,
} from "@/lib/montos";

/** Por debajo de este monto casi seguro falto escribir ceros ("800" en vez de "800.000"). */
const INGRESO_MINIMO_PLAUSIBLE = 10_000;

export type CalculoMostrado = {
  resultado: ResultadoAlimentos;
  alimentarios: number;
  ingresoAlimentante: number;
  conGastos: boolean;
};

type Props = {
  /** Se llama una vez, cuando la persona pulsa "Ver mi cálculo" con datos validos. */
  onCalculo: (calculo: CalculoMostrado) => void;
  /** Abre el flujo de pre-evaluacion con el monto sugerido. */
  onConsultar: (montoSugerido: number, alimentarios: number) => void;
  /** Contenido propio de la pagina que va justo antes del boton (p. ej. caso de pensionado). */
  antesDelBoton?: ReactNode;
  /** Se llama antes de calcular; si devuelve false, no se calcula. */
  puedeCalcular?: () => boolean;
};

const campoMonto =
  "pl-9 h-12 text-lg font-semibold rounded-xl bg-muted/30 border-none focus-visible:ring-2 focus-visible:ring-primary";

/** Campo de dinero con signo $ y puntos de miles. */
const CampoMonto = ({
  id,
  etiqueta,
  ayuda,
  valor,
  onCambio,
  placeholder = "0",
}: {
  id: string;
  etiqueta: string;
  ayuda?: string;
  valor: string;
  onCambio: (valor: string) => void;
  placeholder?: string;
}) => (
  <div className="space-y-1.5">
    <Label htmlFor={id} className="text-sm font-medium text-foreground">
      {etiqueta}
    </Label>
    <div className="relative">
      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-medium text-muted-foreground">
        $
      </span>
      <Input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder={placeholder}
        value={valor}
        onChange={(e) => onCambio(formatearMiles(e.target.value))}
        className={campoMonto}
      />
    </div>
    {ayuda && <p className="text-xs text-muted-foreground">{ayuda}</p>}
  </div>
);

/** Reparte el sugerido por hijo en pesos enteros; la diferencia de redondeo va al ultimo. */
const porHijoEnPesos = (resultado: ResultadoAlimentos) => {
  const redondeados = resultado.POR_HIJO.map((v) => Math.round(v));
  const diferencia =
    Math.round(resultado.SUGERIDO) - redondeados.reduce((s, v) => s + v, 0);
  if (redondeados.length > 0) redondeados[redondeados.length - 1] += diferencia;
  return redondeados;
};

const CalculadoraAlimentosForm = ({
  onCalculo,
  onConsultar,
  antesDelBoton,
  puedeCalcular,
}: Props) => {
  const { toast } = useToast();

  const [ingresoA, setIngresoA] = useState("");
  const [hijosTexto, setHijosTexto] = useState("1");
  const alimentarios = normalizarAlimentarios(parseInt(hijosTexto, 10));

  const [detalle, setDetalle] = useState(false);
  const [ingresoB, setIngresoB] = useState("");
  const [otras, setOtras] = useState("");
  const [gastos, setGastos] = useState<string[]>([]);
  const [hogar, setHogar] = useState("");
  const [adultosTexto, setAdultosTexto] = useState("1");
  const [cuidado, setCuidado] = useState(false);
  const [pcTexto, setPcTexto] = useState("20");

  const [mostrado, setMostrado] = useState(false);
  const [copiado, setCopiado] = useState(false);

  const entrada = useMemo(
    () => ({
      A: montoOCero(ingresoA),
      OTRAS: montoOCero(otras),
      B: montoOCero(ingresoB),
      n: alimentarios,
      G: Array.from({ length: alimentarios }, (_, k) => montoOCero(gastos[k] ?? "")),
      HOGAR: montoOCero(hogar),
      ADULTOS: parseInt(adultosTexto, 10) || 1,
      CUID: cuidado,
      PC: parseFloat(pcTexto.replace(",", ".")) || 0,
    }),
    [ingresoA, otras, ingresoB, alimentarios, gastos, hogar, adultosTexto, cuidado, pcTexto],
  );

  const resultado = useMemo(() => calcularAlimentos(entrada), [entrada]);
  const conGastos = resultado.N > 0;

  const alertas = resultado.alertas.filter(
    // A1 compara las necesidades con el minimo: sin gastos ingresados no dice nada util.
    (codigo) => !(codigo === "A1" && !conGastos),
  );

  const verCalculo = () => {
    if (puedeCalcular && !puedeCalcular()) return;
    const ingreso = parseMontoCLP(ingresoA);
    if (!Number.isFinite(ingreso) || ingreso <= 0) {
      toast({
        title: "Falta el ingreso",
        description: MENSAJES_ALERTA.A4,
        variant: "destructive",
      });
      return;
    }
    if (ingreso < INGRESO_MINIMO_PLAUSIBLE) {
      toast({
        title: "Revisa el monto",
        description: `Ingresaste ${formatoCLP(ingreso)}. Escribe el ingreso mensual completo, por ejemplo 800.000.`,
        variant: "destructive",
      });
      return;
    }
    setMostrado(true);
    onCalculo({
      resultado,
      alimentarios,
      ingresoAlimentante: ingreso,
      conGastos,
    });
  };

  const hijosEnPesos = porHijoEnPesos(resultado);

  const textoResumen = () => {
    const lineas = [
      "Cálculo referencial de pensión de alimentos (acuerdalo.cl)",
      `Monto sugerido: ${formatoCLP(resultado.SUGERIDO)} al mes`,
      resultado.PCT_INGRESO !== null
        ? `% del ingreso del alimentante: ${formatoPorcentaje(resultado.PCT_INGRESO)}`
        : "",
      `Promedio por alimentario: ${formatoCLP(resultado.PROMEDIO)}`,
      `Mínimo legal: ${formatoCLP(resultado.MINIMO)}`,
      `Tope disponible: ${formatoCLP(resultado.TOPE)}`,
    ];
    if (conGastos) {
      lineas.push(
        `Aporte según necesidades: ${formatoCLP(resultado.CARGA)} (${formatoPorcentaje(resultado.propA)})`,
        `Gastos propios: ${formatoCLP(resultado.PROPIOS)}`,
        `Cuota de gastos comunes: ${formatoCLP(resultado.CUOTA_P * alimentarios)}`,
        `Necesidad total: ${formatoCLP(resultado.N)}`,
        `Proporción de ingresos del alimentante: ${formatoPorcentaje(resultado.pA)}`,
      );
    }
    resultado.POR_HIJO.forEach((_, k) => {
      lineas.push(
        `Hijo/a ${k + 1}: necesidad ${formatoCLP(resultado.NEC[k])}, mínimo ${formatoCLP(resultado.MINIMO_POR_HIJO)}, sugerido ${formatoCLP(hijosEnPesos[k])}`,
      );
    });
    alertas.forEach((codigo) => lineas.push(`Aviso: ${MENSAJES_ALERTA[codigo]}`));
    lineas.push("Es una referencia y no reemplaza la decisión del tribunal.");
    return lineas.filter(Boolean).join("\n");
  };

  const copiarResumen = async () => {
    try {
      await navigator.clipboard.writeText(textoResumen());
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      toast({
        title: "No se pudo copiar",
        description: "Tu navegador bloqueó el acceso al portapapeles.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="bg-card rounded-[2.5rem] shadow-2xl border border-border/50 p-6 md:p-10 space-y-6">
      {/* Datos minimos */}
      <div className="space-y-4">
        <Label
          htmlFor="ingresos"
          className="text-sm font-semibold uppercase tracking-wider text-muted-foreground"
        >
          Ingreso mensual líquido de quien paga
        </Label>
        <div className="relative group">
          <span className="absolute left-5 top-1/2 -translate-y-1/2 text-2xl font-medium text-muted-foreground group-focus-within:text-primary transition-colors">
            $
          </span>
          <Input
            id="ingresos"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder="800.000"
            value={ingresoA}
            onChange={(e) => setIngresoA(formatearMiles(e.target.value))}
            className="pl-12 h-16 text-2xl font-bold rounded-2xl bg-muted/30 border-none focus-visible:ring-2 focus-visible:ring-primary transition-all"
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Líquido: la remuneración menos cotizaciones previsionales, salud e impuesto.
        </p>
      </div>

      <div className="space-y-3">
        <div className="flex justify-between items-end">
          <Label
            htmlFor="hijos"
            className="text-sm font-semibold uppercase tracking-wider text-muted-foreground"
          >
            Número de hijos
          </Label>
          <span className="text-2xl font-bold text-primary">{alimentarios}</span>
        </div>
        <Input
          id="hijos"
          type="number"
          min={1}
          max={MAX_ALIMENTARIOS}
          value={hijosTexto}
          onChange={(e) => setHijosTexto(e.target.value)}
          onBlur={() => setHijosTexto(String(alimentarios))}
          className="h-14 text-xl font-medium rounded-2xl bg-muted/30 border-none focus-visible:ring-2 focus-visible:ring-primary"
        />
      </div>

      {/* Detalle opcional */}
      <div className="rounded-2xl border border-border">
        <button
          type="button"
          onClick={() => setDetalle((abierto) => !abierto)}
          aria-expanded={detalle}
          aria-controls="detalle-calculo"
          className="w-full flex items-center justify-between gap-3 p-4 text-left"
        >
          <span>
            <span className="block text-sm font-semibold text-foreground">
              Afina el cálculo con los gastos (opcional)
            </span>
            <span className="block text-xs text-muted-foreground">
              Sin estos datos el resultado es el mínimo legal. Con ellos se calcula según las
              necesidades de los hijos.
            </span>
          </span>
          <ChevronDown
            className={`h-5 w-5 shrink-0 text-muted-foreground transition-transform ${detalle ? "rotate-180" : ""}`}
          />
        </button>

        <AnimatePresence initial={false}>
          {detalle && (
            <motion.div
              id="detalle-calculo"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="p-4 pt-0 space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <CampoMonto
                    id="ingreso-b"
                    etiqueta="Ingreso líquido del otro progenitor"
                    valor={ingresoB}
                    onCambio={setIngresoB}
                  />
                  <CampoMonto
                    id="otras-pensiones"
                    etiqueta="Otras pensiones que ya paga quien debe pagar"
                    ayuda="Se descuentan del tope del 50 %."
                    valor={otras}
                    onCambio={setOtras}
                  />
                </div>

                <div className="space-y-3">
                  <p className="text-sm font-medium text-foreground">
                    Gasto mensual propio de cada hijo
                  </p>
                  <p className="text-xs text-muted-foreground -mt-2">
                    Colegio o jardín, salud, alimentación, vestuario, movilización y otros gastos
                    que se puedan acreditar.
                  </p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {Array.from({ length: alimentarios }, (_, k) => (
                      <CampoMonto
                        key={k}
                        id={`gasto-hijo-${k + 1}`}
                        etiqueta={`Hijo/a ${k + 1}`}
                        valor={gastos[k] ?? ""}
                        onCambio={(v) =>
                          setGastos((previos) => {
                            const copia = [...previos];
                            copia[k] = v;
                            return copia;
                          })
                        }
                      />
                    ))}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <CampoMonto
                    id="gastos-hogar"
                    etiqueta="Gastos comunes del hogar"
                    ayuda="Arriendo o dividendo, luz, agua, gas e internet."
                    valor={hogar}
                    onCambio={setHogar}
                  />
                  <div className="space-y-1.5">
                    <Label htmlFor="adultos" className="text-sm font-medium text-foreground">
                      Adultos que viven en ese hogar
                    </Label>
                    <Input
                      id="adultos"
                      type="number"
                      min={1}
                      value={adultosTexto}
                      onChange={(e) => setAdultosTexto(e.target.value)}
                      onBlur={() =>
                        setAdultosTexto(String(Math.max(parseInt(adultosTexto, 10) || 1, 1)))
                      }
                      className="h-12 text-lg font-semibold rounded-xl bg-muted/30 border-none focus-visible:ring-2 focus-visible:ring-primary"
                    />
                  </div>
                </div>

                <div className="rounded-xl bg-muted/30 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <Label htmlFor="cuidado" className="text-sm font-medium cursor-pointer">
                      Considerar el cuidado personal como aporte
                    </Label>
                    <Switch id="cuidado" checked={cuidado} onCheckedChange={setCuidado} />
                  </div>
                  {cuidado && (
                    <div className="space-y-1.5">
                      <Label htmlFor="pc" className="text-sm font-medium text-foreground">
                        Valor del cuidado, % de la necesidad total
                      </Label>
                      <Input
                        id="pc"
                        type="number"
                        min={0}
                        max={100}
                        value={pcTexto}
                        onChange={(e) => setPcTexto(e.target.value)}
                        className="h-12 w-32 text-lg font-semibold rounded-xl bg-background border-none focus-visible:ring-2 focus-visible:ring-primary"
                      />
                      <p className="text-xs text-muted-foreground">
                        La ley no fija el porcentaje: cada tribunal lo pondera.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {antesDelBoton}

      <Button
        onClick={verCalculo}
        className="w-full h-16 text-xl font-bold rounded-2xl shadow-lg shadow-primary/20 hover:shadow-primary/30 active:scale-[0.98] transition-all"
        size="lg"
      >
        <Calculator className="w-6 h-6 mr-3" />
        Ver mi cálculo ahora
      </Button>

      {/* Resultado (se actualiza en vivo al cambiar cualquier campo) */}
      {mostrado && resultado.alertas.includes("A4") && (
        <p role="status" className="text-sm text-muted-foreground">
          {MENSAJES_ALERTA.A4}
        </p>
      )}

      {mostrado && !resultado.alertas.includes("A4") && (
        <div role="status" aria-live="polite" className="space-y-5 pt-2">
          <div className="rounded-2xl bg-primary/5 border border-primary/20 p-6 text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              {conGastos ? "Monto sugerido al mes" : "Mínimo legal por hijo al mes"}
            </p>
            <p className="text-4xl md:text-5xl font-extrabold text-primary my-2">
              {formatoCLP(conGastos ? resultado.SUGERIDO : resultado.MINIMO_POR_HIJO)}
            </p>
            {!conGastos && (
              <p className="text-sm text-muted-foreground">
                Detalle del cálculo más abajo
              </p>
            )}
          </div>

          {!conGastos && (
            <p className="flex gap-2 text-sm text-muted-foreground">
              <Info className="h-4 w-4 mt-0.5 shrink-0" />
              <span>
                No ingresaste gastos, así que este es el mínimo legal. Si abres «Afina el cálculo»
                y agregas los gastos de los hijos, se calcula según sus necesidades.
              </span>
            </p>
          )}

          {alertas.map((codigo) => (
            <div
              key={codigo}
              className="flex gap-2 rounded-xl bg-amber-50 border border-amber-200 p-3 text-sm text-amber-900"
            >
              <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
              <span>{MENSAJES_ALERTA[codigo]}</span>
            </div>
          ))}

          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-muted/30 p-3 col-span-2">
              <dt className="text-muted-foreground">
                Monto sugerido total al mes
                {resultado.PCT_INGRESO !== null &&
                  ` (${formatoPorcentaje(resultado.PCT_INGRESO)} del ingreso)`}
              </dt>
              <dd className="font-semibold">
                {formatoCLP(resultado.SUGERIDO)} · {formatoCLP(resultado.PROMEDIO)} por hijo en
                promedio
              </dd>
            </div>
            <div className="rounded-xl bg-muted/30 p-3">
              <dt className="text-muted-foreground">Mínimo legal</dt>
              <dd className="font-semibold">{formatoCLP(resultado.MINIMO)}</dd>
            </div>
            <div className="rounded-xl bg-muted/30 p-3">
              <dt className="text-muted-foreground">Tope disponible (50 %)</dt>
              <dd className="font-semibold">{formatoCLP(resultado.TOPE)}</dd>
            </div>
            {conGastos && (
              <>
                <div className="rounded-xl bg-muted/30 p-3">
                  <dt className="text-muted-foreground">Aporte según necesidades</dt>
                  <dd className="font-semibold">
                    {formatoCLP(resultado.CARGA)} ({formatoPorcentaje(resultado.propA)})
                  </dd>
                </div>
                <div className="rounded-xl bg-muted/30 p-3">
                  <dt className="text-muted-foreground">Necesidad total</dt>
                  <dd className="font-semibold">{formatoCLP(resultado.N)}</dd>
                </div>
              </>
            )}
          </dl>

          {conGastos && (
            <div className="rounded-xl border border-border p-4 text-sm space-y-1">
              <p className="font-semibold text-foreground mb-1">Cómo se llegó a la necesidad</p>
              <p className="flex justify-between">
                <span className="text-muted-foreground">Gastos propios de los hijos</span>
                <span>{formatoCLP(resultado.PROPIOS)}</span>
              </p>
              <p className="flex justify-between">
                <span className="text-muted-foreground">Cuota de gastos comunes de los hijos</span>
                <span>{formatoCLP(resultado.CUOTA_P * alimentarios)}</span>
              </p>
              <p className="flex justify-between">
                <span className="text-muted-foreground">
                  Proporción de ingresos de quien paga
                </span>
                <span>{formatoPorcentaje(resultado.pA)}</span>
              </p>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <caption className="sr-only">Reparto de la pensión por hijo</caption>
              <thead>
                <tr className="text-left text-muted-foreground border-b border-border">
                  <th scope="col" className="py-2 pr-3 font-medium">
                    Hijo/a
                  </th>
                  <th scope="col" className="py-2 pr-3 font-medium text-right">
                    Necesidad
                  </th>
                  <th scope="col" className="py-2 pr-3 font-medium text-right">
                    Mínimo
                  </th>
                  <th scope="col" className="py-2 font-medium text-right">
                    Sugerido
                  </th>
                </tr>
              </thead>
              <tbody>
                {resultado.POR_HIJO.map((_, k) => (
                  <tr key={k} className="border-b border-border/50">
                    <th scope="row" className="py-2 pr-3 text-left font-medium">
                      {k + 1}
                    </th>
                    <td className="py-2 pr-3 text-right">
                      {conGastos ? formatoCLP(resultado.NEC[k]) : "—"}
                    </td>
                    <td className="py-2 pr-3 text-right">
                      {formatoCLP(resultado.MINIMO_POR_HIJO)}
                    </td>
                    <td className="py-2 text-right font-semibold">{formatoCLP(hijosEnPesos[k])}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={copiarResumen}
              className="flex-1 h-12 rounded-xl"
            >
              {copiado ? (
                <Check className="w-4 h-4 mr-2" />
              ) : (
                <Copy className="w-4 h-4 mr-2" />
              )}
              {copiado ? "Copiado" : "Copiar resumen"}
            </Button>
            <Button
              type="button"
              onClick={() => onConsultar(resultado.SUGERIDO, alimentarios)}
              className="flex-1 h-12 rounded-xl"
            >
              Quiero que revisen mi caso
            </Button>
          </div>

          <p className="text-xs text-muted-foreground">
            Referencia basada en la Ley N° 14.908 (mínimo del art. 3 y tope del art. 7, con un
            ingreso mínimo de {formatoCLP(CONSTANTES.IMR)}). No reemplaza la decisión del
            tribunal, que pondera las necesidades del hijo y las facultades de quien paga.
          </p>
        </div>
      )}
    </div>
  );
};

export default CalculadoraAlimentosForm;
