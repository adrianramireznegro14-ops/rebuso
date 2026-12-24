-- Rebufo 1.5: administración. El rol se da por id de cuenta y solo desde fuera del juego (npm run conectar admin <id>).
-- Ninguna de estas tablas se puede leer ni escribir desde el navegador: todo pasa por funciones que comprueban el rol.
create table if not exists public.administradores (
  id uuid primary key references auth.users(id) on delete cascade,
  creado timestamptz not null default now()
);
-- Cola de cambios y, a la vez, registro de lo que hizo el administrador. Cada partida recuerda el último que aplicó.
create table if not exists public.cambios (
  id bigint generated always as identity primary key,
  jugador uuid references public.perfiles(id) on delete set null,
  nombre text not null,
  autor uuid references auth.users(id) on delete set null,
  tipo text not null check (tipo in ('dinero', 'auto', 'mejoras', 'estilo', 'personaje', 'prenda', 'trofeo', 'medalla', 'record')),
  datos jsonb not null check (jsonb_typeof(datos) = 'object' and length(datos::text) < 500),
  creado timestamptz not null default now(),
  aplicado timestamptz
);
create index if not exists cambios_jugador on public.cambios (jugador, id);
alter table public.administradores enable row level security;
alter table public.cambios enable row level security;
revoke all on public.administradores, public.cambios from public, anon, authenticated;

create or replace function public.soy_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.administradores where id = auth.uid()) $$;

-- Lo que cada jugador puede pedir: solo sus propios cambios pendientes.
create or replace function public.mis_cambios(desde bigint) returns table (id bigint, tipo text, datos jsonb) language sql stable security definer set search_path = '' as $$
  select c.id, c.tipo, c.datos from public.cambios c where c.jugador = auth.uid() and c.id > coalesce(desde, 0) order by c.id limit 500 $$;
create or replace function public.confirmar_cambios(hasta bigint) returns void language sql security definer set search_path = '' as $$
  update public.cambios set aplicado = now() where jugador = auth.uid() and id <= hasta and aplicado is null $$;

create or replace function public.exigir_admin() returns void language plpgsql stable security definer set search_path = '' as $$
begin if not public.soy_admin() then raise exception 'solo administradores' using errcode = '42501'; end if; end $$;

-- Un número de una partida que escribe el navegador del jugador: puede venir cualquier cosa.
create or replace function public.numero(j jsonb) returns numeric language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(j) = 'number' then (j #>> '{}')::numeric else 0 end $$;

create or replace function public.admin_jugadores(busca text default '', pagina int default 0) returns table (id uuid, nombre text, correo text, creado timestamptz, visto timestamptz, dinero numeric, autos int, carreras numeric, victorias numeric, pendientes int, admin boolean, total bigint)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.exigir_admin();
  return query select p.id, p.nombre, u.email::text, p.creado, greatest(u.last_sign_in_at, d.actualizado), public.numero(d.datos -> 'creditos'),
    case when jsonb_typeof(d.datos -> 'autos') = 'object' then (select count(*)::int from jsonb_object_keys(d.datos -> 'autos')) else 0 end,
    public.numero(d.datos -> 'est' -> 'carreras'), public.numero(d.datos -> 'est' -> 'victorias'),
    (select count(*)::int from public.cambios c where c.jugador = p.id and c.aplicado is null), exists (select 1 from public.administradores a where a.id = p.id), count(*) over ()
  from public.perfiles p join auth.users u on u.id = p.id left join public.partidas d on d.id = p.id
  where coalesce(busca, '') = '' or strpos(lower(p.nombre), lower(btrim(busca))) > 0 or strpos(lower(u.email), lower(btrim(busca))) > 0
  order by greatest(u.last_sign_in_at, d.actualizado) desc nulls last, p.nombre limit 50 offset greatest(0, coalesce(pagina, 0)) * 50;
end $$;

create or replace function public.admin_jugador(quien uuid) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.exigir_admin();
  return (select jsonb_build_object('id', p.id, 'nombre', p.nombre, 'correo', u.email, 'creado', p.creado, 'guardado', d.actualizado, 'datos', d.datos - 'fantasmas',
    'tiempos', (select coalesce(jsonb_object_agg(t.pista, t.tiempo), '{}') from public.tiempos t where t.id = p.id),
    'cambios', (select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'tipo', c.tipo, 'datos', c.datos, 'creado', c.creado, 'aplicado', c.aplicado) order by c.id desc), '[]') from (select * from public.cambios where jugador = p.id order by id desc limit 200) c))
  from public.perfiles p join auth.users u on u.id = p.id left join public.partidas d on d.id = p.id where p.id = quien);
end $$;

create or replace function public.admin_cambiar(quien uuid, que text, con jsonb) returns bigint language plpgsql security definer set search_path = '' as $$
declare n bigint; nom text;
begin
  perform public.exigir_admin();
  select nombre into nom from public.perfiles where id = quien; if nom is null then raise exception 'ese jugador no existe'; end if;
  if que = 'dinero' and (jsonb_typeof(con -> 'n') is distinct from 'number' or abs((con ->> 'n')::numeric) > 1000000000) then raise exception 'cantidad no válida'; end if;
  perform pg_advisory_xact_lock(hashtext('cambios:' || quien)); -- los números de orden de un jugador se ven siempre en orden
  insert into public.cambios (jugador, nombre, autor, tipo, datos) values (quien, nom, auth.uid(), que, con) returning id into n;
  if que = 'record' then delete from public.tiempos where id = quien and pista = con ->> 'tabla'; end if;
  return n;
end $$;

create or replace function public.admin_resumen() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.exigir_admin();
  return jsonb_build_object('jugadores', (select count(*) from public.perfiles), 'hoy', (select count(*) from public.partidas where actualizado > now() - interval '24 hours'),
    'dinero', (select coalesce(sum(public.numero(datos -> 'creditos')), 0) from public.partidas), 'carreras', (select coalesce(sum(public.numero(datos -> 'est' -> 'carreras')), 0) from public.partidas),
    'salas', (select count(*) from public.salas where actualizado > now() - interval '50 seconds'), 'records', (select count(*) from public.tiempos),
    'cambios', (select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'nombre', c.nombre, 'tipo', c.tipo, 'datos', c.datos, 'creado', c.creado, 'aplicado', c.aplicado) order by c.id desc), '[]') from (select * from public.cambios order by id desc limit 40) c));
end $$;

revoke all on function public.soy_admin(), public.mis_cambios(bigint), public.confirmar_cambios(bigint), public.exigir_admin(), public.numero(jsonb), public.admin_jugadores(text, int), public.admin_jugador(uuid), public.admin_cambiar(uuid, text, jsonb), public.admin_resumen() from public, anon, authenticated;
grant execute on function public.soy_admin(), public.mis_cambios(bigint), public.confirmar_cambios(bigint), public.admin_jugadores(text, int), public.admin_jugador(uuid), public.admin_cambiar(uuid, text, jsonb), public.admin_resumen() to authenticated;
