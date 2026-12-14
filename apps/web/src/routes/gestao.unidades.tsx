import { createFileRoute } from "@tanstack/react-router";
import { Plus, MapPin, Users, Activity } from "lucide-react";
import { GestaoLayout } from "../components/GestaoLayout";
import { SectionCard, Pill } from "../components/gestao-ui";
import { Button } from "../components/ui/button";
import { Progress } from "../components/ui/progress";
import { unidadesIniciais, type UnidadeSaude } from "../data/gestao";

export const Route = createFileRoute("/gestao/unidades")({
  head: () => ({
    meta: [
      { title: "Unidades de Saúde — Gestão — Gêmeos Saúde" },
      { name: "description", content: "Gestão da rede de hospitais, UBS, UPAs, clínicas, laboratórios e CAPS." },
    ],
  }),
  component: UnidadesPage,
});

function corTipo(tipo: string) {
  if (tipo.includes("Hospital")) return "bg-primary/10 text-primary";
  if (tipo === "UPA") return "bg-destructive/10 text-destructive";
  if (tipo === "UBS") return "bg-success/15 text-success";
  if (tipo === "Laboratório") return "bg-info/15 text-info-foreground";
  return "bg-accent/20 text-accent-foreground";
}

function ocupacaoCor(v: number) {
  if (v >= 85) return "text-destructive";
  if (v >= 70) return "text-warning-foreground";
  return "text-success";
}

function MapaUnidades({ unidades }: { unidades: UnidadeSaude[] }) {
  // Dashboard geográfico via OpenStreetMap (embed estático, sem chaves)
  const marcadores = unidades.map((u) => `${u.lat},${u.lng}`).join("|");
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=-43.55%2C-23.05%2C-42.95%2C-22.70&layer=mapnik&marker=${unidades[0].lat}%2C${unidades[0].lng}`;
  return (
    <div className="overflow-hidden rounded-2xl border border-border">
      <iframe
        title="Mapa das unidades de saúde"
        src={src}
        className="h-72 w-full"
        loading="lazy"
        data-marcadores={marcadores}
      />
    </div>
  );
}

function UnidadesPage() {
  return (
    <GestaoLayout titulo="Rede de Unidades de Saúde" subtitulo="Dashboard geográfico e capacidade instalada">
      <div className="space-y-5">
        <div className="flex justify-end">
          <Button className="gap-2">
            <Plus className="h-4 w-4" /> Nova unidade
          </Button>
        </div>

        <SectionCard titulo="Dashboard geográfico">
          <MapaUnidades unidades={unidadesIniciais} />
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            {["Hospital Público", "Hospital Particular", "UBS", "UPA", "Clínica", "Laboratório", "CAPS", "Policlínica"].map((t) => (
              <Pill key={t} className={corTipo(t)}>{t}</Pill>
            ))}
          </div>
        </SectionCard>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {unidadesIniciais.map((u) => (
            <div key={u.id} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="truncate font-display font-bold">{u.nome}</h3>
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3" /> {u.bairro}, {u.municipio}
                  </p>
                </div>
                <Pill className={corTipo(u.tipo)}>{u.tipo}</Pill>
              </div>

              <div className="mt-3 space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-muted-foreground"><Users className="h-3.5 w-3.5" /> Profissionais</span>
                  <span className="font-semibold">{u.profissionais}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-muted-foreground"><Activity className="h-3.5 w-3.5" /> Fila de espera</span>
                  <span className="font-semibold">{u.filaEspera}</span>
                </div>
                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-muted-foreground">Ocupação</span>
                    <span className={`font-semibold ${ocupacaoCor(u.ocupacao)}`}>{u.ocupacao}%</span>
                  </div>
                  <Progress value={u.ocupacao} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </GestaoLayout>
  );
}
