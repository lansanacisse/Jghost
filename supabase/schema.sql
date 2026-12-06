-- LensUp Work : schéma de la base Supabase (signalements, modération, demandes des entreprises).
--
-- Principe de sécurité : le site est public et utilise la clé « anon ». Les visiteurs ne lisent que la vue
-- public_reports (signalements publiés, sans donnée privée) et n'écrivent qu'à travers deux fonctions
-- (submit_report, submit_company_request) qui forcent le statut et journalisent. Toute autre lecture ou
-- écriture est réservée aux comptes listés dans la table moderators, vérifiée côté base (RLS).
--
-- À exécuter une fois dans l'éditeur SQL de Supabase, puis seed.sql pour les données de démonstration.

create extension if not exists pgcrypto;

-- Types -----------------------------------------------------------------------------------------------

create type report_status as enum ('PENDING', 'NEEDS_INFO', 'PUBLISHED', 'CONTESTED', 'REJECTED');
create type report_category as enum ('GHOST', 'REPOST', 'BAIT', 'FRAUD');
create type company_size as enum ('TPE', 'PME', 'ETI', 'GE');
create type request_kind as enum ('claim', 'contest');
create type request_status as enum ('open', 'accepted', 'rejected');

-- Tables ----------------------------------------------------------------------------------------------

create sequence report_seq start 2000;

create table reports (
  id text primary key default ('GJ-' || lpad(nextval('report_seq')::text, 5, '0')),
  status report_status not null default 'PENDING',
  cat report_category not null,
  title text not null check (char_length(title) between 1 and 200),
  company text not null check (char_length(company) between 1 and 200),
  contract_type text not null check (contract_type in ('CDI', 'CDD', 'Intérim', 'Alternance', 'Stage', 'Freelance', 'Non précisé')),
  city text not null default '' check (char_length(city) <= 120),
  platform text not null default '' check (char_length(platform) <= 120),
  url text not null default '' check (char_length(url) <= 2000),
  pub_date date,
  last_seen date,
  description text not null check (char_length(description) between 30 and 5000),
  experience text not null default '' check (char_length(experience) <= 5000),
  email text not null default '' check (char_length(email) <= 320),
  sector text not null default '' check (char_length(sector) <= 120),
  size company_size,
  submitted_at timestamptz not null default now(),
  published_at timestamptz,
  decision_note text,
  reply_date date,
  reply_text text,
  -- Données enrichies (signalements de démonstration) : [{kind, text}] et [{date, event}].
  observations jsonb,
  history jsonb
);

create table report_events (
  id bigint generated always as identity primary key,
  report_id text not null references reports (id) on delete cascade,
  at timestamptz not null default now(),
  actor text not null,
  action text not null check (action in (
    'submitted', 'published', 'rejected', 'info_requested', 'category_changed', 'note',
    'request_received', 'request_accepted', 'request_rejected'
  )),
  note text
);
create index report_events_report_idx on report_events (report_id, at);

create table company_requests (
  id uuid primary key default gen_random_uuid(),
  report_id text not null references reports (id) on delete cascade,
  kind request_kind not null,
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  message text not null check (char_length(message) between 30 and 5000),
  status request_status not null default 'open',
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  resolution_note text
);

-- Comptes autorisés à modérer : ajoutez une ligne par modérateur (voir la fin du fichier).
create table moderators (
  user_id uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now()
);

-- Contrôle d'accès ------------------------------------------------------------------------------------

create or replace function is_moderator() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from moderators where user_id = auth.uid());
$$;

alter table reports enable row level security;
alter table report_events enable row level security;
alter table company_requests enable row level security;
alter table moderators enable row level security;

