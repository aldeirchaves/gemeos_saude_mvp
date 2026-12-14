> Documento histórico: primeira proposta, substituída pela decisão da ata de 30/11/2026 (Docker em servidor dedicado). Não usar como referência.

GÊMEOS SAÚDE - PROPOSTA DE ARQUITETURA (RESUMO)
Instituto Saúde Aberta
Leandro Veiga e Pietra Cavalheiri - 30/11/2026


1. O PROBLEMA

Hoje a saúde de cada pessoa está espalhada em vários lugares.
O paciente guarda consultas e exames em papéis, sites e telefones diferentes.
O profissional de saúde não vê o histórico completo de quem atende.
A gestão municipal decide sem números confiáveis sobre a rede.


2. A IDEIA

O Gêmeos Saúde é uma única plataforma com três portas de entrada:

Paciente: marca consultas e exames, vê resultados e recebe lembretes no celular.
Profissional: vê o histórico do paciente, somente com autorização e com tudo registrado.
Gestão (prefeitura): faz cadastros, define permissões e acompanha indicadores em painéis.

Todas as portas usam os mesmos dados, guardados de forma segura e organizada.
O primeiro piloto será em um município do estado do Rio de Janeiro.


3. COMO O APP CHEGA AO USUÁRIO (FRONTEND)

Existem três caminhos comuns:

App nativo: baixado na loja. Muito bom, porém o mais caro, pois exige código separado para Android e iPhone.
Site responsivo: abre no navegador. Barato, mas aproveita pouco os recursos do celular.
PWA: site que pode ser instalado na tela do celular. Barato, mas o iPhone limita: não fica nas lojas, as notificações dependem de instalação manual e os dados offline podem ser apagados.

Escolha: React + Capacitor.

O código React (começando pelo protótipo feito no Lovable) é escrito uma vez e publicado em três lugares:
- Site no navegador, usado principalmente pelos gestores no computador.
- App Android na Play Store.
- App iPhone na App Store.

Por que essa escolha:
- Um único código para manter (cerca de 95% compartilhado), o que importa para uma equipe de 2 pessoas.
- O app fica nas lojas, onde o cidadão procura e confia.
- Notificações nativas funcionam no Android e no iPhone, sem depender de instalação manual.
- Permite biometria (digital e Face ID) e armazenamento offline mais estável.
- O Capacitor é gratuito e de código aberto.
- Custa cerca de 2 a 3 semanas a mais que um PWA simples (estimativa da equipe).

Comparação das opções:
- Só PWA: 1 código, custo mais baixo, experiência boa mas limitada no iPhone.
- React + Capacitor (escolhida): 1 código, custo baixo, experiência profissional e nas lojas.
- Web React + app React Native: 2 interfaces, custo médio, experiência excelente.
- Tudo em Flutter: 1 código, mas refazendo o protótipo; custo médio a alto; ótimo no celular e fraco na web.


4. COMO O SISTEMA FUNCIONA POR DENTRO (BACKEND)

Arquitetura de microsserviços, como uma clínica organizada em que cada equipe cuida de uma coisa.

São 8 serviços no MVP:
- Acesso: quem pode entrar e o que cada um pode ver.
- Pessoas: cadastro do cidadão (CPF, Cartão Nacional de Saúde, responsável).
- Rede: unidades de saúde, profissionais e escalas.
- Agenda: consultas e exames.
- Clínico: prontuário básico, sinais vitais, resultados e documentos.
- Avisos: lembretes por e-mail, SMS, WhatsApp e notificação no celular.
- Auditoria: registro de quem viu ou alterou cada dado.
- Indicadores: números e painéis da gestão, com dados agregados e anonimizados.

Os serviços conversam por um "correio" de mensagens (Kafka). Se um serviço para, os outros continuam funcionando. Cada serviço cresce sozinho quando precisa.

Cada serviço tem seu próprio banco de dados (PostgreSQL). Arquivos como laudos ficam em armazenamento seguro (Amazon S3).
Os dados seguem o padrão internacional de saúde HL7 FHIR, o mesmo usado pela RNDS do Ministério da Saúde, para facilitar integrações futuras.

Infraestrutura: Amazon Web Services (AWS) na região de São Paulo, com Kubernetes para rodar os serviços.
Integrações com SUS, RNDS, e-SUS, laboratórios e inteligência artificial ficam para as fases seguintes.


