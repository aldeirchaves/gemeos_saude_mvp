import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Plus, Stethoscope, CalendarDays } from "lucide-react";
import { AppLayout } from "../components/AppLayout";
import { StatusBadge } from "../components/StatusBadge";
import { Button } from "../components/ui/button";
import { useDemoData } from "../context/DemoDataProvider";

export const Route = createFileRoute("/consultas/")({
  head: () => ({
    meta: [
      { title: "Minhas Consultas — Gêmeos Saúde" },
      { name: "description", content: "Veja suas consultas agendadas e o status de cada atendimento." },
    ],
  }),
  component: Consultas,
});

function Consultas() {
  const { consultas } = useDemoData();

  return (
    <AppLayout titulo="Minhas Consultas">
      <Link to="/consultas/agendar" className="mb-4 block">
        <Button className="w-full gap-2" size="lg">
          <Plus className="h-4 w-4" /> Agendar consulta
        </Button>
      </Link>

      <ul className="space-y-3">
        {consultas.map((c, i) => (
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
                  <Stethoscope className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-semibold">{c.especialidade}</p>
                  <p className="truncate text-sm text-muted-foreground">{c.medico}</p>
                </div>
              </div>
              <StatusBadge situacao={c.situacao} />
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-sm font-medium text-primary">
              <CalendarDays className="h-4 w-4" />
              {c.data} • {c.hora}
            </div>
          </motion.li>
        ))}
      </ul>
    </AppLayout>
  );
}
