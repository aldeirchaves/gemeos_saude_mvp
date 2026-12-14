import { createFileRoute } from "@tanstack/react-router";
import { UserPlus, FileUp } from "lucide-react";
import { GestaoLayout } from "../components/GestaoLayout";
import { DataTable, Td, Pill } from "../components/gestao-ui";
import { Button } from "../components/ui/button";
import { profissionaisIniciais, situacaoCor } from "../data/gestao";

export const Route = createFileRoute("/gestao/profissionais")({
  head: () => ({
    meta: [
      { title: "Profissionais — Gestão — Gêmeos Saúde" },
      { name: "description", content: "Cadastro e gestão de profissionais de saúde, especialidades e vínculos." },
    ],
  }),
  component: ProfissionaisPage,
});

function ProfissionaisPage() {
  return (
    <GestaoLayout titulo="Gestão de Profissionais" subtitulo="Especialidades, registros e locais de atuação">
      <div className="space-y-4">
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="outline" className="gap-2">
            <FileUp className="h-4 w-4" /> Anexar documentos
          </Button>
          <Button className="gap-2">
            <UserPlus className="h-4 w-4" /> Novo profissional
          </Button>
        </div>

        <DataTable head={["Profissional", "Especialidade", "Registro", "Carga / Dias", "Município / Unidades", "Situação"]}>
          {profissionaisIniciais.map((p) => (
            <tr key={p.id} className="hover:bg-muted/40">
              <Td>
                <div className="flex items-center gap-3">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent/20 text-xs font-bold text-accent-foreground">
                    {p.nome.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                  </div>
                  <p className="font-semibold">{p.nome}</p>
                </div>
              </Td>
              <Td>
                <p>{p.especialidade}</p>
                <p className="text-xs text-muted-foreground">{p.subespecialidade}</p>
              </Td>
              <Td className="font-medium">{p.registro}</Td>
              <Td>
                <p>{p.cargaHoraria}</p>
                <p className="text-xs text-muted-foreground">{p.dias}</p>
              </Td>
              <Td>
                <p>{p.municipio}</p>
                <p className="text-xs text-muted-foreground">{p.unidades}</p>
              </Td>
              <Td><Pill className={situacaoCor[p.situacao]}>{p.situacao}</Pill></Td>
            </tr>
          ))}
        </DataTable>
      </div>
    </GestaoLayout>
  );
}
