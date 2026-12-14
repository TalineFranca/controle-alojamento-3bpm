create table public.estadias (
  id uuid primary key default gen_random_uuid(),
  policial_id uuid not null references public.policiais (id) on delete restrict,
  alojamento text not null check (alojamento in ('FEMININO', 'MASCULINO')),
  leito text,
  data_entrada timestamptz not null default now(),
  data_saida timestamptz,
  observacao text,
  registrado_por uuid not null default auth.uid() references auth.users (id) on delete restrict,
  saida_registrada_por uuid references auth.users (id) on delete restrict,
  created_at timestamptz not null default now(),
  constraint estadias_saida_apos_entrada check (data_saida is null or data_saida >= data_entrada)
);

create unique index estadias_uma_aberta_por_policial
  on public.estadias (policial_id)
  where data_saida is null;

create index estadias_abertas_por_alojamento_idx
  on public.estadias (alojamento)
  where data_saida is null;

create index estadias_policial_idx on public.estadias (policial_id);
create index estadias_data_entrada_idx on public.estadias (data_entrada desc);

create or replace function public.valida_estadia()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_sexo char(1);
  v_ativo boolean;
begin
  if tg_op = 'UPDATE' then
    if new.policial_id <> old.policial_id then
      raise exception 'Não é permitido trocar o policial de uma estadia.';
    end if;
    if new.registrado_por <> old.registrado_por then
      raise exception 'Não é permitido alterar quem registrou a entrada.';
    end if;
    if old.data_saida is not null and new.data_saida is distinct from old.data_saida then
      raise exception 'A saída desta estadia já foi registrada.';
    end if;
  end if;

  select sexo, ativo into v_sexo, v_ativo
  from public.policiais
  where id = new.policial_id;

  if not found then
    raise exception 'Policial não encontrado.';
  end if;

  if tg_op = 'INSERT' and not v_ativo then
    raise exception 'Policial desativado não pode dar entrada no alojamento.';
  end if;

  if (v_sexo = 'F' and new.alojamento <> 'FEMININO')
     or (v_sexo = 'M' and new.alojamento <> 'MASCULINO') then
    raise exception 'O alojamento não corresponde ao sexo do policial.';
  end if;

  if new.data_saida is not null and (tg_op = 'INSERT' or old.data_saida is null) then
    new.saida_registrada_por := coalesce(auth.uid(), new.saida_registrada_por);
  end if;

  new.leito := nullif(trim(new.leito), '');
  new.observacao := nullif(trim(new.observacao), '');

  return new;
end;
$$;

create trigger valida_estadia
  before insert or update on public.estadias
  for each row execute function public.valida_estadia();

create or replace function public.valida_alteracao_policial()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if exists (
    select 1 from public.estadias
    where policial_id = new.id and data_saida is null
  ) then
    if old.ativo and not new.ativo then
      raise exception 'Registre a saída do policial antes de desativá-lo.';
    end if;
    if new.sexo <> old.sexo then
      raise exception 'Registre a saída do policial antes de alterar o sexo.';
    end if;
  end if;

  return new;
end;
$$;

create trigger valida_alteracao_policial
  before update on public.policiais
  for each row execute function public.valida_alteracao_policial();

alter table public.estadias enable row level security;

create policy "Usuarios autenticados podem ver estadias"
  on public.estadias for select
  to authenticated
  using (true);

create policy "Usuarios autenticados podem registrar entradas"
  on public.estadias for insert
  to authenticated
  with check (registrado_por = (select auth.uid()));

create policy "Usuarios autenticados podem atualizar estadias"
  on public.estadias for update
  to authenticated
  using (true)
  with check (true);

revoke delete, truncate on public.estadias from anon, authenticated;
