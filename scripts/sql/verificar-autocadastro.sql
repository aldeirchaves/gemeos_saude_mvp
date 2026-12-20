-- Verificacao SOMENTE LEITURA do autocadastro (usada por: scripts\docker.bat verificar-banco).
-- Mostra apenas contagens, tamanhos e formatos. Nunca imprime CPF, hash, cifra, senha, nome ou contato.
-- Texto em ASCII de proposito (a saida passa pelo console do Windows).

\echo '== Migrations aplicadas'
SELECT versao FROM public.schema_migrations ORDER BY versao;

\echo '== Tabelas do autocadastro e RLS'
SELECT n.nspname || '.' || c.relname AS tabela,
       c.relrowsecurity AS rls_ligada,
       c.relforcerowsecurity AS rls_forcada
FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE c.relkind = 'r'
  AND n.nspname || '.' || c.relname IN
      ('pessoas.paciente', 'pessoas.consentimento_lgpd', 'auditoria.acesso_dado', 'acesso.credencial')
ORDER BY 1;

\echo '== Pacientes (CPF)'
SELECT count(*) AS pacientes,
       count(cpf_cifrado) AS com_cpf_cifrado,
       count(cpf_hash) AS com_cpf_hash,
       count(DISTINCT cpf_hash) AS hashes_distintos,
       min(octet_length(cpf_hash)) AS hash_min_bytes,
       max(octet_length(cpf_hash)) AS hash_max_bytes,
       min(octet_length(cpf_cifrado)) AS cifra_min_bytes,
       max(octet_length(cpf_cifrado)) AS cifra_max_bytes,
       count(*) FILTER (WHERE encode(cpf_cifrado, 'escape') ~ '[0-9]{11}') AS cpf_legivel_na_cifra,
       count(*) FILTER (WHERE cpf_chave_versao IS NULL) AS sem_versao_de_chave
FROM pessoas.paciente;

\echo '== Credenciais (senha)'
SELECT count(*) AS credenciais,
       count(DISTINCT paciente_id) AS pacientes_distintos,
       count(*) FILTER (WHERE senha_hash ~ '^scrypt\$32768\$8\$3\$') AS formato_scrypt_esperado,
       count(*) FILTER (WHERE senha_hash ILIKE '%senha-ficticia%') AS senha_em_texto
FROM acesso.credencial;

\echo '== Consentimentos LGPD'
SELECT acao, termo_versao, finalidade, count(*) AS registros,
       count(*) FILTER (WHERE registrado_em IS NULL) AS sem_data
FROM pessoas.consentimento_lgpd GROUP BY 1, 2, 3 ORDER BY 1, 2, 3;

\echo '== Integridade'
SELECT (SELECT count(*) FROM pessoas.paciente p
        WHERE NOT EXISTS (SELECT 1 FROM acesso.credencial c WHERE c.paciente_id = p.id)) AS pacientes_sem_credencial,
       (SELECT count(*) FROM pessoas.paciente p
        WHERE NOT EXISTS (SELECT 1 FROM pessoas.consentimento_lgpd l WHERE l.paciente_id = p.id AND l.acao = 'aceite')) AS pacientes_sem_aceite,
       (SELECT count(DISTINCT municipio_id) FROM pessoas.paciente) AS municipios_em_uso;

\echo '== Ids internos dos pacientes (UUID; sem dado pessoal; use no .env do perfil em desenvolvimento)'
SELECT id AS paciente_id, municipio_id FROM pessoas.paciente ORDER BY criado_em LIMIT 5;

\echo '== Perfil: contatos e auditoria de acesso (somente contagens)'
SELECT count(*) AS pacientes,
       count(telefone) AS com_telefone,
       count(*) FILTER (WHERE telefone IS NOT NULL AND telefone !~ '^[0-9]{10,11}$') AS telefone_fora_do_formato,
       count(email) AS com_email,
       count(*) FILTER (WHERE telefone IS NULL AND email IS NULL) AS sem_nenhum_contato,
       count(*) FILTER (WHERE atualizado_em > criado_em) AS ja_editados
FROM pessoas.paciente;

SELECT acao, resultado, count(*) AS registros,
       count(DISTINCT paciente_id) AS pacientes,
       count(*) FILTER (WHERE finalidade IS NOT NULL) AS com_finalidade
FROM auditoria.acesso_dado GROUP BY 1, 2 ORDER BY 1, 2;
