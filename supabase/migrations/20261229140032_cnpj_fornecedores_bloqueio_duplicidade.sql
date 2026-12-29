-- CNPJ opcional no cadastro de fornecedores.
-- Aceita CNPJ numérico legado e alfanumérico (14 posições).
-- A unicidade é por usuário, pois cada conta mantém seu próprio cadastro.

alter table public.fornecedores
  add column cnpj text;

alter table public.fornecedores
  add constraint fornecedores_cnpj_formato_check
  check (cnpj is null or cnpj ~ '^[A-Z0-9]{12}[0-9]{2}$');

create unique index fornecedores_user_cnpj_unique
  on public.fornecedores (user_id, cnpj)
  where cnpj is not null;
