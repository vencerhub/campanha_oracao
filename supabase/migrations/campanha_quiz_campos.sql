-- Campanha de Oração: nome completo, e-mail, celular, gênero e faixa etária.
-- Não apaga nada: nome/sobrenome antigos ficam opcionais e sem uso.
begin;
alter table public.campanha_inscricoes
  add column if not exists nome_completo text,
  add column if not exists email text,
  add column if not exists celular text,
  add column if not exists genero text,
  add column if not exists faixa_etaria text;

update public.campanha_inscricoes
  set nome_completo = btrim(coalesce(nome, '') || ' ' || coalesce(sobrenome, ''))
  where nome_completo is null;

alter table public.campanha_inscricoes
  alter column nome_completo set not null,
  alter column nome drop not null,
  alter column sobrenome drop not null,
  add constraint campanha_nome_completo_chk check (char_length(btrim(nome_completo)) between 3 and 200),
  add constraint campanha_email_chk check (email is null or (char_length(email) <= 254 and email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$')),
  add constraint campanha_celular_chk check (celular is null or celular ~ '^[0-9]{10,13}$'),
  add constraint campanha_genero_chk check (genero is null or genero in ('feminino','masculino','nao_informar')),
  add constraint campanha_faixa_chk check (faixa_etaria is null or faixa_etaria in ('ate_17','18_24','25_34','35_44','45_59','60_mais'));

comment on column public.campanha_inscricoes.nome is 'Obsoleto: substituído por nome_completo';
comment on column public.campanha_inscricoes.sobrenome is 'Obsoleto: substituído por nome_completo';
commit;
