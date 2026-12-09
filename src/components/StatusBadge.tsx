import { cn } from "../lib/utils";
import type { Situacao } from "../data/mock";

const styles: Record<Situacao, string> = {
  CONFIRMADA: "bg-success/15 text-success",
  PENDENTE: "bg-warning/20 text-warning",
  REALIZADA: "bg-info/15 text-info",
};

export function StatusBadge({ situacao }: { situacao: Situacao }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
        styles[situacao],
      )}
    >
      {situacao}
    </span>
  );
}
