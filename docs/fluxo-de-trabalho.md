# Commits, revisão e CI/CD

## Fluxo

Tarefa → branch → commits pequenos → push → Pull Request para `main` → verificações
+ revisão de outra pessoa → merge. Usar uma branch por tarefa e Conventional Commits
(`feat:`, `fix:`, `docs:`, `chore:`). Não desenvolver diretamente na `main`.

Antes de commitar, conferir `git status`, `git diff` e os arquivos selecionados.
Nunca incluir `.env`, credenciais ou dados reais. O PR deve explicar problema,
resultado e como conferir; o modelo fica em `.github/PULL_REQUEST_TEMPLATE.md`.
Correções entram na mesma branch. Fazer merge após revisão e checks pertinentes;
preferir squash merge quando disponível.

## Automação

`.github/workflows/ci.yml` executa em PR, push na `main` e acionamento manual.
São apenas dois checks:

- API: instalar pelo lockfile, executar o teste de health existente e compilar.
- Frontend: instalar pelo lockfile e gerar o build.

Sem containers de banco, matriz de sistemas ou seleção de áreas. Ambos precisam
passar antes do merge por acordo da equipe. Os builds detectam falhas de compilação,
mas não garantem ausência de bugs ou regras clínicas corretas. Não há deploy automático.

Testes de scripts e documentação continuam disponíveis localmente, quando necessários:
`python scripts/verificar.py scripts` ou `docs`. Não são bloqueios adicionais no CI.

## Permissões

Com escrita, é possível propor branches, PRs, modelos e workflows, conforme as
políticas de Actions e credencial utilizada. Tornar revisão/checks obrigatórios,
bloquear force push e proteger `main` depende de administração ou permissão específica.
Até isso ser configurado, revisão é um acordo de equipe, não uma trava garantida.

## Entrega contínua

O ambiente roda em localhost. Publicação de imagens, releases e deploy ficam para
uma necessidade futura. Runners padrão do Actions são gratuitos em repositórios
públicos; armazenamento e recursos adicionais têm limites próprios.

[Regras do GitHub](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets)
· [Actions](https://docs.github.com/en/actions/concepts/billing-and-usage).
