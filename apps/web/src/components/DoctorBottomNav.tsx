import { Link } from "@tanstack/react-router";
import { Home, CalendarHeart, User } from "lucide-react";

const itens = [
  { to: "/medico", label: "Início", icon: Home, exact: true },
  { to: "/medico/consultas", label: "Consultas", icon: CalendarHeart, exact: false },
  { to: "/medico/perfil", label: "Perfil", icon: User, exact: false },
] as const;

export function DoctorBottomNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 backdrop-blur">
      <ul className="mx-auto flex max-w-screen-sm items-stretch justify-around px-1 py-1.5">
        {itens.map(({ to, label, icon: Icon, exact }) => (
          <li key={to} className="flex-1">
            <Link
              to={to}
              activeOptions={{ exact }}
              className="group flex flex-col items-center gap-1 rounded-xl py-1.5 text-muted-foreground transition-colors data-[status=active]:text-primary"
            >
              <Icon className="h-5 w-5" />
              <span className="text-[0.7rem] font-medium">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
