# Cadastro de biometria e integração com o login

**Proposta para implementação futura.** Nenhuma rota, tabela ou dependência deste
guia foi criada. O login atual usa CPF/senha, sessão em cookie e recuperação local;
as instruções de uso continuam em [operação local](execucao-local.md).

## 1. Escolher o tipo de biometria

| Caminho | Como funciona | O que o servidor guarda |
| --- | --- | --- |
| **Passkey/WebAuthn — recomendado para começar** | O dispositivo autoriza o acesso usando Face ID, digital ou PIN, conforme sua configuração | Identificador da credencial e chave pública; nenhuma foto ou molde biométrico |
| **Reconhecimento facial pela câmera** | A aplicação captura o rosto e compara com uma referência cadastrada | Referência biométrica protegida, versão do modelo e registros de autorização/uso |

WebAuthn mantém a biometria no dispositivo. A aplicação exige verificação do usuário,
mas não consegue garantir que foi usada a face em vez de digital ou PIN. Portanto,
**passkey não atende, sozinha, a um requisito obrigatório de reconhecimento facial
por selfie**, nem comprova que o rosto corresponde ao titular do CPF.
[Referência: W3C WebAuthn](https://www.w3.org/TR/webauthn-2/).

Confirmar com a equipe: basta facilitar o acesso com o desbloqueio do dispositivo
ou é obrigatório comparar o rosto do paciente? O restante do guia detalha o primeiro
caminho; a seção 7 mapeia o segundo. Manter CPF/senha como alternativa acessível.

## 2. Ferramentas e estrutura sugeridas

| Ferramenta | Uso proposto |
| --- | --- |
| `@simplewebauthn/browser` | Iniciar cadastro e autenticação no frontend React |
| `@simplewebauthn/server` | Gerar opções e validar as respostas na API NestJS |
| PostgreSQL existente | Guardar credenciais públicas e desafios temporários |
| Vitest e Playwright | Testar regras e fluxo; usar autenticador virtual nos testes automatizados |

SimpleWebAuthn é disponibilizado sob licença MIT. Não exige API paga por autenticação;
confirmar versões compatíveis com Node e o build CommonJS atuais antes da instalação.
Não adicionar Redis, serviço de biometria ou container para esse caminho.
[Biblioteca e licença](https://www.npmjs.com/package/@simplewebauthn/server).

Estrutura **a criar somente na implementação**:

```text
apps/api/src/modules/acesso/passkeys/
  passkeys.controller.ts       # rotas
  passkeys.service.ts          # cadastro, validação e revogação
  passkeys.repositorio.ts      # somente schema acesso
apps/web/src/components/PasskeysPaciente.tsx
apps/web/src/lib/passkeys.ts
apps/api/test/passkeys.spec.ts
db/migrations/V005__passkeys.sql  # usar o próximo número livre na ocasião
```

Reutilizar `AcessoModule`, a identidade fornecida por `IdentificadorSessao`, os
componentes visuais e o proxy `/api`. Credenciais de acesso não são recursos
clínicos FHIR e não devem ficar em `pessoas.paciente` nem no prontuário.

## 3. Cadastro da passkey

1. O paciente conclui o autocadastro existente e entra com CPF/senha.
2. Em `/perfil`, escolhe **Ativar acesso com o dispositivo**. Explicar o funcionamento
   e oferecer cancelamento; não abrir a câmera nem exigir essa ativação no cadastro inicial.
3. Exigir confirmação recente da senha para adicionar ou remover credenciais.
   A sessão atual não registra essa confirmação: será necessário implementar um
   comprovante curto, vinculado à sessão, à pessoa e à operação.
4. A API obtém paciente/município da sessão e gera um desafio de cadastro.
5. O navegador solicita a autorização do autenticador. A API valida a resposta com
   a biblioteca, incluindo desafio, origem, RP ID e verificação do usuário.
6. Consumir o desafio uma única vez e gravar a credencial na mesma transação.
   Só então mostrar **Acesso ativado**. Permitir nomear, listar e revogar credenciais próprias.

Não enviar CPF, nascimento ou dados clínicos ao autenticador. Usar um identificador
de usuário opaco e estável por conta, sem significado externo. A chave privada fica
sob gestão do autenticador/provedor de passkeys; algumas passkeys podem ser sincronizadas.

## 4. Login com a passkey

Fluxo proposto: **selecionar município → Entrar com passkey → autorizar no dispositivo
→ API validar → abrir a mesma sessão de paciente → `/perfil`**.

Preferir credenciais descobríveis (`residentKey: required`) para esse fluxo, sem pedir
CPF nem devolver listas de credenciais associadas a um CPF em uma rota pública.
O município selecionado precisa estar habilitado; é apenas contexto de busca, nunca
prova de autorização. Vincular esse contexto ao desafio no servidor.

A validação deve conferir credencial ativa, vínculo ao paciente/município esperado,
`userHandle`, desafio, origem, RP ID, assinatura e verificação do usuário. Aplicar
`userVerification: required` e `requireUserVerification: true`; acompanhar contador e
metadados de backup conforme a biblioteca, sem presumir incremento em todo autenticador.
[Guia de passkeys](https://simplewebauthn.dev/docs/14.1.x/advanced/passkeys).

Após a validação, emitir o mesmo cookie `HttpOnly`/`SameSite` usado pelo login atual.
`AutenticacaoRepositorio.criarSessao` hoje exige um hash de senha: extrair uma operação
interna de emissão de sessão para os dois métodos, mantendo as verificações próprias
de cada um e a proteção contra revogação concorrente. Não passar senha fictícia nem
aceitar `pacienteId` informado pelo frontend como identidade autenticada.

Cancelamento ou aparelho incompatível mantém o usuário na tela e oferece CPF/senha.
Na interface, usar **Entrar com passkey**, sem prometer especificamente reconhecimento facial.

## 5. Rotas e banco propostos

Todas as rotas abaixo são futuras; o navegador usa o prefixo `/api`.

| Rota | Regra |
| --- | --- |
| `POST /acesso/passkeys/cadastro/opcoes` | Sessão de paciente + confirmação recente da senha |
| `POST /acesso/passkeys/cadastro/confirmar` | Mesma sessão e desafio de cadastro válido |
| `POST /acesso/passkeys/login/opcoes` | Pública, município habilitado e limite de tentativas |
| `POST /acesso/passkeys/login/confirmar` | Pública; cria sessão somente após validação completa |
| `GET /acesso/passkeys` | Lista somente credenciais próprias, sem chave pública na resposta |
| `DELETE /acesso/passkeys/:id` | Sessão + confirmação recente; revoga somente credencial própria |

No schema `acesso`, propor duas tabelas:

- **`passkey`:** UUID interno, paciente/município, ID da credencial único, chave pública,
  identificador opaco do usuário, contador, transportes/metadados necessários à biblioteca,
  nome do dispositivo, criação, último uso e revogação. Nunca guardar chave privada ou foto.
- **`desafio_passkey`:** desafio aleatório, finalidade (cadastro/login), município,
  paciente quando conhecido, vínculo à sessão/fluxo anônimo, expiração e consumo.
  Proposta de validade: cinco minutos. Consumir atomicamente para impedir reutilização.

Aplicar RLS e filtro explícito de município. No login, vincular o desafio ao navegador
por cookie temporário `HttpOnly`/`SameSite`, separado da sessão autenticada. Não manter
desafios apenas em variáveis do processo nem confiar no desafio devolvido pelo cliente.
Usar a biblioteca para as verificações; não implementar protocolo criptográfico próprio.
[Fluxo da biblioteca](https://simplewebauthn.dev/docs/packages/server/).

Manter proteção de origem/cabeçalho nas mutações, limite de tentativas e `no-store`.
Auditar cadastro, revogação e resultado do login sem CPF, respostas WebAuthn ou segredos.
A auditoria atual cobre acesso a dados e exige paciente identificado: estender sua
interface/modelo para eventos de autenticação, incluindo tentativas sem conta conhecida.

## 6. Uso local, perda do aparelho e entrega

Para desenvolvimento, propor `WEBAUTHN_RP_ID=localhost` e origem exata
`http://localhost:8080` (ou `WEB_PORT`), alinhada a `AUTH_ORIGEM`. RP ID não inclui
protocolo nem porta. `localhost` pode ser tratado como contexto seguro pelo navegador;
fora dele, usar HTTPS. Abrir pelo IP da máquina no celular não equivale a localhost.
[Contextos seguros](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Secure_Contexts).

Cada dev cadastra sua própria credencial no banco local. Não compartilhar passkeys,
chaves privadas, desafios ou contas pessoais pelo Git. Autenticador virtual valida o
fluxo automatizado; um teste manual em aparelho compatível valida a experiência real.

Perdeu o aparelho: entrar por CPF/senha e revogar a credencial. Proposta para recuperação
de conta confirmada: revogar sessões e passkeys, exigindo novo cadastro do dispositivo.
Esse comportamento ainda precisa ser aprovado e conectado à redefinição atual; hoje
ela só troca a senha e revoga sessões. Não liberar recuperação real com o envio simulado
nem com e-mail não verificado.

Ordem de implementação: **confirmar tipo de biometria e provedor de identidade →
cadastro/revogação → login → recuperação → validação focada**. Se Keycloak for adotado,
avaliar suas funções WebAuthn antes de duplicar a gestão de credenciais na API.

Critérios mínimos: cadastro exige sessão/confirmação; paciente A não gerencia credencial
de B; município incorreto, origem incorreta, desafio expirado/repetido, ausência de
verificação e credencial revogada são recusados; login válido cria a sessão existente;
cancelar não autentica; CPF/senha continua funcionando. Testar somente os fluxos afetados.

## 7. Se for obrigatório reconhecimento facial por câmera

Esse caminho exige uma decisão separada; não trocar a implementação de passkeys por
uma comparação de fotos sem revisar o desenho. Proposta de fluxo:

1. Após login e confirmação recente, apresentar finalidade e autorização específica,
   separadas do aceite genérico. Definir com o responsável por privacidade a base legal,
   retenção, exclusão e necessidade de relatório de impacto antes de coletar dados reais.
2. Capturar pelo navegador, validar qualidade e prova de vida (PAD), e gerar referência
   biométrica com modelo/versionamento definidos. Uma selfie não comprova o titular do CPF.
3. Guardar a referência cifrada, vinculada ao UUID/município; limitar acesso e definir
   descarte das imagens. Embeddings também são dados biométricos, não dados anônimos.
4. No login, localizar a conta pelo fluxo CPF/município e executar comparação **1:1**
   com captura nova e prova de vida. A API decide; não aceitar um booleano da tela.
5. Somente após aprovação emitir a sessão existente. Oferecer alternativa por senha
   e recuperação; medir falsas aceitações/rejeições e diferenças de desempenho antes do uso real.

Ferramentas candidatas: `getUserMedia` para captura e **OpenCV** para processamento
de imagem. OpenCV tem licença Apache 2.0, mas não entrega sozinho autenticação facial
segura nem prova de vida. Selecionar separadamente modelo de comparação e PAD, validando
licença dos pesos/datasets, manutenção e resultados; não há fornecedor definido aqui.
[Licença OpenCV](https://github.com/opencv/opencv/blob/4.x/LICENSE).

Se necessário, encapsular o motor atrás de uma interface do módulo `acesso`; avaliar
container separado só se o runtime escolhido exigir. Hospedagem própria evita cobrança
por chamada, mas usa recursos e exige manutenção: gratuidade de biblioteca não garante
operação segura sem custos. Não enviar rostos a uma API externa sem avaliação específica.

Biometria vinculada à pessoa é dado sensível e não é facilmente substituível após
vazamento. O desenho precisa considerar esses riscos e uma alternativa de acesso.
[Referência: ANPD](https://www.gov.br/anpd/pt-br/assuntos/noticias/coleta-de-dados-biometricos-pela-empresa-tools-for-humanity).
