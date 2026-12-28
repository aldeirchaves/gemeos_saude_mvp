-- Sessões e recuperação: apenas hashes de tokens; nenhuma senha/código em texto.
CREATE TABLE acesso.sessao (
  token_hash text PRIMARY KEY,
  paciente_id uuid NOT NULL REFERENCES acesso.credencial(paciente_id),
  municipio_id uuid NOT NULL,
  expira_em timestamptz NOT NULL
);
CREATE TABLE acesso.recuperacao (
  token_hash text PRIMARY KEY,
  paciente_id uuid NOT NULL UNIQUE REFERENCES acesso.credencial(paciente_id),
  municipio_id uuid NOT NULL,
  expira_em timestamptz NOT NULL
);
CREATE INDEX sessao_paciente ON acesso.sessao(paciente_id);
ALTER TABLE acesso.sessao ENABLE ROW LEVEL SECURITY;
ALTER TABLE acesso.sessao FORCE ROW LEVEL SECURITY;
CREATE POLICY sessao_municipio ON acesso.sessao
 USING (municipio_id = NULLIF(current_setting('app.municipio_id', true), '')::uuid)
 WITH CHECK (municipio_id = NULLIF(current_setting('app.municipio_id', true), '')::uuid);
ALTER TABLE acesso.recuperacao ENABLE ROW LEVEL SECURITY;
ALTER TABLE acesso.recuperacao FORCE ROW LEVEL SECURITY;
CREATE POLICY recuperacao_municipio ON acesso.recuperacao
 USING (municipio_id = NULLIF(current_setting('app.municipio_id', true), '')::uuid)
 WITH CHECK (municipio_id = NULLIF(current_setting('app.municipio_id', true), '')::uuid);
