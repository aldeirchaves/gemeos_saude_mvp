import { createFileRoute } from "@tanstack/react-router";
import { FileDown } from "lucide-react";
import { GestaoLayout } from "../components/GestaoLayout";
import { DataTable, Td, Pill } from "../components/gestao-ui";
import { Button } from "../components/ui/button";
import { auditoriaIniciais } from "../data/gestao";

export const Route = createFileRoute("/gestao/auditoria")({
  head: () => ({
    meta: [
      { title: "Auditoria — Gestão — Gêmeos Saúde" },
      { name: "description", content: "Trilha de auditoria: login, alterações, exportações — conforme LGPD." },
    ],
  }),
  component: AuditoriaPage,
});

function AuditoriaPage() {
  return (
    <GestaoLayout titulo="Auditoria & Logs" subtitulo="Rastreabilidade de ações — conformidade LGPD">
      <div className="space-y-4">
        <div className="flex justify-end">
          <Button variant="outline" className="gap-2"><FileDown className="h-4 w-4" /> Exportar trilha</Button>
        </div>
        <DataTable head={["Usuário", "Perfil", "Ação", "Módulo", "IP", "Data / Hora"]}>
          {auditoriaIniciais.map((a) => (
            <tr key={a.id} className="hover:bg-muted/40">
              <Td className="font-semibold">{a.usuario}</Td>
              <Td><Pill className="bg-secondary text-secondary-foreground">{a.perfil}</Pill></Td>
              <Td>{a.acao}</Td>
              <Td className="text-muted-foreground">{a.modulo}</Td>
              <Td className="font-mono text-xs">{a.ip}</Td>
              <Td>{a.data} • {a.hora}</Td>
            </tr>
          ))}
        </DataTable>
      </div>
    </GestaoLayout>
  );
}
