# Orientações para aplicar padrões de saúde

Referência única: [padrões e integrações](../../docs/padroes-saude-e-integracoes.md).
Este guia acrescenta roteamento de trabalho; não altera as regras permanentes,
decisões de escopo ou permissões de execução.

| Pedido | Skill a carregar | Seções do mapa |
| --- | --- | --- |
| Entidades, SQL, DTOs, valores clínicos e contratos internos | [saude-modelar-dados](../skills/saude-modelar-dados/SKILL.md) | 2, 3 e 4 |
| Tela, formulário, visualização ou interação com dado clínico | [saude-interface-clinica](../skills/saude-interface-clinica/SKILL.md) | 3 e 5 |
| Fonte externa, catálogo, API ou troca com parceiro | [saude-integrar-servicos](../skills/saude-integrar-servicos/SKILL.md) | 1, 6 e 7 |
| Limpeza/retirada de funcionalidades | Lista para revisão, sem remoção automática | 9 |

Quando uma tarefa atravessar fronteiras, combinar apenas as skills pertinentes.
Ler antes `AGENTS.md`, as regras compartilhadas e o contexto atual.

Distinguir: exigência do padrão/perfil, regra aprovada do projeto, proposta local
e informação ainda não confirmada. Explicitar fonte e data para versões, licenças,
custos e elegibilidade. Não afirmar FHIR/RNDS conforme sem validar o perfil de destino;
nem LGPD, certificação, assinatura ou acesso oficial sem evidência correspondente.

Esta etapa criou somente documentação e skills. Credenciamento, alteração do modelo
clínico e conexão com sistemas reais continuam dependentes de tarefa específica.
A lista de candidatos a revisão não autoriza exclusão de código ou dependências.

Exemplo de pedido: “Use `ia/skills/saude-modelar-dados/SKILL.md` para propor o modelo
de observações, seguindo o mapa de padrões, sem implementar migrations ainda.”

Os arquivos são locais. A ferramenta precisa carregá-los ou ser configurada para
descobri-los; sua presença em `ia/skills/` não instala plugins nem concede acesso.
