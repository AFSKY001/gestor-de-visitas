-- Optional, explicit relationships between orders, visits and deliveries.
-- Existing records intentionally remain unlinked; no backfill or heuristic matching.

alter table public.interacoes
  add constraint interacoes_id_user_fornecedor_key
  unique (id, user_id, fornecedor_id);

alter table public.pedidos_dia
  add column interacao_id uuid,
  add constraint pedidos_dia_id_user_fornecedor_key
    unique (id, user_id, fornecedor_id),
  add constraint pedidos_dia_interacao_fornecedor_check
    check (interacao_id is null or fornecedor_id is not null),
  add constraint pedidos_dia_interacao_id_user_fornecedor_fkey
    foreign key (interacao_id, user_id, fornecedor_id)
    references public.interacoes (id, user_id, fornecedor_id)
    on delete restrict;

alter table public.entregas
  add column pedido_dia_id uuid,
  add constraint entregas_pedido_dia_id_user_fornecedor_fkey
    foreign key (pedido_dia_id, user_id, fornecedor_id)
    references public.pedidos_dia (id, user_id, fornecedor_id)
    on delete restrict;

create index pedidos_dia_interacao_id_idx
  on public.pedidos_dia (interacao_id)
  where interacao_id is not null;

create index entregas_pedido_dia_id_idx
  on public.entregas (pedido_dia_id)
  where pedido_dia_id is not null;
