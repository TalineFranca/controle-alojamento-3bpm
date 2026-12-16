alter table public.policiais
  add column circulo text check (circulo in ('PRACA', 'OFICIAL'));

update public.policiais set circulo = 'PRACA' where sexo = 'M' and circulo is null;

alter table public.policiais
  add constraint policiais_circulo_masculino check (sexo <> 'M' or circulo is not null);

create or replace function public.alojamento_do_policial(p_sexo text, p_circulo text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when p_sexo = 'F' then 'FEMININO'
    when p_sexo = 'M' and p_circulo = 'OFICIAL' then 'MASCULINO_OFICIAIS'
    when p_sexo = 'M' then 'MASCULINO_PRACAS'
  end
$$;

alter table public.estadias drop constraint estadias_alojamento_check;

create or replace function public.valida_estadia()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_sexo char(1);
  v_circulo text;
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
    if old.data_saida is not null and new.previsao_saida is distinct from old.previsao_saida then
      raise exception 'Não é possível alterar a previsão de uma estadia encerrada.';
    end if;
    if old.previsao_saida is not null and new.previsao_saida is null then
      raise exception 'Informe a previsão de saída.';
    end if;
  end if;

  if tg_op = 'INSERT' and new.previsao_saida is null then
    raise exception 'Informe a previsão de saída.';
  end if;

  if new.previsao_saida is not null
     and new.previsao_saida < (new.data_entrada at time zone 'America/Sao_Paulo')::date then
    raise exception 'A previsão de saída não pode ser anterior à entrada.';
  end if;

  select sexo, circulo, ativo into v_sexo, v_circulo, v_ativo
  from public.policiais
  where id = new.policial_id;

  if not found then
    raise exception 'Policial não encontrado.';
  end if;

  if tg_op = 'INSERT' and not v_ativo then
    raise exception 'Policial desativado não pode dar entrada no alojamento.';
  end if;

  if (tg_op = 'INSERT' or new.alojamento is distinct from old.alojamento)
     and new.alojamento is distinct from public.alojamento_do_policial(v_sexo, v_circulo) then
    raise exception 'O alojamento não corresponde ao cadastro do policial.';
  end if;

  if new.data_saida is not null and (tg_op = 'INSERT' or old.data_saida is null) then
    new.saida_registrada_por := coalesce(auth.uid(), new.saida_registrada_por);
  end if;

  new.leito := nullif(trim(new.leito), '');
  new.observacao := nullif(trim(new.observacao), '');

  return new;
end;
$$;

update public.estadias set alojamento = 'MASCULINO_PRACAS' where alojamento = 'MASCULINO';

alter table public.estadias
  add constraint estadias_alojamento_check
  check (alojamento in ('FEMININO', 'MASCULINO_PRACAS', 'MASCULINO_OFICIAIS'));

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
    if new.circulo is distinct from old.circulo then
      raise exception 'Registre a saída do policial antes de alterar se é praça ou oficial.';
    end if;
  end if;

  return new;
end;
$$;

create or replace function public.normaliza_policial()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.sexo = 'F' then
    new.circulo := null;
  end if;
  return new;
end;
$$;

create trigger normaliza_policial
  before insert or update on public.policiais
  for each row execute function public.normaliza_policial();

drop function public.registrar_entrada_com_novo_policial(text, text, text, text, timestamptz, date, text);

create function public.registrar_entrada_com_novo_policial(
  p_identificacao text,
  p_sexo text,
  p_circulo text,
  p_telefone text,
  p_leito text,
  p_data_entrada timestamptz,
  p_previsao_saida date,
  p_observacao text
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_policial_id uuid;
  v_estadia_id uuid;
begin
  insert into public.policiais (identificacao, sexo, circulo, telefone)
  values (trim(p_identificacao), p_sexo, p_circulo, nullif(trim(p_telefone), ''))
  returning id into v_policial_id;

  insert into public.estadias (
    policial_id,
    alojamento,
    leito,
    data_entrada,
    previsao_saida,
    observacao,
    registrado_por
  )
  values (
    v_policial_id,
    public.alojamento_do_policial(p_sexo, p_circulo),
    p_leito,
    coalesce(p_data_entrada, now()),
    p_previsao_saida,
    p_observacao,
    auth.uid()
  )
  returning id into v_estadia_id;

  return v_estadia_id;
end;
$$;

revoke execute on function public.registrar_entrada_com_novo_policial(text, text, text, text, text, timestamptz, date, text) from public, anon;
grant execute on function public.registrar_entrada_com_novo_policial(text, text, text, text, text, timestamptz, date, text) to authenticated;
