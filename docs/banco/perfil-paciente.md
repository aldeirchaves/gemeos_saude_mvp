# Perfil do paciente (rascunho)

**Status: RASCUNHO para a reunião de 21/12. Depende do autocadastro ([autocadastro.md](autocadastro.md)) e da
proposta de tabela ([proposta-tabela-paciente.md](proposta-tabela-paciente.md)), ainda não aprovados. Não mesclar
na `main` sem aprovação. Não depende de nova migration: usa as tabelas V002 e V003.**

## O que existe

| Parte | Onde |
|---|---|
| `GET /pacientes/perfil` (consultar o próprio perfil) | `apps/api/src/modules/pessoas/perfil/` |
| `PATCH /pacientes/perfil` (editar nome, telefone e e-mail) | idem |
| Quem é o paciente da requisição (`IdentificadorPaciente`) e a versão provisória de desenvolvimento | `apps/api/src/modules/acesso/sessao-paciente.ts` |
| Registro de acesso na auditoria (somente inclusão) | `apps/api/src/modules/auditoria/auditoria.repositorio.ts` |
| Validação de nome e contato, compartilhada com o autocadastro | `apps/api/src/modules/pessoas/campos.ts` |
| Tela `/perfil` ligada à api, com fallback para o modo demonstrativo | `apps/web/src/routes/perfil.tsx` |
| Testes | `apps/api/test/perfil.spec.ts` |

## Regras

- **Editável:** nome completo, telefone, e-mail. Pedido parcial é aceito: só o que foi enviado muda. Telefone ou e-mail
  vazio apaga o campo, desde que o paciente fique com pelo menos um contato.
- **Não editável nesta etapa:** CPF, data de nascimento e município. **Decisão registrada: o pedido que traga esses
  campos (ou qualquer outro desconhecido) é recusado por inteiro (400), e nada é alterado.** Recusar em vez de ignorar
  evita a falsa impressão de que a mudança foi salva. A mensagem nunca repete o valor enviado.
- **Sem id na URL.** O paciente é sempre o da sessão; ninguém consulta ou edita outro perfil informando um identificador.
- **CPF não volta na resposta.** A resposta traz nome, data de nascimento, telefone e e-mail.
- **Isolamento por município:** o município da sessão é definido na transação (`app.municipio_id`, para a RLS) e também
  entra no `WHERE` de toda consulta e atualização. O segundo é necessário porque, em desenvolvimento, o usuário do banco
  é superusuário e ignora a RLS. Paciente que não existe no município da sessão recebe **404 "Perfil não encontrado"**,
  igual ao de um paciente inexistente: a resposta não confirma que ele existe em outro município.
- **Auditoria:** toda leitura e alteração grava uma linha em `auditoria.acesso_dado`, **na mesma transação** do acesso
  (acesso e registro vão juntos ou nenhum dos dois). O registro tem só UUIDs, ação (`leitura` ou `alteracao`) e
  resultado (`permitido` ou `negado`); **sem CPF, nome, telefone ou e-mail**. Acesso negado por município também é registrado.
- **Erros e logs:** mensagens em português, sem dado pessoal. O filtro global de erros continua impedindo que corpo de
  requisição ou detalhe do banco apareçam em resposta ou log.

## Padrão seguido

- Estrutura de módulos já existente: `pessoas` (controller, serviço, repositório) e interfaces públicas exportadas por
  `acesso` e `auditoria`, sem um módulo escrever na tabela do outro. Quem chama passa o cliente da transação.
- Repositório como classe abstrata, com versão PostgreSQL e versão em memória nos testes (mesmo padrão do autocadastro).
- Mesma separação do autocadastro: identidade em `pessoas`, acesso em `acesso`, trilha em `auditoria`.

## Dependência do login (importante)

**Ainda não existe login**, então não há como saber de verdade quem está chamando. Em vez de fingir autenticação, o código
depende de uma única peça, `IdentificadorPaciente`, que devolve `{ pacienteId, municipioId }` da sessão **já validada**.
Quando o login existir (Keycloak ou sessão própria, ver ADR 0004), basta uma nova implementação dessa classe; controller,
serviço, repositório e auditoria não mudam. Regra para a futura implementação: o município sai da sessão, nunca do corpo,
da URL ou de cabeçalho enviado pela tela.

**Mecanismo provisório (só desenvolvimento, `IdentificadorPacienteDev`):** fixa, por variável de ambiente, qual paciente
fictício é o "logado".

- Só liga se `PERFIL_IDENTIFICACAO_DEV=true` **e** `NODE_ENV=development`. O modo `up` e a imagem de produção usam
  `NODE_ENV=production`, então ficam desligados mesmo se a variável vazar para outro ambiente.
- Exige `PERFIL_DEV_PACIENTE_ID` e `PERFIL_DEV_MUNICIPIO_ID` válidos. Não aceita nada vindo do cliente (nem cabeçalho),
  então não dá para trocar de paciente pela rede.
