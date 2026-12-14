import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  UserRound,
  Save,
  Plus,
  FileText,
  CalendarDays,
  HeartPulse,
  AlertTriangle,
} from "lucide-react";

import { AppLayout } from "../components/AppLayout";
import { Button } from "../components/ui/button";
import { Textarea } from "../components/ui/textarea";
import { Checkbox } from "../components/ui/checkbox";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../components/ui/tabs";
import { Badge } from "../components/ui/badge";
import { useDemoData } from "../context/DemoDataProvider";
import type { Anamnese } from "../data/mock";

export const Route = createFileRoute("/medico/prontuario/$id")({
  head: () => ({
    meta: [
      { title: "Prontuário do Paciente — Gêmeos Saúde" },
      {
        name: "description",
        content: "Prontuário eletrônico do paciente: anamnese, evoluções, documentos e histórico.",
      },
    ],
  }),
  component: ProntuarioPaciente,
});

function ProntuarioPaciente() {
  const { id } = Route.useParams();
  const { obterProntuario, profissional, salvarAnamnese, adicionarEvolucao } = useDemoData();
  const prontuario = obterProntuario(id);

  if (!prontuario) {
    return (
      <AppLayout titulo="Prontuário" variante="medico" voltar voltarPara="/medico/consultas">
        <p className="text-sm text-muted-foreground">Prontuário não encontrado.</p>
        <Link to="/medico/consultas" className="mt-4 block">
          <Button className="w-full">Voltar às consultas</Button>
        </Link>
      </AppLayout>
    );
  }

  return (
    <AppLayout titulo="Prontuário" variante="medico" voltar voltarPara="/medico/consultas">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-4"
      >
        <section className="rounded-3xl bg-gradient-to-br from-primary to-accent p-5 text-primary-foreground shadow-lg">
          <div className="flex items-center gap-4">
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-primary-foreground/15 ring-2 ring-primary-foreground/20">
              <UserRound className="h-7 w-7" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-xl font-bold tracking-tight">{prontuario.nome}</h2>
              <p className="text-sm opacity-90">
                {prontuario.dataNascimento} • {prontuario.convenio}
              </p>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <Info rotulo="CPF" valor={prontuario.cpf} />
            <Info rotulo="Cartão SUS" valor={prontuario.cartaoSus} />
            <Info rotulo="Telefone" valor={prontuario.telefone} />
            <Info rotulo="Tipo sanguíneo" valor={prontuario.tipoSanguineo} />
          </div>
        </section>

        <Tabs defaultValue="anamnese">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="anamnese">Anamnese</TabsTrigger>
            <TabsTrigger value="evolucao">Evoluções</TabsTrigger>
            <TabsTrigger value="documentos">Docs</TabsTrigger>
            <TabsTrigger value="historico">Histórico</TabsTrigger>
          </TabsList>

          <TabsContent value="anamnese" className="mt-4">
            <AnamneseTab
              pacienteId={id}
              anamnese={prontuario.anamnese}
              salvar={(a) => salvarAnamnese(id, a)}
            />
          </TabsContent>

          <TabsContent value="evolucao" className="mt-4">
            <EvolucoesTab
              evolucoes={prontuario.evolucoes}
              adicionar={(descricao) =>
                adicionarEvolucao(id, {
                  descricao,
                  data: new Date().toLocaleDateString("pt-BR"),
                  profissional: profissional.nome,
                })
              }
            />
          </TabsContent>

          <TabsContent value="documentos" className="mt-4 space-y-3">
            {prontuario.documentos.length === 0 && (
              <p className="text-sm text-muted-foreground">Nenhum documento anexado.</p>
            )}
            {prontuario.documentos.map((d) => (
              <div
                key={d.id}
                className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm"
              >
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-info/15 text-info-foreground">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{d.nome}</p>
                  <p className="text-sm text-muted-foreground">
                    {d.tipo} • {d.data}
                  </p>
                </div>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="historico" className="mt-4 space-y-3">
            {prontuario.historico.map((h) => (
              <div key={h.id} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
                <div className="flex items-center gap-1.5 text-sm font-medium text-primary">
                  <CalendarDays className="h-4 w-4" />
                  {h.data}
                </div>
                <p className="mt-1 font-semibold">{h.especialidade}</p>
                <p className="text-sm text-muted-foreground">{h.descricao}</p>
                <p className="mt-1 text-xs text-muted-foreground">{h.profissional}</p>
              </div>
            ))}
          </TabsContent>
        </Tabs>
      </motion.div>
    </AppLayout>
  );
}

function Info({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="min-w-0">
      <p className="text-xs opacity-80">{rotulo}</p>
      <p className="truncate font-semibold">{valor}</p>
    </div>
  );
}

function AnamneseTab({
  pacienteId,
  anamnese,
  salvar,
}: {
  pacienteId: string;
  anamnese: Anamnese;
  salvar: (a: Anamnese) => void;
}) {
  const [form, setForm] = useState<Anamnese>(anamnese);
  const [salvo, setSalvo] = useState(false);
  const atualizar = (patch: Partial<Anamnese>) => {
    setForm((f) => ({ ...f, ...patch }));
    setSalvo(false);
  };

  const condicoes: Array<[keyof Anamnese, string]> = [
    ["fumante", "Fumante"],
    ["diabetes", "Diabetes"],
    ["hipertensao", "Hipertensão"],
    ["gestante", "Gestante"],
  ];

  return (
    <div key={pacienteId} className="space-y-4 rounded-2xl border border-border bg-card p-4 shadow-sm">
      <div className="grid grid-cols-2 gap-2">
        {condicoes.map(([chave, rotulo]) => (
          <label
            key={chave}
            className="flex cursor-pointer items-center gap-2 rounded-xl border border-border p-2.5 text-sm"
          >
            <Checkbox
              checked={Boolean(form[chave])}
              onCheckedChange={(v) => atualizar({ [chave]: Boolean(v) } as Partial<Anamnese>)}
            />
            <span>{rotulo}</span>
          </label>
        ))}
      </div>

      <Campo label="Alergias" valor={form.alergias} onChange={(v) => atualizar({ alergias: v })} />
      <Campo label="Medicamentos em uso" valor={form.medicamentos} onChange={(v) => atualizar({ medicamentos: v })} />
      <Campo label="Doenças preexistentes" valor={form.doencas} onChange={(v) => atualizar({ doencas: v })} />
      <Campo label="Cirurgias anteriores" valor={form.cirurgias} onChange={(v) => atualizar({ cirurgias: v })} />
      <Campo label="Hábitos de vida" valor={form.habitos} onChange={(v) => atualizar({ habitos: v })} />
      <Campo label="Observações gerais" valor={form.observacoes} onChange={(v) => atualizar({ observacoes: v })} />

      <Button
        className="w-full gap-2"
        onClick={() => {
          salvar(form);
          setSalvo(true);
        }}
      >
        <Save className="h-4 w-4" /> {salvo ? "Anamnese salva" : "Salvar anamnese"}
      </Button>
    </div>
  );
}

function Campo({
  label,
  valor,
  onChange,
}: {
  label: string;
  valor: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium">{label}</label>
      <Textarea rows={2} value={valor} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function EvolucoesTab({
  evolucoes,
  adicionar,
}: {
  evolucoes: { id: string; data: string; descricao: string; profissional: string }[];
  adicionar: (descricao: string) => void;
}) {
  const [texto, setTexto] = useState("");
  const [erro, setErro] = useState(false);

  return (
    <div className="space-y-4">
      <div className="space-y-2 rounded-2xl border border-border bg-card p-4 shadow-sm">
        <label className="text-sm font-medium">Nova evolução clínica</label>
        <Textarea
          rows={3}
          value={texto}
          placeholder="Descreva a evolução do atendimento..."
          onChange={(e) => {
            setTexto(e.target.value);
            setErro(false);
          }}
        />
        {erro && (
          <p className="flex items-center gap-1.5 text-xs text-destructive">
            <AlertTriangle className="h-3.5 w-3.5" /> Descreva a evolução antes de registrar.
          </p>
        )}
        <Button
          className="w-full gap-2"
          onClick={() => {
            if (!texto.trim()) {
              setErro(true);
              return;
            }
            adicionar(texto.trim());
            setTexto("");
          }}
        >
          <Plus className="h-4 w-4" /> Registrar evolução
        </Button>
      </div>

      <ul className="space-y-3">
        {evolucoes.map((e) => (
          <li key={e.id} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-sm font-medium text-primary">
                <HeartPulse className="h-4 w-4" />
                {e.data}
              </span>
              <Badge variant="secondary">{e.profissional}</Badge>
            </div>
            <p className="mt-2 text-sm">{e.descricao}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
