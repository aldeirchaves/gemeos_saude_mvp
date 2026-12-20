-- V002: PROPOSTA (não aprovada). Tabela de paciente, consentimento LGPD e auditoria de acesso.
-- Ver docs/banco/proposta-tabela-paciente.md. Só deve entrar na main após aprovação da equipe.
-- Compatível com versão anterior (apenas cria). Sem dados, sem CPF de exemplo, sem seed.
-- Atenção: db/migrate.sh aplica todo db/migrations/*.sql. Não mesclar antes da aprovação.

-- ---------------------------------------------------------------
-- pessoas.paciente
-- ---------------------------------------------------------------
CREATE TABLE pessoas.paciente (
    id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
    municipio_id    uuid        NOT NULL,  -- município do atendimento (isolamento). Sem FK: catálogo ainda não existe.
    nome_completo   text        NOT NULL CHECK (length(btrim(nome_completo)) > 0),
    data_nascimento date        NOT NULL,
    sexo            text        NOT NULL CHECK (sexo IN ('feminino', 'masculino', 'outro', 'nao_informado')),
    telefone        text,
    email           text,
    cpf_cifrado     bytea,      -- CPF criptografado pela api (método a definir pela equipe)
    cpf_hash        bytea,      -- HMAC-SHA-256 do CPF, só para busca e unicidade
    cpf_chave_versao smallint,  -- versão da chave usada, para permitir rotação
    criado_em       timestamptz NOT NULL DEFAULT now(),
    atualizado_em   timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT paciente_cpf_completo CHECK (
        (cpf_cifrado IS NULL AND cpf_hash IS NULL AND cpf_chave_versao IS NULL)
        OR (cpf_cifrado IS NOT NULL AND cpf_hash IS NOT NULL AND cpf_chave_versao IS NOT NULL)
    ),
    CONSTRAINT paciente_cpf_hash_tamanho CHECK (cpf_hash IS NULL OR octet_length(cpf_hash) = 32),
    -- permite chave estrangeira composta, garantindo que filhos tenham o mesmo município do paciente
    CONSTRAINT paciente_id_municipio_uk UNIQUE (id, municipio_id)
);

-- Um CPF, um paciente (decisão pendente: unicidade global ou por município).
CREATE UNIQUE INDEX paciente_cpf_hash_uk ON pessoas.paciente (cpf_hash) WHERE cpf_hash IS NOT NULL;
CREATE INDEX paciente_municipio_idx ON pessoas.paciente (municipio_id);

CREATE FUNCTION pessoas.definir_atualizado_em() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    NEW.atualizado_em := now();
    RETURN NEW;
END;
$$;

CREATE TRIGGER paciente_atualizado_em
    BEFORE UPDATE ON pessoas.paciente
    FOR EACH ROW EXECUTE FUNCTION pessoas.definir_atualizado_em();

-- ---------------------------------------------------------------
-- pessoas.consentimento_lgpd (somente inclusão: aceite e revogação são linhas novas)
-- ---------------------------------------------------------------
CREATE TABLE pessoas.consentimento_lgpd (
    id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
    paciente_id   uuid        NOT NULL,
    municipio_id  uuid        NOT NULL,
    acao          text        NOT NULL CHECK (acao IN ('aceite', 'revogacao')),
    termo_versao  text        NOT NULL CHECK (length(btrim(termo_versao)) > 0),
    finalidade    text        NOT NULL CHECK (length(btrim(finalidade)) > 0),
    registrado_em timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT consentimento_paciente_fk
        FOREIGN KEY (paciente_id, municipio_id) REFERENCES pessoas.paciente (id, municipio_id)
);

CREATE INDEX consentimento_paciente_idx ON pessoas.consentimento_lgpd (paciente_id, registrado_em);

-- ---------------------------------------------------------------
-- auditoria.acesso_dado (somente inclusão). Sem FK para outro schema e sem CPF/nome.
-- ---------------------------------------------------------------
CREATE TABLE auditoria.acesso_dado (
    id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
    municipio_id uuid        NOT NULL,
    ator_id      uuid        NOT NULL,  -- usuário que acessou (UUID interno)
    paciente_id  uuid        NOT NULL,  -- paciente acessado (UUID interno)
    acao         text        NOT NULL CHECK (acao IN ('leitura', 'criacao', 'alteracao', 'emergencia')),
    resultado    text        NOT NULL CHECK (resultado IN ('permitido', 'negado')),
    finalidade   text,                  -- obrigatória em acesso de emergência (regra na api)
    ocorrido_em  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX acesso_dado_paciente_idx ON auditoria.acesso_dado (paciente_id, ocorrido_em);

-- ---------------------------------------------------------------
-- Bloqueio de UPDATE, DELETE e TRUNCATE nas tabelas de somente inclusão
-- ---------------------------------------------------------------
CREATE FUNCTION auditoria.bloquear_alteracao() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'tabela %.% aceita somente inclusão', TG_TABLE_SCHEMA, TG_TABLE_NAME;
END;
$$;

CREATE TRIGGER consentimento_somente_inclusao
    BEFORE UPDATE OR DELETE ON pessoas.consentimento_lgpd
    FOR EACH ROW EXECUTE FUNCTION auditoria.bloquear_alteracao();
CREATE TRIGGER consentimento_sem_truncate
    BEFORE TRUNCATE ON pessoas.consentimento_lgpd
    FOR EACH STATEMENT EXECUTE FUNCTION auditoria.bloquear_alteracao();

CREATE TRIGGER acesso_dado_somente_inclusao
    BEFORE UPDATE OR DELETE ON auditoria.acesso_dado
    FOR EACH ROW EXECUTE FUNCTION auditoria.bloquear_alteracao();
CREATE TRIGGER acesso_dado_sem_truncate
    BEFORE TRUNCATE ON auditoria.acesso_dado
    FOR EACH STATEMENT EXECUTE FUNCTION auditoria.bloquear_alteracao();

-- ---------------------------------------------------------------
-- Isolamento por município (Row-Level Security)
-- A api define, dentro de cada transação, o município da sessão já validada:
--   SELECT set_config('app.municipio_id', '<uuid>', true);
-- Sem esse valor, a condição dá falso e nenhuma linha é visível (negar por padrão).
-- Regra exata (ex.: profissional em mais de um município) fica para a equipe decidir.
-- ---------------------------------------------------------------
ALTER TABLE pessoas.paciente ENABLE ROW LEVEL SECURITY;
ALTER TABLE pessoas.paciente FORCE ROW LEVEL SECURITY;
CREATE POLICY paciente_municipio ON pessoas.paciente
    USING (municipio_id = NULLIF(current_setting('app.municipio_id', true), '')::uuid)
    WITH CHECK (municipio_id = NULLIF(current_setting('app.municipio_id', true), '')::uuid);

ALTER TABLE pessoas.consentimento_lgpd ENABLE ROW LEVEL SECURITY;
ALTER TABLE pessoas.consentimento_lgpd FORCE ROW LEVEL SECURITY;
CREATE POLICY consentimento_municipio ON pessoas.consentimento_lgpd
    USING (municipio_id = NULLIF(current_setting('app.municipio_id', true), '')::uuid)
    WITH CHECK (municipio_id = NULLIF(current_setting('app.municipio_id', true), '')::uuid);

ALTER TABLE auditoria.acesso_dado ENABLE ROW LEVEL SECURITY;
ALTER TABLE auditoria.acesso_dado FORCE ROW LEVEL SECURITY;
CREATE POLICY acesso_dado_municipio ON auditoria.acesso_dado
    USING (municipio_id = NULLIF(current_setting('app.municipio_id', true), '')::uuid)
    WITH CHECK (municipio_id = NULLIF(current_setting('app.municipio_id', true), '')::uuid);

-- Roles e GRANTs (usuário da api sem UPDATE/DELETE nas tabelas de inclusão) ficam para
-- uma migration própria, depois que a equipe definir as roles. Superusuário ignora RLS.
