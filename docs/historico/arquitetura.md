> Documento histórico: primeira proposta, substituída pela decisão da ata de 30/11/2026 (Docker em servidor dedicado). Não usar como referência.

GÊMEOS SAÚDE - ARQUITETURA RECOMENDADA
Instituto Saúde Aberta - 30/11/2026


EM UMA FRASE

Um único código React publicado como site e como app nas lojas, conectado a um sistema de microsserviços na AWS (São Paulo) que conversam por mensagens, com dados de saúde seguros e prontos para crescer.


VISÃO GERAL

  [ Site (gestores) ]   [ App Android ]   [ App iPhone ]
              \               |               /
               \----- Código React + Capacitor ----/
                              |
                    [ Cloudflare: proteção ]
                              |
             [ API Gateway: porta de entrada única ]
                              |
          [ Keycloak: login, MFA e permissões ]
                              |
   [ 8 microsserviços em Kubernetes (AWS São Paulo, 3 zonas) ]
                              |
        [ Kafka: "correio" de mensagens entre os serviços ]
                              |
   [ PostgreSQL (1 banco por serviço) | Redis (cache) | S3 (arquivos) ]


1. FRONTEND (o que o usuário vê)

Tecnologia: React + Capacitor.
O que é: o código React (partindo do protótipo do Lovable) é escrito uma vez e publicado como site no navegador, app Android (Play Store) e app iPhone (App Store).
Por quê: um código só para uma equipe pequena; app nas lojas; notificações nativas no iPhone e no Android; biometria; funcionamento offline.


2. PORTA DE ENTRADA E SEGURANÇA DE ACESSO

Cloudflare: protege contra ataques e acelera o carregamento.
API Gateway (Kong): toda requisição entra por aqui; confere o login e limita abusos.
Keycloak: faz o login (CPF e senha), exige confirmação extra (MFA) para profissionais e gestores e permite integrar com o gov.br no futuro.
Por quê: um único caminho de entrada é mais fácil de proteger e monitorar.


3. MICROSSERVIÇOS (o sistema por dentro)

Cada serviço cuida de um assunto, tem seu próprio banco e pode ser atualizado e ampliado sozinho.

- Acesso: papéis, permissões por município, vínculo profissional-paciente, consentimentos.
- Pessoas: cadastro do cidadão (CPF, Cartão Nacional de Saúde, responsável/tutor).
- Rede: municípios, unidades de saúde, profissionais e escalas.
- Agenda: vagas, consultas e exames, e o status de cada atendimento.
- Clínico: prontuário básico, sinais vitais, resultados e documentos.
- Avisos: lembretes por e-mail, SMS, WhatsApp e notificação no celular.
- Auditoria: registro permanente de quem viu ou alterou cada dado.
- Indicadores: painéis da gestão, só com dados agregados e anonimizados.

Fase 2: serviço de Integrações (RNDS, e-SUS, laboratórios).
Fase 3: serviço de Inteligência (previsão de demanda e alertas).

Tecnologia: Node.js com NestJS (TypeScript, a mesma linguagem do frontend).
Por quê: se um serviço falha, os outros continuam; cada parte cresce conforme a necessidade.


4. COMUNICAÇÃO ENTRE OS SERVIÇOS

Consultas rápidas: chamadas diretas pela API (REST).
Mudanças importantes viram mensagens no Kafka. Exemplo: quando a Agenda registra uma consulta, avisa o Kafka; o serviço de Avisos agenda o lembrete, a Auditoria registra e os Indicadores atualizam o painel.
Por quê: os serviços não dependem uns dos outros estarem no ar ao mesmo tempo, e nenhuma mensagem se perde.


5. DADOS

PostgreSQL: um banco por serviço (no início, todos no mesmo servidor gerenciado, separados).
Redis: memória rápida para sessões e consultas frequentes.
Amazon S3: laudos, PDFs e imagens, criptografados.
Padrão HL7 FHIR: o mesmo da RNDS do Ministério da Saúde, para facilitar integrações.
Cada município enxerga apenas os próprios dados.
CPF: usado no login, guardado criptografado e não usado como chave interna das tabelas.
Dados pessoais e dados clínicos ficam em serviços separados.


6. INFRAESTRUTURA

AWS, região São Paulo: dados no Brasil.
Kubernetes (Amazon EKS): roda os serviços e aumenta ou diminui a capacidade automaticamente.
3 zonas de disponibilidade: se um centro de dados falhar, os outros assumem.
Terraform: toda a infraestrutura descrita em código, sem configuração manual.
GitHub Actions + Argo CD: testes e verificações de segurança automáticos a cada mudança, e publicação sem tirar o sistema do ar.
OpenTelemetry + Grafana + Sentry: monitoramento de erros, lentidão e disponibilidade.
Ambientes separados: desenvolvimento, homologação (só dados fictícios) e produção.


7. METAS

Disponibilidade no piloto: 99,9% (até cerca de 43 minutos fora do ar por mês).
Tempo de resposta: menos de 300 milissegundos na maioria das requisições.
Perda máxima de dados em falha grave: até 5 minutos.
Capacidade: 10 mil usuários simultâneos no piloto, crescendo por escala horizontal sem reescrever o código.


8. COMO CRESCE ATÉ MILHÕES

Piloto (1 município): 2 cópias de cada serviço.
Regional (dezenas de municípios): mais cópias automáticas, réplicas de leitura do banco, mais cache.
Estadual (milhões de cidadãos): bancos dedicados para Agenda e Clínico, dados divididos por município.
Nacional: o sistema replicado por região ou estado, com uma segunda região de backup.
Em todos os estágios, o código de negócio continua o mesmo.


9. ALTERNATIVA DE MENOR CUSTO

Se o orçamento for apertado: mesmo código, rodando em ECS Fargate no lugar do Kubernetes e com filas da AWS (SQS/SNS) no lugar do Kafka.
Custo estimado de produção: US$ 400 a 600 por mês, contra US$ 900 a 1.300 da versão completa (valores a validar).
A migração para Kubernetes e Kafka pode ser feita depois, sem reescrever o código de negócio.