5. SEGURANÇA E DISPONIBILIDADE

- Dados criptografados e guardados no Brasil, seguindo a LGPD (dados de saúde são dados sensíveis).
- Login com confirmação extra (MFA) para profissionais e gestores.
- Cada pessoa vê somente o que tem permissão para ver. O profissional só acessa pacientes com quem tem vínculo.
- Tudo o que é visto ou alterado fica registrado em uma trilha que não pode ser apagada.
- Cópias do sistema em 3 centros de dados. Se um falhar, outro assume.
- Meta de disponibilidade no piloto: 99,9% (no máximo cerca de 43 minutos fora do ar por mês).
- O CPF é usado para login, mas não como chave interna das tabelas; ele fica criptografado. E-mail e celular servem para contato e recuperação de conta.


6. CUSTOS JÁ CONHECIDOS (PREÇOS OFICIAIS)

- Apple Developer Program: US$ 99 por ano. Organizações sem fins lucrativos podem pedir isenção.
  Fontes: developer.apple.com/support/enrollment e developer.apple.com/support/fee-waiver
- Google Play Console: US$ 25, pagos uma única vez.
  Fonte: support.google.com/googleplay/android-developer/answer/6112435
- Build do app de iPhone na nuvem (Codemagic): 500 minutos grátis por mês em conta pessoal; depois US$ 0,095 por minuto. Evita comprar um Mac.
  Fonte: docs.codemagic.io/billing/pricing
- Capacitor: gratuito (código aberto).

Fontes consultadas em 30/11/2026.


7. CUSTOS ESTIMADOS (A VALIDAR)

Valores aproximados, que precisam ser conferidos na calculadora da AWS e com fornecedores antes da aprovação.

- Produção na AWS: US$ 900 a 1.300 por mês.
- Ambientes de desenvolvimento e testes: US$ 300 a 500 por mês (desligados à noite).
- Versão econômica, com o mesmo código e serviços mais simples: US$ 400 a 600 por mês.
- Antes do lançamento, uma única vez: R$ 25 mil a 80 mil (teste de invasão e apoio jurídico de LGPD).
- Notificações, e-mail, SMS e WhatsApp: variam conforme o volume de mensagens; precisam de cotação.

O maior custo do projeto é o tempo da equipe, que depende do formato combinado com o Instituto.
Vale verificar os programas de créditos da AWS para organizações sem fins lucrativos.


8. PRAZO ESTIMADO

Cerca de 17 semanas (aproximadamente 4 meses) até o piloto, para 2 desenvolvedores:

- Sprint 0 (2 semanas): fundação. Nuvem, segurança, esteira de entrega e análise do código do Lovable.
- Onda 1 (4 semanas): login real, perfis e cadastros.
- Onda 2 (4 semanas): agenda de consultas e exames, com lembretes.
- Onda 3 (4 semanas): prontuário básico e painéis da gestão.
- Homologação (3 semanas): testes de carga, teste de invasão e LGPD.

O piloto só vai ao ar com o teste de invasão sem falhas críticas e a LGPD concluída.
Os prazos serão revisados depois de analisarmos o código do Lovable.


9. RISCOS PRINCIPAIS

- 8 serviços, Kafka e Kubernetes são muito trabalho para 2 desenvolvedores. Mitigação: uma base comum que todos os serviços reaproveitam, serviços gerenciados da AWS e escopo de MVP controlado.
- O escopo pode crescer além do combinado. Mitigação: entregas por ondas e novas demandas no backlog priorizado.
- O custo de nuvem pode passar do previsto. Mitigação: alertas de orçamento na AWS e revisão mensal.


10. O QUE PRECISAMOS DECIDIR

1. Aprovar React + Capacitor no app e microsserviços no sistema.
2. Confirmar o município do piloto e quantas pessoas vão usar.
3. Definir o orçamento mensal e quem será o dono da conta AWS.
4. Pedir à Apple a isenção da taxa anual como ONG.
5. Receber o código do Lovable para começar o Sprint 0.


RESUMO

Um código. Três lugares. Um sistema forte.
Começamos pequenos e com custo controlado, mas já com a estrutura para crescer até milhões de pessoas.
