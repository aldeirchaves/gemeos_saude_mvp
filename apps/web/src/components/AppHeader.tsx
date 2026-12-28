import { sairDaConta } from "../lib/autenticacao";
import { useNavigate, useRouter } from "@tanstack/react-router";
import { ArrowLeft, LogOut } from "lucide-react";

interface AppHeaderProps {
  titulo: string;
  voltar?: boolean;
  voltarPara?: string;
  sair?: boolean;
}

export function AppHeader({ titulo, voltar, voltarPara, sair }: AppHeaderProps) {
  const navigate = useNavigate();
  const router = useRouter();

  const handleVoltar = () => {
    if (voltarPara) {
      navigate({ to: voltarPara });
      return;
    }
    if (router.history.canGoBack()) {
      router.history.back();
      return;
    }
    navigate({ to: ".." });
  };
  const hoje = new Date().toLocaleDateString("pt-BR");

  return (
    <header className="sticky top-0 z-20 bg-primary text-primary-foreground shadow-md">
      <div className="mx-auto grid max-w-screen-sm grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3.5">
        {voltar ? (
          <button
            onClick={handleVoltar}
            aria-label="Voltar"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary-foreground/15 transition-colors hover:bg-primary-foreground/25"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
        ) : (
          <span className="h-9 w-9" aria-hidden />
        )}
        <h1 className="truncate text-center text-lg font-bold tracking-tight">{titulo}</h1>
        {sair ? (
          <button
            type="button"
            onClick={sairDaConta}
            aria-label="Sair"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary-foreground/15 transition-colors hover:bg-primary-foreground/25"
          >
            <LogOut className="h-5 w-5" />
          </button>
        ) : (
          <span className="hidden text-xs font-medium opacity-80 sm:block">{hoje}</span>
        )}
      </div>
    </header>
  );
}
