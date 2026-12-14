import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { LogOut, Save, UserRound, Camera, Trash2 } from "lucide-react";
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

function Perfil() {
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
