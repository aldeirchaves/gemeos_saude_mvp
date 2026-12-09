-- V001: schemas iniciais, um por módulo da api.
-- Compatível com versão anterior (apenas cria). Sem tabelas de negócio nesta etapa.
-- Cada módulo só acessa o próprio schema (ver CLAUDE.md, seção 2).

CREATE SCHEMA IF NOT EXISTS acesso;
CREATE SCHEMA IF NOT EXISTS pessoas;
CREATE SCHEMA IF NOT EXISTS rede;
CREATE SCHEMA IF NOT EXISTS agenda;
CREATE SCHEMA IF NOT EXISTS clinico;
CREATE SCHEMA IF NOT EXISTS avisos;
CREATE SCHEMA IF NOT EXISTS auditoria;
CREATE SCHEMA IF NOT EXISTS indicadores;
