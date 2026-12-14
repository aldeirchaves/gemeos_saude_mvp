import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { CalendarCheck } from "lucide-react";
import { AppLayout } from "../components/AppLayout";
import { Button } from "../components/ui/button";
import { Label } from "../components/ui/label";
import { Input } from "../components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { useDemoData } from "../context/DemoDataProvider";
import { REDES, HOSPITAIS, ESPECIALIDADES, HORARIOS } from "../data/mock";

export const Route = createFileRoute("/consultas/agendar")({
  head: () => ({
    meta: [
      { title: "Agendar Consulta — Gêmeos Saúde" },
      { name: "description", content: "Agende uma nova consulta escolhendo rede, especialidade e horário." },
    ],
  }),
  component: AgendarConsulta,
});

const MEDICOS: Record<string, string> = {
  "Cardiologia": "André Luiz Diniz",
  "Ortopedia e Traumatologia": "Vinícius Lemos Prado",
  "Cirurgia Geral / Clínica Médica": "Ricardo Alves Pinto",
  "Dermatologia": "Marina Costa Rocha",
  "Pediatria": "Helena Souza Lima",
  "Ginecologia": "Patrícia Andrade Melo",
};

const REDE_HINTS: Record<string, string> = {
  "Pública": "Hospitais integrados ao Sistema Único de Saúde",
  "Particular": "Atendimento particular com pagamento direto",
  "Plano de Saúde": "Hospitais e clínicas conveniados ao seu plano",
};

function AgendarConsulta() {
  const navigate = useNavigate();
  const { adicionarConsulta } = useDemoData();
  const [rede, setRede] = useState("");
  const [hospital, setHospital] = useState("");
  const [especialidade, setEspecialidade] = useState("");
  const [medico, setMedico] = useState("");
  const [data, setData] = useState("");
  const [hora, setHora] = useState("");

  const pronto = rede && hospital && especialidade && medico && data && hora;

  const formatarData = (iso: string) => {
    if (!iso) return "";
    const [a, m, d] = iso.split("-");
    return `${d}/${m}/${a}`;
  };

  return (
    <AppLayout titulo="Agendar Consulta" voltar>
      <motion.form
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        onSubmit={(e) => {
          e.preventDefault();
          if (!pronto) return;
          adicionarConsulta({
            especialidade,
            medico,
            data: formatarData(data),
            hora,
            situacao: "PENDENTE",
            rede,
            hospital,
          });
          navigate({ to: "/consultas" });
        }}
        className="space-y-4 rounded-3xl border border-border bg-card p-5 shadow-sm"
      >
        <div className="space-y-1.5">
          <CampoSelect label="Rede de atendimento" valor={rede} aoMudar={setRede} opcoes={REDES} placeholder="Selecione a rede" />
          {rede && REDE_HINTS[rede] && (
            <p className="text-sm text-muted-foreground">{REDE_HINTS[rede]}</p>
          )}
        </div>
        <CampoSelect label="Hospital / Clínica" valor={hospital} aoMudar={setHospital} opcoes={HOSPITAIS} placeholder="Selecione o local" />
        <CampoSelect
          label="Especialidade"
          valor={especialidade}
          aoMudar={(v) => {
            setEspecialidade(v);
            setMedico(MEDICOS[v] ?? "");
          }}
          opcoes={ESPECIALIDADES}
          placeholder="Selecione a especialidade"
        />

        <div className="space-y-1.5">
          <Label htmlFor="medico">Nome do médico</Label>
          <Input id="medico" value={medico} onChange={(e) => setMedico(e.target.value)} placeholder="Nome do profissional" />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="data">Data</Label>
          <Input id="data" type="date" value={data} onChange={(e) => setData(e.target.value)} />
        </div>

        <CampoSelect label="Horário" valor={hora} aoMudar={setHora} opcoes={HORARIOS} placeholder="Selecione o horário" />

        <Button type="submit" className="w-full gap-2" size="lg" disabled={!pronto}>
          <CalendarCheck className="h-4 w-4" /> Confirmar agendamento
        </Button>
      </motion.form>
    </AppLayout>
  );
}

function CampoSelect({
  label,
  valor,
  aoMudar,
  opcoes,
  placeholder,
}: {
  label: string;
  valor: string;
  aoMudar: (v: string) => void;
  opcoes: string[];
  placeholder: string;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <Select value={valor} onValueChange={aoMudar}>
        <SelectTrigger>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {opcoes.map((o) => (
            <SelectItem key={o} value={o}>
              {o}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
