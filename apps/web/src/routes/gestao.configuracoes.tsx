import { createFileRoute } from "@tanstack/react-router";
import {
  Building2,
  Stethoscope,
  FlaskConical,
  ShieldCheck,
  Bell,
  Plug,
  DatabaseBackup,
  ChevronRight,
} from "lucide-react";
import { GestaoLayout } from "../components/GestaoLayout";
import { SectionCard, Pill } from "../components/gestao-ui";
import { Switch } from "../components/ui/switch";

export const Route = createFileRoute("/gestao/configuracoes")({
  head: () => ({
    meta: [
      { title: "Configurações — Gestão — Gêmeos Saúde" },
      { name: "description", content: "Configurações gerais, permissões (RBAC), notificações e integrações." },
    ],
  }),
  component: ConfiguracoesPage,
});

const cadastros = [
  { icon: Building2, titulo: "Municípios & Secretarias", desc: "14 municípios ativos" },
  { icon: Building2, titulo: "Hospitais & Unidades", desc: "Rede assistencial" },
  { icon: Stethoscope, titulo: "Especialidades", desc: "42 especialidades" },
  { icon: FlaskConical, titulo: "Tipos de exames", desc: "128 tipos" },
  { icon: ShieldCheck, titulo: "Convênios & Planos", desc: "Financeiro (opcional)" },
];

const integracoes = [
  "SUS", "CNES", "e-SUS APS", "PEC", "CNS", "Open Finance Saúde",
  "Laboratórios", "Telemedicina", "Assinatura Digital ICP-Brasil", "Receita Digital", "Prontuário Nacional",
];

const notificacoes = [
  { nome: "Notificações no sistema", ativo: true },
  { nome: "Push", ativo: true },
  { nome: "E-mail", ativo: true },
  { nome: "SMS (integração futura)", ativo: false },
  { nome: "WhatsApp (integração futura)", ativo: false },
];

function ConfiguracoesPage() {
  return (
    <GestaoLayout titulo="Configurações Gerais" subtitulo="Cadastros, permissões, notificações e integrações">
      <div className="space-y-5">
        <SectionCard titulo="Cadastros base">
          <ul className="divide-y divide-border">
            {cadastros.map((c) => (
              <li key={c.titulo} className="flex items-center gap-3 py-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
                  <c.icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{c.titulo}</p>
                  <p className="text-xs text-muted-foreground">{c.desc}</p>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </li>
            ))}
          </ul>
        </SectionCard>

        <div className="grid gap-4 md:grid-cols-2">
          <SectionCard titulo={<span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4" /> Permissões (RBAC)</span>}>
            <p className="text-sm text-muted-foreground">
              Controle de acesso por perfil. Cada perfil visualiza apenas as funcionalidades autorizadas. É possível criar novos
              perfis e configurar permissões individuais.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Pill className="bg-success/15 text-success">JWT</Pill>
              <Pill className="bg-info/15 text-info-foreground">MFA (opcional)</Pill>
              <Pill className="bg-secondary text-secondary-foreground">Criptografia</Pill>
              <Pill className="bg-accent/20 text-accent-foreground">LGPD</Pill>
            </div>
          </SectionCard>

          <SectionCard titulo={<span className="flex items-center gap-2"><Bell className="h-4 w-4" /> Notificações</span>}>
            <ul className="space-y-3">
              {notificacoes.map((n) => (
                <li key={n.nome} className="flex items-center justify-between text-sm">
                  <span>{n.nome}</span>
                  <Switch defaultChecked={n.ativo} />
                </li>
              ))}
            </ul>
          </SectionCard>
        </div>

        <SectionCard titulo={<span className="flex items-center gap-2"><Plug className="h-4 w-4" /> Integrações futuras</span>}>
          <div className="flex flex-wrap gap-2">
            {integracoes.map((i) => (
              <Pill key={i} className="bg-secondary text-secondary-foreground">{i}</Pill>
            ))}
          </div>
        </SectionCard>

        <SectionCard titulo={<span className="flex items-center gap-2"><DatabaseBackup className="h-4 w-4" /> Backup & Logs</span>}>
          <p className="text-sm text-muted-foreground">
            Último backup: 12/07/2026 03:00 • Retenção de logs: 12 meses • Proteções ativas: SQL Injection, XSS, CSRF.
          </p>
        </SectionCard>
      </div>
    </GestaoLayout>
  );
}
