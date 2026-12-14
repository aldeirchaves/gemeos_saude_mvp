# Gêmeos Saúde — Regras de controle de acesso

Definidas por Leandro Veiga em 02/12/2026. Estas regras são inegociáveis e estão
resumidas na seção 6 das [regras compartilhadas](../ia/agents/regras-do-projeto.md).

## Princípios
1. **Negar por padrão:** ninguém acessa nada sem permissão explícita.
2. **Menor privilégio:** cada perfil vê somente o necessário para a sua função.
3. **A regra vale no servidor e no banco, nunca só na tela.** Esconder um botão não é segurança.
4. **Toda permissão é provada por teste automatizado.** Sem teste, a funcionalidade não entra.
5. **Todo acesso a dado de saúde fica registrado** (quem, quando, o quê, por quê).

## Regras por perfil

| Perfil | Pode acessar | Nunca pode |
|---|---|---|
| Paciente | Os próprios dados e os dos dependentes sob sua tutela formal | Dados de qualquer outro paciente |
| Profissional de saúde | Pacientes com vínculo ativo (atendimento ou consentimento), apenas funções clínicas da sua habilitação | Pacientes sem vínculo; funções de gestão ou de outra profissão |
| Gestor | Funções de gestão do seu município, com dados agregados ou anonimizados | Prontuário individual; dados de outro município |
| Administrador | Conceder perfis e permissões, com registro de quem concedeu | Dar acesso a quem não tem licença para a função |

- **Emergência:** o profissional pode acessar um prontuário sem vínculo prévio apenas informando uma justificativa; o sistema gera alerta e registra o acesso.
- **Município:** nenhum dado atravessa de um município para outro.

## Integridade
- Dados clínicos não são apagados; correções geram nova versão, com histórico.
- A trilha de auditoria só aceita inclusão.

## Testes obrigatórios (mínimo)
- Paciente A não lê dados do paciente B.
- Profissional sem vínculo não lê o prontuário.
- Gestor não lê dado clínico individual.
- Usuário de um município não vê dados de outro.
- Usuário sem a licença adequada não acessa funções de gestão ou administração.
- Toda leitura de dado clínico gera registro de auditoria.
