import { createFileRoute } from "@tanstack/react-router";
import { Sparkles, TrendingUp, AlertTriangle, CalendarX, Shuffle, Activity, Bot } from "lucide-react";
import { GestaoLayout } from "../components/GestaoLayout";
import { SectionCard, Pill } from "../components/gestao-ui";

export const Route = createFileRoute("/gestao/ia")({
  head: () => ({
    meta: [
      { title: "IA & Predição — Gestão — Gêmeos Saúde" },
      { name: "description", content: "Inteligência artificial aplicada à gestão em saúde: previsão de demanda e alertas." },
    ],
  }),
  component: IAPage,
});

const paineis = [
  { icon: TrendingUp, titulo: "Previsão de demanda", desc: "Cardiologia com alta prevista de +18% nos próximos 30 dias.", tom: "bg-primary/10 text-primary" },
  { icon: AlertTriangle, titulo: "Pacientes de risco", desc: "132 pacientes crônicos sem acompanhamento há 90 dias.", tom: "bg-destructive/15 text-destructive" },
  { icon: CalendarX, titulo: "Predição de faltas", desc: "Risco elevado de falta em 24 consultas agendadas amanhã.", tom: "bg-warning/20 text-warning-foreground" },
  { icon: Shuffle, titulo: "Redistribuição de agendas", desc: "Sugerida realocação de 3 horários da UPA Norte para UBS Centro.", tom: "bg-info/15 text-info-foreground" },
  { icon: Activity, titulo: "Alertas epidemiológicos", desc: "Aumento de casos de síndrome gripal no bairro Centro.", tom: "bg-accent/20 text-accent-foreground" },
  { icon: Bot, titulo: "Resumo inteligente do prontuário", desc: "Sínteses clínicas automáticas disponíveis para 5 pacientes.", tom: "bg-success/15 text-success" },
];

function IAPage() {
  return (
    <GestaoLayout titulo="Inteligência Artificial & Predição" subtitulo="Apoio preditivo à tomada de decisão (protótipo)">
      <div className="space-y-5">
        <div className="rounded-2xl border border-border bg-gradient-to-br from-primary to-accent p-5 text-primary-foreground shadow-lg">
          <div className="flex items-center gap-3">
            <Sparkles className="h-7 w-7" />
            <div>
              <h2 className="font-display text-lg font-bold">Assistente Virtual do Gestor</h2>
              <p className="text-sm opacity-90">Área preparada para modelos de IA e indicadores preditivos.</p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {paineis.map((p) => (
            <SectionCard key={p.titulo}>
              <div className="flex items-start gap-3">
                <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${p.tom}`}>
                  <p.icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold">{p.titulo}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{p.desc}</p>
                  <Pill className="mt-2 bg-secondary text-secondary-foreground">Preview</Pill>
                </div>
              </div>
            </SectionCard>
          ))}
        </div>
      </div>
    </GestaoLayout>
  );
}
