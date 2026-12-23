-- Rebufo en línea: perfiles, partidas, récords y salas. Se puede ejecutar varias veces.
create table if not exists public.perfiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nombre text not null check (nombre ~ '^[[:alnum:]_ .-]{3,16}$' and nombre = btrim(nombre)),
  creado timestamptz not null default now()
);
create unique index if not exists perfiles_nombre on public.perfiles (lower(nombre));
create table if not exists public.partidas (
  id uuid primary key references public.perfiles(id) on delete cascade,
  datos jsonb not null check (jsonb_typeof(datos) = 'object' and length(datos::text) < 1500000),
  actualizado timestamptz not null default now()
);
create table if not exists public.tiempos (
  id uuid not null references public.perfiles(id) on delete cascade,
  pista text not null check (pista ~ '^[a-z]{3,20}$'),
  tiempo real not null check (tiempo between 20 and 900),
  creado timestamptz not null default now(),
  primary key (id, pista)
);
create index if not exists tiempos_pista on public.tiempos (pista, tiempo);
create table if not exists public.salas (
  codigo text primary key check (codigo ~ '^[A-Z2-9]{5}$'),
  anfitrion uuid not null references public.perfiles(id) on delete cascade,
  pista text not null check (pista ~ '^[a-z]{3,20}$'),
  jugadores int not null check (jugadores between 1 and 6),
  actualizado timestamptz not null default now()
);
create index if not exists salas_actualizado on public.salas (actualizado);

alter table public.perfiles enable row level security;
alter table public.partidas enable row level security;
alter table public.tiempos enable row level security;
alter table public.salas enable row level security;

revoke all on public.perfiles, public.partidas, public.tiempos, public.salas from anon, authenticated;
grant select on public.perfiles, public.tiempos to anon, authenticated;
grant select on public.salas to authenticated;
grant select, insert, update on public.partidas to authenticated;

drop policy if exists perfiles_ver on public.perfiles;
create policy perfiles_ver on public.perfiles for select to anon, authenticated using (true);
drop policy if exists tiempos_ver on public.tiempos;
create policy tiempos_ver on public.tiempos for select to anon, authenticated using (true);
drop policy if exists salas_ver on public.salas;
create policy salas_ver on public.salas for select to authenticated using (actualizado > now() - interval '50 seconds');
drop policy if exists partidas_mia on public.partidas;
create policy partidas_mia on public.partidas for all to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- El perfil nace con la cuenta. Si el nombre no vale o está ocupado, la cuenta no se crea.
create or replace function public.crear_perfil() returns trigger language plpgsql security definer set search_path = '' as $$
begin insert into public.perfiles (id, nombre) values (new.id, btrim(coalesce(new.raw_user_meta_data ->> 'nombre', ''))); return new; end $$;
revoke all on function public.crear_perfil() from public, anon, authenticated;
drop trigger if exists rebufo_perfil on auth.users;
create trigger rebufo_perfil after insert on auth.users for each row execute function public.crear_perfil();

create or replace function public.nombre_libre(n text) returns boolean language sql stable security definer set search_path = '' as $$
  select not exists (select 1 from public.perfiles where lower(nombre) = lower(btrim(n))) $$;
revoke all on function public.nombre_libre(text) from public;
grant execute on function public.nombre_libre(text) to anon, authenticated;

-- Los tiempos solo entran por aquí y solo si mejoran el anterior.
create or replace function public.registrar_tiempo(p text, t real) returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sin sesion'; end if;
  insert into public.tiempos as x (id, pista, tiempo) values (auth.uid(), p, t)
  on conflict (id, pista) do update set tiempo = excluded.tiempo, creado = now() where excluded.tiempo < x.tiempo;
end $$;
revoke all on function public.registrar_tiempo(text, real) from public, anon;
grant execute on function public.registrar_tiempo(text, real) to authenticated;

create or replace function public.anunciar_sala(c text, p text, j int) returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sin sesion'; end if;
  delete from public.salas where actualizado < now() - interval '10 minutes' or (anfitrion = auth.uid() and codigo <> c);
  insert into public.salas as s (codigo, anfitrion, pista, jugadores) values (c, auth.uid(), p, j)
  on conflict (codigo) do update set anfitrion = excluded.anfitrion, pista = excluded.pista, jugadores = excluded.jugadores, actualizado = now()
  where s.anfitrion = auth.uid() or s.actualizado < now() - interval '20 seconds';
end $$;
revoke all on function public.anunciar_sala(text, text, int) from public, anon;
grant execute on function public.anunciar_sala(text, text, int) to authenticated;

-- Canales de sala: solo jugadores con cuenta.
drop policy if exists rebufo_sala_oir on realtime.messages;
create policy rebufo_sala_oir on realtime.messages for select to authenticated using ((select realtime.topic()) ~ '^sala:[A-Z2-9]{5}$' and extension in ('broadcast', 'presence'));
drop policy if exists rebufo_sala_hablar on realtime.messages;
create policy rebufo_sala_hablar on realtime.messages for insert to authenticated with check ((select realtime.topic()) ~ '^sala:[A-Z2-9]{5}$' and extension in ('broadcast', 'presence'));
