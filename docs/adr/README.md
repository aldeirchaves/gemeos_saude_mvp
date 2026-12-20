# Registros de Decisão de Arquitetura (ADR)

Cada decisão técnica importante vira um arquivo nesta pasta, numerado em ordem: `0001-titulo-curto.md`, `0002-...`.

Uma decisão registrada não é apagada. Se mudar, cria-se um novo ADR que substitui o anterior, e o antigo recebe o status "Substituído por 000X".

## Modelo

```markdown
# 000X — Título da decisão

- Status: Proposto | Aceito | Substituído por 000Y
- Data: AAAA-MM-DD
- Decisores: nomes

## Contexto
Qual problema ou necessidade levou a esta decisão.

## Decisão
O que foi decidido, em uma ou duas frases.

## Alternativas consideradas
- Alternativa A: por que não foi escolhida.
- Alternativa B: por que não foi escolhida.

## Consequências
O que melhora, o que piora e o que precisa ser feito por causa desta decisão.
```

## Primeiros ADRs a registrar
- 0001 — Docker em todos os ambientes (ata de 30/11/2026)
- 0002 — Monólito modular em contêineres
- 0003 — PostgreSQL com um schema por módulo e Row-Level Security por município
- 0004 — Keycloak para autenticação
- 0005 — CPF como login, UUID como chave interna
- 0006 — Modelo de dados alinhado ao HL7 FHIR

## ADRs registrados
- [0007 — Hash de senha com scrypt do Node](0007-hash-de-senha-com-scrypt.md) (proposto)
