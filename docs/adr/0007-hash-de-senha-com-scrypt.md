# 0007 — Hash de senha com scrypt do Node

- Status: Proposto (aguardando a equipe, reunião de 21/12/2026)
- Data: 2026-12-20
- Decisores: equipe de desenvolvimento e gerência de projetos

## Contexto

O autocadastro de paciente precisa guardar uma senha. O projeto ainda não tinha biblioteca de senha
(`apps/api/package.json` só tem NestJS, `pg`, `reflect-metadata` e `rxjs`) e a regra do projeto é não adicionar
dependência nova sem justificar ([regras do projeto](../../ia/agents/regras-do-projeto.md), seção 9).
Os dados são sensíveis (LGPD), então a escolha precisa ser segura, e não só rápida de entregar.

## Padrão que vale para qualquer escolha

Estas regras valem mesmo que o algoritmo mude:

1. **Senha nunca é guardada em texto**, nem cifrada de volta: só o resultado de um hash de senha.
2. **Hash lento e com custo de memória**, próprio para senhas (scrypt, argon2id ou bcrypt). Nunca SHA-256 ou MD5 puros.
3. **Sal aleatório e único** por senha, guardado junto do hash.
4. **Parâmetros de custo guardados no próprio valor** (ex.: `scrypt$N$r$p$sal$hash`), para poder aumentá-los depois e
   migrar usuários no próximo login.
5. **Comparação em tempo constante** ao verificar.
6. **Senha, hash e CPF fora de log, URL e mensagem de erro.**
7. A senha vive em tabela própria (`acesso.credencial`), separada da identidade
   ([proposta, seção 1.1](../banco/proposta-tabela-paciente.md)).

## Decisão

Usar o **scrypt do módulo `node:crypto`** do Node, com N=2^15, r=8, p=3 (mínimo recomendado pela OWASP para
scrypt), sal de 16 bytes e chave derivada de 64 bytes, em `apps/api/src/modules/acesso/senha.ts`.

## Por que scrypt agora

- **Sem dependência nova.** Já vem no Node 22 usado pela api, e o mesmo módulo `node:crypto` já era necessário para
  cifrar o CPF (AES-256-GCM) e gerar o HMAC. Não há pacote a auditar, atualizar ou compilar no contêiner.
- **É um algoritmo adequado para senhas**, com custo de CPU e de memória configuráveis, aceito pela OWASP.
- **Assíncrono**: roda fora da thread principal, então não trava a api durante o hash.
- **Trocável:** o formato guardado identifica o algoritmo (`scrypt$...`), e a restrição `CHECK` da V003 e o código de
  verificação ficam isolados em um único arquivo.

## Alternativa para a equipe decidir: argon2id

O **argon2id** é a primeira recomendação atual da OWASP e resiste melhor a ataques com hardware dedicado (GPU/ASIC).
Entrou como alternativa, e não como escolha, porque exige uma dependência nova com código nativo
(por exemplo, o pacote `argon2`), que precisa de justificativa, revisão e compilação na imagem Alpine sem root.
Se a equipe aprovar a dependência, a troca é pequena: novo formato `argon2id$...`, `verificarSenha` aceitando os dois
formatos, e re-hash do scrypt no próximo login. Ajustar também o `CHECK` da coluna `senha_hash`.

Também considerado: **bcrypt** (descartado: limite de 72 bytes na senha e sem custo de memória, e também exigiria dependência).

## Consequências

- O custo atual (~100 ms por hash e 32 MiB de memória por tentativa) é aceitável hoje, mas a rota de cadastro é pública
  e ainda **não tem limite de tentativas**: sem rate limit, muitas requisições simultâneas podem esgotar a memória da api
  (contêiner com limite de memória). O rate limit é pendência obrigatória antes de abrir a rota.
- Se o Keycloak for adotado (ADR 0004, ainda proposta), as senhas passam a ser guardadas por ele, e `acesso.credencial` e
  este ADR deixam de valer para o login. Nesse caso, registrar um novo ADR que substitua este.
- Este ADR continua válido para qualquer outra senha guardada pela própria aplicação.
