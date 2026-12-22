import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calculator,
  AlertTriangle,
  Info,
  ChevronDown,
  Copy,
  Check,
  Plus,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useIndicadores } from "@/hooks/useIndicadores";
import {
  CBR_RECARGO_ALTO,
  CONSTANTES,
  MENSAJES_ALERTA,
  calcularPosesionEfectiva,
  tieneRecargoAlto,
  type Asignatario,
  type Bien,
  type CodigoAlerta,
  type Orden,
  type Parentesco,
  type ResultadoPosesion,
  type TipoBien,
  type TipoSucesion,
} from "@/lib/calculoPosesionEfectiva";
import {
  formatearMiles,
  formatoCLP,
  formatoPorcentaje,
  montoOCero,
} from "@/lib/montos";
import { copiarAlPortapapeles, filaResumen } from "@/lib/resumenTexto";

export type CalculoPosesion = {
  resultado: ResultadoPosesion;
  tipo: TipoSucesion;
  orden: Orden;
  hayInmuebles: boolean;
  /** Herederos ingresados a mano (testada o modo manual). */
  manual: boolean;
  nBienes: number;
  /** Texto plano del calculo, para adjuntar al CTA. */
  resumen: string;
  /** true solo cuando la persona pulsa "Ver mi costo"; false en las actualizaciones en vivo. */
  nuevo: boolean;
};

type Props = {
  /** Se llama al pulsar "Ver mi costo" (nuevo = true) y en cada cambio posterior (nuevo = false). */
  onCalculo: (calculo: CalculoPosesion) => void;
};

type FilaBien = {
  id: number;
  nombre: string;
  tipo: TipoBien;
  valor: string;
  social: boolean;
  cbr: string;
};

type FilaAsig = { id: number; nombre: string; pct: string; parentesco: Parentesco };

const TIPOS_BIEN: { valor: TipoBien; etiqueta: string }[] = [
  { valor: "inmueble", etiqueta: "Inmueble" },
  { valor: "vehiculo", etiqueta: "Vehículo" },
  { valor: "cuenta", etiqueta: "Cuenta o inversión" },
  { valor: "otro", etiqueta: "Otro" },
];

const AYUDA_VALOR: Record<TipoBien, string> = {
  inmueble: "Avalúo fiscal (aparece en el certificado de avalúo del SII).",
  vehiculo: "Tasación fiscal del vehículo.",
  cuenta: "Saldo a la fecha del fallecimiento.",
  otro: "Valor estimado del bien.",
};

/** Conservadores mas comunes. Los de recargo alto salen de `CBR_RECARGO_ALTO`. */
const CONSERVADORES = [
  ...CBR_RECARGO_ALTO,
  "Puente Alto",
  "Maipú",
  "San Bernardo",
  "Talagante",
  "Melipilla",
  "Colina",
  "Buin",
  "Quilpué",
  "Villa Alemana",
  "Quillota",
  "San Antonio",
  "Rancagua",
  "Curicó",
  "Talca",
  "Linares",
  "Chillán",
  "Concepción",
  "Los Ángeles",
  "Temuco",
  "Valdivia",
  "Osorno",
  "Puerto Montt",
  "Coquimbo",
  "La Serena",
  "Copiapó",
  "Antofagasta",
  "Iquique",
  "Arica",
  "Punta Arenas",
];
const OTROS_CBR = ["Otro", "Otro 2", "Otro 3", "Otro 4"];

const PARENTESCOS: { valor: Parentesco; etiqueta: string }[] = [
  { valor: "directo", etiqueta: "Directo (hijo, cónyuge, padre, madre, nieto)" },
  { valor: "colateral", etiqueta: "Colateral de 2.º a 4.º grado (hermano, sobrino, tío, primo)" },
  { valor: "otro", etiqueta: "Otro (sin parentesco o más lejano)" },
];

const ETIQUETA_PARENTESCO: Record<Parentesco, string> = {
  directo: "Directo",
  colateral: "Colateral",
  otro: "Otro",
};

const campoMonto =
  "pl-9 h-12 text-lg font-semibold rounded-xl bg-muted/30 border-none focus-visible:ring-2 focus-visible:ring-primary";
const campoBase =
  "h-12 rounded-xl bg-muted/30 border-none focus-visible:ring-2 focus-visible:ring-primary";
const campoSelect =
  "h-12 w-full rounded-xl bg-muted/30 px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";
const etiquetaSeccion = "text-sm font-semibold uppercase tracking-wider text-muted-foreground";

