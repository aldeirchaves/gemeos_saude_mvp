import { useState, useEffect, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  HeartPulse,
  Menu,
  Moon,
  Sun,
  LogOut,
  Bell,
  Search,
  X,
} from "lucide-react";
import { gestaoNav } from "./gestao-nav";
import { cn } from "../lib/utils";
import { Button } from "./ui/button";

function useTheme() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    setDark(isDark);
  }, []);
  const toggle = () => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    setDark(next);
  };
  return { dark, toggle };
}

function SidebarConteudo({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const grupos = Array.from(new Set(gestaoNav.map((i) => i.grupo)));

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-sidebar-border px-5 py-4">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground">
          <HeartPulse className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate font-display text-sm font-bold text-sidebar-foreground">Gêmeos Saúde</p>
          <p className="truncate text-xs text-sidebar-foreground/60">Portal de Gestão</p>
        </div>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {grupos.map((grupo) => (
          <div key={grupo}>
            <p className="px-3 pb-1.5 text-[0.65rem] font-semibold uppercase tracking-wider text-sidebar-foreground/50">
              {grupo}
            </p>
            <ul className="space-y-0.5">
              {gestaoNav
                .filter((i) => i.grupo === grupo)
                .map((item) => {
                  const ativo = pathname === item.to;
                  return (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        onClick={onNavigate}
                        className={cn(
                          "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                          ativo
                            ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
                            : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                        )}
                      >
                        <item.icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{item.titulo}</span>
                      </Link>
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  );
}

export function GestaoLayout({ titulo, subtitulo, children }: { titulo: string; subtitulo?: string; children: ReactNode }) {
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();
  const [aberto, setAberto] = useState(false);

  return (
    <div className="min-h-screen bg-muted/40">
      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-sidebar-border bg-sidebar lg:block">
        <SidebarConteudo />
      </aside>

      {/* Sidebar mobile */}
      {aberto && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-foreground/40" onClick={() => setAberto(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-sidebar shadow-xl">
            <button
              onClick={() => setAberto(false)}
              className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-lg text-sidebar-foreground/70 hover:bg-sidebar-accent"
              aria-label="Fechar menu"
            >
              <X className="h-4 w-4" />
            </button>
            <SidebarConteudo onNavigate={() => setAberto(false)} />
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-border bg-card/80 px-4 py-3 backdrop-blur">
          <button
            onClick={() => setAberto(true)}
            className="grid h-9 w-9 place-items-center rounded-lg text-foreground hover:bg-muted lg:hidden"
            aria-label="Abrir menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate font-display text-lg font-bold leading-tight">{titulo}</h1>
            {subtitulo && <p className="truncate text-xs text-muted-foreground">{subtitulo}</p>}
          </div>
          <div className="hidden items-center gap-2 rounded-xl border border-border bg-background px-3 py-1.5 text-sm text-muted-foreground md:flex">
            <Search className="h-4 w-4" />
            <input placeholder="Buscar..." className="w-40 bg-transparent outline-none" />
          </div>
          <button className="relative grid h-9 w-9 place-items-center rounded-lg text-foreground hover:bg-muted" aria-label="Notificações">
            <Bell className="h-4.5 w-4.5" />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-destructive" />
          </button>
          <button
            onClick={toggle}
            className="grid h-9 w-9 place-items-center rounded-lg text-foreground hover:bg-muted"
            aria-label="Alternar tema"
          >
            {dark ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
          </button>
          <Button variant="outline" size="sm" className="gap-2" onClick={() => navigate({ to: "/login" })}>
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Sair</span>
          </Button>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
      </div>
    </div>
  );
}
