> Registro histórico do plano do protótipo, originalmente em `.lovable/plan.md`.
> Preservado para referência visual e de origem. Não representa o estado atual
> de todas as rotas nem o escopo aprovado do MVP.

# Gêmeos Saúde — Portal do Paciente (mobile-first)

Versão modernizada e responsiva (priorizando celular) do sistema original, totalmente em português, usando **dados de exemplo** (sem login real nem banco de dados). Recria fielmente as funcionalidades, com visual atual.

## Direção visual
- **Mobile-first**: layout pensado para o celular, com **barra de navegação inferior** (bottom tab bar) e cabeçalho compacto. Escala bem para tablet/desktop (conteúdo centralizado).
- **Paleta**: Azul Confiança (clínico e confiável) — `#0c2340`, `#1a4a6e`, `#2d8a9e`, `#5cbdb9` — definida como tokens semânticos em `src/styles.css`.
- **Tipografia**: Sora (títulos) + Manrope (texto), via `@fontsource`.
- **Componentes**: cards arredondados, badges de status coloridos, sombras suaves, ícones `lucide-react`, micro-animações com `framer-motion`.

## Estrutura de navegação (rotas)
Barra inferior com 5 destinos principais + telas internas:

```
Início        → /            visão geral (saudação, próximos agendamentos, atalhos)
Consultas     → /consultas   lista "Minhas Consultas" + botão "Agendar"
Exames        → /exames      lista "Meus Exames" + botão "Agendar"
Saúde         → /saude       Minha Saúde + Lembretes
Perfil        → /perfil      Meus Dados + Sair (volta ao login demo)

/login                      tela de login (demonstração)
/consultas/agendar          formulário de agendamento de consulta
/exames/agendar             formulário de agendamento de exame
```

## Telas e conteúdo (baseado no sistema original)

**Login (demo)** — campos CPF e Senha, botões Continuar/Sair. Qualquer valor entra (sem validação real); CPF de exemplo `999.888.777-66` pré-preenchido.

**Início** — saudação ("Olá, Paulo de Tarso"), card de próxima consulta, resumo de saúde (última pressão/batimento), atalhos rápidos para agendar.

**Minhas Consultas** — lista com Especialidade, Médico, Data, Hora e badge de Situação (CONFIRMADA, PENDENTE, REALIZADA). Dados de exemplo (Cardiologia, Ortopedia, etc.).

**Meus Exames** — lista com Nome do Exame, Data e Resultado (Sangue/Urina/Fezes — "Normal").

**Agendamento de Consulta** (formulário) — Rede de Atendimento (Pública/Particular/Plano de Saúde), Hospital, Especialidade, Nome do Médico, Data, Hora (slots 7:00–18:00), Situação (PENDENTE). Ao salvar, adiciona à lista em memória.

**Agendamento de Exame** (formulário) — Rede, Hospital, Especialidade, Nome do Exame, Médico Solicitante, Data, Hora.

**Minha Saúde** — registros de Data Referência, Pressão, Batimento + botão "Novo" (adiciona em memória).

**Lembretes** — lista de lembretes com texto e data + botão "Novo".

**Perfil / Meus Dados** — Nome, CPF, Data de Nascimento, Gênero, Cor, Telefone, E-mail, Logradouro, Bairro, Cidade, UF. Editável em memória. Botão "Sair".

Os itens "Cuidados Diários" e "Sincronizar Documentos" do original ficam de fora (estavam sem função).

## Dados de exemplo
Um único módulo `src/data/mock.ts` com paciente, consultas, exames, registros de saúde e lembretes (replicando os dados vistos no sistema). Estado mantido em memória durante a sessão (Context simples) para que "agendar"/"novo" reflitam na tela.

## Detalhes técnicos
- TanStack Start + rotas em `src/routes/` (uma rota por seção, conforme convenção).
- Tokens de cor/tipografia em `src/styles.css` (`@theme`), sem cores hardcoded nos componentes.
- Estado de demonstração via React Context (`src/context/DemoDataProvider.tsx`), sem persistência/backend.
- Componentes reutilizáveis: `BottomNav`, `AppHeader`, `StatusBadge`, `Card` de consulta/exame, formulários com shadcn (`select`, `input`, `button`).
- Cada rota com `head()` próprio (título/descrição em PT).
- Responsivo: linhas com texto+widget usam grid/`min-w-0`/`truncate`; em telas maiores o conteúdo é centralizado com largura máxima.

Posso ajustar paleta, tipografia ou nomes de seções depois, se quiser.
