import { createFileRoute } from "@tanstack/react-router";
import { FileText, FileSpreadsheet, Filter } from "lucide-react";
import { GestaoLayout } from "../components/GestaoLayout";
import { SectionCard } from "../components/gestao-ui";
import { Button } from "../components/ui/button";

export const Route = createFileRoute("/gestao/relatorios")({
  head: () => ({
    meta: [
      { title: "Relatórios — Gestão — Gêmeos Saúde" },
      { name: "description", content: "Central de relatórios em PDF e Excel com filtros avançados." },
    ],
  }),
  component: RelatoriosPage,
});

const relatorios = [
  "Consultas", "Exames", "Profissionais", "Pacientes", "Fila de espera",
  "Especialidades", "Indicadores", "Produção médica", "Atendimentos por unidade",
  "Atendimentos por município", "Relatórios estatísticos", "Taxa de faltas",
];

function RelatoriosPage() {
  return (
    <GestaoLayout titulo="Central de Relatórios" subtitulo="Geração em PDF e Excel com filtros avançados">
      <div className="space-y-5">
        <SectionCard titulo={<span className="flex items-center gap-2"><Filter className="h-4 w-4" /> Filtros</span>}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <input type="date" className="rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none" />
            <input type="date" className="rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none" />
            <select className="rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none">
              <option>Todos os municípios</option>
              <option>Rio de Janeiro</option>
              <option>Niterói</option>
            </select>
            <select className="rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none">
              <option>Todas as unidades</option>
              <option>Hospital Geral</option>
              <option>UBS Centro</option>
            </select>
          </div>
        </SectionCard>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {relatorios.map((r) => (
            <div key={r} className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
                  <FileText className="h-5 w-5" />
                </div>
                <h3 className="font-semibold">{r}</h3>
              </div>
              <div className="mt-auto flex gap-2">
                <Button variant="outline" size="sm" className="flex-1 gap-1.5">
                  <FileText className="h-3.5 w-3.5" /> PDF
                </Button>
                <Button variant="outline" size="sm" className="flex-1 gap-1.5">
                  <FileSpreadsheet className="h-3.5 w-3.5" /> Excel
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </GestaoLayout>
  );
}
