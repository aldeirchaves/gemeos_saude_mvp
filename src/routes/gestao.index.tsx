import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Users,
  Stethoscope,
  ClipboardCheck,
  FlaskConical,
  CalendarDays,
  Clock,
  UserCheck,
  UserX,
  Percent,
  AlertTriangle,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { GestaoLayout } from "../components/GestaoLayout";
import { StatCard, SectionCard } from "../components/gestao-ui";
import {
  indicadores,
  consultasPorMes,
  especialidadesMaisProcuradas,
  faixaEtaria,
  distribuicaoSexo,
  atendimentosPorMunicipio,
} from "../data/gestao";

export const Route = createFileRoute("/gestao/")({
  head: () => ({
    meta: [
      { title: "Dashboard — Gestão — Gêmeos Saúde" },
      { name: "description", content: "Painel executivo da gestão municipal de saúde: indicadores, gráficos e estatísticas." },
    ],
  }),
  component: DashboardGestao,
});

const cores = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

function fmt(n: number) {
  return n.toLocaleString("pt-BR");
}

function DashboardGestao() {
  return (
    <GestaoLayout titulo="Dashboard Executivo" subtitulo="Visão consolidada da rede municipal de saúde">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="space-y-6"
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          <StatCard rotulo="Pacientes" valor={fmt(indicadores.pacientes)} icon={<Users className="h-5 w-5" />} tom="primary" />
          <StatCard rotulo="Profissionais" valor={fmt(indicadores.profissionais)} icon={<Stethoscope className="h-5 w-5" />} tom="accent" />
          <StatCard rotulo="Consultas realizadas" valor={fmt(indicadores.consultasRealizadas)} icon={<ClipboardCheck className="h-5 w-5" />} tom="success" />
          <StatCard rotulo="Exames realizados" valor={fmt(indicadores.examesRealizados)} icon={<FlaskConical className="h-5 w-5" />} tom="info" />
          <StatCard rotulo="Consultas hoje" valor={fmt(indicadores.consultasHoje)} icon={<CalendarDays className="h-5 w-5" />} tom="primary" />
          <StatCard rotulo="Exames hoje" valor={fmt(indicadores.examesHoje)} icon={<CalendarDays className="h-5 w-5" />} tom="info" />
          <StatCard rotulo="Tempo médio de espera" valor={indicadores.tempoMedioEspera} icon={<Clock className="h-5 w-5" />} tom="warning" />
          <StatCard rotulo="Taxa de faltas" valor={`${indicadores.taxaFaltas}%`} icon={<AlertTriangle className="h-5 w-5" />} tom="destructive" />
          <StatCard rotulo="Taxa de ocupação" valor={`${indicadores.taxaOcupacao}%`} icon={<Percent className="h-5 w-5" />} tom="success" />
          <StatCard rotulo="Usuários ativos" valor={fmt(indicadores.usuariosAtivos)} icon={<UserCheck className="h-5 w-5" />} tom="success" />
          <StatCard rotulo="Usuários bloqueados" valor={fmt(indicadores.usuariosBloqueados)} icon={<UserX className="h-5 w-5" />} tom="destructive" />
          <StatCard rotulo="Municípios ativos" valor={indicadores.municipiosAtivos} icon={<Users className="h-5 w-5" />} tom="accent" />
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <SectionCard titulo="Evolução mensal de atendimentos" className="lg:col-span-2">
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={consultasPorMes}>
                <defs>
                  <linearGradient id="gC" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gE" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--chart-3)" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="var(--chart-3)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="mes" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12, color: "var(--popover-foreground)" }} />
                <Legend />
                <Area type="monotone" dataKey="consultas" stroke="var(--chart-1)" fill="url(#gC)" strokeWidth={2} name="Consultas" />
                <Area type="monotone" dataKey="exames" stroke="var(--chart-3)" fill="url(#gE)" strokeWidth={2} name="Exames" />
              </AreaChart>
            </ResponsiveContainer>
          </SectionCard>

          <SectionCard titulo="Distribuição por sexo">
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={distribuicaoSexo} dataKey="valor" nameKey="nome" cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3}>
                  {distribuicaoSexo.map((_, i) => (
                    <Cell key={i} fill={cores[i % cores.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12, color: "var(--popover-foreground)" }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </SectionCard>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <SectionCard titulo="Especialidades mais procuradas" className="lg:col-span-2">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={especialidadesMaisProcuradas} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                <XAxis type="number" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis type="category" dataKey="nome" stroke="var(--muted-foreground)" fontSize={12} width={110} />
                <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12, color: "var(--popover-foreground)" }} />
                <Bar dataKey="total" fill="var(--chart-2)" radius={[0, 6, 6, 0]} name="Atendimentos" />
              </BarChart>
            </ResponsiveContainer>
          </SectionCard>

          <SectionCard titulo="Faixa etária dos pacientes">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={faixaEtaria}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="faixa" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12, color: "var(--popover-foreground)" }} />
                <Bar dataKey="total" fill="var(--chart-4)" radius={[6, 6, 0, 0]} name="Pacientes" />
              </BarChart>
            </ResponsiveContainer>
          </SectionCard>
        </div>

        <SectionCard titulo="Atendimentos por município">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={atendimentosPorMunicipio}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="municipio" stroke="var(--muted-foreground)" fontSize={12} />
              <YAxis stroke="var(--muted-foreground)" fontSize={12} />
              <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12, color: "var(--popover-foreground)" }} />
              <Bar dataKey="total" fill="var(--chart-1)" radius={[6, 6, 0, 0]} name="Atendimentos" />
            </BarChart>
          </ResponsiveContainer>
        </SectionCard>
      </motion.div>
    </GestaoLayout>
  );
}
