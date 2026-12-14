create table public.policiais (
  id uuid primary key default gen_random_uuid(),
  nome_completo text not null check (length(trim(nome_completo)) > 0),
  nome_guerra text not null check (length(trim(nome_guerra)) > 0),
  posto_graduacao text not null check (length(trim(posto_graduacao)) > 0),
  matricula text not null check (length(trim(matricula)) > 0),
  sexo char(1) not null check (sexo in ('F', 'M')),
  telefone text,
  ativo boolean not null default true,
  created_at timestamptz not null default now(),
  constraint policiais_matricula_unica unique (matricula)
);

create index policiais_ativo_idx on public.policiais (ativo);

alter table public.policiais enable row level security;

create policy "Usuarios autenticados podem ver policiais"
  on public.policiais for select
  to authenticated
  using (true);

create policy "Usuarios autenticados podem cadastrar policiais"
  on public.policiais for insert
  to authenticated
  with check (true);

create policy "Usuarios autenticados podem editar policiais"
  on public.policiais for update
  to authenticated
  using (true)
  with check (true);

revoke delete, truncate on public.policiais from anon, authenticated;
