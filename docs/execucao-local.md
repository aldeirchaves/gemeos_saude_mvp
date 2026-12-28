# Subir e descer o ambiente local

Docker com Compose **v2.20+** deve estar instalado e em execução. No Windows, usar
containers Linux com Docker Desktop/WSL 2; no Linux, Docker Engine e plugin Compose.
Os `.bat` usam PowerShell 5.1+. A gratuidade do Docker Desktop depende do
[enquadramento de uso](https://docs.docker.com/subscription-billing/desktop-license/).

## Operação por scripts

Executar a partir da raiz do clone:

| Ação | Windows | Linux |
| --- | --- | --- |
| Subir ou reconstruir | `scripts\subir.bat` | `sh scripts/subir.sh` |
| Desenvolver com recarga | `scripts\docker.bat dev` | `sh scripts/docker.sh dev` |
| Diagnosticar | `scripts\docker.bat doctor` | `sh scripts/docker.sh doctor` |
| Descer | `scripts\descer.bat` | `sh scripts/descer.sh` |
| Estado | `scripts\docker.bat status` | `sh scripts/docker.sh status` |
| Logs recentes | `scripts\docker.bat logs` | `sh scripts/docker.sh logs` |
| Validar configuração | `scripts\docker.bat config` | `sh scripts/docker.sh config` |
| Novas migrations | `scripts\docker.bat migrate` | `sh scripts/docker.sh migrate` |

Fora da raiz, usar o caminho completo do script. No Linux, executar com `sh`, sem
necessidade de `chmod +x`. Os caminhos são calculados pelo próprio arquivo.

## Comportamento da subida

O script confere Docker/Compose, cria `infra/docker/.env` na primeira execução a
partir do exemplo com senha aleatória de 48 caracteres hexadecimais, valida o Compose,
constrói imagens e inicia serviços. Não imprime a senha nem sobrescreve `.env` existente.
O uso de `up --wait` aguarda os healthchecks por até 180 segundos; downloads e builds
podem demorar mais. Só exibe sucesso após conclusão da operação.

Esperado: `db`, `api` e `web` saudáveis; `migrate` encerrado com código 0.
Abrir **http://localhost:8080**. O Compose publica a web somente em `127.0.0.1`.
Se localhost resolver apenas para IPv6, usar http://127.0.0.1:8080. API e banco não
publicam portas. Não há domínio, túnel ou deploy de produção.

A homepage original do Lovable representa a web. O aviso informa dados fictícios,
login demonstrativo e ausência de persistência das operações das telas. Não foi
criada outra aplicação placeholder.

## Modo de desenvolvimento e diagnóstico

`dev` combina `compose.yml` e `compose.dev.yml`, montando código e acompanhando
alterações na web/API. Dependências ficam dentro da imagem Linux, sem `node_modules`
do host. API recompila e Node reinicia; a web usa Vite. `/api/health` e
`/api/health/db` são encaminhados à API interna somente nesse modo. As telas de
negócio continuam com mocks. `DEV_USE_POLLING=true` é o padrão para volumes Windows;
em Linux, pode ser desativado quando notificações de arquivo funcionarem.

`up` mantém o modo compilado original. Ambos usam o mesmo projeto/volume, não são
ambientes paralelos. Descer funciona nos dois modos. Ao alterar dependências ou
Dockerfiles, repetir o comando do modo escolhido para reconstruir.

`doctor` confere Compose, daemon, configuração e porta local. Sem `.env`, usa o
exemplo em memória e não cria configuração. A porta já usada pelo próprio projeto
é aceita. No Linux, a inspeção de porta usa `/proc/net/tcp`; fora desse ambiente,
o script informa a limitação. Não instala ferramentas nem modifica permissões.

Para verificar documentação/scripts, há atalhos opcionais com Python 3.10+:
`scripts\verificar.bat docs` / `sh scripts/verificar.sh docs` e a área `scripts`.
Esses atalhos não sobem Docker nem instalam pacotes. As instruções de contribuição
e CI ficam exclusivamente no [guia de fluxo](fluxo-de-trabalho.md).

## Configuração e dados

- `infra/docker/.env.example`: exemplo versionado.
- `infra/docker/.env`: configuração local gerada, ignorada pelo Git.
- `WEB_PORT`: porta local, padrão 8080; alterar e repetir subir se estiver ocupada.
- `APLICAR_SEED=true`: aplica somente marcador de desenvolvimento.
- Banco: volume `gemeos-saude_db-data`, preservado por descer.

Não usar credenciais/dados de outros ambientes. A URL concatena usuário/senha: se
editar a senha manualmente, preferir letras e números, pois caracteres especiais
exigem escape ainda não implementado. Alterar `.env` não muda a senha de um banco
já inicializado; rotação deve ser uma tarefa específica, preservando os dados.

Descer remove containers e rede, mantendo o banco. Os scripts não oferecem `down -v`,
`prune` ou exclusão de dados. O nome do projeto e do volume existentes foi preservado.

## Diagnóstico

- Sem Docker/acesso: iniciar o daemon e conferir permissões do usuário. O script
  não instala programas nem altera permissões do sistema.
- Falha na subida: consultar `logs` e `status`. Containers parciais podem permanecer;
  executar descer para pará-los, corrigir a causa e repetir subir.
- Falha no download/build: conferir rede e logs. A primeira subida precisa de internet.
- Mudanças no código: usar `dev` para recarga; no modo compilado, reconstruir com subir.
- API não saudável: conferir logs e se `migrate` concluiu.

Diagnóstico manual avançado da API com o ambiente rodando:

```text
docker compose --env-file infra/docker/.env -f infra/docker/compose.yml exec api wget -qO- http://127.0.0.1:3000/health/db
```

Migrations novas ficam em `db/migrations/V###__descricao.sql`, aplicadas uma vez com
registro em `public.schema_migrations`; seed em `db/seed/`.

## Login e recuperação de senha (paciente)

1. Usar `scripts\docker.bat dev` (Windows) ou `sh scripts/docker.sh dev` (Linux).
   A migration V004 cria sessões e códigos de recuperação; o banco existente é preservado.
2. Cadastrar um paciente **fictício**, com e-mail, pela tela de autocadastro.
3. Em `/login`, selecionar o município do cadastro e informar CPF e senha. O acesso
   abre `/perfil` com os dados daquele paciente. Sair revoga a sessão no banco.
4. Em **Esqueci minha senha**, solicitar a recuperação. O envio de e-mail é **simulado**:
   para desenvolvimento, o código fica em `/app/.dev-mail/` no container da API.
   Ler a caixa local com o ambiente em execução:

   ```sh
   docker compose --env-file infra/docker/.env -f infra/docker/compose.yml -f infra/docker/compose.dev.yml exec api sh -c 'cat /app/.dev-mail/*.json'
   ```

5. Copiar somente o campo `codigo` do arquivo mais recente para **Tenho um código**,
   informar e confirmar a nova senha. O código expira em 15 minutos, serve uma vez
   e uma nova solicitação substitui a anterior. A troca encerra todas as sessões
   da conta; entrar de novo com a senha nova.

A caixa local contém segredos temporários e e-mails fictícios: não compartilhar seus
arquivos/prints nem versioná-los (`.dev-mail/` está ignorada). É efêmera, perdida na
recriação do container. Paciente sem e-mail precisa cadastrar um contato antes de usar
esse fluxo. A API não confirma se a conta existe nem devolve o código na resposta.

Sessão de 8 horas em cookie `HttpOnly`/`SameSite=Strict`; tokens guardados como hash,
sem `localStorage`. Alterações exigem origem exata e cabeçalho `X-Gemeos-Client: web`.
`AUTH_ORIGEM` acompanha `WEB_PORT`: acessar por **localhost**, sem alternar com
`127.0.0.1`. A identificação fixa `PERFIL_*` não é mais utilizada.

Escopo: login de **paciente**, sem biometria nem perfis profissionais/gestão. Essas
outras telas ainda são demonstrativas. Para sair, é preciso conexão com a API.
Antes de disponibilizar para dados reais: decidir provedor de identidade (Keycloak
segue pendente), implementar entrega/verificação de e-mail, limitar tentativas de
forma compartilhada, restringir a role do banco e revisar o fluxo de segurança.
Hoje o limite é em memória por processo e IP visto pela API (o proxy pode agrupar
vários usuários). A recuperação local é bloqueada fora de `NODE_ENV=development`
e `AUTH_RECUPERACAO_LOCAL=true`; nenhum e-mail real é enviado.

Rotas da API (`/api` é o prefixo do web): `POST /acesso/entrar`, `/acesso/sair`,
`/acesso/recuperar` e `/acesso/redefinir`. Login/recuperação recebem
`{ cpf, municipioId, senha? }`; redefinição recebe `{ codigo, senha }`.