const num2 = (n: number) =>
  n.toLocaleString("es-CL", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const textoPct = (texto: string) => parseFloat(texto.replace(",", ".")) || 0;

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

const Plegable = ({
  id,
  titulo,
  descripcion,
  abierto,
  onToggle,
  children,
}: {
  id: string;
  titulo: string;
  descripcion: string;
  abierto: boolean;
  onToggle: () => void;
  children: ReactNode;
}) => (
  <div className="rounded-2xl border border-border">
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={abierto}
      aria-controls={id}
      className="w-full flex items-center justify-between gap-3 p-4 text-left"
    >
      <span>
        <span className="block text-sm font-semibold text-foreground">{titulo}</span>
        <span className="block text-xs text-muted-foreground">{descripcion}</span>
      </span>
      <ChevronDown
        className={`h-5 w-5 shrink-0 text-muted-foreground transition-transform ${abierto ? "rotate-180" : ""}`}
      />
    </button>
    <AnimatePresence initial={false}>
      {abierto && (
        <motion.div
          id={id}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="overflow-hidden"
        >
          <div className="p-4 pt-0 space-y-4">{children}</div>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
);

const ETIQUETA_ORDEN: Record<string, string> = {
  "1": "Hijos (con o sin cónyuge)",
  "2": "Cónyuge o padres, sin hijos",
  manual: "Otros herederos (ingreso manual)",
};

/** Texto plano del calculo para "Copiar resumen" y para adjuntar al CTA. */
const armarResumen = (
  r: ResultadoPosesion,
  tipo: TipoSucesion,
  ordenTxt: string,
  referencial: boolean,
): string => {
  const lineas = [
    "Cálculo referencial del costo de posesión efectiva (acuerdalo.cl)",
    filaResumen("Sucesión", tipo === "testada" ? "testada (con testamento)" : "intestada"),
    tipo === "intestada" ? filaResumen("Herederos", ordenTxt) : "",
    filaResumen("UTM", `${formatoCLP(r.UTM)}${referencial ? " (referencial)" : ""}`),
    filaResumen("UTA", `${formatoCLP(r.UTA)}${referencial ? " (referencial)" : ""}`),
    filaResumen("Masa de bienes", `${formatoCLP(r.MASA)} (${num2(r.MASA_UTA)} UTA), tramo ${r.TRAMO}`),
    filaResumen("Registro Civil", formatoCLP(r.RC)),
    filaResumen("Conservadores distintos", r.N_CBR),
    filaResumen("Inscripción de la posesión efectiva", formatoCLP(r.PE_CBR)),
    tipo === "testada" ? filaResumen("Inscripción del testamento", formatoCLP(r.TEST_CBR)) : "",
    filaResumen("Inscripción especial de herencia", formatoCLP(r.IEH)),
    filaResumen("Factor de rebaja del Conservador", `${r.factor * 100} %`),
    filaResumen("Total Conservador", formatoCLP(r.CBR)),
    filaResumen("Otros gastos", formatoCLP(r.OTROS_G)),
    filaResumen("Costo del trámite", formatoCLP(r.COSTOS)),
    filaResumen("Acervo líquido", formatoCLP(r.LIQUIDO)),
  ];
  r.asignatarios.forEach((a) => {
    lineas.push(
      `${a.nombre} (${ETIQUETA_PARENTESCO[a.parentesco]}): cuota ${formatoPorcentaje(a.cuota)}, valor ${formatoCLP(a.VALOR)} (${num2(a.VALOR_UTM)} UTM), exención ${num2(a.EXENCION)} UTM, base ${num2(a.LIQ)} UTM, tasa ${(a.tasa * 100).toLocaleString("es-CL")} %, recargo ${a.recargo * 100} %, impuesto ${formatoCLP(a.IMP)}`,
    );
  });
  lineas.push(
    filaResumen("Impuesto a la herencia total", formatoCLP(r.IMPUESTO_TOTAL)),
    filaResumen("Total estimado", formatoCLP(r.TOTAL)),
  );
  r.alertas.forEach((c) => lineas.push(`Aviso: ${MENSAJES_ALERTA[c]}`));
  return lineas.filter(Boolean).join("\n");
};

const ALERTAS_DE_ATENCION: CodigoAlerta[] = ["P1", "P4", "P5", "P6"];

const CalculadoraPosesionForm = ({ onCalculo }: Props) => {
  const { toast } = useToast();
  const indicadores = useIndicadores();
  const siguienteId = useRef(2);

  const [tipo, setTipo] = useState<TipoSucesion>("intestada");
  const [socConyugal, setSocConyugal] = useState(false);
  const [bienes, setBienes] = useState<FilaBien[]>([
    { id: 1, nombre: "", tipo: "inmueble", valor: "", social: false, cbr: "" },
  ]);

  const [orden, setOrden] = useState<"1" | "2" | "manual">("1");
  const [hijosTexto, setHijosTexto] = useState("1");
  const [conyuge, setConyuge] = useState(false);
  const [ascend, setAscend] = useState(false);
  const [asig, setAsig] = useState<FilaAsig[]>([
    { id: 100, nombre: "", pct: "", parentesco: "directo" },
  ]);

  const [deudas, setDeudas] = useState("");
  const [gastos, setGastos] = useState("");
  const [honor, setHonor] = useState("");
  const [publicaciones, setPublicaciones] = useState("");
  const [otrosGastos, setOtrosGastos] = useState("");
  const [abiertoGastos, setAbiertoGastos] = useState(false);
  const [abiertoIndicadores, setAbiertoIndicadores] = useState(false);
  const [utmManual, setUtmManual] = useState<string | null>(null);
  const [utaManual, setUtaManual] = useState<string | null>(null);

  const [mostrado, setMostrado] = useState(false);
  const [copiado, setCopiado] = useState(false);

  const testada = tipo === "testada";
  const manual = testada || orden === "manual";
  const nHijos = Math.min(Math.max(parseInt(hijosTexto, 10) || 1, 1), 30);

  // UTM y UTA: la API, o si falla las constantes (valor referencial); se pueden editar.
  const utmBase = indicadores.utm?.valor ?? CONSTANTES.UTM;
  const utaBase = indicadores.uta?.valor ?? CONSTANTES.UTA;
  const utmTexto = utmManual ?? formatearMiles(String(Math.round(utmBase)));
  const utaTexto = utaManual ?? formatearMiles(String(Math.round(utaBase)));
  const utm = montoOCero(utmTexto) || utmBase;
  const uta = montoOCero(utaTexto) || utaBase;
  const referencial =
    !indicadores.cargando &&
    ((utmManual === null && !indicadores.utm) || (utaManual === null && !indicadores.uta));

  const entrada = useMemo(() => {
    const bienesCalc: Bien[] = bienes.map((b) => ({
      nombre: b.nombre,
      tipo: b.tipo,
      valor: montoOCero(b.valor),
      social: socConyugal && b.social,
      cbr: b.tipo === "inmueble" ? b.cbr : undefined,
    }));
    const asignatarios: Asignatario[] = asig.map((a, i) => ({
      nombre: a.nombre.trim() || `Heredero ${i + 1}`,
      porcentaje: textoPct(a.pct),
      parentesco: a.parentesco,
    }));
    return {
      tipo,
      bienes: bienesCalc,
      DEUDAS: montoOCero(deudas),
      GASTOS: montoOCero(gastos),
      HONOR: montoOCero(honor),
      PUBLIC: montoOCero(publicaciones),
      OTROS: montoOCero(otrosGastos),
      orden: testada ? ("manual" as const) : orden === "manual" ? ("manual" as const) : (Number(orden) as 1 | 2),
      nHijos,
      conyuge,
      ascendientes: ascend,
      asignatarios,
      UTM: utm,
      UTA: uta,
    };
  }, [
    tipo,
    testada,
    bienes,
    socConyugal,
    asig,
    deudas,
    gastos,
    honor,
    publicaciones,
    otrosGastos,
    orden,
    nHijos,
    conyuge,
    ascend,
    utm,
    uta,
  ]);

  const resultado = useMemo(() => calcularPosesionEfectiva(entrada), [entrada]);

  const calculo = useMemo<Omit<CalculoPosesion, "nuevo">>(
    () => ({
      resultado,
      tipo,
      orden: entrada.orden,
      hayInmuebles: bienes.some((b) => b.tipo === "inmueble"),
      manual,
      nBienes: bienes.length,
      resumen: armarResumen(resultado, tipo, ETIQUETA_ORDEN[orden], referencial),
    }),
    [resultado, tipo, entrada.orden, bienes, manual, orden, referencial],
  );

  // El padre guarda el ultimo calculo para armar el CTA; se actualiza en vivo.
  const onCalculoRef = useRef(onCalculo);
  useEffect(() => {
    onCalculoRef.current = onCalculo;
  });
  useEffect(() => {
    if (mostrado) onCalculoRef.current({ ...calculo, nuevo: false });
  }, [mostrado, calculo]);

  const verCalculo = () => {
    if (resultado.MASA <= 0) {
      toast({
        title: "Faltan los bienes",
        description: "Agrega al menos un bien con su valor para calcular la masa de la herencia.",
        variant: "destructive",
      });
      return;
    }
    setMostrado(true);
    onCalculo({ ...calculo, nuevo: true });
  };

  const copiarResumen = async () => {
    const ok = await copiarAlPortapapeles(calculo.resumen);
    if (ok) {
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

  const agregarBien = () =>
    setBienes((prev) => [
      ...prev,
      { id: siguienteId.current++, nombre: "", tipo: "cuenta", valor: "", social: false, cbr: "" },
    ]);
  const cambiarBien = (id: number, cambio: Partial<FilaBien>) =>
    setBienes((prev) => prev.map((b) => (b.id === id ? { ...b, ...cambio } : b)));
  const quitarBien = (id: number) => setBienes((prev) => prev.filter((b) => b.id !== id));

  const agregarAsig = () =>
    setAsig((prev) => [
      ...prev,
      { id: siguienteId.current++, nombre: "", pct: "", parentesco: "directo" },
    ]);
  const cambiarAsig = (id: number, cambio: Partial<FilaAsig>) =>
    setAsig((prev) => prev.map((a) => (a.id === id ? { ...a, ...cambio } : a)));
  const quitarAsig = (id: number) => setAsig((prev) => prev.filter((a) => a.id !== id));

  const sumaManual = asig.reduce((s, a) => s + textoPct(a.pct), 0);
  const opcionesTipo: { valor: TipoSucesion; etiqueta: string; ayuda: string }[] = [
    { valor: "intestada", etiqueta: "No hay testamento", ayuda: "Sucesión intestada" },
    { valor: "testada", etiqueta: "Sí, hay testamento", ayuda: "Sucesión testada" },
  ];

  return (
    <div className="bg-card rounded-[2.5rem] shadow-2xl border border-border/50 p-6 md:p-10 space-y-8">
      {/* 1. Tipo */}
      <div className="space-y-3">
        <p className={etiquetaSeccion} id="etiqueta-tipo">
          1. ¿Hay testamento?
        </p>
        <div role="radiogroup" aria-labelledby="etiqueta-tipo" className="grid grid-cols-2 gap-3">
          {opcionesTipo.map((o) => (
            <button
              key={o.valor}
              type="button"
              role="radio"
              aria-checked={tipo === o.valor}
              onClick={() => setTipo(o.valor)}
              className={`rounded-2xl border p-4 text-left transition-all ${
                tipo === o.valor
                  ? "border-primary bg-primary/5 ring-2 ring-primary"
                  : "border-border hover:bg-muted/40"
              }`}
            >
              <span className="block font-semibold text-foreground">{o.etiqueta}</span>
              <span className="block text-xs text-muted-foreground">{o.ayuda}</span>
            </button>
          ))}
        </div>
        <div className="flex items-center justify-between gap-3 rounded-xl bg-muted/30 p-4">
          <Label htmlFor="soc-conyugal" className="text-sm font-medium cursor-pointer">
            ¿El fallecido estaba casado en sociedad conyugal?
          </Label>
          <Switch id="soc-conyugal" checked={socConyugal} onCheckedChange={setSocConyugal} />
        </div>
      </div>

      {/* 2. Bienes */}
      <div className="space-y-4">
        <div>
          <p className={etiquetaSeccion}>2. Bienes del fallecido</p>
          <p className="text-xs text-muted-foreground mt-1">
            Agrega cada bien con su valor.
            {socConyugal && " Los bienes sociales cuentan solo el 50 % en la masa."}
          </p>
        </div>

        <div className="space-y-4">
          {bienes.map((b, i) => (
            <fieldset key={b.id} className="rounded-2xl border border-border p-4 space-y-3">
              <legend className="px-2 text-sm font-semibold text-foreground">Bien {i + 1}</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor={`bien-nombre-${b.id}`} className="text-sm font-medium">
                    Nombre
                  </Label>
                  <Input
                    id={`bien-nombre-${b.id}`}
                    value={b.nombre}
                    onChange={(e) => cambiarBien(b.id, { nombre: e.target.value })}
                    placeholder="Casa, auto, cuenta de ahorro..."
                    className={campoBase}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={`bien-tipo-${b.id}`} className="text-sm font-medium">
                    Tipo
                  </Label>
                  <select
                    id={`bien-tipo-${b.id}`}
                    value={b.tipo}
                    onChange={(e) => cambiarBien(b.id, { tipo: e.target.value as TipoBien })}
                    className={campoSelect}
                  >
                    {TIPOS_BIEN.map((t) => (
                      <option key={t.valor} value={t.valor}>
                        {t.etiqueta}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <CampoMonto
                id={`bien-valor-${b.id}`}
                etiqueta="Valor"
                ayuda={AYUDA_VALOR[b.tipo]}
                valor={b.valor}
                onCambio={(v) => cambiarBien(b.id, { valor: v })}
              />

              {b.tipo === "inmueble" && (
                <div className="space-y-1.5">
                  <Label htmlFor={`bien-cbr-${b.id}`} className="text-sm font-medium">
                    Conservador de Bienes Raíces donde está inscrito
                  </Label>
                  <select
                    id={`bien-cbr-${b.id}`}
                    value={b.cbr}
                    onChange={(e) => cambiarBien(b.id, { cbr: e.target.value })}
                    className={campoSelect}
                  >
                    <option value="">Elige el Conservador</option>
                    <optgroup label="Recargo de 2 por mil">
                      {CBR_RECARGO_ALTO.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Recargo de 3 por mil">
                      {CONSERVADORES.filter((c) => !tieneRecargoAlto(c)).map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                      {OTROS_CBR.map((c) => (
                        <option key={c} value={c}>
                          {c === "Otro" ? "Otro Conservador" : `${c} Conservador distinto`}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                  <p className="text-xs text-muted-foreground">
                    Define el recargo del Conservador. Si no está en la lista, elige «Otro
                    Conservador» (3 por mil); si hay inmuebles en distintos Conservadores que no
                    aparecen, usa «Otro 2», «Otro 3».
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between gap-3">
                {socConyugal ? (
                  <div className="flex items-center gap-2">
                    <Switch
                      id={`bien-social-${b.id}`}
                      checked={b.social}
                      onCheckedChange={(v) => cambiarBien(b.id, { social: v })}
                    />
                    <Label htmlFor={`bien-social-${b.id}`} className="text-sm cursor-pointer">
                      ¿Es un bien social?
                    </Label>
                  </div>
                ) : (
                  <span />
                )}
                {bienes.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => quitarBien(b.id)}
                    className="text-muted-foreground"
                    aria-label={`Quitar el bien ${i + 1}`}
                  >
                    <Trash2 className="w-4 h-4 mr-1" />
                    Quitar
                  </Button>
                )}
              </div>
            </fieldset>
          ))}
        </div>

        <Button type="button" variant="outline" onClick={agregarBien} className="rounded-xl">
          <Plus className="w-4 h-4 mr-2" />
          Agregar otro bien
        </Button>
      </div>

      {/* 3. Herederos */}
      <div className="space-y-4">
        <p className={etiquetaSeccion}>3. Herederos</p>

        {!testada && (
          <>
            <div className="space-y-1.5">
              <Label htmlFor="orden" className="text-sm font-medium">
                ¿Quiénes heredan?
              </Label>
              <select
                id="orden"
                value={orden}
                onChange={(e) => setOrden(e.target.value as "1" | "2" | "manual")}
                className={campoSelect}
              >
                <option value="1">Hay hijos (con o sin cónyuge)</option>
                <option value="2">No hay hijos: heredan el cónyuge o los padres</option>
                <option value="manual">Otros herederos (hermanos, sobrinos, etc.): los ingreso a mano</option>
              </select>
            </div>

            {orden === "1" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="n-hijos" className="text-sm font-medium">
                    Número de hijos
                  </Label>
                  <Input
                    id="n-hijos"
                    type="number"
                    min={1}
                    max={30}
                    value={hijosTexto}
                    onChange={(e) => setHijosTexto(e.target.value)}
                    onBlur={() => setHijosTexto(String(nHijos))}
                    className={campoBase}
                  />
                </div>
                <div className="flex items-center justify-between gap-3 rounded-xl bg-muted/30 p-4">
                  <Label htmlFor="conyuge" className="text-sm font-medium cursor-pointer">
                    ¿Hay cónyuge o conviviente civil sobreviviente?
                  </Label>
                  <Switch id="conyuge" checked={conyuge} onCheckedChange={setConyuge} />
                </div>
              </div>
            )}

            {orden === "2" && (
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex items-center justify-between gap-3 rounded-xl bg-muted/30 p-4">
                  <Label htmlFor="conyuge-2" className="text-sm font-medium cursor-pointer">
                    ¿Hay cónyuge o conviviente civil sobreviviente?
                  </Label>
                  <Switch id="conyuge-2" checked={conyuge} onCheckedChange={setConyuge} />
                </div>
                <div className="flex items-center justify-between gap-3 rounded-xl bg-muted/30 p-4">
                  <Label htmlFor="ascend" className="text-sm font-medium cursor-pointer">
                    ¿Hay padres u otros ascendientes vivos?
                  </Label>
                  <Switch id="ascend" checked={ascend} onCheckedChange={setAscend} />
                </div>
              </div>
            )}

            {orden !== "manual" && (
              <p className="flex gap-2 text-xs text-muted-foreground">
                <Info className="h-4 w-4 shrink-0" />
                <span>
                  Las cuotas se calculan según el orden de sucesión de la ley. Si hay hijos
                  fallecidos con descendencia u otros casos especiales, usa el ingreso manual.
                </span>
              </p>
            )}
          </>
        )}

        {manual && (
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">
              {testada
                ? "Ingresa a cada heredero y legatario con el porcentaje que le deja el testamento."
                : "Ingresa a cada heredero con su porcentaje de la herencia."}{" "}
              Los porcentajes deben sumar 100 %.
            </p>
            {asig.map((a, i) => (
              <fieldset key={a.id} className="rounded-2xl border border-border p-4 space-y-3">
                <legend className="px-2 text-sm font-semibold text-foreground">
                  Heredero {i + 1}
                </legend>
                <div className="grid gap-3 sm:grid-cols-[1fr_7rem]">
                  <div className="space-y-1.5">
                    <Label htmlFor={`asig-nombre-${a.id}`} className="text-sm font-medium">
                      Nombre
                    </Label>
                    <Input
                      id={`asig-nombre-${a.id}`}
                      value={a.nombre}
                      onChange={(e) => cambiarAsig(a.id, { nombre: e.target.value })}
                      placeholder="Hermano, amigo..."
                      className={campoBase}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor={`asig-pct-${a.id}`} className="text-sm font-medium">
                      % de la herencia
                    </Label>
                    <Input
                      id={`asig-pct-${a.id}`}
                      type="text"
                      inputMode="decimal"
                      value={a.pct}
                      onChange={(e) =>
                        cambiarAsig(a.id, { pct: e.target.value.replace(/[^\d,.]/g, "") })
                      }
                      placeholder="50"
                      className={campoBase}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={`asig-par-${a.id}`} className="text-sm font-medium">
                    Parentesco con el fallecido
                  </Label>
                  <select
                    id={`asig-par-${a.id}`}
                    value={a.parentesco}
                    onChange={(e) =>
                      cambiarAsig(a.id, { parentesco: e.target.value as Parentesco })
                    }
                    className={campoSelect}
                  >
                    {PARENTESCOS.map((p) => (
                      <option key={p.valor} value={p.valor}>
                        {p.etiqueta}
                      </option>
                    ))}
                  </select>
                </div>
                {asig.length > 1 && (
                  <div className="flex justify-end">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => quitarAsig(a.id)}
                      className="text-muted-foreground"
                      aria-label={`Quitar al heredero ${i + 1}`}
                    >
                      <Trash2 className="w-4 h-4 mr-1" />
                      Quitar
                    </Button>
                  </div>
                )}
              </fieldset>
            ))}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Button type="button" variant="outline" onClick={agregarAsig} className="rounded-xl">
                <Plus className="w-4 h-4 mr-2" />
                Agregar heredero
              </Button>
              <p
                className={`text-sm font-medium ${Math.abs(sumaManual - 100) > 0.005 ? "text-amber-700" : "text-muted-foreground"}`}
              >
                Suma: {num2(sumaManual)} %
              </p>
            </div>
            {Math.abs(sumaManual - 100) > 0.005 && (
              <p role="alert" className="flex gap-2 text-sm text-amber-800">
                <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
                <span>{MENSAJES_ALERTA.P4}</span>
              </p>
            )}
          </div>
        )}
      </div>

      {/* 4. Deudas y gastos */}
      <div className="space-y-4">
        <p className={etiquetaSeccion}>4. Deudas y gastos del fallecido</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <CampoMonto
            id="deudas"
            etiqueta="Deudas del fallecido"
            ayuda="Créditos, tarjetas, impuestos adeudados."
            valor={deudas}
            onCambio={setDeudas}
          />
          <CampoMonto
            id="gastos"
            etiqueta="Última enfermedad y funeral"
            ayuda="Gastos adeudados de la última enfermedad y del funeral."
            valor={gastos}
            onCambio={setGastos}
          />
        </div>
      </div>

      <Plegable
        id="gastos-tramite"
        titulo="Gastos del trámite (opcional)"
        descripcion="Honorarios de abogado, publicaciones y otros gastos que pagarás."
        abierto={abiertoGastos}
        onToggle={() => setAbiertoGastos((a) => !a)}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <CampoMonto
            id="honor"
            etiqueta="Honorarios de abogado"
            valor={honor}
            onCambio={setHonor}
          />
          <CampoMonto
            id="public"
            etiqueta="Publicaciones y gastos judiciales"
            ayuda="Habituales en las sucesiones testadas."
            valor={publicaciones}
            onCambio={setPublicaciones}
          />
          <CampoMonto
            id="otros-gastos"
            etiqueta="Otros gastos"
            ayuda="Certificados, notaría, trámites de vehículos."
            valor={otrosGastos}
            onCambio={setOtrosGastos}
          />
        </div>
      </Plegable>

      <Plegable
        id="valores-indicadores"
        titulo="Valores de la UTM y la UTA"
        descripcion={
          referencial
            ? "Valor referencial: no pudimos traer los valores del mes. Puedes editarlos."
            : "Los traemos al día; puedes editarlos."
        }
        abierto={abiertoIndicadores}
        onToggle={() => setAbiertoIndicadores((a) => !a)}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <CampoMonto
            id="utm"
            etiqueta="UTM del mes de pago"
            ayuda="Se usa para el derecho del Registro Civil y para el impuesto."
            valor={utmTexto}
            onCambio={setUtmManual}
          />
          <CampoMonto
            id="uta"
            etiqueta="UTA del mes del fallecimiento"
            ayuda="Define el tramo de la masa. Debe ser la UTA del mes en que falleció la persona (UTM × 12); si falleció en otro mes, edítala."
            valor={utaTexto}
            onCambio={setUtaManual}
          />
        </div>
        {referencial && (
          <p className="flex gap-2 text-xs text-muted-foreground">
            <Info className="h-4 w-4 shrink-0" />
            <span>
              Valor referencial (noviembre de 2026). Cambia cada mes: revísalo antes de decidir.
            </span>
          </p>
        )}
      </Plegable>

      <Button
        onClick={verCalculo}
        className="w-full h-16 text-xl font-bold rounded-2xl shadow-lg shadow-primary/20 hover:shadow-primary/30 active:scale-[0.98] transition-all"
        size="lg"
      >
        <Calculator className="w-6 h-6 mr-3" />
        Ver mi costo ahora
      </Button>

      {/* Resultado (se actualiza en vivo al cambiar cualquier campo) */}
      {mostrado && (
        <div role="status" aria-live="polite" className="space-y-5 pt-2">
          <div className="rounded-2xl bg-primary/5 border border-primary/20 p-6 text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Total estimado
            </p>
            <p className="text-4xl md:text-5xl font-extrabold text-primary my-2">
              {formatoCLP(resultado.TOTAL)}
            </p>
            <p className="text-sm text-muted-foreground">
              Trámite {formatoCLP(resultado.COSTOS)} · Impuesto a la herencia{" "}
              {formatoCLP(resultado.IMPUESTO_TOTAL)}
            </p>
          </div>

          {resultado.alertas.map((codigo) => (
            <div
              key={codigo}
              className={`flex gap-2 rounded-xl border p-3 text-sm ${
                ALERTAS_DE_ATENCION.includes(codigo)
                  ? "bg-amber-50 border-amber-200 text-amber-900"
                  : "bg-muted/30 border-border text-muted-foreground"
              }`}
            >
              {ALERTAS_DE_ATENCION.includes(codigo) ? (
                <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
              ) : (
                <Info className="h-4 w-4 mt-0.5 shrink-0" />
              )}
              <span>
                <strong className="font-semibold">{codigo}.</strong> {MENSAJES_ALERTA[codigo]}
              </span>
            </div>
          ))}

          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-muted/30 p-3 col-span-2">
              <dt className="text-muted-foreground">Masa de bienes</dt>
              <dd className="font-semibold">
                {formatoCLP(resultado.MASA)} · {num2(resultado.MASA_UTA)} UTA · tramo{" "}
                {resultado.TRAMO}
              </dd>
            </div>
            <div className="rounded-xl bg-muted/30 p-3">
              <dt className="text-muted-foreground">Registro Civil</dt>
              <dd className="font-semibold">{formatoCLP(resultado.RC)}</dd>
            </div>
            <div className="rounded-xl bg-muted/30 p-3">
              <dt className="text-muted-foreground">Otros gastos</dt>
              <dd className="font-semibold">{formatoCLP(resultado.OTROS_G)}</dd>
            </div>
            <div className="rounded-xl bg-muted/30 p-3">
              <dt className="text-muted-foreground">Costo del trámite</dt>
              <dd className="font-semibold">{formatoCLP(resultado.COSTOS)}</dd>
            </div>
            <div className="rounded-xl bg-muted/30 p-3">
              <dt className="text-muted-foreground">Acervo líquido</dt>
              <dd className="font-semibold">{formatoCLP(resultado.LIQUIDO)}</dd>
            </div>
          </dl>

          <div className="rounded-xl border border-border p-4 text-sm space-y-1">
            <p className="font-semibold text-foreground mb-1">
              Conservador de Bienes Raíces ({resultado.N_CBR}{" "}
              {resultado.N_CBR === 1 ? "Conservador" : "Conservadores"})
            </p>
            <p className="flex justify-between gap-3">
              <span className="text-muted-foreground">Inscripción de la posesión efectiva</span>
              <span>{formatoCLP(resultado.PE_CBR)}</span>
            </p>
            {testada && (
              <p className="flex justify-between gap-3">
                <span className="text-muted-foreground">Inscripción del testamento</span>
                <span>{formatoCLP(resultado.TEST_CBR)}</span>
              </p>
            )}
            <p className="flex justify-between gap-3">
              <span className="text-muted-foreground">Inscripción especial de herencia</span>
              <span>{formatoCLP(resultado.IEH)}</span>
            </p>
            <p className="flex justify-between gap-3">
              <span className="text-muted-foreground">Factor de rebaja por tramo</span>
              <span>{formatoPorcentaje(resultado.factor)} del arancel</span>
            </p>
            <p className="flex justify-between gap-3 font-semibold border-t border-border/60 pt-1 mt-1">
              <span>Total Conservador</span>
              <span>{formatoCLP(resultado.CBR)}</span>
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[40rem]">
              <caption className="sr-only">Impuesto a la herencia por asignatario</caption>
              <thead>
                <tr className="text-left text-muted-foreground border-b border-border">
                  <th scope="col" className="py-2 pr-3 font-medium">Asignatario</th>
                  <th scope="col" className="py-2 pr-3 font-medium text-right">Cuota</th>
                  <th scope="col" className="py-2 pr-3 font-medium text-right">Valor</th>
                  <th scope="col" className="py-2 pr-3 font-medium text-right">UTM</th>
                  <th scope="col" className="py-2 pr-3 font-medium text-right">Exención</th>
                  <th scope="col" className="py-2 pr-3 font-medium text-right">Base (UTM)</th>
                  <th scope="col" className="py-2 pr-3 font-medium text-right">Tasa</th>
                  <th scope="col" className="py-2 pr-3 font-medium text-right">Recargo</th>
                  <th scope="col" className="py-2 font-medium text-right">Impuesto</th>
                </tr>
              </thead>
              <tbody>
                {resultado.asignatarios.length === 0 && (
                  <tr>
                    <td colSpan={9} className="py-3 text-muted-foreground">
                      Indica quiénes heredan para ver el impuesto de cada uno.
                    </td>
                  </tr>
                )}
                {resultado.asignatarios.map((a, i) => (
                  <tr key={`${a.nombre}-${i}`} className="border-b border-border/50">
                    <th scope="row" className="py-2 pr-3 text-left font-medium">
                      {a.nombre}
                      <span className="block text-xs font-normal text-muted-foreground">
                        {ETIQUETA_PARENTESCO[a.parentesco]}
                      </span>
                    </th>
                    <td className="py-2 pr-3 text-right">{formatoPorcentaje(a.cuota)}</td>
                    <td className="py-2 pr-3 text-right">{formatoCLP(a.VALOR)}</td>
                    <td className="py-2 pr-3 text-right">{num2(a.VALOR_UTM)}</td>
                    <td className="py-2 pr-3 text-right">{num2(a.EXENCION)}</td>
                    <td className="py-2 pr-3 text-right">{num2(a.LIQ)}</td>
                    <td className="py-2 pr-3 text-right">
                      {(a.tasa * 100).toLocaleString("es-CL")} %
                    </td>
                    <td className="py-2 pr-3 text-right">{a.recargo * 100} %</td>
                    <td className="py-2 text-right font-semibold">{formatoCLP(a.IMP)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row" colSpan={8} className="pt-3 pr-3 text-right font-semibold">
                    Impuesto total
                  </th>
                  <td className="pt-3 text-right font-bold">
                    {formatoCLP(resultado.IMPUESTO_TOTAL)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="flex justify-between gap-3 rounded-2xl bg-primary/5 border border-primary/20 p-4 text-lg font-bold">
            <span>Total (trámite + impuesto)</span>
            <span className="text-primary">{formatoCLP(resultado.TOTAL)}</span>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={copiarResumen}
            className="w-full h-12 rounded-xl"
          >
            {copiado ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
            {copiado ? "Copiado" : "Copiar resumen"}
          </Button>

          <p className="text-xs text-muted-foreground">
            Referencia basada en los aranceles vigentes y en la Ley N° 16.271 sobre impuesto a
            las herencias, con UTM de {formatoCLP(resultado.UTM)} y UTA de{" "}
            {formatoCLP(resultado.UTA)}
            {referencial ? " (valores referenciales)" : ""}. No reemplaza la asesoría de un
            abogado.
          </p>
        </div>
      )}
    </div>
  );
};

export default CalculadoraPosesionForm;
