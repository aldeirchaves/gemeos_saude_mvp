import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  CalendarHeart,
  Users,
  CheckCircle2,
  Clock,
  ChevronRight,
  UserRound,
  FileUp,
  RefreshCw,
  Check,
} from "lucide-react";
import { useState } from "react";

import { AppLayout } from "../components/AppLayout";
import { StatusBadge } from "../components/StatusBadge";
import { useDemoData } from "../context/DemoDataProvider";

export const Route = createFileRoute("/medico/")({
  head: () => ({
    meta: [
      { title: "Início — Profissional de Saúde — Gêmeos Saúde" },
      { name: "description", content: "Painel do profissional de saúde: agenda e histórico de consultas." },
    ],
  }),
  component: InicioMedico,
});

const fade = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
};

function InicioMedico() {
  const { profissional, consultasProfissional } = useDemoData();
  const [sincronizado, setSincronizado] = useState(false);
  const [sincronizando, setSincronizando] = useState(false);
  const primeiroNome = profissional.nome.split(" ").slice(0, 2).join(" ");

  const proxima = consultasProfissional.find((c) => c.situacao !== "REALIZADA") ?? consultasProfissional[0];
  const pendentes = consultasProfissional.filter((c) => c.situacao === "PENDENTE").length;
  const realizadas = consultasProfissional.filter((c) => c.situacao === "REALIZADA").length;

  const sincronizarDocumentos = () => {
    if (sincronizando || sincronizado) return;
    setSincronizando(true);
    setTimeout(() => {
      setSincronizando(false);
      setSincronizado(true);
      setTimeout(() => setSincronizado(false), 2500);
    }, 1500);
  };

  return (
    <AppLayout titulo="Gêmeos Saúde" variante="medico" sair>
      <motion.div {...fade} transition={{ duration: 0.4 }} className="space-y-5">
        <div className="rounded-3xl bg-gradient-to-br from-primary to-accent p-5 text-primary-foreground shadow-lg">
          <div className="flex items-center gap-4">
            <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-2xl bg-primary-foreground/15 ring-2 ring-primary-foreground/20">
              {profissional.fotoUrl ? (
                <img src={profissional.fotoUrl} alt={`Foto de ${profissional.nome}`} className="h-full w-full object-cover" />
              ) : (
                <UserRound className="h-7 w-7" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-sm opacity-90">Olá,</p>
              <h2 className="text-2xl font-bold tracking-tight">{primeiroNome} 👋</h2>
              <p className="mt-1 text-sm opacity-90">{profissional.especialidade}</p>
            </div>
          </div>
        </div>

        {proxima && (
          <section>
            <SectionTitle titulo="Próxima consulta" link="/medico/consultas" />
            <Link
              to="/medico/consultas"
              className="block rounded-2xl border border-border bg-card p-4 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{proxima.paciente}</p>
                  <p className="truncate text-sm text-muted-foreground">{proxima.especialidade}</p>
                  <p className="mt-1 text-sm font-medium text-primary">
                    {proxima.data} • {proxima.hora}
                  </p>
                </div>
                <StatusBadge situacao={proxima.situacao} />
              </div>
            </Link>
          </section>
        )}

        <section className="grid grid-cols-3 gap-3">
          <ResumoCard icon={<Users className="h-5 w-5" />} rotulo="Total" valor={consultasProfissional.length} />
          <ResumoCard icon={<Clock className="h-5 w-5" />} rotulo="Pendentes" valor={pendentes} />
          <ResumoCard icon={<CheckCircle2 className="h-5 w-5" />} rotulo="Realizadas" valor={realizadas} />
        </section>

        <section>
          <SectionTitle titulo="Histórico de consultas" link="/medico/consultas" />
          <Link
            to="/medico/consultas"
            className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm transition-shadow hover:shadow-md"
          >
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
              <CalendarHeart className="h-5 w-5" />
            </div>
            <span className="flex-1 text-sm font-semibold">Ver consultas dos pacientes</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </Link>
        </section>

        <button
          type="button"
          onClick={sincronizarDocumentos}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-border bg-card p-4 shadow-sm transition-shadow hover:shadow-md"
        >
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-info/15 text-info-foreground">
            {sincronizando ? (
              <RefreshCw className="h-5 w-5 animate-spin" />
            ) : sincronizado ? (
              <Check className="h-5 w-5" />
            ) : (
              <FileUp className="h-5 w-5" />
            )}
          </div>
          <span className="text-sm font-semibold">
            {sincronizando ? "Sincronizando..." : sincronizado ? "Sincronizado!" : "Sincronizar documentos"}
          </span>
        </button>
      </motion.div>
    </AppLayout>
  );
}

function SectionTitle({ titulo, link }: { titulo: string; link: string }) {
  return (
    <div className="mb-2 flex items-center justify-between">
      <h3 className="text-base font-bold">{titulo}</h3>
      <Link to={link} className="flex items-center text-xs font-medium text-primary">
        Ver tudo <ChevronRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}

function ResumoCard({ icon, rotulo, valor }: { icon: React.ReactNode; rotulo: string; valor: number }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-3 text-center shadow-sm">
      <div className="mx-auto mb-2 grid h-9 w-9 place-items-center rounded-xl bg-accent/15 text-accent-foreground">
        {icon}
      </div>
      <p className="text-xl font-bold leading-tight">{valor}</p>
      <p className="text-[0.7rem] text-muted-foreground">{rotulo}</p>
    </div>
  );
}
