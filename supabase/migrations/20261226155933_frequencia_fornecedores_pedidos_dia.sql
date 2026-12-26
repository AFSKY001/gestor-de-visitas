alter table public.fornecedores
  add column if not exists frequencia_atendimento text,
  add column if not exists proxima_visita_em date;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'fornecedores_frequencia_atendimento_check'
      and conrelid = 'public.fornecedores'::regclass
  ) then
    alter table public.fornecedores
      add constraint fornecedores_frequencia_atendimento_check
      check (frequencia_atendimento is null or frequencia_atendimento in ('semanal', 'quinzenal', 'mensal'));
  end if;
  if not exists (
    select 1 from pg_constraint
    where conname = 'fornecedores_frequencia_data_check'
      and conrelid = 'public.fornecedores'::regclass
  ) then
    alter table public.fornecedores
      add constraint fornecedores_frequencia_data_check
      check (
        (frequencia_atendimento is null and proxima_visita_em is null)
        or (frequencia_atendimento is not null and proxima_visita_em is not null)
      );
  end if;
end $$;

create table if not exists public.pedidos_dia (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  fornecedor_id uuid references public.fornecedores(id) on delete set null,
  data_pedido date not null default current_date,
  descricao text not null check (length(trim(descricao)) > 0),
  observacao text,
  status text not null default 'pendente'
    check (status in ('pendente', 'em_andamento', 'concluido')),
  concluido_em timestamptz,
  concluido_por uuid references auth.users(id) on delete set null,
  origem_conclusao text not null default 'manual'
    check (origem_conclusao in ('manual', 'pedido_site')),
  criado_em timestamptz not null default now()
);

create index if not exists pedidos_dia_usuario_data_status_idx
  on public.pedidos_dia (user_id, data_pedido, status);
create index if not exists pedidos_dia_fornecedor_data_idx
  on public.pedidos_dia (fornecedor_id, data_pedido);

alter table public.pedidos_dia enable row level security;
revoke all on table public.pedidos_dia from anon, authenticated;
grant select, insert, update, delete on table public.pedidos_dia to authenticated;

drop policy if exists pedidos_dia_select_own on public.pedidos_dia;
create policy pedidos_dia_select_own on public.pedidos_dia
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists pedidos_dia_insert_own on public.pedidos_dia;
create policy pedidos_dia_insert_own on public.pedidos_dia
  for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and (
      fornecedor_id is null
      or exists (
        select 1 from public.fornecedores f
        where f.id = fornecedor_id and f.user_id = (select auth.uid())
      )
    )
  );

drop policy if exists pedidos_dia_update_own on public.pedidos_dia;
create policy pedidos_dia_update_own on public.pedidos_dia
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and (
      fornecedor_id is null
      or exists (
        select 1 from public.fornecedores f
        where f.id = fornecedor_id and f.user_id = (select auth.uid())
      )
    )
  );

drop policy if exists pedidos_dia_delete_own on public.pedidos_dia;
create policy pedidos_dia_delete_own on public.pedidos_dia
  for delete to authenticated
  using ((select auth.uid()) = user_id);
