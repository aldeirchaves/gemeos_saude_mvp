# Seed (dados FICTÍCIOS)

Os scripts ficam em `db/seed/`, na raiz do projeto.

Somente dados inventados, para desenvolvimento local. Nunca colocar dado real de paciente
ou profissional aqui, nem copiar dados de homologação/produção.

Nesta etapa ainda não há tabelas de negócio, então o seed só registra um marcador do ambiente.
É aplicado quando `APLICAR_SEED=true` (padrão em `infra/docker/.env.example`).
