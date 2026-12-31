import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { HeartPulse, Eye, EyeOff, UserPlus, ArrowLeft, CheckCircle2 } from "lucide-react";
import { Button } from "../components/ui/button";
import { Checkbox } from "../components/ui/checkbox";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";

// Autocadastro de paciente (RASCUNHO para a reunião de 21/12).
// O CPF só viaja no corpo do POST (nunca na URL) e não é guardado no navegador.

interface Config {
  municipios: { id: string; nome: string }[];
  termo: { versao: string; finalidade: string; texto: string };
}

type Erros = Record<string, string>;

function mascararCpf(valor: string) {
  const d = valor.replace(/\D/g, "").slice(0, 11);
  return d
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

function mascararTelefone(valor: string) {
  const d = valor.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export const Route = createFileRoute("/cadastro")({
  head: () => ({
    meta: [
      { title: "Criar conta — Gêmeos Saúde" },
      { name: "description", content: "Cadastre-se no portal do paciente Gêmeos Saúde." },
    ],
  }),
  component: CadastroPage,
});

function CadastroPage() {
  const [config, setConfig] = useState<Config | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [indisponivel, setIndisponivel] = useState(false);

  const [nomeCompleto, setNomeCompleto] = useState("");
  const [cpf, setCpf] = useState("");
  const [dataNascimento, setDataNascimento] = useState("");
  const [municipioId, setMunicipioId] = useState("");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [aceite, setAceite] = useState(false);

  const [erros, setErros] = useState<Erros>({});
  const [erroGeral, setErroGeral] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [concluido, setConcluido] = useState(false);

  useEffect(() => {
    fetch("/api/pacientes/autocadastro/config")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((c: Config) => setConfig(c))
      .catch(() => setIndisponivel(true))
      .finally(() => setCarregando(false));
  }, []);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    if (!config) return;
    setErros({});
    setErroGeral("");

    // Checagem rápida na tela; a regra de verdade é validada de novo na api.
    if (!aceite) {
      setErros({ aceiteLgpd: "Para se cadastrar, é necessário aceitar o termo de uso e privacidade." });
      return;
    }

    setEnviando(true);
    try {
      const resposta = await fetch("/api/pacientes/autocadastro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nomeCompleto,
          cpf: cpf.replace(/\D/g, ""),
          dataNascimento,
          municipioId,
          telefone: telefone.replace(/\D/g, ""),
          email,
          senha,
          aceiteLgpd: aceite,
          termoVersao: config.termo.versao,
        }),
      });
      if (resposta.ok) {
        setSenha("");
        setCpf("");
        setConcluido(true);
        return;
      }
      const corpo = await resposta.json().catch(() => ({}));
      if (corpo?.campos) {
        setErros(corpo.campos as Erros);
        setErroGeral("Revise os campos destacados.");
      } else if (resposta.status === 503) {
        setErroGeral("O cadastro está temporariamente indisponível. Tente novamente mais tarde.");
      } else {
        setErroGeral(
          typeof corpo?.mensagem === "string"
            ? corpo.mensagem
            : "Não foi possível concluir o cadastro. Tente novamente.",
        );
      }
    } catch {
      setErroGeral("Sem conexão com o servidor. Verifique sua internet e tente de novo.");
    } finally {
      setEnviando(false);
    }
  }

  const erroCampo = (campo: string) =>
    erros[campo] ? (
      <p id={`erro-${campo}`} role="alert" className="text-xs text-destructive">
        {erros[campo]}
      </p>
    ) : null;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-primary to-accent px-5 py-10">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-md"
      >
        <div className="mb-6 flex flex-col items-center text-center text-primary-foreground">
          <div className="mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-primary-foreground/15 backdrop-blur">
            <HeartPulse className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Criar conta</h1>
          <p className="mt-1 text-sm opacity-90">Cadastro do paciente — Gêmeos Saúde</p>
        </div>

        <div className="rounded-3xl bg-card p-6 shadow-xl">
          {carregando && <p className="text-center text-sm text-muted-foreground">Carregando…</p>}

          {!carregando && indisponivel && (
            <p role="alert" className="text-center text-sm text-destructive">
              O cadastro está temporariamente indisponível. Tente novamente mais tarde.
            </p>
          )}

          {concluido && (
            <div className="flex flex-col items-center gap-3 text-center">
              <CheckCircle2 className="h-12 w-12 text-primary" />
              <h2 className="text-lg font-semibold">Cadastro realizado!</h2>
              <p className="text-sm text-muted-foreground">
                Sua conta foi criada. Agora você já pode entrar com CPF e senha.
              </p>
              <Button asChild className="mt-2 w-full" size="lg">
                <Link to="/login">Entrar na conta</Link>
              </Button>
            </div>
          )}

          {config && !concluido && (
            <form onSubmit={enviar} noValidate className="space-y-4">
              {erroGeral && (
                <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                  {erroGeral}
                </p>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="nomeCompleto">Nome completo</Label>
                <Input
                  id="nomeCompleto"
                  value={nomeCompleto}
                  onChange={(e) => setNomeCompleto(e.target.value)}
                  autoComplete="name"
                  maxLength={200}
                  aria-invalid={!!erros.nomeCompleto}
                  aria-describedby={erros.nomeCompleto ? "erro-nomeCompleto" : undefined}
                />
                {erroCampo("nomeCompleto")}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="cpf">CPF</Label>
                <Input
                  id="cpf"
                  value={cpf}
                  onChange={(e) => setCpf(mascararCpf(e.target.value))}
                  placeholder="000.000.000-00"
                  inputMode="numeric"
                  autoComplete="off"
                  aria-invalid={!!erros.cpf}
                  aria-describedby={erros.cpf ? "erro-cpf" : undefined}
                />
                {erroCampo("cpf")}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="dataNascimento">Data de nascimento</Label>
                <Input
                  id="dataNascimento"
                  type="date"
                  value={dataNascimento}
                  onChange={(e) => setDataNascimento(e.target.value)}
                  autoComplete="bday"
                  aria-invalid={!!erros.dataNascimento}
                  aria-describedby={erros.dataNascimento ? "erro-dataNascimento" : undefined}
                />
                {erroCampo("dataNascimento")}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="municipioId">Município</Label>
                <select
                  id="municipioId"
                  value={municipioId}
                  onChange={(e) => setMunicipioId(e.target.value)}
                  aria-invalid={!!erros.municipioId}
                  aria-describedby={erros.municipioId ? "erro-municipioId" : undefined}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="">Selecione…</option>
                  {config.municipios.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.nome}
                    </option>
                  ))}
                </select>
                {erroCampo("municipioId")}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="telefone">Telefone (com DDD)</Label>
                <Input
                  id="telefone"
                  value={telefone}
                  onChange={(e) => setTelefone(mascararTelefone(e.target.value))}
                  placeholder="(21) 90000-0000"
                  inputMode="tel"
                  autoComplete="tel"
                  aria-invalid={!!erros.telefone || !!erros.contato}
                  aria-describedby={erros.telefone ? "erro-telefone" : undefined}
                />
                {erroCampo("telefone")}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="email">E-mail</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nome@exemplo.com"
                  autoComplete="email"
                  aria-invalid={!!erros.email || !!erros.contato}
                  aria-describedby={erros.email ? "erro-email" : undefined}
                />
                {erroCampo("email")}
                <p className="text-xs text-muted-foreground">Informe pelo menos um: telefone ou e-mail.</p>
                {erroCampo("contato")}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="senha">Senha</Label>
                <div className="relative">
                  <Input
                    id="senha"
                    type={mostrarSenha ? "text" : "password"}
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    autoComplete="new-password"
                    className="pr-10"
                    aria-invalid={!!erros.senha}
                    aria-describedby={erros.senha ? "erro-senha" : "ajuda-senha"}
                  />
                  <button
                    type="button"
                    onClick={() => setMostrarSenha((m) => !m)}
                    aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                    className="absolute inset-y-0 right-0 grid w-10 place-items-center text-muted-foreground"
                  >
                    {mostrarSenha ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <p id="ajuda-senha" className="text-xs text-muted-foreground">
                  Mínimo de 10 caracteres.
                </p>
                {erroCampo("senha")}
              </div>

              <div className="space-y-2 rounded-xl border border-border p-3">
                <p className="text-xs font-medium text-muted-foreground">
                  Termo de uso e privacidade ({config.termo.versao})
                </p>
                <p className="max-h-28 overflow-y-auto text-xs text-muted-foreground">{config.termo.texto}</p>
                <div className="flex items-start gap-2">
                  <Checkbox
                    id="aceiteLgpd"
                    checked={aceite}
                    onCheckedChange={(v) => setAceite(v === true)}
                    aria-invalid={!!erros.aceiteLgpd}
                    aria-describedby={erros.aceiteLgpd ? "erro-aceiteLgpd" : undefined}
                    className="mt-0.5"
                  />
                  <Label htmlFor="aceiteLgpd" className="text-sm font-normal leading-snug">
                    Li e aceito o termo de uso e privacidade.
                  </Label>
                </div>
                {erroCampo("aceiteLgpd")}
                {erroCampo("termoVersao")}
              </div>

              <Button type="submit" className="w-full gap-2" size="lg" disabled={enviando}>
                <UserPlus className="h-4 w-4" />
                {enviando ? "Enviando…" : "Criar conta"}
              </Button>
            </form>
          )}
        </div>

        <Link
          to="/"
          className="mt-6 inline-flex w-full items-center justify-center gap-2 text-sm font-medium text-primary-foreground/90 transition-colors hover:text-primary-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para o site
        </Link>
      </motion.div>
    </div>
  );
}
