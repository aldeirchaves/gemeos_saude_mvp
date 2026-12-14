import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  CalendarHeart,
  FlaskConical,
  Activity,
  Bell,
  HeartPulse,
  Plus,
  ChevronRight,
  UserRound,
  FileUp,
  RefreshCw,
  Check,
} from "lucide-react";

import { AppLayout } from "../components/AppLayout";
import { StatusBadge } from "../components/StatusBadge";
import { useDemoData } from "../context/DemoDataProvider";
import { useState } from "react";

export const Route = createFileRoute("/paciente/")({
  head: () => ({
    meta: [
      { title: "Início — Gêmeos Saúde" },
      { name: "description", content: "Resumo da sua saúde: próximas consultas, exames e indicadores." },
    ],
  }),
  component: Inicio,
});

const fade = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
};

function Inicio() {
  const { paciente, consultas, saude, lembretes } = useDemoData();
  const [sincronizado, setSincronizado] = useState(false);
  const [sincronizando, setSincronizando] = useState(false);
  const proxima = consultas.find((c) => c.situacao !== "REALIZADA") ?? consultas[0];
  const ultimaSaude = saude[0];
  const primeiroNome = paciente.nome.split(" ")[0];

  const atalhos = [
    { to: "/consultas/agendar", label: "Agendar consulta", icon: CalendarHeart },
    { to: "/exames/agendar", label: "Agendar exame", icon: FlaskConical },
  ] as const;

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
    <AppLayout titulo="Gêmeos Saúde" sair>
      <motion.div {...fade} transition={{ duration: 0.4 }} className="space-y-5">
        <div className="rounded-3xl bg-gradient-to-br from-primary to-accent p-5 text-primary-foreground shadow-lg">
          <div className="flex items-center gap-4">
            <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-2xl bg-primary-foreground/15 ring-2 ring-primary-foreground/20">
              {paciente.fotoUrl ? (
                <img src={paciente.fotoUrl} alt={`Foto de ${paciente.nome}`} className="h-full w-full object-cover" />
              ) : (
                <UserRound className="h-7 w-7" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-sm opacity-90">Olá,</p>
              <h2 className="text-2xl font-bold tracking-tight">{primeiroNome} 👋</h2>
              <p className="mt-1 text-sm opacity-90">Como está a sua saúde hoje?</p>
            </div>
          </div>
        </div>

        {proxima && (
          <section>
            <SectionTitle titulo="Próxima consulta" link="/consultas" />
            <Link
              to="/consultas"
              className="block rounded-2xl border border-border bg-card p-4 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{proxima.especialidade}</p>
                  <p className="truncate text-sm text-muted-foreground">{proxima.medico}</p>
                  <p className="mt-1 text-sm font-medium text-primary">
                    {proxima.data} • {proxima.hora}
                  </p>
                </div>
                <StatusBadge situacao={proxima.situacao} />
              </div>
            </Link>
          </section>
        )}

        <section className="grid grid-cols-2 gap-3">
          {atalhos.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="flex flex-col items-start gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <span className="flex items-center gap-1 text-sm font-semibold">
                <Plus className="h-3.5 w-3.5" /> {label}
              </span>
            </Link>
          ))}
        </section>

        <section>
          <SectionTitle titulo="Minha saúde" link="/saude" />
          <div className="grid grid-cols-2 gap-3">
            <IndicadorCard
              icon={<HeartPulse className="h-5 w-5" />}
              rotulo="Pressão"
              valor={ultimaSaude ? ultimaSaude.pressao : "—"}
              unidade="mmHg"
            />
            <IndicadorCard
              icon={<Activity className="h-5 w-5" />}
              rotulo="Batimentos"
              valor={ultimaSaude ? ultimaSaude.batimento : "—"}
              unidade="bpm"
            />
          </div>
        </section>

        {lembretes.length > 0 && (
          <section>
            <SectionTitle titulo="Lembretes" link="/saude" />
            <div className="space-y-2">
              {lembretes.slice(0, 2).map((l) => (
                <div key={l.id} className="flex gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm">
                  <Bell className="mt-0.5 h-5 w-5 shrink-0 text-warning" />
                  <div className="min-w-0">
                    <p className="text-sm">{l.texto}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{l.data}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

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

function IndicadorCard({
  icon,
  rotulo,
  valor,
  unidade,
}: {
  icon: React.ReactNode;
  rotulo: string;
  valor: string;
  unidade: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
      <div className="mb-2 grid h-10 w-10 place-items-center rounded-xl bg-accent/15 text-accent-foreground">
        {icon}
      </div>
      <p className="text-xs text-muted-foreground">{rotulo}</p>
      <p className="text-xl font-bold leading-tight">{valor}</p>
      <p className="text-xs text-muted-foreground">{unidade}</p>
    </div>
  );
}
