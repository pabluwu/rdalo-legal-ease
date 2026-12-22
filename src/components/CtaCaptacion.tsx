import { useState } from "react";
import { MessageCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { waLink } from "@/lib/contacto";
import { API_BASE } from "@/lib/api";
import { registrarEvento } from "@/analytics/clarity";
import { cn } from "@/lib/utils";

export type PreguntaCta = { id: string; pregunta: string; opciones: string[] };

export type CtaCaptacionProps = {
  origen: "finiquito" | "posesion";
  nivel: "fuerte" | "suave";
  titulo: string;
  texto: string;
  /** Texto plano del cálculo; se adjunta al mensaje. No se registra en analítica. */
  resumen: string;
  mensajeWhatsApp: string;
  preguntas: PreguntaCta[];
  /** Cabecera del mensaje, ej. "NUEVA PRE-EVALUACIÓN DE FINIQUITO". */
  etiquetaCaso: string;
};

const CtaCaptacion = ({
  origen,
  nivel,
  titulo,
  texto,
  resumen,
  mensajeWhatsApp,
  preguntas,
  etiquetaCaso,
}: CtaCaptacionProps) => {
  const { toast } = useToast();
  const [abierto, setAbierto] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [respuestas, setRespuestas] = useState<Record<string, string>>({});
  const [nombre, setNombre] = useState("");
  const [whatsapp, setWhatsapp] = useState("+569");
  const [correo, setCorreo] = useState("");

  const fuerte = nivel === "fuerte";
  const digitos = whatsapp.replace(/\D/g, "");
  const telefonoValido = /^569\d{8}$/.test(digitos);
  const correoValido = correo.trim() === "" || /^\S+@\S+\.\S+$/.test(correo.trim());
  const puedeEnviar = nombre.trim().length >= 2 && telefonoValido && correoValido && !enviando;

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!puedeEnviar) return;
    setEnviando(true);
    try {
      const mensaje = [
        etiquetaCaso,
        "--------------------------------",
        resumen,
        "",
        "DATOS DEL CASO:",
        ...preguntas.map((p) => `- ${p.pregunta}: ${respuestas[p.id] ?? "Sin responder"}`),
        "",
        "CONTACTO:",
        `- Nombre: ${nombre.trim()}`,
        `- WhatsApp: ${whatsapp.trim()}`,
        `- Email: ${correo.trim() || "No indicado"}`,
      ].join("\n");

      // Build de revisión (VITE_STAGING=1): no se envía nada a la API real para
      // que quien revisa pueda probar el flujo sin generar contactos verdaderos.
      if (import.meta.env.VITE_STAGING) {
        toast({
          title: "Modo revisión",
          description: "Así se vería el envío. En este sitio de prueba no se envía ningún contacto.",
        });
        setAbierto(false);
        return;
      }

      const resp = await fetch(`${API_BASE}/api/contacto`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombre.trim(),
          // La API exige el campo; el correo es opcional en el formulario.
          correo: correo.trim() || "No indicado",
          telefono: whatsapp.trim(),
          mensaje,
        }),
      });
      if (!resp.ok) throw new Error("Error en la solicitud");

      registrarEvento("revision_solicitada", { origen });
      toast({
        title: "¡Recibido!",
        description: "Un especialista revisará tu caso y te contactará a la brevedad.",
      });
      setAbierto(false);
    } catch {
      toast({
        title: "Error",
        description: "No se pudo enviar la información. Por favor intenta nuevamente.",
        variant: "destructive",
      });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div
      className={cn(
        "rounded-3xl p-6 md:p-8 space-y-4",
        fuerte
          ? "bg-primary text-primary-foreground shadow-xl"
          : "bg-muted/40 border border-border/50 text-foreground",
      )}
    >
      <div className="space-y-2">
        <h3 className={cn("font-bold", fuerte ? "text-xl md:text-2xl" : "text-base md:text-lg")}>
          {titulo}
        </h3>
        <p className={cn("text-sm", fuerte ? "opacity-90" : "text-muted-foreground")}>{texto}</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <Button
          asChild
          size="lg"
          variant={fuerte ? "secondary" : "default"}
          className="flex-1 h-12 rounded-xl"
        >
          <a
            href={waLink(mensajeWhatsApp)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => registrarEvento("whatsapp_click", { origen: "cta_" + origen })}
          >
            <MessageCircle className="w-4 h-4 mr-2" />
            Hablar por WhatsApp
          </a>
        </Button>
        <Button
          type="button"
          variant={fuerte ? "outline" : "outline"}
          onClick={() => setAbierto(true)}
          className={cn(
            "flex-1 h-12 rounded-xl",
            fuerte && "bg-transparent border-primary-foreground/50 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground",
          )}
        >
          <Send className="w-4 h-4 mr-2" />
          Que revisen mi caso
        </Button>
      </div>

      <Dialog open={abierto} onOpenChange={setAbierto}>
        <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Que revisen tu caso</DialogTitle>
            <DialogDescription>
              Responde unas preguntas breves y un abogado te contactará.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={enviar} className="space-y-5 text-foreground">
            {preguntas.map((p) => (
              <fieldset key={p.id} className="space-y-2">
                <legend className="text-sm font-semibold">{p.pregunta}</legend>
                <div className="flex flex-wrap gap-2">
                  {p.opciones.map((op) => {
                    const activa = respuestas[p.id] === op;
                    return (
                      <button
                        key={op}
                        type="button"
                        aria-pressed={activa}
                        onClick={() => setRespuestas((r) => ({ ...r, [p.id]: op }))}
                        className={cn(
                          "rounded-full border px-3 py-1.5 text-sm transition-colors",
                          activa
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-background hover:bg-muted",
                        )}
                      >
                        {op}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ))}

            <div className="space-y-2">
              <Label htmlFor={`cta-${origen}-nombre`}>Nombre</Label>
              <Input
                id={`cta-${origen}-nombre`}
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                autoComplete="name"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`cta-${origen}-wa`}>WhatsApp</Label>
              <Input
                id={`cta-${origen}-wa`}
                type="tel"
                inputMode="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                autoComplete="tel"
                aria-invalid={whatsapp.length > 4 && !telefonoValido}
                required
              />
              {whatsapp.length > 4 && !telefonoValido && (
                <p className="text-xs text-destructive">Formato: +569 y 8 dígitos.</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor={`cta-${origen}-correo`}>Correo (opcional)</Label>
              <Input
                id={`cta-${origen}-correo`}
                type="email"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                autoComplete="email"
              />
            </div>

            <Button type="submit" className="w-full h-12 rounded-xl" disabled={!puedeEnviar}>
              {enviando ? "Enviando..." : "Enviar"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CtaCaptacion;
