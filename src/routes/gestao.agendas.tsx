import { createFileRoute } from "@tanstack/react-router";
import { CalendarPlus, Ban, RefreshCcw, Clock, ListChecks } from "lucide-react";
import { GestaoLayout } from "../components/GestaoLayout";
import { SectionCard, Pill } from "../components/gestao-ui";
import { Button } from "../components/ui/button";
import { profissionaisIniciais } from "../data/gestao";

export const Route = createFileRoute("/gestao/agendas")({
  head: () => ({
    meta: [
      { title: "Agendas — Gestão — Gêmeos Saúde" },
      { name: "description", content: "Gestão de agendas dos profissionais, bloqueios e fila inteligente." },
    ],
  }),
  component: AgendasPage,
});

const horarios = ["08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30"];
const estados = ["livre", "ocupado", "bloqueado", "livre", "ocupado", "ocupado", "livre", "bloqueado"];

const estadoCor: Record<string, string> = {
  livre: "border-success/40 bg-success/10 text-success",
  ocupado: "border-primary/40 bg-primary/10 text-primary",
  bloqueado: "border-border bg-muted text-muted-foreground line-through",
};

function AgendasPage() {
  return (
    <GestaoLayout titulo="Gestão de Agendas" subtitulo="Ocupação, bloqueios e fila inteligente">
      <div className="space-y-5">
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" className="gap-2"><Ban className="h-4 w-4" /> Bloquear horários</Button>
          <Button variant="outline" className="gap-2"><RefreshCcw className="h-4 w-4" /> Remarcar</Button>
          <Button className="gap-2"><CalendarPlus className="h-4 w-4" /> Criar agenda</Button>
        </div>

        <SectionCard titulo="Agenda do dia — Dra. Helena Vasconcelos (Cardiologia)">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {horarios.map((h, i) => (
              <div key={h} className={`rounded-xl border px-3 py-3 text-center text-sm font-semibold ${estadoCor[estados[i]]}`}>
                <p>{h}</p>
                <p className="text-xs font-normal capitalize">{estados[i]}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            <Pill className="bg-success/10 text-success">Livre</Pill>
            <Pill className="bg-primary/10 text-primary">Ocupado</Pill>
            <Pill className="bg-muted text-muted-foreground">Bloqueado</Pill>
          </div>
        </SectionCard>

        <div className="grid gap-4 md:grid-cols-2">
          <SectionCard titulo="Ocupação por profissional">
            <ul className="space-y-3">
              {profissionaisIniciais.slice(0, 4).map((p, i) => {
                const ocupacao = [82, 65, 91, 48][i];
                return (
                  <li key={p.id} className="flex items-center justify-between text-sm">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{p.nome}</p>
                      <p className="truncate text-xs text-muted-foreground">{p.especialidade}</p>
                    </div>
                    <Pill className={ocupacao >= 85 ? "bg-destructive/15 text-destructive" : "bg-primary/10 text-primary"}>
                      {ocupacao}%
                    </Pill>
                  </li>
                );
              })}
            </ul>
          </SectionCard>

          <SectionCard titulo={<span className="flex items-center gap-2"><ListChecks className="h-4 w-4" /> Fila inteligente</span>}>
            <ul className="space-y-2 text-sm">
              {["Mariana Costa — Cardiologia", "Roberto Almeida — Ortopedia", "Ana Beatriz — Odontologia", "Sandra Lima — Clínica Médica"].map((f, i) => (
                <li key={f} className="flex items-center justify-between rounded-xl border border-border px-3 py-2">
                  <span className="flex items-center gap-2"><Clock className="h-3.5 w-3.5 text-muted-foreground" /> {f}</span>
                  <Pill className="bg-warning/20 text-warning-foreground">Prioridade {i + 1}</Pill>
                </li>
              ))}
            </ul>
          </SectionCard>
        </div>
      </div>
    </GestaoLayout>
  );
}
