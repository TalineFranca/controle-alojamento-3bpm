alter table public.policiais add column identificacao text;

update public.policiais
set identificacao = concat_ws(
  ' ',
  nullif(trim(posto_graduacao), ''),
  nullif(trim(matricula), ''),
  nullif(trim(nome_completo), '')
);

alter table public.policiais
  alter column identificacao set not null,
  add constraint policiais_identificacao_preenchida check (length(trim(identificacao)) > 0);

alter table public.policiais
  drop column nome_completo,
  drop column nome_guerra,
  drop column posto_graduacao,
  drop column matricula;

create unique index policiais_identificacao_unica
  on public.policiais (lower(identificacao));
