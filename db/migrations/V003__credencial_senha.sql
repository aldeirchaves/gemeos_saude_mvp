-- V003: PROPOSTA (não aprovada). Credencial de senha do paciente, no módulo "acesso".
-- Necessária para o autocadastro; a proposta V002 não tem onde guardar o hash da senha.
-- Só deve entrar na main após aprovação da equipe. db/migrate.sh aplica todo db/migrations/*.sql.
-- Sem FK para pessoas.paciente: cada módulo só acessa o próprio schema. Sem dados nem seed.

CREATE TABLE acesso.credencial (
    id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
    paciente_id   uuid        NOT NULL UNIQUE,
    municipio_id  uuid        NOT NULL,
    senha_hash    text        NOT NULL CHECK (senha_hash LIKE 'scrypt$%'), -- nunca a senha em texto
    criado_em     timestamptz NOT NULL DEFAULT now(),
    atualizado_em timestamptz NOT NULL DEFAULT now()
);

CREATE FUNCTION acesso.definir_atualizado_em() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    NEW.atualizado_em := now();
    RETURN NEW;
END;
$$;

CREATE TRIGGER credencial_atualizado_em
    BEFORE UPDATE ON acesso.credencial
    FOR EACH ROW EXECUTE FUNCTION acesso.definir_atualizado_em();

-- Isolamento por município (mesma regra do V002).
ALTER TABLE acesso.credencial ENABLE ROW LEVEL SECURITY;
ALTER TABLE acesso.credencial FORCE ROW LEVEL SECURITY;
CREATE POLICY credencial_municipio ON acesso.credencial
    USING (municipio_id = NULLIF(current_setting('app.municipio_id', true), '')::uuid)
    WITH CHECK (municipio_id = NULLIF(current_setting('app.municipio_id', true), '')::uuid);
