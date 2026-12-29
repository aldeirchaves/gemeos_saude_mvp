import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { LogOut, Save, UserRound } from "lucide-react";
import { AppLayout } from "../components/AppLayout";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { cabecalhosAcesso, sairDaConta } from "../lib/autenticacao";

export const Route = createFileRoute("/perfil")({
  head: () => ({
    meta: [
      { title: "Meus Dados — Gêmeos Saúde" },
      { name: "description", content: "Visualize e edite seus dados cadastrais." },
    ],
  }),
  component: Perfil,
});

interface PerfilApi {
  nomeCompleto: string;
  dataNascimento: string; // AAAA-MM-DD
  telefone: string | null;
  email: string | null;
  sessaoProvisoria: boolean;
}

type Erros = Record<string, string>;

function mascararTelefone(valor: string) {
  const d = valor.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

function formatarData(iso: string) {
  const [a, m, d] = iso.split("-");
  return a && m && d ? `${d}/${m}/${a}` : iso;
}

function Perfil() {
  const [modo, setModo] = useState<"carregando" | "real" | "login" | "erro">("carregando");
  const [perfil, setPerfil] = useState<PerfilApi | null>(null);

  useEffect(() => {
    fetch("/api/pacientes/perfil")
      .then((r) => { if (r.status === 401) { setModo("login"); return null; } if (!r.ok) throw new Error(); return r.json(); })
      .then((p: PerfilApi | null) => {
        if (!p) return;
        setPerfil(p);
        setModo("real");
      })
      .catch(() => setModo("erro"));
  }, []);

  if (modo === "login" || modo === "erro") return (
    <AppLayout titulo="Meus Dados">
      <p role="alert" className="py-6">{modo === "login" ? "Entre na conta para acessar seus dados." : "Não foi possível carregar seus dados. Tente novamente."}</p>
      {modo === "erro" && <Button onClick={() => window.location.reload()} className="mr-4">Tentar novamente</Button>}
      <Link to="/login" className="underline">Ir para login</Link>
    </AppLayout>
  );
  if (modo === "real" && perfil) return <PerfilReal inicial={perfil} />;
  return (
    <AppLayout titulo="Meus Dados" sair>
      <p className="py-10 text-center text-sm text-muted-foreground">Carregando…</p>
    </AppLayout>
  );
}

function PerfilReal({ inicial }: { inicial: PerfilApi }) {
  const [perfil, setPerfil] = useState(inicial);
  const [nome, setNome] = useState(inicial.nomeCompleto);
  const [telefone, setTelefone] = useState(mascararTelefone(inicial.telefone ?? ""));
  const [email, setEmail] = useState(inicial.email ?? "");
  const [erros, setErros] = useState<Erros>({});
  const [mensagem, setMensagem] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [salvo, setSalvo] = useState(false);

  async function salvar(e: FormEvent) {
    e.preventDefault();
    setErros({});
    setMensagem("");
    setSalvo(false);
    // Envia só o que mudou.
    const alteracoes: Record<string, string> = {};
    if (nome !== perfil.nomeCompleto) alteracoes.nomeCompleto = nome;
    if (telefone.replace(/\D/g, "") !== (perfil.telefone ?? "")) alteracoes.telefone = telefone;
    if (email.trim().toLowerCase() !== (perfil.email ?? "")) alteracoes.email = email;
    if (Object.keys(alteracoes).length === 0) {
      setMensagem("Nenhuma alteração para salvar.");
      return;
    }
    setSalvando(true);
    try {
      const resposta = await fetch("/api/pacientes/perfil", {
        method: "PATCH",
        headers: cabecalhosAcesso,
        body: JSON.stringify(alteracoes),
      });
      const corpo = await resposta.json().catch(() => ({}));
      if (resposta.ok) {
        const novo = corpo as PerfilApi;
        setPerfil(novo);
        setNome(novo.nomeCompleto);
        setTelefone(mascararTelefone(novo.telefone ?? ""));
        setEmail(novo.email ?? "");
        setSalvo(true);
      } else if (corpo?.campos) {
        setErros(corpo.campos as Erros);
        setMensagem("Revise os campos destacados.");
      } else if (resposta.status === 401) {
        setMensagem("Sua sessão não está ativa. Entre na conta para editar o perfil.");
      } else {
        setMensagem(typeof corpo?.mensagem === "string" ? corpo.mensagem : "Não foi possível salvar. Tente novamente.");
      }
    } catch {
      setMensagem("Sem conexão com o servidor. Verifique sua internet e tente de novo.");
    } finally {
      setSalvando(false);
    }
  }

  const erro = (campo: string) =>
    erros[campo] ? (
      <p id={`erro-${campo}`} role="alert" className="text-xs text-destructive">
        {erros[campo]}
      </p>
    ) : null;

  return (
    <AppLayout titulo="Meus Dados" sair>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>


        <div className="mb-5 flex items-center gap-4 rounded-3xl bg-gradient-to-br from-primary to-accent p-5 text-primary-foreground shadow-lg">
          <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-primary-foreground/15">
            <UserRound className="h-7 w-7" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-lg font-bold">{perfil.nomeCompleto}</p>
            <p className="truncate text-sm opacity-90">{perfil.email ?? perfil.telefone ?? ""}</p>
          </div>
        </div>

        <form onSubmit={salvar} noValidate className="space-y-4 rounded-3xl border border-border bg-card p-5 shadow-sm">
          {mensagem && (
            <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
              {mensagem}
            </p>
          )}
          {salvo && (
            <p role="status" className="rounded-lg bg-primary/10 p-3 text-sm text-primary">
              Dados atualizados.
            </p>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="nomeCompleto">Nome completo</Label>
            <Input id="nomeCompleto" value={nome} onChange={(e) => setNome(e.target.value)} maxLength={200}
              autoComplete="name" aria-invalid={!!erros.nomeCompleto} aria-describedby={erros.nomeCompleto ? "erro-nomeCompleto" : undefined} />
            {erro("nomeCompleto")}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="telefone">Telefone (com DDD)</Label>
            <Input id="telefone" value={telefone} onChange={(e) => setTelefone(mascararTelefone(e.target.value))}
              placeholder="(21) 90000-0000" inputMode="tel" autoComplete="tel"
              aria-invalid={!!erros.telefone || !!erros.contato} aria-describedby={erros.telefone ? "erro-telefone" : undefined} />
            {erro("telefone")}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email">E-mail</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="nome@exemplo.com" autoComplete="email"
              aria-invalid={!!erros.email || !!erros.contato} aria-describedby={erros.email ? "erro-email" : undefined} />
            {erro("email")}
            {erro("contato")}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="dataNascimento">Data de nascimento</Label>
            <Input id="dataNascimento" value={formatarData(perfil.dataNascimento)} readOnly disabled />
            <p className="text-xs text-muted-foreground">
              CPF, data de nascimento e município não podem ser alterados por aqui.
            </p>
          </div>

          <Button type="submit" className="w-full gap-2" size="lg" disabled={salvando}>
            <Save className="h-4 w-4" /> {salvando ? "Salvando…" : "Salvar alterações"}
          </Button>
        </form>

        <div className="mt-4">
          <Button type="button" onClick={sairDaConta} variant="outline" className="w-full gap-2 text-destructive">
            <LogOut className="h-4 w-4" /> Sair
          </Button>
        </div>
      </motion.div>
    </AppLayout>
  );
}
