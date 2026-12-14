import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  HeartPulse,
  UserRound,
  Stethoscope,
  ShieldCheck,
  ArrowRight,
  Activity,
  CalendarHeart,
  BarChart3,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Gêmeos Saúde — Plataforma de Gestão em Saúde" },
      {
        name: "description",
        content:
          "Plataforma digital de gestão integrada da saúde que apoia municípios, unidades, profissionais e cidadãos — acessível, móvel e interoperável.",
      },
      { property: "og:title", content: "Gêmeos Saúde — Plataforma de Gestão em Saúde" },
      {
        property: "og:description",
        content:
          "Acesse o portal do paciente, do profissional de saúde ou da gestão municipal.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const portais = [
  {
    to: "/paciente",
    titulo: "Paciente",
    descricao: "Consultas, exames, indicadores de saúde e lembretes em um só lugar.",
    icon: UserRound,
  },
  {
    to: "/medico",
    titulo: "Profissional de Saúde",
    descricao: "Agenda, atendimentos e acompanhamento clínico dos seus pacientes.",
    icon: Stethoscope,
  },
  {
    to: "/login",
    titulo: "Gestão",
    descricao: "Painel administrativo, indicadores e inteligência para a rede de saúde.",
    icon: ShieldCheck,
  },
] as const;

const recursos = [
  { icon: CalendarHeart, titulo: "Atendimento modernizado", texto: "Processos digitais que reduzem o uso de registros em papel e agilizam o atendimento." },
  { icon: Activity, titulo: "Informação clínica disponível", texto: "Ampliação da disponibilidade e do acesso seguro às informações clínicas em toda a rede." },
  { icon: BarChart3, titulo: "Indicadores para a gestão", texto: "Dados e indicadores que apoiam o planejamento e a tomada de decisão em saúde." },
];

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <div role="note" className="bg-primary px-5 py-3 text-center text-sm text-primary-foreground">
        Ambiente demonstrativo — dados fictícios, sem autenticação real. As alterações nas telas não são persistidas.
      </div>
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-primary-foreground">
            <HeartPulse className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-lg font-bold leading-tight">Gêmeos Saúde</p>
            <p className="text-xs text-muted-foreground">Plataforma de Gestão em Saúde</p>
          </div>
        </div>
        <Link
          to="/login"
          className="hidden items-center gap-1.5 rounded-xl border border-border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted sm:inline-flex"
        >
          Entrar <ArrowRight className="h-4 w-4" />
        </Link>
      </header>

      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-6xl px-5 pb-16 pt-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary">
              <ShieldCheck className="h-3.5 w-3.5" /> Gestão integrada da saúde pública e privada
            </span>
            <h1 className="mx-auto mt-5 max-w-3xl font-display text-4xl font-bold tracking-tight sm:text-5xl">
              A plataforma digital que integra municípios, unidades médicas, profissionais de saúde e cidadãos
            </h1>
            <p className="mx-auto mt-4 max-w-4xl text-base text-muted-foreground sm:text-lg">
              O Gêmeos Saúde é uma plataforma digital integrada de gestão em saúde,
              desenvolvida com foco em acessibilidade, mobilidade, interoperabilidade e segurança,
              conectando pacientes, profissionais de saúde e gestores municipais em um único
              ambiente.
            </p>
            <p className="mx-auto mt-4 max-w-4xl text-base text-muted-foreground sm:text-lg">
              Esta demonstração apresenta a proposta de navegação da plataforma. Segurança,
              persistência e integração com os serviços de saúde serão desenvolvidas nas
              próximas etapas do projeto.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-16">
        <div className="grid gap-5 md:grid-cols-3">
          {portais.map(({ to, titulo, descricao, icon: Icon }, i) => (
            <motion.div
              key={to}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 * i }}
            >
              <Link
                to={to}
                className="group flex h-full flex-col rounded-3xl border border-border bg-card p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary">
                  <Icon className="h-7 w-7" />
                </div>
                <h2 className="font-display text-xl font-bold">{titulo}</h2>
                <p className="mt-2 flex-1 text-sm text-muted-foreground">{descricao}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                  Acessar portal
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-4">
        <div className="rounded-3xl border border-border bg-card p-8 sm:p-10">
          <h2 className="font-display text-2xl font-bold sm:text-3xl">Nosso propósito</h2>
          <p className="mt-4 max-w-3xl text-base text-muted-foreground">
            Modernizar os processos de atendimento, reduzir o uso de registros em papel, ampliar a
            disponibilidade de informações clínicas e fornecer indicadores que apoiem o planejamento
            e a gestão da saúde — apoiando municípios, unidades de saúde, profissionais e cidadãos na
            organização dos serviços, com foco em acessibilidade, mobilidade e interoperabilidade.
          </p>
        </div>
      </section>



      <section className="border-t border-border bg-muted/40">
        <div className="mx-auto max-w-6xl px-5 py-14">
          <div className="grid gap-8 md:grid-cols-3">
            {recursos.map(({ icon: Icon, titulo, texto }) => (
              <div key={titulo} className="flex gap-4">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent-foreground">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold">{titulo}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{texto}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="mx-auto max-w-6xl px-5 py-8 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Gêmeos Saúde — Plataforma demonstrativa de gestão em saúde.
      </footer>
    </div>
  );
}
