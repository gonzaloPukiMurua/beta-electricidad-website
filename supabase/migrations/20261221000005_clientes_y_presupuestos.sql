-- ============================================================================
-- F1 · Piloto con electricistas: clientes con login, precios y presupuestos
-- ----------------------------------------------------------------------------
-- Adelanta la opción C de D-008 (precio con login). El interruptor público
-- `config_web.mostrar_precios` sigue apagado: solo los clientes aprobados ven
-- precios, y solo a través de `precios_web()`.
--
-- * invitados_web:   emails que entran ya aprobados (los carga el admin).
-- * clientes_web:    perfil de cada usuario logueado y su estado.
-- * presupuestos_web: presupuestos cerrados desde la web, con el precio de
--   cada renglón calculado en la base (nunca el que manda el navegador).
--
-- Datos personales del lado servidor (cambia la regla T2): nombre, email,
-- WhatsApp, localidad y, opcionales, CUIT y matrícula. RLS: cada cliente ve
-- solo lo suyo; los admins ven todo. Nunca se expone precio_venta, costo ni
-- listas: los precios salen ya calculados con factor_precio y redondeo.
--
-- Idempotente: se puede correr más de una vez.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Invitados
-- ---------------------------------------------------------------------------
create table if not exists public.invitados_web (
  email      text primary key check (email = lower(trim(email))),
  nota       text,
  creado_en  timestamptz not null default now()
);

alter table public.invitados_web enable row level security;
revoke all on table public.invitados_web from anon;
grant select, insert, update, delete on table public.invitados_web to authenticated;

drop policy if exists "admins gestionan invitados" on public.invitados_web;
create policy "admins gestionan invitados" on public.invitados_web
  for all to authenticated
  using ((select public.es_admin()))
  with check ((select public.es_admin()));

-- ---------------------------------------------------------------------------
-- Clientes
-- ---------------------------------------------------------------------------
create table if not exists public.clientes_web (
  user_id         uuid primary key references auth.users (id) on delete cascade,
  email           text not null,
  nombre          text not null check (length(trim(nombre)) between 2 and 80),
  whatsapp        text not null check (length(regexp_replace(whatsapp, '\D', '', 'g')) between 8 and 15),
  localidad       text not null check (length(trim(localidad)) between 2 and 60),
  cuit            text check (cuit is null or length(cuit) <= 20),
  matricula       text check (matricula is null or length(matricula) <= 40),
  estado          text not null default 'pendiente'
                    check (estado in ('pendiente', 'aprobado', 'rechazado')),
  creado_en       timestamptz not null default now(),
  actualizado_en  timestamptz not null default now()
);

drop trigger if exists trg_clientes_web_actualizado on public.clientes_web;
create trigger trg_clientes_web_actualizado
  before update on public.clientes_web
  for each row execute function public.set_actualizado_en_cw();

alter table public.clientes_web enable row level security;
revoke all on table public.clientes_web from anon;
-- Los clientes no escriben directo: lo hacen con registrar_cliente().
grant select, update on table public.clientes_web to authenticated;

drop policy if exists "cliente ve su perfil" on public.clientes_web;
create policy "cliente ve su perfil" on public.clientes_web
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.es_admin()));

drop policy if exists "admins editan clientes" on public.clientes_web;
create policy "admins editan clientes" on public.clientes_web
  for update to authenticated
  using ((select public.es_admin()))
  with check ((select public.es_admin()));

-- Alta o edición del propio perfil. El estado lo decide la base: aprobado si
-- el email está invitado, si no, pendiente; al editar se conserva.
create or replace function public.registrar_cliente(
  p_nombre text, p_whatsapp text, p_localidad text,
  p_cuit text default null, p_matricula text default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid   uuid := auth.uid();
  v_email text := lower(trim(auth.jwt() ->> 'email'));
  v_estado text;
begin
  if v_uid is null or v_email is null or v_email = '' then
    raise exception 'Sin sesión';
  end if;

  insert into public.clientes_web as c (user_id, email, nombre, whatsapp, localidad, cuit, matricula, estado)
  values (
    v_uid, v_email, trim(p_nombre), trim(p_whatsapp), trim(p_localidad),
    nullif(trim(p_cuit), ''), nullif(trim(p_matricula), ''),
    case when exists (select 1 from public.invitados_web i where i.email = v_email)
         then 'aprobado' else 'pendiente' end
  )
  on conflict (user_id) do update
    set nombre = excluded.nombre, whatsapp = excluded.whatsapp, localidad = excluded.localidad,
        cuit = excluded.cuit, matricula = excluded.matricula, email = excluded.email,
        -- un invitado que se registró antes de la invitación pasa a aprobado; nunca baja
        estado = case when c.estado = 'pendiente' and exists
                        (select 1 from public.invitados_web i where i.email = v_email)
                      then 'aprobado' else c.estado end
  returning estado into v_estado;

  return v_estado;
end;
$$;

revoke all on function public.registrar_cliente(text, text, text, text, text) from public, anon;
grant execute on function public.registrar_cliente(text, text, text, text, text) to authenticated;

create or replace function public.es_cliente_aprobado()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.clientes_web c
                 where c.user_id = auth.uid() and c.estado = 'aprobado')
         or public.es_admin();
$$;

revoke all on function public.es_cliente_aprobado() from public, anon;
grant execute on function public.es_cliente_aprobado() to authenticated;

