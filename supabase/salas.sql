-- Salas del Monopoly "Nuestro 2026". Aplicado en el proyecto Supabase de FJ (ref eoepdjbfswltawwcpqtb).
create table if not exists public.salas (
  code text primary key check (code ~ '^[A-Z]{6}$'),
  state jsonb not null,
  version int not null default 1,
  creada timestamptz not null default now(),
  actualizada timestamptz not null default now()
);

alter table public.salas enable row level security;

-- cualquiera con el código puede leer su sala (los códigos son aleatorios)
drop policy if exists "leer salas" on public.salas;
create policy "leer salas" on public.salas for select to anon, authenticated using (true);
-- no hay políticas de insert/update: solo se escribe a través de estas funciones

create or replace function public.crear_sala(p_code text, p_state jsonb)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if octet_length(p_state::text) > 200000 then raise exception 'estado demasiado grande'; end if;
  insert into salas(code, state) values (p_code, p_state) on conflict (code) do nothing;
  return found;
end $$;

-- guarda solo si nadie ha guardado antes (control de versión optimista)
create or replace function public.guardar_sala(p_code text, p_version int, p_state jsonb)
returns int language plpgsql security definer set search_path = public as $$
declare v int;
begin
  if octet_length(p_state::text) > 200000 then raise exception 'estado demasiado grande'; end if;
  update salas set state = p_state, version = version + 1, actualizada = now()
   where code = p_code and version = p_version
  returning version into v;
  return v;
end $$;

revoke all on function public.crear_sala(text, jsonb) from public;
revoke all on function public.guardar_sala(text, int, jsonb) from public;
grant execute on function public.crear_sala(text, jsonb) to anon, authenticated;
grant execute on function public.guardar_sala(text, int, jsonb) to anon, authenticated;

-- jugadores de cada sala (se rellena solo a partir del estado de la partida)
create table if not exists public.jugadores (
  code text not null references public.salas(code) on delete cascade,
  id text not null,
  nombre text not null,
  ficha text not null,
  orden int not null,
  primary key (code, id),
  unique (code, ficha)
);
alter table public.jugadores enable row level security;
drop policy if exists "leer jugadores" on public.jugadores;
create policy "leer jugadores" on public.jugadores for select to anon, authenticated using (true);

create or replace function public.sincronizar_jugadores()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  delete from jugadores where code = new.code;
  insert into jugadores(code, id, nombre, ficha, orden)
    select new.code, j->>'id', j->>'nombre', j->>'ficha', (o - 1)::int
    from jsonb_array_elements(new.state->'j') with ordinality as t(j, o);
  return new;
end $$;
drop trigger if exists salas_jugadores on public.salas;
create trigger salas_jugadores after insert or update of state on public.salas
  for each row execute function public.sincronizar_jugadores();
revoke all on function public.sincronizar_jugadores() from public, anon, authenticated;

-- tiempo real
do $$ begin
  alter publication supabase_realtime add table public.salas;
exception when duplicate_object then null; end $$;
