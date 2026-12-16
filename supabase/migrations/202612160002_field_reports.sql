begin;

create or replace function public.pitchbook_field_report(p_month date, p_field int)
returns jsonb language sql stable security invoker set search_path = '' as $$
  with bookings as (
    select * from public.pitchbook_bookings
    where field_id = p_field
      and evening >= p_month
      and evening < p_month + interval '1 month'
  ), active as (
    select * from bookings where status = 'accepted' and payment <> 'no_show'
  ), hours as (
    select to_char(starts_at at time zone 'Europe/Skopje', 'HH24:MI') as hour,
           count(*) as total
    from active group by 1 order by 2 desc, 1 limit 6
  ), players as (
    select (array_agg(guest order by starts_at desc))[1] as name, email, count(*) as total
    from active where email is not null and starts_at <= now()
    group by email having count(*) >= 2 order by 3 desc, 2 limit 10
  )
  select jsonb_build_object(
    'income', (select coalesce(sum(price_mkd),0) from active where payment='paid'),
    'paid', (select count(*) from active where payment='paid'),
    'confirmed', (select count(*) from active),
    'cancelled', (select count(*) from bookings where status='cancelled'),
    'noShows', (select count(*) from bookings where status='accepted' and payment='no_show'),
    'hours', coalesce((select jsonb_agg(h order by h.total desc,h.hour) from hours h),'[]'::jsonb),
    'players', coalesce((select jsonb_agg(p order by p.total desc,p.email) from players p),'[]'::jsonb)
  );
$$;

revoke execute on function public.pitchbook_report(date)
  from public, anon, authenticated, service_role;
revoke execute on function public.pitchbook_field_report(date,int)
  from public, anon, authenticated;
grant execute on function public.pitchbook_field_report(date,int) to service_role;

commit;
