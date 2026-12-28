alter table public.pedidos_dia
  add column if not exists canal_pedido text,
  add column if not exists iniciado_em timestamptz;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'pedidos_dia_canal_pedido_check'
      and conrelid = 'public.pedidos_dia'::regclass
  ) then
    alter table public.pedidos_dia
      add constraint pedidos_dia_canal_pedido_check
      check (canal_pedido is null or canal_pedido in ('whatsapp', 'ligacao', 'presencial', 'site', 'outro'));
  end if;
end $$;

create index if not exists pedidos_dia_usuario_concluido_idx
  on public.pedidos_dia (user_id, concluido_em)
  where status = 'concluido';
