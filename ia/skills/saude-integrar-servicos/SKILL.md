---
name: saude-integrar-servicos
description: "Avaliar fontes e desenhar integrações de saúde públicas ou privadas do Gêmeos Saúde, distinguindo dados abertos, sandbox, acesso institucional, versões e custos."
---

# Avaliar e preparar integração de saúde

Usar para RNDS, CadSUS, PEC/LEDI, catálogos, conselhos, operadoras, hospitais e
laboratórios. Descoberta documental não autoriza criar contas, contratar, credenciar
ou consultar pacientes. Respeitar o pedido concreto e o escopo futuro registrado.

Ler [as regras permanentes](../../agents/regras-do-projeto.md), as seções 6 e 7 do
[mapa único](../../../docs/padroes-saude-e-integracoes.md) e a fonte oficial do
serviço escolhido. Ler seções 1–3 quando houver payload/terminologia. Não carregar todas as fontes sem necessidade.

## Decidir com evidência

- Registrar finalidade, fornecedor/controlador, direção do fluxo, classe de dados,
  acesso comprovado e custo. Distinguir aberto, cadastro necessário, restrito,
  contratado, sandbox e não confirmado. “Não confirmado” não significa “gratuito”.
- Preferir catálogo/arquivo oficial e recorte necessário. SIGTAP por competência e
  CNES publicado não são APIs de prontuário. Não extrair dados pessoais em massa
  porque a consulta humana é pública.
- RNDS: confirmar modelo habilitado, versão R4/perfil/pacote, ambiente, certificado
  e operações autorizadas. Uma rota documentada não habilita leitura irrestrita.
- PEC/LEDI: verificar versão e autorização municipal; não presumir leitura de dados
  existentes a partir do mecanismo de transmissão de terceiros.
- CFM: verificar adesão do usuário final e elegibilidade; não presumir isenção para
  ONG, copiar credenciais de parceiro ou automatizar endpoint interno de busca pública.
- Particular e saúde suplementar são contextos distintos. Confirmar TISS/componente
  e TUSS com a operadora quando aplicável; não impor TISS a toda consulta particular.
- Documentação de Epic/Oracle e sandbox não provam acesso aos hospitais do piloto.
  Confirmar produto/tenant/contrato real antes de selecionar adaptador.
- Revalidar informação mutável em fonte primária; guardar data, versão e link. Se
  a documentação não abrir, declarar o limite e evitar inventar endpoint/autenticação.

## Em implementação autorizada

Isolar um adaptador por contrato na arquitetura modular, sem enviar credenciais ao
frontend. Validar payload, terminologia e procedência antes de persistir; dados
externos não são confiáveis. Prever staging, reconciliação de identidade, deduplicação,
idempotência, timeout, limites e retry somente para falhas adequadas. Auditoria e
logs não devem carregar CPF ou prontuário bruto. Dados de pacientes não entram em
validador público nem em fixtures versionadas.

Não acrescentar Kafka, servidor FHIR ou serviço pago como pré-requisito genérico.
Propor somente componentes necessários ao conector escolhido e ao orçamento.

## Entrega

Entregar ficha de integração da seção 7, mapa de campos/estados, acesso confirmado
versus pendente, custos conhecidos/desconhecidos e critérios de homologação.
Verificar contrato com dados fictícios e simulações de duplicata, rejeição, timeout,
revogação e isolamento. Chamadas reais dependem de autorização e credenciais legítimas;
se não foram feitas, não descrevê-las como acesso validado ou integração funcional.
