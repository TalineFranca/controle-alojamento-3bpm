create table public.usuarios (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  nome text,
  created_at timestamptz not null default now()
);

create or replace function public.sincroniza_usuario()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.usuarios (id, email, nome)
  values (new.id, new.email, nullif(trim(new.raw_user_meta_data ->> 'nome'), ''))
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

create trigger ao_criar_usuario
  after insert on auth.users
  for each row execute function public.sincroniza_usuario();

create trigger ao_alterar_email_usuario
  after update of email on auth.users
  for each row execute function public.sincroniza_usuario();

insert into public.usuarios (id, email, nome)
select id, email, nullif(trim(raw_user_meta_data ->> 'nome'), '')
from auth.users
on conflict (id) do nothing;

alter table public.usuarios enable row level security;

create policy "Usuarios autenticados podem ver usuarios"
  on public.usuarios for select
  to authenticated
  using (true);

revoke insert, update, delete, truncate on public.usuarios from anon, authenticated;
