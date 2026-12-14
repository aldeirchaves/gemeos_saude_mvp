import { useMemo, useState } from "react";
import { Search, FileDown, Filter } from "lucide-react";
import { GestaoLayout } from "./GestaoLayout";
import { DataTable, Td, Pill } from "./gestao-ui";
import { Button } from "./ui/button";
import { statusCor, type AtendimentoGestao } from "../data/gestao";

export function AtendimentosView({
  titulo,
  subtitulo,
  dados,
  colProfissional,
}: {
  titulo: string;
  subtitulo: string;
  dados: AtendimentoGestao[];
  colProfissional: string;
}) {
  const [busca, setBusca] = useState("");
  const [status, setStatus] = useState("");

  const filtrada = useMemo(
    () =>
      dados.filter(
        (a) =>
          (busca === "" ||
            a.paciente.toLowerCase().includes(busca.toLowerCase()) ||
            a.profissional.toLowerCase().includes(busca.toLowerCase())) &&
          (status === "" || a.status === status),
      ),
    [dados, busca, status],
  );

  return (
    <GestaoLayout titulo={titulo} subtitulo={subtitulo}>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-border bg-card px-3 py-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar por paciente ou profissional..."
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="bg-transparent text-sm outline-none">
              <option value="">Todos os status</option>
              {["Agendada", "Confirmada", "Realizada", "Cancelada", "Falta"].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <Button variant="outline" className="gap-2">
            <FileDown className="h-4 w-4" /> Exportar
          </Button>
        </div>

        <DataTable head={["Paciente", colProfissional, "Especialidade", "Unidade / Município", "Data / Hora", "Status"]}>
          {filtrada.map((a) => (
            <tr key={a.id} className="hover:bg-muted/40">
              <Td className="font-semibold">{a.paciente}</Td>
              <Td>{a.profissional}</Td>
              <Td>{a.especialidade}</Td>
              <Td>
                <p>{a.unidade}</p>
                <p className="text-xs text-muted-foreground">{a.municipio}</p>
              </Td>
              <Td>{a.data} • {a.hora}</Td>
              <Td><Pill className={statusCor[a.status]}>{a.status}</Pill></Td>
            </tr>
          ))}
        </DataTable>
      </div>
    </GestaoLayout>
  );
}
