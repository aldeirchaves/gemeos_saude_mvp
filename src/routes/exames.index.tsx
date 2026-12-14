import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Plus, FlaskConical, CalendarDays, CheckCircle2 } from "lucide-react";
import { AppLayout } from "../components/AppLayout";
import { Button } from "../components/ui/button";
import { useDemoData } from "../context/DemoDataProvider";

export const Route = createFileRoute("/exames/")({
  head: () => ({
    meta: [
      { title: "Meus Exames — Gêmeos Saúde" },
      { name: "description", content: "Acompanhe seus exames e resultados." },
    ],
  }),
  component: Exames,
});

function Exames() {
  const { exames } = useDemoData();

  return (
    <AppLayout titulo="Meus Exames">
      <Link to="/exames/agendar" className="mb-4 block">
        <Button className="w-full gap-2" size="lg">
          <Plus className="h-4 w-4" /> Agendar exame
        </Button>
      </Link>

      <ul className="space-y-3">
        {exames.map((e, i) => (
          <motion.li
            key={e.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.03 }}
            className="rounded-2xl border border-border bg-card p-4 shadow-sm"
          >
            <div className="flex items-start gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent-foreground">
                <FlaskConical className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{e.nome}</p>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <CalendarDays className="h-4 w-4" /> {e.data}
                  </span>
                  {e.resultado && (
                    <span className="flex items-center gap-1 font-medium text-success">
                      <CheckCircle2 className="h-4 w-4" /> {e.resultado}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </motion.li>
        ))}
      </ul>
    </AppLayout>
  );
}
