import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { es } from "date-fns/locale";
import { format } from "date-fns";
import { AlertCircle, CalendarCheck, Clock, MessageCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { API_BASE } from "@/lib/api";
import { ABOGADOS, waLink } from "@/lib/contacto";
import { registrarEvento } from "@/analytics/clarity";
import { cn } from "@/lib/utils";

type Bloque = { start: string; end: string };
type DiaDisponible = { date: string; slots: Bloque[] };

/** Error con el código HTTP, para que la UI distinga 409/429 del resto. */
class ErrorAgenda extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

// Las horas viajan en UTC; siempre se muestran en hora de Santiago.
const ZONA = "America/Santiago";
const fmtDia = new Intl.DateTimeFormat("es-CL", { timeZone: ZONA, weekday: "long", day: "numeric", month: "long" });
const fmtHora = new Intl.DateTimeFormat("es-CL", { timeZone: ZONA, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

const rangoBloque = (b: Bloque) => `${fmtHora.format(new Date(b.start))} – ${fmtHora.format(new Date(b.end))}`;

/** "2026-12-01" -> Date local de ese día (sin desplazamientos por zona horaria). */
const fechaLocal = (yyyyMmDd: string) => {
  const [y, m, d] = yyyyMmDd.split("-").map(Number);
  return new Date(y, m - 1, d);
};

/** NestJS devuelve `message` como string o arreglo; el rate limit propio usa `error`. */
async function mensajeDeError(response: Response, porDefecto: string) {
  const body = await response.json().catch(() => null);
  const mensaje = body?.message ?? body?.error;
  if (Array.isArray(mensaje)) return mensaje.join(". ");
  return typeof mensaje === "string" && mensaje ? mensaje : porDefecto;
}

// Mismas reglas que el DTO de todo-acuerdalo, para avisar antes de enviar
const formSchema = z.object({
  name: z.string().trim().min(2, "El nombre debe tener al menos 2 caracteres").max(120, "El nombre es muy largo"),
  email: z.string().trim().email("Correo electrónico inválido").max(320, "El correo es muy largo"),
  phone: z
    .string()
    .trim()
    .max(30, "El teléfono es muy largo")
    .regex(/^\+?[0-9][0-9 ()\-.]{5,}$/, "Teléfono inválido"),
  description: z.string().trim().min(10, "Cuéntanos tu caso en al menos 10 caracteres").max(2000, "La descripción es muy larga"),
});

type Valores = z.infer<typeof formSchema>;

const AvisoPago = ({ className }: { className?: string }) => (
  <div className={cn("flex gap-3 rounded-xl border border-primary/30 bg-primary/10 p-4 text-sm text-foreground", className)}>
    <AlertCircle className="h-5 w-5 shrink-0 text-primary" />
    <p>
      La consulta debe estar pagada <strong>hasta 1 hora antes</strong> de la hora agendada; de lo contrario, la
      cita se cancelará. Nuestro equipo te contactará para confirmar y enviarte los datos de transferencia.
    </p>
  </div>
);

const AvisoUrgencia = ({ className }: { className?: string }) => (
  <div className={cn("rounded-xl border border-border bg-muted/40 p-4 text-sm text-foreground", className)}>
    <p>
      Las horas se agendan con al menos 24 horas de anticipación. ¿Es urgente? Escríbenos directamente por WhatsApp:
    </p>
    <ul className="mt-3 flex flex-wrap gap-2">
      {ABOGADOS.filter((abogado) => abogado.wa).map((abogado) => (
        <li key={abogado.nombre}>
          <a
            href={waLink("Hola, necesito una asesoría urgente", abogado.wa)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-background px-4 font-medium text-foreground transition-colors hover:bg-muted"
          >
            <MessageCircle className="h-4 w-4 text-primary" />
            {abogado.nombre}
          </a>
        </li>
      ))}
    </ul>
  </div>
);

const AgendaCita = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [dia, setDia] = useState<string | null>(null);
  const [bloque, setBloque] = useState<Bloque | null>(null);
  const [confirmada, setConfirmada] = useState<Bloque | null>(null);

  const disponibilidad = useQuery({
    queryKey: ["citas-disponibilidad"],
    queryFn: async (): Promise<DiaDisponible[]> => {
      const response = await fetch(`${API_BASE}/api/citas/disponibilidad`, { headers: { Accept: "application/json" } });
      if (!response.ok) {
        throw new ErrorAgenda(response.status, await mensajeDeError(response, "No pudimos cargar los horarios."));
      }
      return response.json();
    },
    staleTime: 60_000,
  });

  const dias = useMemo(() => disponibilidad.data ?? [], [disponibilidad.data]);
  const fechasDisponibles = useMemo(() => new Set(dias.map((d) => d.date)), [dias]);
  const bloquesDelDia = dias.find((d) => d.date === dia)?.slots ?? [];

  const form = useForm<Valores>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", email: "", phone: "", description: "" },
  });

  const reservar = useMutation({
    mutationFn: async ({ valores, slot }: { valores: Valores; slot: Bloque }) => {
      const response = await fetch(`${API_BASE}/api/citas`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...valores, startAt: slot.start }),
      });
      if (!response.ok) {
        throw new ErrorAgenda(response.status, await mensajeDeError(response, "No pudimos agendar tu hora. Intenta nuevamente."));
      }
      return response.json();
    },
    onSuccess: (_data, { slot }) => {
      registrarEvento("cita_solicitada");
      setConfirmada(slot);
      setBloque(null);
      setDia(null);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["citas-disponibilidad"] });
    },
    onError: (error: unknown) => {
      const status = error instanceof ErrorAgenda ? error.status : 0;
      if (status === 409) {
        // el bloque se ocupó entre la consulta y el envío
        setBloque(null);
        queryClient.invalidateQueries({ queryKey: ["citas-disponibilidad"] });
        toast({
          title: "Ese horario ya no está disponible",
          description: "Actualizamos los horarios; elige otro, por favor.",
          variant: "destructive",
        });
        return;
      }
      toast({
        title: "No pudimos agendar tu hora",
        description:
          status === 429
            ? "Demasiados intentos, espera un momento antes de volver a intentar."
            : error instanceof Error
              ? error.message
              : "Intenta nuevamente o escríbenos por WhatsApp.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (valores: Valores) => {
    if (!bloque) return;
    await reservar.mutateAsync({ valores, slot: bloque }).catch(() => undefined);
  };

  const elegirDia = (fecha: Date | undefined) => {
    setDia(fecha ? format(fecha, "yyyy-MM-dd") : null);
    setBloque(null);
  };

  if (confirmada) {
    return (
      <div className="bg-card rounded-2xl p-8 border border-border shadow-soft text-center max-w-2xl mx-auto">
        <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-accent/40 flex items-center justify-center">
          <CalendarCheck className="h-8 w-8 text-foreground" />
        </div>
        <h3 className="text-2xl font-semibold text-foreground mb-2">¡Recibimos tu solicitud!</h3>
        <p className="text-lg text-foreground first-letter:uppercase">
          {fmtDia.format(new Date(confirmada.start))}, {rangoBloque(confirmada)}
        </p>
        <p className="text-muted-foreground mt-4">
          Te enviamos un correo con los detalles de tu solicitud.
        </p>
        <AvisoPago className="mt-6 text-left" />
        <Button variant="outline" className="mt-6 rounded-full" onClick={() => setConfirmada(null)}>
          Agendar otra hora
        </Button>
      </div>
    );
  }

  if (disponibilidad.isPending) {
    return (
      <div className="bg-card rounded-2xl p-8 border border-border shadow-soft grid gap-6 md:grid-cols-2" aria-busy="true">
        <Skeleton className="h-72 w-full rounded-xl" />
        <div className="space-y-3">
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      </div>
    );
  }

  if (disponibilidad.isError || dias.length === 0) {
    return (
      <div className="bg-card rounded-2xl p-8 border border-border shadow-soft text-center max-w-2xl mx-auto">
        <p className="text-foreground mb-2 font-medium">
          {disponibilidad.isError ? "No pudimos cargar los horarios disponibles." : "Por ahora no quedan horas disponibles."}
        </p>
        <p className="text-muted-foreground mb-6">Escríbenos por WhatsApp y coordinamos una hora contigo.</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          {disponibilidad.isError && (
            <Button variant="outline" className="rounded-full" onClick={() => disponibilidad.refetch()}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Reintentar
            </Button>
          )}
          <Button asChild className="bg-[#25D366] hover:bg-[#128C7E] text-white rounded-full">
            <a href={waLink("Hola, quiero agendar una hora")} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="mr-2 h-4 w-4" />
              Agendar por WhatsApp
            </a>
          </Button>
        </div>
      </div>
    );
  }

  const primerDia = fechaLocal(dias[0].date);
  const ultimoDia = fechaLocal(dias[dias.length - 1].date);

  return (
    <div className="bg-card rounded-2xl p-6 md:p-8 border border-border shadow-soft">
      <div className="grid gap-8 lg:grid-cols-[auto_1fr]">
        {/* Paso 1 y 2: día y bloque */}
        <div>
          <h3 className="text-lg font-semibold text-foreground mb-3">1. Elige un día</h3>
          <Calendar
            mode="single"
            locale={es}
            selected={dia ? fechaLocal(dia) : undefined}
            onSelect={elegirDia}
            defaultMonth={primerDia}
            fromDate={primerDia}
            toDate={ultimoDia}
            disabled={(fecha) => !fechasDisponibles.has(format(fecha, "yyyy-MM-dd"))}
            showOutsideDays={false}
            className="rounded-xl border border-border bg-background w-fit"
          />

          <h3 className="text-lg font-semibold text-foreground mt-6 mb-3">2. Elige una hora</h3>
          {dia ? (
            <div className="grid grid-cols-3 gap-2 max-w-[20rem]">
              {bloquesDelDia.map((b) => (
                <Button
                  key={b.start}
                  type="button"
                  variant={bloque?.start === b.start ? "default" : "outline"}
                  className="rounded-full"
                  aria-pressed={bloque?.start === b.start}
                  onClick={() => setBloque(b)}
                >
                  {fmtHora.format(new Date(b.start))}
                </Button>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Primero elige un día en el calendario.</p>
          )}

          <AvisoUrgencia className="mt-6 max-w-[20rem]" />
        </div>

        {/* Paso 3: datos */}
        <div>
          <h3 className="text-lg font-semibold text-foreground mb-3">3. Tus datos</h3>
          {bloque ? (
            <p className="flex items-center gap-2 text-sm text-foreground mb-4">
              <Clock className="h-4 w-4 text-primary" />
              <span className="inline-block first-letter:uppercase">
                {fmtDia.format(new Date(bloque.start))}, {rangoBloque(bloque)}
              </span>
            </p>
          ) : (
            <p className="text-sm text-muted-foreground mb-4">Consulta de 1 hora por videollamada o teléfono.</p>
          )}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-foreground">Nombre</FormLabel>
                    <FormControl>
                      <Input placeholder="Tu nombre" autoComplete="name" {...field} className="bg-background border-border" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-foreground">Email</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="tu@email.com" autoComplete="email" {...field} className="bg-background border-border" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-foreground">Teléfono</FormLabel>
                      <FormControl>
                        <Input type="tel" placeholder="+56 9 1234 5678" autoComplete="tel" {...field} className="bg-background border-border" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-foreground">Cuéntanos brevemente tu caso</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Por ejemplo: quiero solicitar pensión de alimentos para mi hijo..."
                        className="min-h-[100px] bg-background border-border resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <AvisoPago />

              <Button
                type="submit"
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-soft rounded-full py-6 text-lg font-medium"
                disabled={!bloque || reservar.isPending}
              >
                {reservar.isPending ? "Enviando..." : bloque ? "Solicitar esta hora" : "Elige día y hora"}
              </Button>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
};

export default AgendaCita;
