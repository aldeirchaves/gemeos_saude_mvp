# Gêmeos Saúde — Referências: RNDS, Web Atendimento SUS e HL7 FHIR

Páginas consultadas em 30/11/2026. Resumo próprio, com as implicações para o projeto.

## RNDS — Rede Nacional de Dados em Saúde
Fonte: https://www.gov.br/saude/pt-br/composicao/seidigi/rnds

- Plataforma oficial de interoperabilidade do Ministério da Saúde: conecta sistemas públicos e privados para compartilhar dados de saúde de forma padronizada.
- Profissionais consultam o histórico do paciente pelo SUS Digital Profissional; gestores veem dados agregados; cidadãos veem os próprios registros no Meu SUS Digital.
- A integração exige **adesão formal** pelo portal de serviços do DATASUS e segue o Guia de Integração técnico.
- Links: guia de integração (https://rnds-guia.saude.gov.br/), suporte a integradores (https://webatendimento.saude.gov.br/faq/rnds).

**Implicações:** o modelo do Gêmeos (paciente, profissional com autorização, gestor com dados agregados) espelha o da RNDS. A integração é da fase 2, mas a adesão institucional deve começar cedo. **Pendente:** ler o Guia de Integração (versão do FHIR, perfis brasileiros, certificado digital, homologação).

## Web Atendimento SUS
Fonte: https://webatendimento.saude.gov.br/

Portal que reúne os sistemas web do SUS e suas páginas de ajuda. Relevantes para o projeto:
- **CNES:** cadastro oficial dos estabelecimentos de saúde. Usar para identificar unidades no módulo de gestão.
- **CadSUS WEB:** cadastro de usuários do SUS.
- **SIGTAP:** tabela de procedimentos, medicamentos e OPM do SUS. Usar para codificar exames e procedimentos.
- **SUS Digital Profissional / Gestor** e **Meu SUS Digital:** referências de produto para os três módulos.

## HL7 FHIR
Fonte: https://hl7.org/fhir/overview.html

- Padrão internacional para troca eletrônica de informações de saúde.
- **Recursos (resources):** unidade básica de troca; casos de uso montados por referências entre recursos.
- **Extensions:** dados que os recursos base não cobrem.
- **Profiles:** regras que restringem um recurso para uma implementação. É assim que a RNDS define os modelos brasileiros.
- Versão publicada atual: R5. **Confirmar no Guia da RNDS qual versão é exigida.**

**Recursos FHIR usados como referência no modelo de dados:** Patient, RelatedPerson, Practitioner, PractitionerRole, Organization, Location, Appointment, Slot, ServiceRequest, Observation, DiagnosticReport, DocumentReference, Consent, AuditEvent.
