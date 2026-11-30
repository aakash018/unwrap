-- House codes: a publish code that never runs out, for us (founder, 29 Nov
-- 2026: "a publish code that will always work"). Each one belongs to one
-- account and works only for it, so a code that leaks is no use to anyone
-- else. It works for gifts and invitations alike.
--
-- The codes themselves are added by hand (never in this repository):
--   insert into public.house_codes (code, owner, note) values ('…', '<user id>', 'Aakash');
--
-- When one is used, publish() records an ordinary used activation code for
-- that project (HOUSE-…), so publishing its changes later works as usual.

create table public.house_codes (
  code text primary key check (code ~ '^[A-Z0-9-]{8,32}$'),
  owner uuid not null references auth.users on delete cascade,
  note text,
  created_at timestamptz not null default now()
);
revoke all on public.house_codes from anon, authenticated;
alter table public.house_codes enable row level security; -- no rules: publish() only

create or replace function public.publish(project uuid, code text default null) returns text
language plpgsql security definer set search_path = '' as $$
declare
  p public.projects;
  c public.activation_codes;
begin
  select * into p from public.projects where id = project and owner = (select auth.uid()) for update;
  if not found then
    raise exception 'not your project' using errcode = '42501';
  end if;

  if not exists (select 1 from public.activation_codes where project_id = p.id) then
    if exists (select 1 from public.house_codes h where h.code = upper(trim(publish.code)) and h.owner = p.owner) then
      -- a house code: this project gets a used code of its own
      insert into public.activation_codes (code, kind, note, project_id, used_at)
      values ('HOUSE-' || upper(public.random_key(12)), p.kind, 'house code', p.id, now());
    else
      select * into c from public.activation_codes where activation_codes.code = upper(trim(publish.code)) for update;
      if not found or c.used_at is not null then -- (used once is used: even if that project was deleted since)
        raise exception 'that code doesn''t work' using errcode = 'P0001', hint = 'code';
      end if;
      if c.kind <> p.kind then
        raise exception 'that code is for %', case c.kind when 'gift' then 'a gift' else 'an invitation' end
          using errcode = 'P0001', hint = 'code';
      end if;
      update public.activation_codes set project_id = p.id, used_at = now() where activation_codes.code = c.code;
    end if;
  end if;

  -- a new link the first time (tried again in the rare case it's taken)
  while p.slug is null loop
    p.slug := public.random_key(8);
    if exists (select 1 from public.projects where slug = p.slug) then
      p.slug := null;
    end if;
  end loop;

  update public.projects set published = draft, slug = p.slug, published_at = now() where id = p.id;
  return p.slug;
end
$$;

revoke execute on function public.publish(uuid, text) from public, anon;
grant execute on function public.publish(uuid, text) to authenticated;
