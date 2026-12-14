# Padrões de saúde, fontes de dados e integrações futuras

Levantamento de 14/12/2026 para o Gêmeos Saúde. Base local: arquitetura proposta,
regras de acesso, oito módulos NestJS, schemas PostgreSQL e protótipo Lovable em
`apps/web/`. **Documento de referência e recomendações, sem aprovação automática
de arquitetura, contratação, credenciamento ou nova funcionalidade.**

catálogo de integrações e itens candidatos a revisão. As skills em `ia/skills/`

## Índice

- [1. O que significa cada padrão](#1-o-que-significa-cada-padrão)
- [2. Aplicação na arquitetura existente](#2-aplicação-na-arquitetura-existente)
- [3. Banco, identidade e terminologias](#3-banco-identidade-e-terminologias)
- [4. Backend e segurança](#4-backend-e-segurança)
- [5. Interface e uso clínico](#5-interface-e-uso-clínico)
- [6. Catálogo de fontes e integrações](#6-catálogo-de-fontes-e-integrações)
- [7. Contrato de uma integração futura](#7-contrato-de-uma-integração-futura)
- [8. Sequência de adoção e decisões pendentes](#8-sequência-de-adoção-e-decisões-pendentes)

## 1. O que significa cada padrão

O nome lembrado como “h7” é **HL7**. Trata-se de uma família de padrões, não de
um banco de dados. **FHIR — Fast Healthcare Interoperability Resources** descreve
recursos de saúde e maneiras de trocá-los. Não obriga o armazenamento relacional a
copiar cada recurso e não concede acesso a registros de pacientes.
[Fonte: HL7 FHIR R4](https://hl7.org/fhir/R4/overview.html).

| Padrão ou cadastro | Papel | Aplicação recomendada no projeto |
| --- | --- | --- |
| HL7 FHIR R4, base 4.0.1 | Modelo e intercâmbio de recursos | Referência de interoperabilidade para RNDS; fixar perfis/pacotes do destino antes de implementar |
| Guia de Implementação RNDS | Restrições, modelos e terminologias brasileiras | Aplicar ao modelo clínico específico contratado/habilitado, não a qualquer JSON chamado FHIR |
| HL7 v2 e CDA | Mensagens e documentos de sistemas existentes | Adaptadores futuros se laboratório/hospital exigir; não substituir FHIR genericamente |
| CNES | Identificação/cadastro de estabelecimentos e vínculos | Cadastro de rede pública e privada; não é prontuário nem validação suficiente de habilitação profissional |
| SIGTAP | Procedimentos, medicamentos e OPM do SUS, por competência | Codificação do contexto SUS; guardar competência e origem |
| TISS / TUSS | Troca na saúde suplementar / terminologia usada nessa troca | Fase futura com operadora/prestador; TUSS não equivale automaticamente a SIGTAP |
| CID-10 / CID-11 | Classificação de doenças e condições | Guardar sistema e versão; adoção conforme destino e cronograma aplicável |
| CIAP-2 | Classificação usada na atenção primária | Avaliar para fluxos APS/e-SUS; não converter automaticamente em CID |
| LOINC | Identificação de observações e exames | Adotar quando houver observações estruturadas, respeitando perfil e mapeamento clínico |
| UCUM | Unidades de medida computáveis | Separar valor e unidade, preservar a unidade original e a normalizada |
| SNOMED CT | Terminologia clínica detalhada | Avaliar apenas se requerida pelo caso/perfil e com licença aplicável confirmada |
| CBO e conselhos profissionais | Ocupação e registro/habilitação | Separar ocupação, especialidade, registro e autorização de acesso |
| DCB/Anvisa | Denominação de fármacos/princípios ativos | Referência futura para medicamentos; não equivale a apresentação comercial ou prescrição autorizada |
| DICOM / DICOMweb | Imagens médicas e sua comunicação | Fora do MVP; laudo/documento e imagem são integrações diferentes |
| OAuth 2.0 / OIDC / SMART on FHIR | Autorização, identidade e integração de apps FHIR | OIDC para identidade; SMART apenas quando o servidor/parceiro adotar |
| WCAG e eMAG | Acessibilidade e interação | Meta proposta WCAG 2.2 AA; eMAG como referência brasileira |

As linhas acima combinam classificação técnica com **recomendação local**, não uma
afirmação de que todos os padrões são obrigatórios para qualquer software de saúde.
Referências: [HL7 v2](https://hl7.org/fhir/R4/comparison-v2.html),
[CDA](https://hl7.org/fhir/R4/comparison-cda.html),
[DICOM](https://www.dicomstandard.org/about),
[TISS/ANS](https://www.gov.br/ans/pt-br/assuntos/prestadores/padrao-para-troca-de-informacao-de-saude-suplementar-2013-tiss/)
e [CIAP/CID no e-SUS](https://sisab.saude.gov.br/resource/file/nota_tecnica_relatorio_saude_producao_210218.pdf).

### Versão FHIR e mudança de CID

O guia oficial da RNDS consultado referencia **FHIR R4**. Não selecionar R5 por ser
mais recente. A página base exibia versão 1.0.0 e aviso de compilação de desenvolvimento:
o integrador deve confirmar o pacote publicado/aceito, perfil, canonical URL, versão
e operações do modelo no credenciamento. Referenciar R4 não comprova conformidade
com a RNDS. [Fonte: guia base RNDS](https://fhir.saude.gov.br/pt-BR/index.html).

O Ministério da Saúde anunciou previsão de início de uso da CID-11 em janeiro/2027,
com cronograma relacionado aos sistemas de vigilância. Isso não autoriza substituir
todos os códigos CID-10 do MVP de uma vez. Confirmar o sistema receptor e a etapa de
implantação; preservar códigos históricos e permitir coexistência versionada.
[Fonte: MS, cronograma CID-11](https://www.gov.br/saude/pt-br/assuntos/noticias/2025/janeiro/11a-revisao-da-classificacao-internacional-de-doencas-sera-implementada-no-brasil-ate-2027/).

## 2. Aplicação na arquitetura existente

Manter React/TanStack, NestJS e PostgreSQL. Proposta: domínio relacional por módulo
e adaptadores nas fronteiras externas. Não é necessário acrescentar servidor FHIR,
Kafka, Kubernetes ou um banco por recurso para começar. Essa é uma escolha de
implementação sugerida para a arquitetura existente, não uma exigência do FHIR.

| Módulo existente | Conceitos internos | Recursos FHIR de referência |
| --- | --- | --- |
| `pessoas` | Identidade, paciente, tutor/dependente | Patient, RelatedPerson |
| `rede` | Organização, unidade, profissional e vínculo de atuação | Organization, Location, Practitioner, PractitionerRole |
| `agenda` | Disponibilidade, vagas, solicitações e agendamentos | Schedule, Slot, Appointment, ServiceRequest |
| `clinico` | Atendimento, observação, problema, resultado e documento | Encounter, Observation, Condition, DiagnosticReport, DocumentReference; AllergyIntolerance quando no escopo |
| `acesso` | Perfis, vínculo assistencial e permissões | Consent como referência de autorização registrada, sem substituir política do servidor |
| `auditoria` | Acesso e autoria/origem | AuditEvent para acesso; Provenance para autoria/origem |
| `avisos` | Lembretes internos e envio futuro | Não forçar recurso FHIR onde não houver intercâmbio necessário |
| `indicadores` | Projeções agregadas por município | Não expor recursos clínicos individuais ao gestor |

Esse mapeamento é conceitual: não afirma que a RNDS aceite todos esses recursos ou
operações. O guia do modelo de destino define conteúdo, envelopes e permissões.
FHIR diferencia modelos de intercâmbio e interações; a API interna pode ter contratos
próprios e versionados. [Fonte: interface REST FHIR](https://hl7.org/fhir/R4/http.html).

Fluxo futuro sugerido:

```text
apps/web → API de negócio → interfaces dos módulos → schemas PostgreSQL
                             ↕
                    adaptador por integração
                             ↕
                  RNDS / PEC / laboratório / operadora
```

Chamadas externas passam pelo backend; credenciais não entram em `VITE_*`.
Manter as interfaces entre módulos sem leitura direta de tabelas alheias.
Criar um módulo de integrações apenas quando houver uma entrega concreta aprovada.

## 3. Banco, identidade e terminologias

As regras abaixo são propostas de implementação das diretrizes já existentes.
Não há tabelas de negócio no banco atual; a migration V001 apenas cria schemas.

### Identidade e separação de responsabilidades

- UUID como chave interna. CPF, CNS, CNES, CRM e códigos externos são **texto**,
  preservando zeros, sistema emissor e período de validade quando existir.
- Separar conta de login, pessoa, cadastro de paciente e profissional. Uma pessoa
  pode ter mais de um papel. O identificador `sub` do provedor não é CPF ou CRM.
- Não exigir CPF/CNS para salvar todo cadastro sem validar o fluxo de menores,
  estrangeiros, desconhecidos e cadastro provisório. Não gerar identificadores falsos
  para preencher campo obrigatório em produção.
- CPF criptografado conforme regra do projeto; propor HMAC com chave para índice de
  busca, em vez de hash simples enumerável. Definir custódia, rotação e recuperação
  de chaves antes da implementação. Nunca usar CPF em URL, log ou evento.
- Conselho, UF, número de registro, situação e verificação têm campos próprios.
  Especialidade declarada não substitui especialidade registrada/RQE quando aplicável;
  CBO não é prova de licença nem concessão automática de papel clínico.
- Profissional, unidade, ocupação e vínculo têm validade e fonte. CNES não dá
  acesso ao prontuário de todos os pacientes atendidos no estabelecimento.
- `municipio_id` de autorização é contexto do atendimento/tenant, distinto de
  naturalidade ou endereço residencial. Não deduzir permissões pela cidade do paciente.
- Evitar pacientes duplicados com reconciliação controlada; nunca unir registros
  automaticamente apenas por nome/data de nascimento.

### Campos clínicos e persistência

- Datas de nascimento em `date`, sem fuso inventado; instantes em `timestamptz`.
  API usa data ISO e instantes com offset; UI formata em pt-BR. Guardar fuso da agenda
  quando necessário. Não persistir `25/11/2025` e `9:00` como único contrato temporal.
- Valor numérico, unidade, método, momento da coleta, autor e origem separados.
  Distinguir ausente, desconhecido, não informado e valor zero.
- Estados de exame/agendamento/registro clínico explícitos. Resultado “Normal” não
  basta para representar analito, valor, referência, método e interpretação clínica.
- Versionar correções, mantendo autoria e motivo. Não sobrescrever um registro
  clínico assinado/finalizado. Diferenciar quando ocorreu, quando foi registrado e
  quando foi importado; preservação de origem permite reconciliar atrasos.
- Usar constraints, índices e transações para integridade. Reserva de vaga precisa
  de proteção contra concorrência e idempotência; validação só na UI não basta.
- Documento: registrar tipo MIME, tamanho, hash, autor, data, origem e controle de
  acesso; armazenar em volume/serviço privado protegido. Não usar link público
  permanente. PDF não substitui observações estruturadas nem comprova assinatura.

### Terminologias e exemplo de observação

Guardar conceitualmente `system`, `code`, `version` e rótulo de exibição; para
catálogos mensais, também competência e data de importação. Código local deve ter
namespace próprio e mapeamento explícito, com versão, responsável e status de revisão.
Não inventar URI oficial de sistema brasileiro: extraí-la do guia/terminologia
aceito pelo receptor. Uma equivalência pode ser parcial ou inexistente.
[Fonte: terminologias FHIR](https://hl7.org/fhir/R4/terminologies.html).

Exemplo didático: substituir a string mock `pressao: "120/80"` por componentes
numéricos de sistólica/diastólica, com instante, autor e unidade UCUM `mm[Hg]`.
O painel LOINC `85354-9` tem componentes `8480-6` e `8462-4`. Exibir “120/80 mmHg”
continua possível; o dado deixa de depender da apresentação. Esse exemplo não é
payload homologado RNDS nem orientação de diagnóstico.
[Fonte: exemplo oficial de pressão FHIR](https://hl7.org/fhir/R4/observation-example-bloodpressure.json.html).

LOINC permite uso comercial/não comercial sem taxa sob sua licença; verificar
condições de distribuição e conteúdo de terceiros. UCUM define a representação
computável das unidades. SNOMED CT tem regras de licenciamento por território/uso:
não assumir gratuidade do deployment no Brasil sem confirmação.
[LOINC](https://loinc.org/kb/license), [UCUM](https://ucum.org/ucum),
[licenciamento SNOMED](https://www.snomed.org/get-snomed).

Antes de redistribuir tabelas de CID, CIAP-2 ou outras terminologias, verificar os
termos específicos da edição/origem. Não copiar catálogo de site intermediário só
porque é consultável. Para medicamentos futuros, DCB identifica a denominação do
fármaco/princípio ativo; apresentação, dose, via e produto exigem modelagem própria.
[Fonte: DCB/Anvisa](https://www.gov.br/anvisa/pt-br/assuntos/farmacopeia/dcb).

### Isolamento e retenção

Separar usuário de aplicação e migrador. O Compose atual reutiliza o usuário de
inicialização do PostgreSQL na API; isso precisa mudar antes de dados reais.
Aplicar RLS por tenant/paciente conforme política e testar com a role real da API.
Superusuários e roles `BYPASSRLS` ignoram RLS; o dono da tabela normalmente também,
salvo configuração pertinente. Com pool, contexto de acesso deve ser transacional
e derivado da sessão validada, sem vazar para outra requisição.
[Fonte: PostgreSQL 16 RLS](https://www.postgresql.org/docs/16/ddl-rowsecurity.html).

Auditoria somente de inclusão requer privilégios efetivos, destino protegido e
monitoramento; “append-only” no código não impede adulteração pelo administrador
do banco. Planejar backup, restauração, acesso emergencial e segregação operacional.

Dados de saúde recebem tratamento sensível na LGPD. A base legal depende da
finalidade e do papel institucional; consentimento é uma hipótese, não uma autorização
universal. Revogar compartilhamento não significa apagar automaticamente prontuário.
Definir controlador/operador, finalidade, direitos e retenção com os responsáveis.
[Fonte: LGPD, especialmente art. 11](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm).

A Lei 13.787/2018 prevê prazo mínimo de 20 anos desde o último registro para a
possibilidade de eliminação, com condições e regras aplicáveis. Não implementar
expurgo automático aos 20 anos ou exclusão clínica por botão genérico. As regras
internas atuais vedam apagar dados clínicos; qualquer revisão precisa ser explícita.
[Fonte: Lei 13.787, art. 6](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13787.htm).

## 4. Backend e segurança

Proposta para NestJS: controllers HTTP → casos de uso/serviços → interfaces de
repositório/integração. A autorização acontece antes da consulta e da resposta,
com validação de propriedade do objeto, município, vínculo ativo, finalidade e
habilitação. UUID difícil de adivinhar não é autorização.
[Referência: OWASP API1/BOLA](https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/).

Contrato interno proposto: JSON/UTF-8, endpoints versionados, DTOs de entrada/saída,
validação no servidor e OpenAPI compatível com a ferramenta adotada. Padronizar
nomes internamente e preservar nomes obrigatórios nos payloads externos. Não impor
a versão mais recente de OpenAPI sem suporte no stack.
[Fonte: especificação OpenAPI](https://spec.openapis.org/oas/latest.html).

- SQL parametrizado; validação de tamanhos, formatos e enums na API.
- Lista explícita de campos retornados. Nunca serializar entidade inteira por padrão.
- Paginação limitada, rate limit, timeout, mensagens de erro sem dado clínico,
  segredo ou stack. Definir uso de 401/403/404 evitando enumeração de pacientes.
- Chave de idempotência vinculada a ator/tenant/operação e corpo; mesma chave com
  conteúdo diferente deve gerar conflito, não silenciosamente reutilizar resultado.
- Concorrência otimista/versionamento em alterações clínicas; distinguir atualização
  da API interna e contratos FHIR externos, inclusive OperationOutcome quando exigido.
- OIDC separa identidade da regra de negócio; Keycloak continua proposta. Validar
  emissor, público, expiração e assinatura. Não confiar em `municipio_id` vindo da UI.
- Para futuro SMART, confirmar discovery, fluxo, scopes e regras do servidor. Token
  autenticado não comprova vínculo assistencial local.
- Logs técnicos sem payload clínico; auditoria com ator, objeto, ação, momento,
  finalidade/motivo e resultado, com identificadores internos e acesso restrito.
- Outbox contém o mínimo para a tarefa; não replicar CPF ou prontuário inteiro.
  Reprocessamento é idempotente; erro transitório difere de rejeição permanente.
- Arquivos recebidos são conteúdo não confiável: validar tipo/tamanho, restringir
  execução e verificar conteúdo malicioso conforme o risco e o armazenamento.

FHIR não fornece uma solução de segurança pronta. TLS, identidade, autorização,
auditoria e proteção de anexos são camadas próprias. HTTP em loopback com mocks
não é uma configuração de produção ou autorização para usar dados reais.
[Segurança FHIR](https://hl7.org/fhir/R4/security.html),
[OIDC](https://openid.net/specs/openid-connect-core-1_0.html),
[SMART App Launch](https://www.hl7.org/fhir/smart-app-launch/).

Antes de funcionalidade clínica: testes negativos entre dois pacientes, dois
municípios, profissional sem vínculo, gestor sem acesso individual e usuário sem
habilitação; além de auditoria de leitura, revogação e acesso emergencial. Para
integrações, testar duplicatas, timeout, payload inválido e reconciliação.

## 5. Interface e uso clínico

Não há um único layout obrigatório chamado “interface HL7”. Manter os componentes
do Lovable e estabelecer convenções de uso. **Proposta de meta: WCAG 2.2 nível AA**;
eMAG é referência complementar para contexto brasileiro, sem afirmar que o produto
seja um portal governamental federal ou certificado.
[WCAG 2.2](https://www.w3.org/TR/WCAG22/), [eMAG](https://emag.governoeletronico.gov.br/).

Propostas de segurança de uso para validar com profissionais e pacientes:

- Mostrar paciente e contexto de atendimento de forma persistente, com identificação
  suficiente e minimizada. Confirmar paciente antes de registrar ou anexar informação;
  nome isolado é insuficiente. CPF/CNS completos não devem ficar em toda listagem.
- Diferenciar identidade de gênero, sexo/dado necessário ao procedimento e nome
  social, com finalidade definida; não converter tudo em um único campo genérico.
- Exibir unidade junto ao valor, data da coleta, origem e autor quando relevantes.
  Distinguir rascunho, final, corrigido, não informado e ausência de registro.
- Não calcular “normal/anormal” com limite inventado; intervalo depende do exame,
  método e contexto. Não construir apoio diagnóstico disfarçado de badge visual.
- Cadastro, agenda e resultados precisam de estados de carregamento, vazio,
  indisponibilidade, sem permissão e erro de gravação. Erro não deve parecer “nenhum exame”.
- Mudança de prontuário exige revisão e indicação do que foi salvo. Evitar duplo envio
  e informar conflito de versão; front não resolve conflito clínico sozinho.
- Gestor recebe agregados do município e suprime pequenos grupos quando necessário
  à prevenção de reidentificação; o limiar precisa ser definido, não presumido.
- Leitor de tela, rótulos, teclado, foco visível, contraste, mensagens associadas aos
  campos e estados que não dependem só de cor. Testar também zoom e largura móvel.
- Não bloquear colagem/gerenciador de senhas sem necessidade; permitir revisão e
  evitar exigências cognitivas desnecessárias no login. Respeitar o contexto dos usuários.
- Offline deve ter escopo aprovado, validade de cache e limpeza no logout. Não guardar
  prontuário/token duradouro em `localStorage` por conveniência.
- Notificação externa genérica, sem diagnóstico, medicamento ou exame no preview;
  acesso ao conteúdo após autenticação e autorização.

Referência adicional de qualidade de registro: os manuais de certificação S-RES
da SBIS podem orientar requisitos futuros. Usá-los como referência não certifica
o produto nem torna todos os seus itens obrigatórios para este protótipo.
[Fonte: manuais SBIS](https://sbis.org.br/certificacoes/certificacao-software/manuais-e-listas-de-requisitos/).

## 6. Catálogo de fontes e integrações

**Disponibilidade documental não significa acesso concedido ao projeto.** Nenhum
credenciamento, token institucional, contrato privado ou consulta a paciente foi
apresentado/validado nesta tarefa. “Aberto” descreve publicação/acesso ao recurso;
não autoriza reidentificação ou coleta indiscriminada de dados pessoais.

| Fonte | Conteúdo e uso | Canal documentado / situação de acesso | Gratuidade e próxima ação |
| --- | --- | --- | --- |
| IBGE — Localidades | UF/município/códigos para cadastro | API de localidades referenciada no catálogo governamental; [documentação](https://servicodados.ibge.gov.br/api/docs/localidades), [catálogo oficial](https://www.gov.br/conecta/catalogo/apis/registro-referencia-municipios) | Prioridade baixa complexidade; documentar atualização/cache. Endpoint não foi testado nesta tarefa |
| CNES | Unidades públicas/privadas, vínculos, equipes e rede | Download por competência no [portal/documentação CNES](https://wiki.saude.gov.br/cnes/index.php/Portal_CNES); [dataset de profissionais/equipes](https://dadosabertos.saude.gov.br/dataset/cnes_profissionais_equipes_cadastrados) | Priorizar recorte do município; conferir licença, dicionário, atualização e campos pessoais. Não prometer API estável sem contrato publicado |
| SIGTAP | Procedimentos/medicamentos/OPM do SUS | [Arquivos TXT por competência e notas](https://wiki.datasus.gov.br/sigtap/index.php/Download) | Importação local versionada; download não é API REST. Catálogo não informa vaga/preço particular |
| CBO/MTE | Ocupações | [Consulta/base oficial](https://consulta.trabalho.gov.br/empregador/cbo/procuracbo/) | Referência para cadastro; não comprova situação no conselho |
| OMS — ICD API | Classificações CID e versões | [API REST e gestão de chaves](https://icd.who.int/icdapi) | Cadastro/chaves e termos a verificar; consulta terminológica, sem dados de pacientes. Confirmar edição/idioma aceito pelo destino |
| Anvisa — DCB | Lista de denominações de fármacos/princípios ativos | [Lista oficial](https://www.gov.br/anvisa/pt-br/assuntos/farmacopeia/dcb) | Avaliar publicação versionada quando medicamento entrar no escopo; não é API de dispensação ou autorização para prescrever |
| Dados Abertos do SUS / DATASUS | Bases e indicadores publicados | [Serviço oficial](https://www.gov.br/pt-br/servicos/consultar-as-bases-de-dados-no-portal-de-dados-abertos-do-sus), [portal](https://dadosabertos.saude.gov.br/) | Cada dataset define recursos/API, licença e granularidade. Usar dados agregados apropriados, não como consulta de prontuário |
| RNDS | Intercâmbio de modelos clínicos habilitados | [Guia](https://rnds-guia.saude.gov.br/), [serviços](https://rnds-guia.saude.gov.br/docs/rnds/servicos/), [credenciamento/requisitos](https://webatendimento.saude.gov.br/faq/rnds) | Acesso restrito: estabelecimento/CNES, solicitação, certificado ICP-Brasil, homologação e escopo aprovado. Certificado e operação podem ter custo |
| CadSUS/CNS | Identificação cadastral de usuários do SUS | [FAQ](https://webatendimento.saude.gov.br/faq/cadsus); [especificação oficial histórica PDQ/v5](https://datasus.saude.gov.br/wp-content/uploads/2019/12/Especificacao-Tecnica-para-Integracao-PDQ-com-o-Cartao-Nacional-de-Saude-v5.pdf) | Serviço autorizado pelo DATASUS, sem acesso comprovado. PDF antigo não valida endpoint/versão atual. Confirmar canal vigente com órgão; não consultar por CPF sem autorização |
| e-SUS APS / PEC / LEDI | Enviar cadastros/produção conforme leiaute | [Integração oficial](https://sisaps.saude.gov.br/esus/), [manual de administração/API LEDI](https://sisaps.saude.gov.br/sistemas/esusaps/docs/manual/PEC/PEC_02_adm_conf/) | Depende da instalação e gestão municipal. Há Thrift/XML e API LEDI conforme versão. Não é uma API nacional aberta para ler o prontuário |
| CFM — Listagem de médicos | Nome, CRM/UF, situação, tipo e especialidade registrada | [Adesão e condições](https://sis.cfm.org.br/listamedicos/informacoes), [manual WS](https://sis.cfm.org.br/listamedicos/arquivos/manualwebservices.pdf) | Não assumir isenção da ONG. Avaliar validação manual no piloto e adesão própria se elegível; sem scraping de consulta pública |
| ANS — TISS/TUSS | Troca e terminologias da saúde suplementar | [Publicação oficial e tabelas](https://www.gov.br/ans/pt-br/assuntos/prestadores/padrao-para-troca-de-informacao-de-saude-suplementar-2013-tiss/) | Documentação disponível não habilita envio a operadoras. Confirmar versão por componente, homologação e acordo com cada operadora |
| GOV.BR / Conecta | Identidade, assinatura ou intercâmbio institucional | [Identidade digital](https://www.gov.br/governodigital/pt-br/estrategias-e-governanca-digital/transformacao-digital/servico-de-integracao-aos-produtos-de-identidade-digital-gov.br), [Conecta](https://www.gov.br/governodigital/pt-br/infraestrutura-nacional-de-dados/interoperabilidade/conecta-gov.br/conecta-gov-br/) | Programas voltados a órgãos/serviços públicos e elegibilidade própria; parceria com prefeitura não transfere automaticamente credenciais à ONG |
| Hospital/clínica/laboratório particular | Agenda, pedidos, resultados e documentos do parceiro | API/arquivo/HL7 v2/CDA/FHIR do sistema efetivamente contratado | Sem fonte universal gratuita identificada. Necessita acordo, finalidade, credenciais, documentação e custos confirmados |
| Oracle Health Millennium | API FHIR R4 e sandbox do fornecedor | [Portal técnico](https://docs.oracle.com/en/industries/health/millennium-platform-apis/index.html), [sandbox e service root](https://docs.oracle.com/en/industries/health/millennium-platform-apis/mfrap/srv_root_url.html) | Útil para ensaio técnico quando pertinente; acesso real depende do tenant/cliente e condições comerciais. Não é fonte de pacientes brasileiros do projeto |
| Epic on FHIR | Sandbox/documentação SMART/FHIR | [Tutorial oficial](https://fhir.epic.com/Documentation?docId=fhir) | Ambiente de teste não equivale a acesso a hospitais. Avaliar apenas se houver caso de uso/parceiro; não torna o MVP dependente desse fornecedor |

### Observações que mudam o planejamento

**CFM:** a página consultada informa R$ 948 anuais para empresas particulares e
gratuidade para entidades públicas. A situação específica da ONG deve ser confirmada.
O serviço não fornece CPF, endereço, telefone ou e-mail do médico; a adesão deve ser
do usuário final, sem intermediário. Não confundir endpoint usado pelo site com API
pública autorizada. [Fonte: condições do CFM](https://sis.cfm.org.br/listamedicos/informacoes).

**RNDS:** a documentação lista, entre outros, token, contexto de atendimento,
Patient/Organization/Practitioner/PractitionerRole e envio de Bundle. Essa lista
não prova que qualquer integrador possa consultar histórico completo, nem que todos
os modelos estejam habilitados. Confirmar operações e ambiente no credenciamento.
[Fonte: serviços RNDS](https://rnds-guia.saude.gov.br/docs/rnds/servicos/).

**e-SUS:** a FAQ descreve o fluxo de produção de terceiros para o PEC, em mão única.
Não planejar “baixar todo prontuário do município” a partir desse mecanismo. API
LEDI é opção dependente da versão/instalação e deve ser homologada com o município;
leiautes e versões aceitas mudam. [FAQ](https://sisaps.saude.gov.br/esus/),
[regras de atualização](https://www.gov.br/saude/pt-br/assuntos/noticias/2025/dezembro/ministerio-da-saude-publica-normativas-que-orientam-atualizacao-do-e-sus-aps-e-reforcam-qualidade-dos-dados-da-atencao-primaria).

**Saúde suplementar versus particular:** TISS/TUSS é pertinente à troca com os
agentes da saúde suplementar, não uma obrigação genérica para toda consulta paga
diretamente pelo paciente. SIGTAP, TUSS e catálogo de preços/agenda do parceiro
resolvem problemas distintos. O SIGTAP publica também mapeamento para TUSS; avaliar
competência e equivalência, sem assumir correspondência universal.
[ANS/TISS](https://www.gov.br/ans/pt-br/assuntos/prestadores/padrao-para-troca-de-informacao-de-saude-suplementar-2013-tiss/),
[SIGTAP](https://wiki.datasus.gov.br/sigtap/index.php/Download).

Plano de gratuidade: desenvolver com mocks próprios, importar apenas catálogos
necessários, sem serviço comercial obrigatório no fluxo principal. Para cada
integração restrita, registrar custo desconhecido como **pendente**, não como zero.
Não criar contas, solicitar credenciamento ou enviar dados nesta etapa documental.

## 7. Contrato de uma integração futura

Antes de implementar um conector, registrar no backlog/ADR correspondente:

| Campo | Conteúdo mínimo |
| --- | --- |
| Finalidade e responsável | Fluxo assistencial, instituição provedora, controlador/operador e dono técnico |
| Dados | Campos estritamente necessários, origem, destino, retenção e fundamento autorizado |
| Acesso | Aberto, sandbox ou restrito; contrato, consentimento/vínculo quando aplicável e escopos |
| Especificação | Protocolo, endpoint documentado, versão, perfis, schemas e terminologias |
| Identidade | Emissor e namespace dos identificadores, reconciliação e tratamento de duplicados |
| Segurança | Certificados/tokens, custódia e rotação, TLS, auditoria e permissões |
| Semântica | Mapeamento revisado por responsável clínico, unidades, estados, desconhecidos e ausências |
| Resiliência | Timeout, limite/cota, retry com backoff, idempotência e rejeição permanente |
| Operação | Monitoramento sem dados clínicos em logs, replay autorizado e tratamento de incidentes |
| Custo | Licença, certificado, taxa, quota, infraestrutura e responsável por eventual despesa |
| Homologação | Fixtures fictícias, conformidade estrutural/terminológica, testes de autorização e aceite do parceiro |

Guardar versão do conector e procedência de cada registro externo; anexar referência
ao documento original quando permitido. Importação fica em staging/quarentena até
validação, sem despejar JSON externo diretamente em tabelas clínicas. Reprocessamento
não duplica atendimento/resultado. Não enviar dados clínicos a validador FHIR público:
usar fixtures e validação local quando esse trabalho for autorizado.

## 8. Sequência de adoção e decisões pendentes

| Etapa proposta | Entrega | Critério para avançar |
| --- | --- | --- |
| Agora, documental | Este mapa, orientações e skills; nenhuma integração habilitada | Equipe revisar escopo, fontes e lista de revisão |
| Fundação do MVP | Identidade, papéis/vínculos, role DB restrita, RLS, auditoria e campos versionados | Testes de acesso e autoria passando com dados fictícios |
| Primeiro fluxo | Agendamento persistido e observações mínimas estruturadas | Concorrência, idempotência e semântica validadas |
| Catálogos necessários | Município/UF, CNES, CBO e procedimentos do piloto | Fonte/licença/competência e rotina de atualização definidas |
| Integração piloto | Um parceiro e um modelo/leiaute habilitado | Autorização institucional, custo aceito, homologação e reconciliação |
| Expansão | RNDS/PEC/operadoras/arquivos conforme demanda | Cada integração tem tarefa aprovada e critérios próprios |

Perguntas que impedem fechar o desenho: qual município e quais unidades; qual
instituição poderá credenciar a aplicação; há laboratório/operadora parceiro e
documentação contratual; que modelo RNDS será trocado; qual versão PEC existe;
quem valida terminologias; quais perfis precisam de dados individuais; quem assume
certificados/custos; como validar conselho/RQE sem contratação; e qual política de
retenção/acesso foi aprovada. Não presumir respostas a partir do protótipo.