- Sem identificação, a api responde **401** e a tela fica no **modo demonstrativo de sempre**.
- Os ids fictícios aparecem em `scripts\docker.bat verificar-banco` (seção "Ids internos").
- A tela mostra o aviso "Identificação provisória de desenvolvimento" enquanto a sessão for provisória.
- Será removido quando o login existir (decisão pendente abaixo).

## Resultado do teste ponta a ponta (20/12/2026)

Ambiente pelo script do projeto (`scripts\docker.bat dev`), paciente fictício já cadastrado, dados fictícios:

| Caso | Resultado |
|---|---|
| Consultar perfil | 200 com nome, nascimento, telefone, e-mail (sem CPF) |
| Editar telefone | 200; consulta seguinte já devolve o telefone novo, só com dígitos |
| Enviar CPF, município ou nascimento | 400 "não pode ser alterado"; nada mudou |
| Telefone inválido | 400 com mensagem em português |
| Apagar telefone e e-mail | 400 "mantenha pelo menos um contato"; nada mudou |
| JSON malformado | 400 genérico |
| Mesmo paciente com município diferente (isolamento) | 404 em consulta e em edição; nada mudou |
| Banco (`verificar-banco`) | telefone no formato certo; só 1 paciente editado; auditoria com `leitura` e `alteracao` permitidas, e `leitura` e `alteracao` negadas pelo município; nenhum registro com finalidade ou dado pessoal |
| Tela `/perfil` (navegador headless) | com identificação: dados reais e aviso provisório; sem identificação (401): modo demonstrativo intacto |

O envio do formulário pela tela não foi clicado em navegador; a edição foi exercitada pela API, que é o que a tela chama.

## Decisões pendentes para a equipe

1. **Login e sessão:** Keycloak ou sessão própria; quando remover o mecanismo provisório.
2. **Mecanismo provisório:** aceitar mantê-lo só em desenvolvimento enquanto o login não existe, ou preferir outra forma.
3. **Recusar ou ignorar** campos não editáveis (hoje: recusar).
4. **Mostrar o CPF mascarado** (ex.: `***.***.***-35`) no perfil? Exige decifrar o CPF a cada leitura.
5. **Mudança de e-mail e telefone:** exigir confirmação (código por SMS ou e-mail) antes de valer? Hoje vale na hora.
6. **Quando CPF, nascimento e município poderão mudar**, e com qual processo (correção por atendente, com auditoria).
7. **Auditoria:** registrar também quais campos mudaram (hoje só a ação) e as tentativas recusadas por validação; definir retenção.
8. **Rate limit** nas rotas, ainda inexistente.
9. **Roles do banco** restritas, para a RLS valer em vez de depender só do `WHERE`.
10. **Foto e demais campos da tela demonstrativa** (gênero, cor, endereço): hoje não existem na tabela; decidir se entram.

## Biometria facial: decisões para a reunião de 21/12

Nada foi implementado. São só as perguntas que a equipe precisa fechar antes de qualquer código. Biometria é dado
pessoal **sensível** pela LGPD (art. 5º, II), com regras mais duras que o restante do cadastro.

1. **Fornecedor ou biblioteca:** serviço de nuvem, biblioteca embarcada ou solução de código aberto? Onde o
   reconhecimento roda (no aparelho ou no servidor)? Qual a licença, o custo, a taxa de erro (falsa aceitação e falsa
   rejeição) e o comportamento com peles, idades e iluminações diferentes? O fornecedor é operador de dados e precisa de contrato.
2. **Onde o dado biométrico fica guardado:** guardar a imagem do rosto ou só um modelo matemático (template) derivado dela?
   Em qual banco ou serviço, cifrado com qual chave, separado do cadastro e do prontuário? Em qual país fica
   (transferência internacional)? Por quanto tempo? Quem tem acesso?
3. **Consentimento específico:** aceite próprio, separado do termo geral, com finalidade declarada (por exemplo, só
   confirmar identidade no acesso) e versão do termo. Como o paciente revoga, e o que é apagado quando revoga? Como fica
   o consentimento de menores e de quem tem tutor? Qual a base legal, já que consentimento é só uma das hipóteses?
4. **Alternativa para quem não quiser usar:** o acesso por CPF e senha continua valendo e nunca pode ser exigido
   biometria como único caminho. Que outro meio vale para quem não pode ou não quer (câmera indisponível, deficiência,
   recusa)? A recusa não pode reduzir o atendimento.
5. **O que acontece em caso de vazamento:** diferente de senha, o rosto não pode ser trocado. Qual o plano de resposta:
   prazo e forma de avisar a ANPD e os titulares, como invalidar os modelos vazados e pedir novo cadastro, e quem é o
   responsável (controlador, operador, encarregado)? Guardar só template protegido reduz o dano, mas não o elimina.
6. **Outros pontos para decidir junto:** relatório de impacto à proteção de dados (RIPD) antes de começar; teste de
   detecção de "foto de foto" (anti-fraude); acessibilidade; e se a biometria entra no MVP ou fica para fase futura.
