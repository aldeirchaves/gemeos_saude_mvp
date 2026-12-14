import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  FileText,
  FolderOpen,
  FilePlus2,
  ShieldCheck,
  Share2,
  ClipboardList,
  RefreshCcw,
  AlertCircle,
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
import { StatCard, SectionCard, DataTable, Td } from "../components/gestao-ui";
import {
  prontuarioIndicadores,
  cidMaisRegistrados,
  registrosPorTipo,
  registrosPorMes,
  doencasCronicas,
  prontuariosPorMunicipio,
} from "../data/gestao";

export const Route = createFileRoute("/gestao/prontuario")({
  head: () => ({
    meta: [
      { title: "Prontuários — Gestão — Gêmeos Saúde" },
      { name: "description", content: "Estatísticas e indicadores de prontuários eletrônicos: registros clínicos, diagnósticos, doenças crônicas e cobertura digital." },
    ],
  }),
  component: ProntuariosPage,
});

const cores = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];
const tooltipStyle = { background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12, color: "var(--popover-foreground)" };

function fmt(n: number) {
  return n.toLocaleString("pt-BR");
}

function ProntuariosPage() {
  const i = prontuarioIndicadores;
  return (
    <GestaoLayout titulo="Prontuários" subtitulo="Estatísticas e indicadores dos prontuários eletrônicos da rede">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="space-y-6"
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          <StatCard rotulo="Total de prontuários" valor={fmt(i.totalProntuarios)} icon={<FolderOpen className="h-5 w-5" />} tom="primary" />
          <StatCard rotulo="Prontuários ativos" valor={fmt(i.prontuariosAtivos)} icon={<FileText className="h-5 w-5" />} tom="success" />
          <StatCard rotulo="Registros clínicos" valor={fmt(i.registrosClinicos)} icon={<ClipboardList className="h-5 w-5" />} tom="accent" />
          <StatCard rotulo="Atualizados no mês" valor={fmt(i.atualizadosMes)} icon={<FilePlus2 className="h-5 w-5" />} tom="info" />
          <StatCard rotulo="Digitalizados" valor={`${i.digitalizados}%`} icon={<RefreshCcw className="h-5 w-5" />} tom="success" hint="Meta 100%" />
          <StatCard rotulo="Assinados digitalmente" valor={`${i.assinadosDigital}%`} icon={<ShieldCheck className="h-5 w-5" />} tom="primary" hint="ICP-Brasil" />
          <StatCard rotulo="Compartilhados" valor={fmt(i.compartilhados)} icon={<Share2 className="h-5 w-5" />} tom="accent" hint="Interoperabilidade" />
          <StatCard rotulo="Pendentes de revisão" valor={fmt(i.pendentesRevisao)} icon={<AlertCircle className="h-5 w-5" />} tom="warning" />
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <SectionCard titulo="Evolução mensal de registros" className="lg:col-span-2">
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={registrosPorMes}>
                <defs>
                  <linearGradient id="pR" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="pN" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--chart-3)" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="var(--chart-3)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="mes" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend />
                <Area type="monotone" dataKey="registros" stroke="var(--chart-1)" fill="url(#pR)" strokeWidth={2} name="Registros" />
                <Area type="monotone" dataKey="novos" stroke="var(--chart-3)" fill="url(#pN)" strokeWidth={2} name="Novos prontuários" />
              </AreaChart>
            </ResponsiveContainer>
          </SectionCard>

          <SectionCard titulo="Registros por tipo">
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={registrosPorTipo} dataKey="total" nameKey="tipo" cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3}>
                  {registrosPorTipo.map((_, idx) => (
                    <Cell key={idx} fill={cores[idx % cores.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </SectionCard>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <SectionCard titulo="Diagnósticos (CID) mais registrados" className="lg:col-span-2">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={cidMaisRegistrados} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                <XAxis type="number" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis type="category" dataKey="descricao" stroke="var(--muted-foreground)" fontSize={12} width={150} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="total" fill="var(--chart-2)" radius={[0, 6, 6, 0]} name="Registros" />
              </BarChart>
            </ResponsiveContainer>
          </SectionCard>

          <SectionCard titulo="Doenças crônicas monitoradas">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={doencasCronicas}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="nome" stroke="var(--muted-foreground)" fontSize={11} interval={0} angle={-15} textAnchor="end" height={50} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="valor" fill="var(--chart-4)" radius={[6, 6, 0, 0]} name="Pacientes" />
              </BarChart>
            </ResponsiveContainer>
          </SectionCard>
        </div>

        <SectionCard titulo="Cobertura de prontuários por município">
          <DataTable head={["Município", "Total de prontuários", "Digitalizados", "Cobertura digital"]}>
            {prontuariosPorMunicipio.map((m) => {
              const pct = Math.round((m.digitalizados / m.total) * 100);
              return (
                <tr key={m.municipio} className="hover:bg-muted/40">
                  <Td className="font-semibold">{m.municipio}</Td>
                  <Td>{fmt(m.total)}</Td>
                  <Td>{fmt(m.digitalizados)}</Td>
                  <Td>
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-28 overflow-hidden rounded-full bg-muted">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-xs font-semibold">{pct}%</span>
                    </div>
                  </Td>
                </tr>
              );
            })}
          </DataTable>
          <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-success" /> Dados agregados e anonimizados — conformidade LGPD. Prontuários assinados digitalmente (ICP-Brasil).
          </p>
        </SectionCard>
      </motion.div>
    </GestaoLayout>
  );
}
