import { createFileRoute } from "@tanstack/react-router";
import { AtendimentosView } from "../components/AtendimentosView";
import { consultasIniciais } from "../data/gestao";

export const Route = createFileRoute("/gestao/consultas")({
  head: () => ({
    meta: [
      { title: "Consultas — Gestão — Gêmeos Saúde" },
      { name: "description", content: "Gestão de consultas: pesquisa, confirmação, remarcação e cancelamento." },
    ],
  }),
  component: () => (
    <AtendimentosView
      titulo="Gestão de Consultas"
      subtitulo="Pesquise, confirme, remarque ou cancele consultas"
      dados={consultasIniciais}
      colProfissional="Profissional"
    />
  ),
});