create policy "modérateurs : lecture des signalements" on reports for select to authenticated using (is_moderator());
create policy "public : signalements publiés" on reports for select to anon using (status in ('PUBLISHED', 'CONTESTED'));
create policy "modérateurs : lecture du journal" on report_events for select using (is_moderator());
create policy "modérateurs : lecture des demandes" on company_requests for select using (is_moderator());
create policy "modérateurs : leur propre ligne" on moderators for select using (user_id = auth.uid());
-- Aucune politique d'écriture : les modifications passent uniquement par les fonctions ci-dessous.

-- Vue publique : signalements publiés, sans e-mail, expérience ni note interne. Elle s'exécute avec les droits
-- du visiteur (security_invoker) : la règle « public » et les droits par colonne ci-dessous s'appliquent.
create view public_reports with (security_invoker = true) as
  select id, status, cat, title, company, contract_type, city, platform, url, pub_date, last_seen,
         description, sector, size, submitted_at, published_at, reply_date, reply_text, observations, history
  from reports
  where status in ('PUBLISHED', 'CONTESTED');

revoke all on reports, report_events, company_requests, moderators from anon, authenticated;
grant select on reports, report_events, company_requests, moderators to authenticated;
-- Visiteurs : uniquement les colonnes publiques (ni e-mail, ni expérience, ni note de décision).
grant select (id, status, cat, title, company, contract_type, city, platform, url, pub_date, last_seen, description,
              sector, size, submitted_at, published_at, reply_date, reply_text, observations, history) on reports to anon;
grant select on public_reports to anon, authenticated;

-- Fonctions publiques ---------------------------------------------------------------------------------

create or replace function submit_report(p jsonb) returns text
language plpgsql security definer set search_path = public as $$
declare new_id text;
begin
  insert into reports (status, cat, title, company, contract_type, city, platform, url, pub_date, last_seen,
                       description, experience, email)
  values ('PENDING', (p->>'motif')::report_category, trim(p->>'title'), trim(p->>'company'), p->>'contract',
          coalesce(trim(p->>'city'), ''), coalesce(trim(p->>'platform'), ''), coalesce(trim(p->>'url'), ''),
          nullif(p->>'pub', '')::date, nullif(p->>'last', '')::date,
          trim(p->>'desc'), coalesce(trim(p->>'exp'), ''), coalesce(trim(p->>'email'), ''))
  returning id into new_id;
  insert into report_events (report_id, actor, action) values (new_id, 'Candidat', 'submitted');
  return new_id;
end;
$$;

create or replace function submit_company_request(p_report_id text, p_kind request_kind, p_email text, p_message text)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from reports where id = p_report_id and status in ('PUBLISHED', 'CONTESTED')) then
    raise exception 'Signalement introuvable.';
  end if;
  insert into company_requests (report_id, kind, email, message) values (p_report_id, p_kind, trim(p_email), trim(p_message));
  insert into report_events (report_id, actor, action) values (p_report_id, 'Entreprise', 'request_received');
end;
$$;

-- Fonctions de modération -----------------------------------------------------------------------------

