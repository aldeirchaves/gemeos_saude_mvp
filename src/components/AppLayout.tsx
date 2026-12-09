import type { ReactNode } from "react";
import { AppHeader } from "./AppHeader";
import { BottomNav } from "./BottomNav";
import { DoctorBottomNav } from "./DoctorBottomNav";

interface AppLayoutProps {
  titulo: string;
  children: ReactNode;
  voltar?: boolean;
  voltarPara?: string;
  sair?: boolean;
  semNav?: boolean;
  variante?: "paciente" | "medico";
}

export function AppLayout({ titulo, children, voltar, voltarPara, sair, semNav, variante = "paciente" }: AppLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <AppHeader titulo={titulo} voltar={voltar} voltarPara={voltarPara} sair={sair} />
      <main className="mx-auto max-w-screen-sm px-4 pb-28 pt-4">{children}</main>
      {!semNav && (variante === "medico" ? <DoctorBottomNav /> : <BottomNav />)}
    </div>
  );
}
