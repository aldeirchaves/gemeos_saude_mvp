import { createContext, useContext, useState, type ReactNode } from "react";
import {
  type Paciente,
  type Consulta,
  type Exame,
  type RegistroSaude,
  type Lembrete,
  type Profissional,
  type ConsultaProfissional,
  type Prontuario,
  type Anamnese,
  type Evolucao,
  pacienteInicial,
  consultasIniciais,
  examesIniciais,
  saudeInicial,
  lembretesIniciais,
  profissionalInicial,
  consultasProfissionalIniciais,
  prontuariosIniciais,
} from "../data/mock";

interface DemoData {
  paciente: Paciente;
  atualizarPaciente: (p: Paciente) => void;
  consultas: Consulta[];
  adicionarConsulta: (c: Omit<Consulta, "id">) => void;
  exames: Exame[];
  adicionarExame: (e: Omit<Exame, "id">) => void;
  saude: RegistroSaude[];
  adicionarSaude: (s: Omit<RegistroSaude, "id">) => void;
  lembretes: Lembrete[];
  adicionarLembrete: (l: Omit<Lembrete, "id">) => void;
  profissional: Profissional;
  atualizarProfissional: (p: Profissional) => void;
  consultasProfissional: ConsultaProfissional[];
  prontuarios: Prontuario[];
  obterProntuario: (pacienteId: string) => Prontuario | undefined;
  salvarAnamnese: (pacienteId: string, a: Anamnese) => void;
  adicionarEvolucao: (pacienteId: string, e: Omit<Evolucao, "id">) => void;
}

const DemoContext = createContext<DemoData | null>(null);

const novoId = () => Math.random().toString(36).slice(2, 9);

export function DemoDataProvider({ children }: { children: ReactNode }) {
  const [paciente, setPaciente] = useState<Paciente>(pacienteInicial);
  const [consultas, setConsultas] = useState<Consulta[]>(consultasIniciais);
  const [exames, setExames] = useState<Exame[]>(examesIniciais);
  const [saude, setSaude] = useState<RegistroSaude[]>(saudeInicial);
  const [lembretes, setLembretes] = useState<Lembrete[]>(lembretesIniciais);
  const [profissional, setProfissional] = useState<Profissional>(profissionalInicial);
  const [consultasProfissional] = useState<ConsultaProfissional[]>(consultasProfissionalIniciais);
  const [prontuarios, setProntuarios] = useState<Prontuario[]>(prontuariosIniciais);


  return (
    <DemoContext.Provider
      value={{
        paciente,
        atualizarPaciente: setPaciente,
        consultas,
        adicionarConsulta: (c) => setConsultas((prev) => [{ ...c, id: novoId() }, ...prev]),
        exames,
        adicionarExame: (e) => setExames((prev) => [{ ...e, id: novoId() }, ...prev]),
        saude,
        adicionarSaude: (s) => setSaude((prev) => [{ ...s, id: novoId() }, ...prev]),
        lembretes,
        adicionarLembrete: (l) => setLembretes((prev) => [{ ...l, id: novoId() }, ...prev]),
        profissional,
        atualizarProfissional: setProfissional,
        consultasProfissional,
        prontuarios,
        obterProntuario: (pacienteId) => prontuarios.find((p) => p.pacienteId === pacienteId),
        salvarAnamnese: (pacienteId, a) =>
          setProntuarios((prev) =>
            prev.map((p) => (p.pacienteId === pacienteId ? { ...p, anamnese: a } : p)),
          ),
        adicionarEvolucao: (pacienteId, e) =>
          setProntuarios((prev) =>
            prev.map((p) =>
              p.pacienteId === pacienteId
                ? { ...p, evolucoes: [{ ...e, id: novoId() }, ...p.evolucoes] }
                : p,
            ),
          ),

      }}
    >
      {children}
    </DemoContext.Provider>
  );
}

export function useDemoData() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemoData deve ser usado dentro de DemoDataProvider");
  return ctx;
}
