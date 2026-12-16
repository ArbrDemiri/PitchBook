-- PitchBook, Supabase PostgreSQL. Run once using the SQL editor or the CLI.
begin;
create table public.reviews (
  field_id int not null check (field_id between 1 and 4),
  player_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 40),
  rating smallint not null check (rating between 1 and 5),
  comment text not null default '' check (char_length(comment) <= 1000),
  updated_at timestamptz not null default now(),
  primary key (field_id, player_id)
);
create table public.favorites (
  player_id uuid not null references auth.users(id) on delete cascade,
  field_id int not null check (field_id between 1 and 4),
  primary key (player_id, field_id)
);
create table public.pitchbook_bookings (
  uid text primary key check (char_length(uid) between 1 and 180),
  field_id int not null check (field_id between 1 and 4),
  starts_at timestamptz not null,
  ends_at timestamptz not null check (ends_at > starts_at),
  evening date generated always as (((starts_at at time zone 'Europe/Skopje') - interval '2 hours')::date) stored,
  status text not null check (status in ('accepted','pending','cancelled','rejected')),
  guest text not null,
  email text,
  phone text,
  price_mkd int not null check (price_mkd >= 0),
  event_at timestamptz not null,
  payment text not null default 'unpaid' check (payment in ('unpaid','paid','no_show')),
  notes text not null default '' check (char_length(notes) <= 1000)
);
create index pitchbook_evenings on public.pitchbook_bookings(evening);
create index pitchbook_player_slots on public.pitchbook_bookings(email,starts_at) where status='accepted';

create table public.pitchbook_matches (
  id uuid primary key default gen_random_uuid(),
  booking_uid text not null unique references public.pitchbook_bookings(uid) on delete cascade,
  organizer uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('players','opponent')),
  places int not null check (places between 1 and 22 and (kind='players' or places=1)),
  message text not null check (char_length(message)<=300)
);
create table public.pitchbook_members (
  match_id uuid not null references public.pitchbook_matches(id) on delete cascade,
  player_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 40),
  primary key (match_id,player_id)
);

-- Deny direct Data API access. RPCs below derive the player ID from the verified JWT.
alter table public.reviews enable row level security;
alter table public.favorites enable row level security;
alter table public.pitchbook_bookings enable row level security;
alter table public.pitchbook_matches enable row level security;
alter table public.pitchbook_members enable row level security;
revoke all on public.reviews,public.favorites,public.pitchbook_bookings,public.pitchbook_matches,public.pitchbook_members from public,anon,authenticated;
grant select,insert,update,delete on public.pitchbook_bookings,public.pitchbook_matches,public.pitchbook_members to service_role;

-- A post and its join list belong to a specific attendee and kick-off.
-- Keep the financial record, but never reuse the player list for a changed booking.
create function public.pitchbook_close_match()
returns trigger language plpgsql set search_path = '' as $$
begin
  delete from public.pitchbook_matches where booking_uid=old.uid;
  return new;
end;
$$;
revoke all on function public.pitchbook_close_match() from public,anon,authenticated;
create trigger pitchbook_booking_changed after update of status,starts_at,email on public.pitchbook_bookings
for each row when (new.status <> 'accepted' or old.starts_at <> new.starts_at or old.email is distinct from new.email)
execute function public.pitchbook_close_match();

