import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { HeartPulse, Eye, EyeOff, LogIn, ArrowLeft } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";

function maskCpf(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  return digits
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{3})(\d)/, "$1.$2.$3")
    .replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
}


export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Entrar — Gêmeos Saúde" },
      { name: "description", content: "Acesse o portal do paciente Gêmeos Saúde." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [cpf, setCpf] = useState(maskCpf("99988877766"));
  const [senha, setSenha] = useState("");
  const [mostrar, setMostrar] = useState(false);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-primary to-accent px-5 py-10">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-sm"
      >
        <div className="mb-8 flex flex-col items-center text-center text-primary-foreground">
          <div className="mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-primary-foreground/15 backdrop-blur">
            <HeartPulse className="h-9 w-9" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Gêmeos Saúde</h1>
          <p className="mt-1 text-sm opacity-90">Acesso Paciente / Profissional / Gestão</p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const somenteDigitos = cpf.replace(/\D/g, "");
            const destino =
              somenteDigitos === "22222222222"
                ? "/gestao"
                : somenteDigitos === "11111111111"
                  ? "/medico"
                  : "/paciente";
            navigate({ to: destino });
          }}
          className="space-y-4 rounded-3xl bg-card p-6 shadow-xl"
        >

          <div className="space-y-1.5">
            <Label htmlFor="cpf">CPF</Label>
            <Input
              id="cpf"
              value={cpf}
              onChange={(e) => setCpf(maskCpf(e.target.value))}
              placeholder="000.000.000-00"
              inputMode="numeric"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="senha">Senha</Label>
            <div className="relative">
              <Input
                id="senha"
                type={mostrar ? "text" : "password"}
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="Sua senha"
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setMostrar((m) => !m)}
                aria-label={mostrar ? "Ocultar senha" : "Mostrar senha"}
                className="absolute inset-y-0 right-0 grid w-10 place-items-center text-muted-foreground"
              >
                {mostrar ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <Button type="submit" className="w-full gap-2" size="lg">
            <LogIn className="h-4 w-4" />
            Entrar
          </Button>

          <p className="text-center text-xs text-muted-foreground">
            Versão demonstrativa — qualquer dado entra no sistema.
          </p>
        </form>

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