create or replace function moderate_report(p_report_id text, p_decision jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare
  actor text := coalesce(auth.jwt()->>'email', 'modérateur');
  kind text := p_decision->>'kind';
  note text := nullif(trim(coalesce(p_decision->>'note', '')), '');
  old_cat report_category;
begin
  if not is_moderator() then raise exception 'Accès réservé aux modérateurs.'; end if;
  select cat into old_cat from reports where id = p_report_id for update;
  if not found then raise exception 'Signalement introuvable.'; end if;

  if kind = 'publish' then
    update reports set status = 'PUBLISHED', published_at = now(), decision_note = null,
      sector = coalesce(trim(p_decision->>'sector'), ''), size = nullif(p_decision->>'size', '')::company_size
    where id = p_report_id;
    insert into report_events (report_id, actor, action) values (p_report_id, actor, 'published');
  elsif kind = 'reject' then
    if note is null then raise exception 'Indiquez le motif du rejet.'; end if;
    update reports set status = 'REJECTED', decision_note = note where id = p_report_id;
    insert into report_events (report_id, actor, action, note) values (p_report_id, actor, 'rejected', note);
  elsif kind = 'request_info' then
    if note is null then raise exception 'Indiquez les justificatifs demandés.'; end if;
    update reports set status = 'NEEDS_INFO', decision_note = note where id = p_report_id;
    insert into report_events (report_id, actor, action, note) values (p_report_id, actor, 'info_requested', note);
  elsif kind = 'change_category' then
    if (p_decision->>'cat')::report_category <> old_cat then
      update reports set cat = (p_decision->>'cat')::report_category where id = p_report_id;
      insert into report_events (report_id, actor, action, note)
      values (p_report_id, actor, 'category_changed', old_cat || ' → ' || (p_decision->>'cat'));
    end if;
  elsif kind = 'note' then
    if note is null then raise exception 'La note est vide.'; end if;
    insert into report_events (report_id, actor, action, note) values (p_report_id, actor, 'note', note);
  else
    raise exception 'Décision inconnue : %', kind;
  end if;
end;
$$;

create or replace function resolve_company_request(p_request_id uuid, p_accept boolean, p_note text) returns void
language plpgsql security definer set search_path = public as $$
declare
  actor text := coalesce(auth.jwt()->>'email', 'modérateur');
  req company_requests%rowtype;
begin
  if not is_moderator() then raise exception 'Accès réservé aux modérateurs.'; end if;
  select * into req from company_requests where id = p_request_id for update;
  if not found then raise exception 'Demande introuvable.'; end if;
  if req.status <> 'open' then raise exception 'Cette demande a déjà été traitée.'; end if;

  update company_requests
  set status = case when p_accept then 'accepted'::request_status else 'rejected'::request_status end,
      resolved_at = now(), resolution_note = nullif(trim(coalesce(p_note, '')), '')
  where id = p_request_id;

  if p_accept then
    update reports set reply_date = current_date, reply_text = req.message,
      status = case when req.kind = 'contest' then 'CONTESTED'::report_status else status end
    where id = req.report_id;
  end if;
  insert into report_events (report_id, actor, action, note)
  values (req.report_id, actor, case when p_accept then 'request_accepted' else 'request_rejected' end,
          nullif(trim(coalesce(p_note, '')), ''));
end;
$$;

revoke all on function submit_report(jsonb), submit_company_request(text, request_kind, text, text),
  moderate_report(text, jsonb), resolve_company_request(uuid, boolean, text), is_moderator() from public, anon, authenticated;
grant execute on function submit_report(jsonb), submit_company_request(text, request_kind, text, text) to anon, authenticated;
grant execute on function moderate_report(text, jsonb), resolve_company_request(uuid, boolean, text), is_moderator() to authenticated;

-- Avis sur les processus de recrutement --------------------------------------------------------------
-- Même principe : les visiteurs lisent la vue public_reviews (avis publiés, sans e-mail) et n'écrivent
-- qu'à travers submit_review ; la publication passe par moderate_review.

create sequence review_seq start 200;

create table reviews (
  id text primary key default ('AV-' || lpad(nextval('review_seq')::text, 5, '0')),
  status text not null default 'PENDING' check (status in ('PENDING', 'PUBLISHED', 'REJECTED')),
  company text not null check (char_length(company) between 1 and 200),
  title text not null check (char_length(title) between 1 and 200),
  contract_type text not null check (contract_type in ('CDI', 'CDD', 'Intérim', 'Alternance', 'Stage', 'Freelance', 'Non précisé')),
  city text not null default '' check (char_length(city) <= 120),
  applied_month text check (applied_month ~ '^\d{4}-\d{2}$'),
  interviews smallint not null default 0 check (interviews between 0 and 10),
  duration text check (duration in ('LT1W', '1_2W', '3_4W', '1_2M', 'GT2M')),
  outcome text not null check (outcome in ('OFFER', 'REJECTED', 'NO_REPLY', 'WITHDREW', 'ONGOING')),
  salary_announced integer check (salary_announced between 5000 and 500000),
  salary_offered integer check (salary_offered between 5000 and 500000),
  rating smallint not null check (rating between 1 and 5),
  tags text[] not null default '{}' check (tags <@ array['CLEAR_JOB', 'SALARY_EARLY', 'FEEDBACK', 'ON_TIME', 'RESPECTFUL',
    'LONG_TEST', 'JOB_DIFFERENT', 'SALARY_LOWER', 'INAPPROPRIATE']),
  comment text not null check (char_length(comment) between 30 and 5000),
  advice text not null default '' check (char_length(advice) <= 2000),
  email text not null default '' check (char_length(email) <= 320),
  submitted_at timestamptz not null default now(),
  published_at timestamptz,
  decision_note text
);

alter table reviews enable row level security;
create policy "modérateurs : lecture des avis" on reviews for select to authenticated using (is_moderator());
create policy "public : avis publiés" on reviews for select to anon using (status = 'PUBLISHED');

create view public_reviews with (security_invoker = true) as
  select id, company, title, contract_type, city, applied_month, interviews, duration, outcome, salary_announced,
         salary_offered, rating, tags, comment, advice, submitted_at, published_at
  from reviews
  where status = 'PUBLISHED';

revoke all on reviews from anon, authenticated;
grant select on reviews to authenticated;
grant select (id, status, company, title, contract_type, city, applied_month, interviews, duration, outcome, salary_announced,
              salary_offered, rating, tags, comment, advice, submitted_at, published_at) on reviews to anon;
grant select on public_reviews to anon, authenticated;

create or replace function submit_review(p jsonb) returns text
language plpgsql security definer set search_path = public as $$
declare new_id text;
begin
  insert into reviews (status, company, title, contract_type, city, applied_month, interviews, duration, outcome,
                       salary_announced, salary_offered, rating, tags, comment, advice, email)
  values ('PENDING', trim(p->>'company'), trim(p->>'title'), p->>'contract', coalesce(trim(p->>'city'), ''),
          nullif(p->>'appliedMonth', ''), coalesce((p->>'interviews')::smallint, 0), nullif(p->>'duration', ''),
          p->>'outcome', (p->>'salaryAnnounced')::integer, (p->>'salaryOffered')::integer, (p->>'rating')::smallint,
          coalesce(array(select jsonb_array_elements_text(p->'tags')), '{}'),
          trim(p->>'comment'), coalesce(trim(p->>'advice'), ''), coalesce(trim(p->>'email'), ''))
  returning id into new_id;
  return new_id;
end;
$$;

create or replace function moderate_review(p_review_id text, p_decision jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare note text := nullif(trim(coalesce(p_decision->>'note', '')), '');
begin
  if not is_moderator() then raise exception 'Accès réservé aux modérateurs.'; end if;
  if not exists (select 1 from reviews where id = p_review_id) then raise exception 'Avis introuvable.'; end if;
  if p_decision->>'kind' = 'publish' then
    update reviews set status = 'PUBLISHED', published_at = now(), decision_note = null where id = p_review_id;
  elsif p_decision->>'kind' = 'reject' then
    if note is null then raise exception 'Indiquez le motif du rejet.'; end if;
    update reviews set status = 'REJECTED', decision_note = note where id = p_review_id;
  else
    raise exception 'Décision inconnue : %', p_decision->>'kind';
  end if;
end;
$$;

revoke all on function submit_review(jsonb), moderate_review(text, jsonb) from public, anon, authenticated;
grant execute on function submit_review(jsonb) to anon, authenticated;
grant execute on function moderate_review(text, jsonb) to authenticated;

-- Ajouter un modérateur -------------------------------------------------------------------------------
-- 1. Créez le compte dans Supabase : Authentication > Users > Add user (e-mail + mot de passe).
-- 2. Exécutez, en remplaçant l'adresse :
--    insert into moderators (user_id) select id from auth.users where email = 'vous@exemple.fr';
