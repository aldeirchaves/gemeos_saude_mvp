import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { UserPlus, Search, Lock, Unlock, KeyRound, Filter } from "lucide-react";
import { GestaoLayout } from "../components/GestaoLayout";
import { DataTable, Td, Pill } from "../components/gestao-ui";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { usuariosIniciais, situacaoCor, PERFIS, type UsuarioGestao } from "../data/gestao";

export const Route = createFileRoute("/gestao/usuarios")({
  head: () => ({
    meta: [
      { title: "Usuários — Gestão — Gêmeos Saúde" },
      { name: "description", content: "Gestão de acessos e perfis dos usuários do sistema Gêmeos Saúde." },
    ],
  }),
  component: UsuariosPage,
});

function UsuariosPage() {
  const [lista, setLista] = useState<UsuarioGestao[]>(usuariosIniciais);
  const [busca, setBusca] = useState("");
  const [perfil, setPerfil] = useState("");

  const filtrada = useMemo(
    () =>
      lista.filter(
        (u) =>
          (busca === "" || u.nome.toLowerCase().includes(busca.toLowerCase()) || u.cpf.includes(busca)) &&
          (perfil === "" || u.perfil === perfil),
      ),
    [lista, busca, perfil],
  );

  const alternar = (id: string) =>
    setLista((prev) =>
      prev.map((u) => (u.id === id ? { ...u, situacao: u.situacao === "Bloqueado" ? "Ativo" : "Bloqueado" } : u)),
    );

  return (
    <GestaoLayout titulo="Gestão de Usuários" subtitulo="Controle de acessos, perfis e situação">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-border bg-card px-3 py-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar por nome ou CPF..."
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <select value={perfil} onChange={(e) => setPerfil(e.target.value)} className="bg-transparent text-sm outline-none">
              <option value="">Todos os perfis</option>
              {PERFIS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <Button className="gap-2">
            <UserPlus className="h-4 w-4" /> Novo usuário
          </Button>
        </div>

        <DataTable head={["Usuário", "Perfil", "Município / Unidade", "Situação", "Último acesso", "Ações"]}>
          {filtrada.map((u) => (
            <tr key={u.id} className="hover:bg-muted/40">
              <Td>
                <div className="flex items-center gap-3">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    {u.nome.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                  </div>
                  <div>
                    <p className="font-semibold">{u.nome}</p>
                    <p className="text-xs text-muted-foreground">{u.cpf} • CNS {u.cns}</p>
                  </div>
                </div>
              </Td>
              <Td><Pill className="bg-secondary text-secondary-foreground">{u.perfil}</Pill></Td>
              <Td>
                <p>{u.municipio}</p>
                <p className="text-xs text-muted-foreground">{u.unidade}</p>
              </Td>
              <Td><Pill className={situacaoCor[u.situacao]}>{u.situacao}</Pill></Td>
              <Td className="text-muted-foreground">{u.ultimoAcesso}</Td>
              <Td>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon" title="Redefinir senha">
                    <KeyRound className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" title={u.situacao === "Bloqueado" ? "Desbloquear" : "Bloquear"} onClick={() => alternar(u.id)}>
                    {u.situacao === "Bloqueado" ? <Unlock className="h-4 w-4 text-success" /> : <Lock className="h-4 w-4 text-destructive" />}
                  </Button>
                </div>
              </Td>
            </tr>
          ))}
        </DataTable>
      </div>
    </GestaoLayout>
  );
}
