# Kit inicial do repositório — Gêmeos Saúde

Copie o conteúdo desta pasta para a **raiz do repositório** do projeto, quando o código do Lovable estiver no GitHub.

```
CLAUDE.md          → regras do projeto que o Claude Code lê automaticamente
.gitattributes     → padroniza o fim de linha (evita erros entre Windows e Linux)
docs/
  contexto-e-decisoes.md
  regras-de-acesso.md
  arquitetura.md
  historico/         → primeira proposta (não usar como referência)
    arquitetura.md
    proposta-resumo.md
  referencias-rnds-fhir.md
  adr/README.md    → modelo para registrar decisões técnicas
```

## Primeiros passos no VS Code
1. Copiar estes arquivos para a raiz do repositório (este LEIA-ME pode ser apagado depois).
2. No Claude Code, pedir: "Leia o CLAUDE.md e os arquivos em docs/. Depois analise o código do projeto e proponha como completar as seções [PENDENTE] do CLAUDE.md. Mostre o plano antes de alterar."
3. Revisar com a Pietra.
4. Fazer o primeiro commit: `docs: adiciona CLAUDE.md e documentação inicial do projeto`.
