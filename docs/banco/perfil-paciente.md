# Perfil do paciente

Perfil integrado ao autocadastro e ao login de paciente.

## O que existe

| Parte | Onde |
|---|---|
| `GET /pacientes/perfil` (consultar o próprio perfil) | `apps/api/src/modules/pessoas/perfil/` |
| `PATCH /pacientes/perfil` (editar nome, telefone e e-mail) | idem |
| Quem é o paciente da requisição (`IdentificadorPaciente`) e a sessão autenticada | `apps/api/src/modules/acesso/identificador-sessao.ts` |
| Registro de acesso na auditoria (somente inclusão) | `apps/api/src/modules/auditoria/auditoria.repositorio.ts` |
| Validação de nome e contato, compartilhada com o autocadastro | `apps/api/src/modules/pessoas/campos.ts` |
| Tela `/perfil` ligada à api, sem fallback para dados demonstrativos | `apps/web/src/routes/perfil.tsx` |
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

## Login e sessao

O perfil usa `IdentificadorSessao`: cookie validado contra o banco, com paciente e
municipio da sessao. Sem login retorna 401; a tela pede acesso, sem mostrar dados mock.
O mecanismo fixo de desenvolvimento nao e mais registrado na aplicacao.

Uso local, recuperacao e limites: [operacao local](../execucao-local.md#login-e-recuperacao-de-senha-paciente).
