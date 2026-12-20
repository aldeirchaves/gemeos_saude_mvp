import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { LogOut, Save, UserRound, Camera, Trash2, TriangleAlert } from "lucide-react";
import { AppLayout } from "../components/AppLayout";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { useDemoData } from "../context/DemoDataProvider";
import type { Paciente } from "../data/mock";

export const Route = createFileRoute("/perfil")({
  head: () => ({
    meta: [
      { title: "Meus Dados — Gêmeos Saúde" },
      { name: "description", content: "Visualize e edite seus dados cadastrais." },
    ],
  }),
  component: Perfil,
});

const campos: { chave: keyof Paciente; rotulo: string }[] = [
  { chave: "nome", rotulo: "Nome" },
  { chave: "cpf", rotulo: "CPF" },
  { chave: "dataNascimento", rotulo: "Data de Nascimento" },
  { chave: "genero", rotulo: "Gênero" },
  { chave: "cor", rotulo: "Cor" },
  { chave: "telefone", rotulo: "Telefone" },
  { chave: "email", rotulo: "E-mail" },
  { chave: "logradouro", rotulo: "Logradouro" },
  { chave: "bairro", rotulo: "Bairro" },
  { chave: "cidade", rotulo: "Cidade" },
  { chave: "uf", rotulo: "UF" },
];

function PerfilDemo() {
  const { paciente, atualizarPaciente } = useDemoData();
  const [form, setForm] = useState<Paciente>(paciente);
  const [salvo, setSalvo] = useState(false);
  const inputFotoRef = useRef<HTMLInputElement>(null);

  const aoSelecionarFoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const arquivo = e.target.files?.[0];
    if (!arquivo) return;
    const leitor = new FileReader();
    leitor.onload = () => {
      const fotoUrl = leitor.result as string;
      setForm((f) => ({ ...f, fotoUrl }));
      atualizarPaciente({ ...form, fotoUrl });
    };
    leitor.readAsDataURL(arquivo);
  };

  const removerFoto = () => {
    const { fotoUrl: _, ...semFoto } = form;
    setForm(semFoto as Paciente);
    atualizarPaciente(semFoto as Paciente);
    if (inputFotoRef.current) inputFotoRef.current.value = "";
  };


  return (
    <AppLayout titulo="Meus Dados" sair>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="mb-5 flex items-center gap-4 rounded-3xl bg-gradient-to-br from-primary to-accent p-5 text-primary-foreground shadow-lg">
          <button
            type="button"
            onClick={() => inputFotoRef.current?.click()}
            className="relative grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-2xl bg-primary-foreground/15"
            aria-label="Importar foto"
          >
            {form.fotoUrl ? (
              <img src={form.fotoUrl} alt={`Foto de ${paciente.nome}`} className="h-full w-full object-cover" />
            ) : (
              <UserRound className="h-7 w-7" />
            )}
            <span className="absolute bottom-0 right-0 grid h-6 w-6 place-items-center rounded-tl-xl bg-primary-foreground/90 text-primary">
              <Camera className="h-3.5 w-3.5" />
            </span>
          </button>
          <input
            ref={inputFotoRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={aoSelecionarFoto}
          />
          <div className="min-w-0">
            <p className="truncate text-lg font-bold">{paciente.nome}</p>
            <p className="truncate text-sm opacity-90">{paciente.email}</p>
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => inputFotoRef.current?.click()}
                className="text-xs font-medium underline underline-offset-2 opacity-90"
              >
                {form.fotoUrl ? "Trocar foto" : "Importar foto"}
              </button>
              {form.fotoUrl && (
                <button
                  type="button"
                  onClick={removerFoto}
                  className="flex items-center gap-1 text-xs font-medium text-destructive opacity-90"
                >
                  <Trash2 className="h-3 w-3" /> Remover foto
                </button>
              )}
            </div>
          </div>
        </div>


        <form
          onSubmit={(e) => {
            e.preventDefault();
            atualizarPaciente(form);
            setSalvo(true);
            setTimeout(() => setSalvo(false), 2500);
          }}
          className="space-y-4 rounded-3xl border border-border bg-card p-5 shadow-sm"
        >
          {campos.map(({ chave, rotulo }) => (
            <div key={chave} className="space-y-1.5">
              <Label htmlFor={chave}>{rotulo}</Label>
              <Input
                id={chave}
                value={form[chave]}
                onChange={(e) => setForm((f) => ({ ...f, [chave]: e.target.value }))}
              />
            </div>
          ))}

          <Button type="submit" className="w-full gap-2" size="lg">
            <Save className="h-4 w-4" /> {salvo ? "Salvo!" : "Salvar alterações"}
          </Button>
        </form>

        <Link to="/login" className="mt-4 block">
          <Button variant="outline" className="w-full gap-2 text-destructive">
            <LogOut className="h-4 w-4" /> Sair
          </Button>
        </Link>
      </motion.div>
    </AppLayout>
  );
}

// ---------------------------------------------------------------------------------------------
// Perfil com dados reais da api (rascunho para 21/12).
// Ainda não existe login: a api só identifica o paciente em desenvolvimento, por configuração
// provisória (PERFIL_IDENTIFICACAO_DEV). Se a api responder 401 (sem identificação) ou estiver fora
// do ar, a tela continua no modo demonstrativo de sempre (PerfilDemo, acima, sem alterações).
// ---------------------------------------------------------------------------------------------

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
  const [modo, setModo] = useState<"carregando" | "real" | "demo">("carregando");
  const [perfil, setPerfil] = useState<PerfilApi | null>(null);

  useEffect(() => {
    fetch("/api/pacientes/perfil")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((p: PerfilApi) => {
        setPerfil(p);
        setModo("real");
      })
      .catch(() => setModo("demo"));
  }, []);

  if (modo === "demo") return <PerfilDemo />;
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
        headers: { "Content-Type": "application/json" },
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
        {perfil.sessaoProvisoria && (
          <p className="mb-4 flex items-start gap-2 rounded-xl border border-border bg-muted p-3 text-xs text-muted-foreground">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
            Identificação provisória de desenvolvimento: ainda não existe login. Dados fictícios.
          </p>
        )}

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

        <Link to="/login" className="mt-4 block">
          <Button variant="outline" className="w-full gap-2 text-destructive">
            <LogOut className="h-4 w-4" /> Sair
          </Button>
        </Link>
      </motion.div>
    </AppLayout>
  );
}