-- Service only. Ignore duplicates and late deliveries and preserve the price and staff edits.
create function public.pitchbook_sync(p_rows jsonb)
returns void language plpgsql set search_path = '' as $$
declare b record;
begin
  for b in select * from jsonb_to_recordset(p_rows) as x(
    uid text,field_id int,starts_at timestamptz,ends_at timestamptz,status text,guest text,
    email text,phone text,price_mkd int,event_at timestamptz,old_uid text
  ) loop
    if b.old_uid is not null and b.old_uid <> b.uid then
      -- Keep a tombstone even if the reschedule arrived before the original booking.
      insert into public.pitchbook_bookings as old
        (uid,field_id,starts_at,ends_at,status,guest,email,phone,price_mkd,event_at)
      values (b.old_uid,b.field_id,b.starts_at,b.ends_at,'cancelled',b.guest,null,null,b.price_mkd,b.event_at)
      on conflict(uid) do update set status='cancelled',event_at=excluded.event_at
        where old.event_at <= excluded.event_at;
    end if;
    insert into public.pitchbook_bookings as saved
      (uid,field_id,starts_at,ends_at,status,guest,email,phone,price_mkd,event_at)
    values (b.uid,b.field_id,b.starts_at,b.ends_at,b.status,b.guest,
      nullif(lower(btrim(b.email)),''),nullif(b.phone,''),b.price_mkd,b.event_at)
    on conflict(uid) do update set
      starts_at=excluded.starts_at, ends_at=excluded.ends_at, status=excluded.status,
      guest=excluded.guest, email=excluded.email, phone=excluded.phone, event_at=excluded.event_at
      where saved.field_id=excluded.field_id and (saved.event_at < excluded.event_at or
        (saved.event_at=excluded.event_at and excluded.status in ('cancelled','rejected')));
  end loop;
end;
$$;

create function public.pitchbook_report(p_month date)
returns jsonb language sql stable set search_path = '' as $$
  with month_rows as (
    select * from public.pitchbook_bookings where evening >= p_month and evening < p_month + interval '1 month'
  ), active as (
    select * from month_rows where status='accepted' and payment <> 'no_show'
  ), hours as (
    select to_char(starts_at at time zone 'Europe/Skopje','HH24:MI') as hour, count(*) as total
    from active group by 1 order by 2 desc,1 limit 6
  ), players as (
    select (array_agg(guest order by starts_at desc))[1] as name, email, count(*) as total
    from active where email is not null and starts_at <= now()
    group by email having count(*)>=2 order by 3 desc,2 limit 10
  )
  select jsonb_build_object(
    'income',coalesce((select sum(price_mkd) from active where payment='paid'),0),
    'paid',(select count(*) from active where payment='paid'),
    'confirmed',(select count(*) from active),
    'cancelled',(select count(*) from month_rows where status='cancelled'),
    'noShows',(select count(*) from month_rows where status='accepted' and payment='no_show'),
    'hours',coalesce((select jsonb_agg(hours) from hours),'[]'::jsonb),
    'players',coalesce((select jsonb_agg(players) from players),'[]'::jsonb)
  );
$$;

create function public.pitchbook_community(p_field int)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid(); my_email text;
begin
  select lower(email) into my_email from auth.users where id=me and email_confirmed_at is not null;
  return jsonb_build_object(
    'ratings',coalesce((select jsonb_object_agg(field_id,stats) from (
      select field_id, jsonb_build_object('count',count(*),'average',round(avg(rating),1)) stats
      from public.reviews group by field_id
    ) ratings),'{}'::jsonb),
    'favorites',coalesce((select jsonb_agg(field_id) from public.favorites where player_id=me),'[]'::jsonb),
    'reviews',coalesce((select jsonb_agg(r) from (
      select display_name as name,rating,comment,updated_at,coalesce(me=player_id,false) as mine
      from public.reviews where field_id=p_field order by (me=player_id) desc,updated_at desc limit 50
    ) r),'[]'::jsonb),
    'slots',coalesce((select jsonb_agg(jsonb_build_object('uid',b.uid,'start',b.starts_at) order by b.starts_at)
      from public.pitchbook_bookings b where b.field_id=p_field and b.email=my_email and b.starts_at>now()
      and b.status='accepted' and b.payment <> 'no_show'
      and not exists (select 1 from public.pitchbook_matches m where m.booking_uid=b.uid)),'[]'::jsonb),
    'matches',coalesce((select jsonb_agg(jsonb_build_object(
      'id',m.id,'start',b.starts_at,'kind',m.kind,'places',m.places,'message',m.message,
      'mine',coalesce(m.organizer=me,false),
      'joined',exists(select 1 from public.pitchbook_members a where a.match_id=m.id and a.player_id=me),
      'taken',(select count(*) from public.pitchbook_members a where a.match_id=m.id),
      'names',case when m.organizer=me then (select jsonb_agg(a.display_name) from public.pitchbook_members a where a.match_id=m.id) end
    ) order by b.starts_at) from public.pitchbook_matches m
      join public.pitchbook_bookings b on b.uid=m.booking_uid
      where b.field_id=p_field and b.status='accepted' and b.starts_at>now() and b.payment <> 'no_show'),'[]'::jsonb)
  );
