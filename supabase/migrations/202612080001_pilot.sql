-- Only trusted server code can read the pilot. The browser receives a scoped projection.
create table public.pilot_meta (singleton boolean primary key default true check(singleton), revision bigint not null default 0, fees int not null default 0 check(fees between 0 and 100));
insert into public.pilot_meta default values;
create table public.pilot_members(id uuid primary key references auth.users, body jsonb not null check(body->>'id'=id::text));
create table public.pilot_items(id uuid primary key, body jsonb not null check(body->>'id'=id::text));
create table public.pilot_events(seq bigint generated always as identity primary key,id uuid unique not null,body jsonb not null check(body->>'id'=id::text));
alter table public.pilot_meta enable row level security;
alter table public.pilot_members enable row level security;
alter table public.pilot_items enable row level security;
alter table public.pilot_events enable row level security;
revoke all on public.pilot_meta,public.pilot_members,public.pilot_items,public.pilot_events from public,anon,authenticated,service_role;
create function public.pilot_read() returns jsonb language sql security definer set search_path='' as $$
select jsonb_build_object('revision',revision,'fees',fees,
'members',coalesce((select jsonb_agg(body) from public.pilot_members),'[]'),
'items',coalesce((select jsonb_agg(body order by body->>'created') from public.pilot_items),'[]'),
'events',coalesce((select jsonb_agg(body order by seq) from public.pilot_events),'[]'))
from public.pilot_meta;
$$;
create function public.pilot_commit(expected bigint,commission int,people jsonb,records jsonb,entry jsonb) returns boolean language plpgsql security definer set search_path='' as $$
begin
update public.pilot_meta set revision=revision+1,fees=commission where revision=expected;
if not found then return false; end if;
insert into public.pilot_members select (value->>'id')::uuid,value from jsonb_array_elements(people)
on conflict(id) do update set body=excluded.body;
insert into public.pilot_items select (value->>'id')::uuid,value from jsonb_array_elements(records)
on conflict(id) do update set body=excluded.body;
insert into public.pilot_events(id,body) values ((entry->>'id')::uuid,entry);
return true;
end; $$;
revoke all on function public.pilot_read(),public.pilot_commit(bigint,int,jsonb,jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.pilot_read(),public.pilot_commit(bigint,int,jsonb,jsonb,jsonb) to service_role;
