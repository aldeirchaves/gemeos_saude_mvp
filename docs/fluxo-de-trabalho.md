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

`.github/workflows/ci.yml` executa em PR, push na `main` e acionamento manual:

- Documentação: links locais e metadados das skills.
- Scripts: testes isolados Windows/Linux e validação do Compose.
- API alterada: teste de health existente e build.
- Web alterada: build pelo lockfile.
- Banco alterado: migrations e reaplicação em banco descartável de CI.
- `Pode integrar`: consolida resultados e rejeita falhas ou verificações necessárias não executadas.

As áreas são selecionadas por `scripts/ci_changes.py`. Não há deploy ou merge
automático. CI verde não comprova regras clínicas ainda não implementadas.
Para verificações locais opcionais: `python scripts/verificar.py docs` ou `scripts`.
Rodar somente verificações relacionadas; não repetir builds/testes extensos sem necessidade.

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
