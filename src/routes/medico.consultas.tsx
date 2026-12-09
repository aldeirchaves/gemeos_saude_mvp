import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { User, CalendarDays, FileText, ChevronRight } from "lucide-react";

import { AppLayout } from "../components/AppLayout";
import { StatusBadge } from "../components/StatusBadge";
import { useDemoData } from "../context/DemoDataProvider";

export const Route = createFileRoute("/medico/consultas")({
  head: () => ({
    meta: [
      { title: "Histórico de Consultas — Profissional de Saúde — Gêmeos Saúde" },
      { name: "description", content: "Histórico de consultas dos pacientes atendidos pelo profissional de saúde." },
    ],
  }),
  component: ConsultasMedico,
});

function ConsultasMedico() {
  const { consultasProfissional } = useDemoData();

  return (
    <AppLayout titulo="Histórico de Consultas" variante="medico">
      <ul className="space-y-3">
        {consultasProfissional.map((c, i) => (
          <motion.li
            key={c.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.03 }}
            className="rounded-2xl border border-border bg-card p-4 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 gap-3">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                  <User className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-semibold">{c.paciente}</p>
                  <p className="truncate text-sm text-muted-foreground">{c.especialidade}</p>
                </div>
              </div>
              <StatusBadge situacao={c.situacao} />
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-sm font-medium text-primary">
              <CalendarDays className="h-4 w-4" />
              {c.data} • {c.hora}
            </div>
            <Link
              to="/medico/prontuario/$id"
              params={{ id: c.pacienteId }}
              className="mt-3 flex items-center gap-2 rounded-xl border border-border bg-muted/40 px-3 py-2 text-sm font-semibold transition-colors hover:bg-muted"
            >
              <FileText className="h-4 w-4 text-primary" />
              <span className="flex-1">Abrir prontuário</span>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </Link>
          </motion.li>
        ))}
      </ul>
    </AppLayout>
  );
}

