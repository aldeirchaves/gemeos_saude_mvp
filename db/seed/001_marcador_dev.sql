-- Seed fictício. Sem pessoas, sem CPF, sem dado de saúde.
CREATE TABLE IF NOT EXISTS public.ambiente (chave text PRIMARY KEY, valor text NOT NULL);
INSERT INTO public.ambiente (chave, valor) VALUES ('seed', 'dados ficticios de desenvolvimento')
ON CONFLICT (chave) DO NOTHING;
