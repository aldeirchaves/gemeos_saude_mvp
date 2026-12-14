import { createFileRoute } from "@tanstack/react-router";
import { AtendimentosView } from "../components/AtendimentosView";
import { examesIniciais } from "../data/gestao";

export const Route = createFileRoute("/gestao/exames")({
  head: () => ({
    meta: [
      { title: "Exames — Gestão — Gêmeos Saúde" },
      { name: "description", content: "Gestão de exames: pesquisa, agendamento e integração futura com laboratórios." },
    ],
  }),
  component: () => (
    <AtendimentosView
      titulo="Gestão de Exames"
      subtitulo="Pesquise e gerencie exames — preparado para integração com laboratórios"
      dados={examesIniciais}
      colProfissional="Local / Laboratório"
    />
  ),
});
