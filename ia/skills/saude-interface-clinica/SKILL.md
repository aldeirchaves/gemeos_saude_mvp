---
name: saude-interface-clinica
description: "Criar ou revisar telas e formulários de paciente, profissional e gestão do Gêmeos Saúde com apresentação clínica consistente, minimização de dados e acessibilidade."
---

# Padronizar interface e uso clínico

Aplicar quando dados de saúde são exibidos, coletados, confirmados, corrigidos ou
exportados. Um ajuste decorativo isolado não exige revisão completa do prontuário.

Ler [as regras permanentes](../../agents/regras-do-projeto.md) e a seção 5 do
[mapa único](../../../docs/padroes-saude-e-integracoes.md). Para campos, ler a seção 3;
conferir o contrato e as permissões antes de reutilizar telas herdadas. Componentes existentes
ficam em `apps/web/src/components/`; não trocar o design system sem tarefa aprovada.

## Orientar decisões de interface

- Identificar perfil e finalidade. Gestor municipal recebe agregados; não transportar
  a listagem mock nominal com condições clínicas para uma API real. Botão oculto
  não substitui permissão de backend.
- Tornar inequívoco o paciente/contexto antes de registrar informação, usando somente
  identificadores necessários. Evitar CPF/CNS completos em listagens e previews.
- Exibir valor com unidade, momento, origem e status pertinente; não confundir data
  da coleta com importação, rascunho com final ou resultado ausente com normal.
- Formatar em pt-BR mantendo representação estruturada no contrato. Não interpretar
  sexo, gênero, nome social ou dados de identificação por heurística de apresentação.
- Tratar carregamento, vazio, sem permissão, erro e indisponibilidade como estados
  distintos. Informar falha de gravação e conflito de versão; permitir revisão do
  que será salvo. Não resolver conflito clínico por último clique silencioso.
- Aplicar a meta proposta WCAG 2.2 AA no trecho alterado: rótulos associados,
  semântica HTML, teclado/foco, contraste, zoom e mensagens compreensíveis; cor não
  pode ser o único canal. Evitar bloquear colagem/gerenciador no login.
- Não inventar faixas de referência ou apoio diagnóstico. Se a tarefa depende de
  interpretação clínica, pedir a regra/fonte ao responsável e explicitar o limite.
- Manter demonstrações identificadas. Não anunciar LGPD, ICP-Brasil, IA ou RNDS
  como capacidades entregues pela presença de badges ou dados simulados.
- Para notificação externa, usar texto genérico e conteúdo após acesso autorizado.
  Offline depende de escopo/cache aprovado; não acrescentar persistência clínica
  local por conveniência.

## Entregar

Explicar os estados, dados exibidos/omitidos e como a ação evita erro de paciente
ou de registro. Verificar apenas os fluxos afetados com navegador headless existente
quando disponível e com dados fictícios; não instalar browser/dependências ou usar
automação nativa do Windows sem autorização. Informar a verificação disponível e
as limitações. Uma checagem automatizada isolada não certifica acessibilidade.
