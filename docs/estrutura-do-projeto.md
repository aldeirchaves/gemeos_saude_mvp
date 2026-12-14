# Estrutura do projeto e como seguir

Padronização de 14/12/2026. Ambiente exclusivamente local, com aplicações, operação,
documentação e apoio à IA separados. Funcionalidades de negócio continuam pendentes.

## Pastas e responsabilidades

```text
gemeos_saude_mvp/
  apps/
    web/                   frontend demonstrativo do Lovable
      src/                 rotas, componentes, estilos, mocks e estado em memória
      .lovable/            metadados do template preservados
      Dockerfile           build Bun e execução Node sem root
      package.json         scripts/dependências só da web
      bun.lock             lockfile da web
      bunfig.toml          configuração Bun
      vite.config.ts       Vite/TanStack
      tsconfig.json        TypeScript
      eslint.config.js     lint
      components.json      configuração shadcn
      .prettierrc           formatação
      .prettierignore      exclusões da formatação
      .dockerignore        exclusões do build
    api/                   backend NestJS e configurações próprias
      src/modules/         módulos ainda sem casos de uso
      src/health/          endpoints de saúde
      test/                teste unitário existente
      Dockerfile           build e execução da API
      package.json         scripts/dependências só da API
  infra/docker/
    compose.yml            db → migrate → api → web
    compose.dev.yml        targets/mounts de desenvolvimento opt-in
    .env.example           exemplo local versionado
    .env                   gerado ao subir; ignorado pelo Git
  scripts/
    subir.bat / descer.bat  atalhos Windows
    docker.bat             operações auxiliares Windows
    docker.ps1             implementação PowerShell 5.1+
    subir.sh / descer.sh    atalhos Linux, via sh
    docker.sh              implementação POSIX
    verificar.py           checagem local de docs/scripts, com atalhos .bat/.sh
    ci_changes.py          seleção de verificações e resultado consolidado de CI
  db/
    migrations/            mudanças SQL versionadas
    seed/                  dados exclusivamente fictícios
    migrate.sh             executor de migrations
  docs/                    documentação, decisões, análise e histórico
  ia/                      agents, contexto, skills e prompts
  tests/scripts/           testes isolados com Docker simulado
  .github/                 CI, modelo de PR e link para o guia de contribuição
  README.md                apresentação e atalhos
  AGENTS.md / CLAUDE.md     entradas para as regras compartilhadas
  LICENSE                  licença
  .gitignore               exclusões do Git
  .gitattributes           LF; CRLF para scripts Windows
```

Configurações ficam junto da aplicação que as utiliza. Não criar configurações de
frontend, `node_modules` ou um segundo Compose na raiz. Não criar pastas vazias para
serviços ainda não implementados. A raiz mantém entradas e configurações globais do Git.

## Como começar e seguir

   e [regras de acesso](regras-de-acesso.md).
2. Para trabalhar com IA, ler [ia/README.md](../ia/README.md) e o contexto indicado ali.
3. Para executar a demonstração, seguir [o guia dos scripts](execucao-local.md).
   Eles resolvem os caminhos pelo próprio arquivo, mesmo fora da raiz.
4. Abrir http://localhost:8080. A página inicial do Lovable foi mantida e identificada
   como demonstração. Há navegação com mocks de paciente, profissional e gestão.
5. Antes de desenvolver negócio, definir o primeiro fluxo e seus critérios de aceite
   com a equipe. Preparar infraestrutura não aprova novas funcionalidades.

## Onde alterar

- Interface: `apps/web/src/`. Caminhos `src/...` do template agora são relativos a
  `apps/web/`. Não editar `routeTree.gen.ts` manualmente.
- Backend: `apps/api/src/`; testes relacionados em `apps/api/test/`.
- Banco: criar migration em `db/migrations/`; não alterar banco manualmente.
- Operação: `infra/docker/` e `scripts/`; manter comportamento equivalente entre sistemas.
- Documentação: `docs/`, com links pelo índice e status das decisões explícito.
- IA: `ia/`, referenciando fontes em vez de copiar regras para vários lugares.

Web usa Bun e `bun.lock`; API usa npm e `package-lock.json`. Comandos específicos
rodam na pasta da aplicação correspondente. Nenhum pacote no host é necessário para
usar o Compose. Em `dev`, edições de código recarregam automaticamente; dependências
e imagens exigem reconstrução. Mudanças de modelo/contrato exigem atualizar documentação e testes.

## Verificação

```text
python -m unittest discover -s tests/scripts -v
```

O [guia de fluxo](fluxo-de-trabalho.md) é a explicação central de commits, PR,
aprovação, merge, CI/CD e ClickUp. Não duplicar essas instruções em novos documentos.
Os testes simulam Docker e exercitam scripts conforme o sistema/shell disponível.
Não substituem o build real. Para cada mudança, executar verificações relacionadas
e no máximo um build/type-check pertinente. Downloads, containers e verificações
longas precisam de autorização prévia.

Continuam pendentes autenticação, autorização, RLS, tabelas de negócio, persistência
nas telas, auditoria, offline, backup e homologação. Consultar as perguntas da análise
antes de planejar essas entregas.
