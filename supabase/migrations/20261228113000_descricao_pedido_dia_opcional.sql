alter table public.pedidos_dia alter column descricao drop not null;
alter table public.pedidos_dia drop constraint if exists pedidos_dia_descricao_check;