end;
$$;

create function public.pitchbook_review(p_field int,p_rating int,p_comment text,p_name text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from auth.users where id=auth.uid() and email_confirmed_at is not null) then
    raise exception 'verify_email';
  end if;
  if p_rating is null then
    delete from public.reviews where player_id=auth.uid() and field_id=p_field;
    return;
  end if;
  insert into public.reviews(field_id,player_id,display_name,rating,comment)
    values(p_field,auth.uid(),btrim(p_name),p_rating,btrim(p_comment))
  on conflict(field_id,player_id) do update set display_name=excluded.display_name,
    rating=excluded.rating,comment=excluded.comment,updated_at=now();
end;
$$;

create function public.pitchbook_favorite(p_field int,p_saved boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_saved then
    insert into public.favorites(player_id,field_id) values(auth.uid(),p_field) on conflict do nothing;
  else
    delete from public.favorites where player_id=auth.uid() and field_id=p_field;
  end if;
end;
$$;

create function public.pitchbook_post_match(p_uid text,p_kind text,p_places int,p_message text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.pitchbook_bookings b join auth.users u on b.email=lower(u.email)
    where u.id=auth.uid() and u.email_confirmed_at is not null and b.uid=p_uid
    and b.status='accepted' and b.starts_at>now() and b.payment <> 'no_show' for update of b;
  if not found then raise exception 'booking_unavailable'; end if;
  insert into public.pitchbook_matches(booking_uid,organizer,kind,places,message)
    values(p_uid,auth.uid(),p_kind,p_places,btrim(p_message));
end;
$$;

create function public.pitchbook_participate(p_match uuid,p_action text,p_name text)
returns void language plpgsql security definer set search_path = '' as $$
declare host_id uuid; capacity int;
begin
  if not exists (select 1 from auth.users where id=auth.uid() and email_confirmed_at is not null) then
    raise exception 'verify_email';
  end if;
  -- Serialize joins for the same game, including the last available place.
  select organizer,places into host_id,capacity from public.pitchbook_matches m
    join public.pitchbook_bookings b on b.uid=m.booking_uid where m.id=p_match
    and b.status='accepted' and b.starts_at>now() and b.payment <> 'no_show' for update of m,b;
  if not found then raise exception 'match_closed'; end if;
  if p_action='close' and host_id=auth.uid() then
    delete from public.pitchbook_matches where id=p_match;
  elsif p_action='leave' then
    delete from public.pitchbook_members where match_id=p_match and player_id=auth.uid();
  elsif p_action='join' and host_id<>auth.uid() then
    if (select count(*) from public.pitchbook_members where match_id=p_match)>=capacity then
      raise exception 'match_full';
    end if;
    insert into public.pitchbook_members(match_id,player_id,display_name) values(p_match,auth.uid(),btrim(p_name));
  else
    raise exception 'not_allowed';
  end if;
end;
$$;

revoke all on function public.pitchbook_sync(jsonb),public.pitchbook_report(date),
  public.pitchbook_community(int),public.pitchbook_review(int,int,text,text),public.pitchbook_favorite(int,boolean),
  public.pitchbook_post_match(text,text,int,text),public.pitchbook_participate(uuid,text,text)
  from public,anon,authenticated;
grant execute on function public.pitchbook_sync(jsonb),public.pitchbook_report(date) to service_role;
grant execute on function public.pitchbook_community(int) to anon,authenticated;
grant execute on function public.pitchbook_review(int,int,text,text),public.pitchbook_favorite(int,boolean),
  public.pitchbook_post_match(text,text,int,text),public.pitchbook_participate(uuid,text,text) to authenticated;
commit;
