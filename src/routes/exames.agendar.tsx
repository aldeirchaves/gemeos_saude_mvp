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
import { REDES, HOSPITAIS, ESPECIALIDADES, NOMES_EXAME, HORARIOS } from "../data/mock";

export const Route = createFileRoute("/exames/agendar")({
  head: () => ({
    meta: [
      { title: "Agendar Exame — Gêmeos Saúde" },
      { name: "description", content: "Agende um novo exame escolhendo rede, tipo e horário." },
    ],
  }),
  component: AgendarExame,
});

function AgendarExame() {
  const navigate = useNavigate();
  const { adicionarExame } = useDemoData();
  const [rede, setRede] = useState("");
  const [hospital, setHospital] = useState("");
  const [especialidade, setEspecialidade] = useState("");
  const [nome, setNome] = useState("");
  const [data, setData] = useState("");
  const [hora, setHora] = useState("");

  const pronto = rede && hospital && nome && data && hora;

  const formatarData = (iso: string) => {
    if (!iso) return "";
    const [a, m, d] = iso.split("-");
    return `${d}/${m}/${a}`;
  };

  return (
    <AppLayout titulo="Agendar Exame" voltar>
      <motion.form
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        onSubmit={(e) => {
          e.preventDefault();
          if (!pronto) return;
          adicionarExame({
            nome,
            data: formatarData(data),
            resultado: "",
            rede,
            hospital,
            especialidade,
            hora,
          });
          navigate({ to: "/exames" });
        }}
        className="space-y-4 rounded-3xl border border-border bg-card p-5 shadow-sm"
      >
        <CampoSelect label="Rede de atendimento" valor={rede} aoMudar={setRede} opcoes={REDES} placeholder="Selecione a rede" />
        <CampoSelect label="Hospital / Clínica" valor={hospital} aoMudar={setHospital} opcoes={HOSPITAIS} placeholder="Selecione o local" />
        <CampoSelect label="Tipo de exame" valor={nome} aoMudar={setNome} opcoes={NOMES_EXAME} placeholder="Selecione o exame" />
        <CampoSelect label="Especialidade (opcional)" valor={especialidade} aoMudar={setEspecialidade} opcoes={ESPECIALIDADES} placeholder="Selecione a especialidade" />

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
