import { createFileRoute } from "@tanstack/react-router";
import { UserPlus, FileDown, Eye } from "lucide-react";
import { GestaoLayout } from "../components/GestaoLayout";
import { DataTable, Td, Pill } from "../components/gestao-ui";
import { Button } from "../components/ui/button";
import { pacientesIniciais, situacaoCor } from "../data/gestao";

export const Route = createFileRoute("/gestao/pacientes")({
  head: () => ({
    meta: [
      { title: "Pacientes — Gestão — Gêmeos Saúde" },
      { name: "description", content: "Gestão de pacientes: cadastro, histórico e prontuário eletrônico." },
    ],
  }),
  component: PacientesPage,
});

function PacientesPage() {
  return (
    <GestaoLayout titulo="Gestão de Pacientes" subtitulo="Cadastro, histórico clínico e prontuário">
      <div className="space-y-4">
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="outline" className="gap-2">
            <FileDown className="h-4 w-4" /> Exportar PDF
          </Button>
          <Button className="gap-2">
            <UserPlus className="h-4 w-4" /> Novo paciente
          </Button>
        </div>

        <DataTable head={["Paciente", "Idade / Sexo", "Bairro / Município", "Grupo", "Condições crônicas", "Situação", ""]}>
          {pacientesIniciais.map((p) => (
            <tr key={p.id} className="hover:bg-muted/40">
              <Td>
                <p className="font-semibold">{p.nome}</p>
                <p className="text-xs text-muted-foreground">{p.cpf} • CNS {p.cns}</p>
              </Td>
              <Td>{p.idade} anos • {p.sexo === "M" ? "Masculino" : "Feminino"}</Td>
              <Td>
                <p>{p.bairro}</p>
                <p className="text-xs text-muted-foreground">{p.municipio}</p>
              </Td>
              <Td><Pill className="bg-destructive/10 text-destructive">{p.grupoSanguineo}</Pill></Td>
              <Td className="text-muted-foreground">{p.cronicas}</Td>
              <Td><Pill className={situacaoCor[p.situacao]}>{p.situacao}</Pill></Td>
              <Td>
                <Button variant="ghost" size="icon" title="Ver prontuário">
                  <Eye className="h-4 w-4" />
                </Button>
              </Td>
            </tr>
          ))}
        </DataTable>
      </div>
    </GestaoLayout>
  );
}
