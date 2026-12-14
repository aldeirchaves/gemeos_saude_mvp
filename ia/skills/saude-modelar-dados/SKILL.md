---
name: saude-modelar-dados
description: "Modelar ou revisar dados clínicos, cadastros, DTOs e persistência do Gêmeos Saúde, aplicando terminologias, autoria e isolamento na arquitetura modular PostgreSQL/NestJS."
---

# Modelar dados e contratos de saúde

Use para mudanças no modelo de paciente/profissional, agenda, observações,
prontuário, acesso, auditoria ou sua representação em APIs. Não usar para alterações
puramente visuais sem impacto semântico. Trabalhar no escopo autorizado da tarefa.

## Fontes e contexto

Ler [as regras permanentes](../../agents/regras-do-projeto.md) e as seções 2, 3 e 4
do [mapa único](../../../docs/padroes-saude-e-integracoes.md). Consultar a seção 8
quando houver decisão pendente. Verificar o estado real em `apps/api/`, `db/` e
`apps/web/src/data/`: mocks não são o contrato definitivo e módulos vazios não
significam funcionalidade implementada.

## Aplicar ao trabalho

- Identificar dono do dado, tenant, atores, finalidade e estado clínico antes de
  desenhar entidade/DTO. Separar pessoa, conta, paciente e atuação profissional.
- Manter schemas por módulo e acesso entre módulos por interface pública; não
  resolver um join conveniente lendo tabelas de outro módulo sem decisão explícita.
- Mapear conceitos a recursos FHIR sem copiar o padrão inteiro para o banco.
  Usar R4 como referência para RNDS e confirmar perfil/pacote antes de gerar payload.
- Modelar UUID interno, identificadores externos textuais com emissor, datas/instantes
  próprios, origem, autor, versão e unidades. Não usar CPF como PK nem idade como
  única informação de nascimento. Não unificar pacientes apenas por nome.
- Registrar sistema/código/versão e competência quando aplicável; não tratar SIGTAP,
  TUSS, CID e LOINC como códigos intercambiáveis. Explicitar mapeamento inexistente.
- Preservar desconhecido/ausente e estado do registro. Pressão e medidas exigem
  componentes numéricos/unidade; não inferir diagnóstico ou normalidade de texto mock.
- Aplicar os controles de acesso antes de consultar/devolver dados. RLS deve ser
  verificada com a role da API; o usuário de bootstrap não comprova isolamento.
- Versionar correções clínicas e separar auditoria de acesso da autoria/procedência.
  Não criar DELETE clínico ou expurgo automático com base apenas na idade do registro.
- Introduzir mudança de banco por migration nova, com constraints e compatibilidade.
  Avaliar concorrência e idempotência em agenda/importação. Não instalar ORM ou
  dependência apenas para padronizar sem necessidade demonstrada e autorização.

Se faltar regra clínica, perfil de destino ou decisão institucional, documentar
a lacuna e manter indefinida a parte dependente; não fabricar código oficial,
habilitação, política de retenção ou base legal.

## Entrega e verificação

Entregar o mapeamento campo → conceito/unidade/terminologia → módulo e justificar
as diferenças entre modelo interno e intercâmbio. Em implementação autorizada,
incluir apenas testes pertinentes: outro paciente/tenant não acessa, gestor não
recebe dado clínico individual, correção preserva histórico, leitura é auditada e
concorrência/idempotência não duplica resultado. Não alegar conformidade FHIR/RNDS
sem validação do perfil. Relatar decisões propostas e limitações separadamente.
