import {
  LayoutDashboard,
  Users,
  Stethoscope,
  HeartPulse,
  CalendarClock,
  ClipboardList,
  FlaskConical,
  FileText,
  Building2,
  BarChart3,
  ShieldCheck,
  Sparkles,
  Settings,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  titulo: string;
  to: string;
  icon: LucideIcon;
  grupo: string;
}

export const gestaoNav: NavItem[] = [
  { titulo: "Dashboard", to: "/gestao", icon: LayoutDashboard, grupo: "Visão Geral" },
  { titulo: "Usuários", to: "/gestao/usuarios", icon: Users, grupo: "Gestão de Acessos" },
  { titulo: "Profissionais", to: "/gestao/profissionais", icon: Stethoscope, grupo: "Gestão de Acessos" },
  { titulo: "Pacientes", to: "/gestao/pacientes", icon: HeartPulse, grupo: "Gestão de Acessos" },
  { titulo: "Unidades de Saúde", to: "/gestao/unidades", icon: Building2, grupo: "Rede Assistencial" },
  { titulo: "Agendas", to: "/gestao/agendas", icon: CalendarClock, grupo: "Rede Assistencial" },
  { titulo: "Consultas", to: "/gestao/consultas", icon: ClipboardList, grupo: "Atendimentos" },
  { titulo: "Exames", to: "/gestao/exames", icon: FlaskConical, grupo: "Atendimentos" },
  { titulo: "Prontuários", to: "/gestao/prontuario", icon: FileText, grupo: "Atendimentos" },
  { titulo: "Relatórios", to: "/gestao/relatorios", icon: BarChart3, grupo: "Inteligência" },
  { titulo: "IA & Predição", to: "/gestao/ia", icon: Sparkles, grupo: "Inteligência" },
  { titulo: "Auditoria", to: "/gestao/auditoria", icon: ShieldCheck, grupo: "Governança" },
  { titulo: "Configurações", to: "/gestao/configuracoes", icon: Settings, grupo: "Governança" },
];