-- ---------------------------------------------------------------------------
-- Precios para clientes aprobados
-- ---------------------------------------------------------------------------
-- Mismo cálculo que la vista pública (factor_precio y redondeo de config_web),
-- sin depender de mostrar_precios. A cualquier otro usuario no le devuelve nada.
create or replace function public.precios_web()
returns table (codigo integer, precio numeric)
language sql
stable
security definer
set search_path = ''
as $$
  select p.codigo,
         round(p.precio_venta * cfg.factor_precio / cfg.redondeo_precio) * cfg.redondeo_precio
  from public.catalogo_web c
  join public.productos p on p.codigo = c.codigo
  cross join public.config_web cfg
  where c.publicado and p.activo and p.precio_venta > 0
    and public.es_cliente_aprobado();
$$;

revoke all on function public.precios_web() from public, anon;
grant execute on function public.precios_web() to authenticated;

-- ---------------------------------------------------------------------------
-- Presupuestos
-- ---------------------------------------------------------------------------
create table if not exists public.presupuestos_web (
  id              bigint generated by default as identity (start with 1001) primary key,
  user_id         uuid not null references auth.users (id) on delete cascade,
  -- [{codigo, nombre, cant, bulto, bulto_cantidad, unidad, cant_erp, precio, subtotal}]
  items           jsonb not null check (jsonb_typeof(items) = 'array'),
  total           numeric(14, 2),
  notas           text check (notas is null or length(notas) <= 500),
  estado          text not null default 'enviado'
                    check (estado in ('enviado', 'respondido', 'vendido', 'perdido')),
  nota_interna    text,
  creado_en       timestamptz not null default now(),
  actualizado_en  timestamptz not null default now()
);

create index if not exists idx_presupuestos_web_user on public.presupuestos_web (user_id, creado_en desc);
create index if not exists idx_presupuestos_web_estado on public.presupuestos_web (estado, creado_en desc);

drop trigger if exists trg_presupuestos_web_actualizado on public.presupuestos_web;
create trigger trg_presupuestos_web_actualizado
  before update on public.presupuestos_web
  for each row execute function public.set_actualizado_en_cw();

alter table public.presupuestos_web enable row level security;
revoke all on table public.presupuestos_web from anon;
grant select, update on table public.presupuestos_web to authenticated;

drop policy if exists "cliente ve sus presupuestos" on public.presupuestos_web;
create policy "cliente ve sus presupuestos" on public.presupuestos_web
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.es_admin()));

drop policy if exists "admins editan presupuestos" on public.presupuestos_web;
create policy "admins editan presupuestos" on public.presupuestos_web
  for update to authenticated
  using ((select public.es_admin()))
  with check ((select public.es_admin()));

-- Cierra un presupuesto. Recibe solo códigos y cantidades (en bultos si el
-- producto tiene bulto); nombre, bulto y precio los pone la base.
-- p_items: [{"codigo": 123, "cant": 2}, ...]
create or replace function public.cerrar_presupuesto(p_items jsonb, p_notas text default null)
returns public.presupuestos_web
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid   uuid := auth.uid();
  v_items jsonb;
  v_total numeric;
  v_n     integer;
  v_fila  public.presupuestos_web;
begin
  if v_uid is null or not public.es_cliente_aprobado() then
    raise exception 'Cliente no aprobado';
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0
     or jsonb_array_length(p_items) > 100 then
    raise exception 'La lista tiene que tener entre 1 y 100 productos';
  end if;

  with pedido as (
    select (e ->> 'codigo')::integer as codigo,
           least(greatest(floor((e ->> 'cant')::numeric), 1), 9999)::integer as cant,
           ord
    from jsonb_array_elements(p_items) with ordinality as t(e, ord)
  ),
  lineas as (
    select pe.ord, pe.codigo, pe.cant,
           coalesce(nullif(trim(c.nombre_web), ''), p.nombre) as nombre,
           c.venta_bulto, c.venta_cantidad, coalesce(c.venta_unidad, 'u') as unidad,
           pe.cant * coalesce(c.venta_cantidad, 1) as cant_erp,
           case when p.precio_venta > 0
                then round(p.precio_venta * cfg.factor_precio / cfg.redondeo_precio) * cfg.redondeo_precio
           end as precio
    from pedido pe
    join public.catalogo_web c on c.codigo = pe.codigo and c.publicado
    join public.productos p on p.codigo = pe.codigo and p.activo
    cross join public.config_web cfg
  )
  select jsonb_agg(jsonb_build_object(
           'codigo', codigo, 'nombre', nombre, 'cant', cant,
           'bulto', venta_bulto, 'bulto_cantidad', venta_cantidad, 'unidad', unidad,
           'cant_erp', cant_erp, 'precio', precio, 'subtotal', precio * cant_erp
         ) order by ord),
         -- total solo si todos los renglones tienen precio
         case when bool_and(precio is not null) then sum(precio * cant_erp) end,
         count(*)
    into v_items, v_total, v_n
  from lineas;

  if coalesce(v_n, 0) = 0 then
    raise exception 'Ningún producto de la lista está publicado';
  end if;

  insert into public.presupuestos_web (user_id, items, total, notas)
  values (v_uid, v_items, v_total, nullif(left(trim(p_notas), 500), ''))
  returning * into v_fila;

  return v_fila;
end;
$$;

revoke all on function public.cerrar_presupuesto(jsonb, text) from public, anon;
grant execute on function public.cerrar_presupuesto(jsonb, text) to authenticated;
