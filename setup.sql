-- LibreBarber · 1fb1a721474ef2e78a89c60d7b5cb570a4014214 · Supabase SQL Editor as postgres
-- Run the complete file. Temporary helpers disappear when the session ends.
-- Only for a new project. The script enables RLS. A repeat never changes a password.
create or replace function pg_temp.shop_status() returns text language plpgsql
set search_path=pg_catalog as $check$
begin
  if to_regclass('auth.users') is null or to_regclass('storage.buckets') is null then
    return 'WAIT FOR SUPABASE';
  end if;
  if to_regnamespace('uc') is null and to_regnamespace('librebarber_ops') is null
     and not exists(select from pg_roles where rolname='urban_runtime') then
    if exists(select from storage.buckets where id='merchant-private') then return 'CHECK PROJECT'; end if;
    return 'NEW PROJECT';
  end if;
  if to_regclass('librebarber_ops.migrations') is null
     or not exists(select from pg_roles where rolname='urban_runtime' and rolcanlogin
                   and not rolsuper and not rolbypassrls and not rolcreaterole and not rolcreatedb)
     or not exists(select from storage.buckets where id='merchant-private' and public=false)
     or exists(select required.name from unnest(array['shop','hours','overrides','services','chairs','customers','staff','skills','shifts','periods','bookings','claims','payments','cases','audit','limits','demo_users','sessions','simulated_transactions','demo_recovery','waitlist','waitlist_alerts','booking_reminders','booking_updates','waitlist_closure_notices','shop_images','shop_contacts','push_devices','push_log']) as required(name)
               except select tablename::text from pg_tables where schemaname='uc' and rowsecurity)
  then return 'CHECK PROJECT'; end if;
  if (select count(*) from librebarber_ops.migrations) <> 26
     or exists(values ('20261221000100_urban.sql','312cadf4f32cb46ffea3a01df08f1a2b9036bbbc54b942ac88116a67b035cc5d'),
                      ('20261221000200_supabase.sql','064ad4ab37045baa78e60cdfdeb9fc8beb4868457aba731aa83367f0b17989dd'),
                      ('20261221000300_access.sql','d1c889913a3ab8046685b09034b808d174c0997cb67ba22a9eacc03aacc08fa5'),
                      ('20261221000400_demo_recovery.sql','78b923fe01f96e18d53abe6450423b1b0065f1f0140c369bdef2c6166e9d2b40'),
                      ('20261222000100_waitlist.sql','8a1e5406cb63d143591a8d56a9abb76618cf69bfa1667b1cd8c9313975f100bd'),
                      ('20261222000200_waitlist_alerts.sql','cc941f132f35b495e9929092438b3eb8ce96433dc38096d29faa5f77936cb07d'),
                      ('20261222000300_booking_reminders.sql','7061ebec6b963ca3c9032700db24f980e85e1f6f3c4aaf1d699f76f1e40d1e30'),
                      ('20261222000400_refund_tracking.sql','2645fd327c296e4843e75d02c3651abd1c55c461cdf5ef024a4e2867d700273d'),
                      ('20261222000500_payment_issue_categories.sql','efa8fb5e0263809c30c6a86158cc827127662da268f22999ed8f49bae431fe86'),
                      ('20261223000100_arrival_times.sql','08503ea61ccc2870f3620a6f7f4c3cc2655b4be2cfc1b40dbde9c80c0d9422ea'),
                      ('20261223000200_service_times.sql','72ac352b6984e354238a1853e5cdd0632d9c32b5fbddbb6ae8cbb11329f4c09c'),
                      ('20261223000300_no_show_records.sql','a60fb149954a2a105f2c0dc25f1ddf0eff055a49235cf822c6f903cf223c1234'),
                      ('20261223000400_waitlist_offer_expiry.sql','270cbcad97d6f990aadc77cdf74500402387a1502892cf10eb154129842da65e'),
                      ('20261223000500_reminder_delivery_log.sql','582191dbfd68dafa4df380868f1979dbeec4db0418595d25f065a14595e41a6c'),
                      ('20261223000600_waitlist_offer_email.sql','51c121976849699675389d6ae0a4eecda5a38e77fca9cc127637120131903b85'),
                      ('20261223000700_waitlist_offer_slot_lock.sql','4782c4779611d40492a80e41d5c7c63dfe186be71453346f61391b5eb8c24394'),
                      ('20261223000800_booking_update_emails.sql','c7d03f5a8b824059f654fe93229b1b893200880addf619316edd055a5d64d35c'),
                      ('20261223000900_waitlist_closure_notices.sql','892b5932749c2bd74b6c4582c1fc35eee627f7e9f4c90d1b2b6fe07ee87fbee4'),
                      ('20261223001000_runtime_access_updates.sql','f9f5ee1baf3fe90142d3b9ba331b2ebc62cc8995b3011ed0e4a07aa1fd8fcabd'),
                      ('20261223001100_postgres_runtime_role.sql','ae6436dae616f018e204b29d04f1ac98a8c3d0237fb2211500dec85e6943ecbd'),
                      ('20261225000100_business_profile.sql','4dcc885488a7874f686172474a7454a7de03c9fa6eb28275475572234d57fc87'),
                      ('20261225000200_shop_images.sql','5936064219e428125c82e85542e3e3fdbcd43ae7c14159821231c7709e15f019'),
                      ('20261225000300_visit_terms.sql','39283a4b2eb29118caab3d34ff2dc0f4413df2a6efe04971200edc4738187fbb'),
                      ('20261225000400_shop_contacts.sql','d8e32837ab62d00a0881564f26ee60afb251d85b91b226a12a3f04b89200fc06'),
                      ('20261226000100_librebarber.sql','065fdf72b1a8a6094d1784daaf70b44702c032a50ed96843fc693e3099533442'),
                      ('20261227000100_device_reminders.sql','3e6d121c7bbd3419fb1c1839bcd695e64b32923697f68dcf327dc46a73e3a4f6')
               except select name,checksum from librebarber_ops.migrations)
     or not exists(select from uc.shop where id=1 and demo=false)
     or not has_schema_privilege('urban_runtime','uc','usage')
     or not has_table_privilege('urban_runtime','uc.bookings','insert')
  then return 'CHECK PROJECT'; end if;
  if exists(select from uc.staff) or exists(select from uc.bookings) or exists(select from uc.customers)
     or exists(select from auth.users) then return 'SHOP IN USE'; end if;
  return 'ALREADY PREPARED';
exception when undefined_column or undefined_table or insufficient_privilege then
  return 'CHECK PROJECT';
end $check$;

create or replace function pg_temp.prepare_shop() returns table(status text,app_password text)
language plpgsql set search_path=pg_catalog as $install$
begin
  perform pg_advisory_xact_lock(721442);
  status := pg_temp.shop_status();
  if status <> 'NEW PROJECT' then
    return next;
    return;
  end if;
  create schema librebarber_ops;
  create table librebarber_ops.migrations(name text primary key, checksum text not null, applied_at timestamptz default now());
  alter table librebarber_ops.migrations enable row level security;
  execute $migration$
create schema if not exists extensions;
create extension if not exists btree_gist with schema extensions;
create schema uc;
set search_path=uc,public,extensions;
revoke all on schema uc from public;

create table shop (
 id int primary key default 1 check(id=1),
 address text not null default 'RBM Compound, Kabacan Avenue',
 facebook text not null default 'https://www.facebook.com/p/Urban-Cuts-Kabacan-61581443932536/',
 directions text not null default '', grid int not null default 15 check(grid between 5 and 60),
 lead int not null default 30 check(lead between 0 and 1440),
 days int not null default 14 check(days between 1 and 60),
 hold int not null default 10 check(hold between 1 and 30),
 review int not null default 15 check(review between 1 and 120),
 cutoff int not null default 120 check(cutoff between 0 and 1440),
 merchant text not null default '', merchant_account text not null default '', qr text not null default '',
 policy text not null default '', approved boolean not null default false,
 reservations boolean not null default false, deposits boolean not null default false,
 demo boolean not null default false);
insert into shop default values;
create table hours (dow int primary key check(dow between 0 and 6), opens int not null, closes int not null, closed boolean default false not null, check(opens>=0 and opens<closes and closes<=1440));
insert into hours select d,540,1140,false from generate_series(0,6)d;
create table overrides (day date primary key, opens int not null, closes int not null, closed boolean not null, check(opens>=0 and opens<closes and closes<=1440));
create table services (id text primary key, name text not null, chair text not null check(chair in ('adult','kids')), price int not null check(price>0), deposit int not null check(deposit>=0 and deposit<=price), duration int not null default 30 check(duration between 5 and 300), cleanup int not null default 0 check(cleanup between 0 and 120), eligibility text not null, visible boolean not null default true);
insert into services(id,name,chair,price,deposit,eligibility) values ('regular','Regular haircut','adult',12000,5000,'Non-students'),('student','Student haircut','adult',10000,5000,'Students'),('kids','Kids’ haircut','kids',10000,5000,'Parent or guardian contact required');
create table chairs (id int primary key check(id between 1 and 4), name text not null unique, kind text not null check(kind in ('adult','kids')), active boolean not null default true);
insert into chairs(id,name,kind) values(1,'Adult 1','adult'),(2,'Adult 2','adult'),(3,'Adult 3','adult'),(4,'Kids 1','kids');
create table customers(id uuid primary key,name text not null default '',phone text not null default '',preference text not null default 'Phone', updated_at timestamptz default now());
create table staff (id uuid primary key,name text not null, owner boolean not null default false, barber boolean not null default true, active boolean not null default true);
create table skills (staff uuid references staff,service text references services,primary key(staff,service));
create table shifts (id uuid primary key default gen_random_uuid(),staff uuid not null references staff,dow int not null check(dow between 0 and 6),starts int not null,ends int not null,check(starts>=0 and starts<ends and ends<=1440),unique(staff,dow));
create table periods (id uuid primary key default gen_random_uuid(),staff uuid references staff,chair int references chairs,kind text not null check(kind in ('lead','coverage','leave','break','closed')),starts_at timestamptz not null,ends_at timestamptz not null,check(starts_at<ends_at),check((kind='closed' and chair is not null and staff is null) or (kind!='closed' and staff is not null and chair is null)));
create table bookings (
 id uuid primary key default gen_random_uuid(), code text not null unique default ('UC-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,9))),
 request_key text unique not null, customer uuid references customers, guest_digest text, guest_expires timestamptz,
 name text not null,phone text not null,source text not null check(source in ('website','walk-in','phone','facebook')),
 service text not null references services, title text not null, price int not null, deposit int not null, duration int not null, cleanup int not null, kind text not null,
 preferred uuid references staff, barber uuid references staff, chair int references chairs,
 starts_at timestamptz not null, ends_at timestamptz not null, blocked_until timestamptz not null,
 state text not null check(state in ('request','hold','review','confirmed','expired','declined','cancelled','no-show')),
 attendance text not null default 'scheduled' check(attendance in ('scheduled','checked-in','in-service','completed')),
 hold_until timestamptz, merchant text, merchant_account text, qr text, policy text, note text not null default '', reason text not null default '',
 proposed_at timestamptz, proposed_barber uuid references staff, contacted_at timestamptz, created_at timestamptz not null default clock_timestamp(),
 check(ends_at=starts_at+duration*interval '1 minute' and blocked_until=ends_at+cleanup*interval '1 minute'),
 check(state not in ('hold','review','confirmed') or (barber is not null and chair is not null and (preferred is null or preferred=barber))),
 check(state!='hold' or hold_until is not null),
 exclude using gist(barber with =,tstzrange(starts_at,blocked_until,'[)') with &&) where(state in ('hold','review','confirmed')),
 exclude using gist(chair with =,tstzrange(starts_at,blocked_until,'[)') with &&) where(state in ('hold','review','confirmed'))
);
create index visits_by_date on bookings(starts_at);
create index visits_by_customer on bookings(customer);
create table claims (booking uuid primary key references bookings,reference text not null,submitted_at timestamptz not null default clock_timestamp(), status text not null check(status in ('checking','exception','verified','released')), issue text not null default '',decision_by uuid references staff, decided_at timestamptz);
create table payments (booking uuid primary key references bookings,merchant_account text not null,reference text not null, amount int not null check(amount>0),received_at timestamptz not null,verified_by uuid not null references staff,verified_at timestamptz not null default clock_timestamp(),unique(merchant_account,reference),check(reference=upper(regexp_replace(reference,'[^A-Za-z0-9]','','g'))));
create table cases (booking uuid primary key references bookings,reason text not null,resolution text,recorded_by uuid references staff,resolved_at timestamptz,created_at timestamptz default clock_timestamp());
create table audit (id bigint generated always as identity primary key,at timestamptz not null default clock_timestamp(), actor uuid,booking uuid references bookings,action text not null, detail text not null default '');
create table limits (key text primary key, hits int not null,expires timestamptz not null);
create table demo_users(id uuid primary key default gen_random_uuid(), email text not null unique,password_hash text not null);
create table sessions(digest text primary key, user_id uuid not null, expires timestamptz not null);
create table simulated_transactions(merchant_account text not null,reference text not null,amount int not null,received_at timestamptz not null,primary key(merchant_account,reference));
create function expire_visits() returns void language plpgsql set search_path=uc,pg_catalog as $$
declare v record;
begin
 perform pg_advisory_xact_lock(721442);
 for v in select * from bookings where (state='hold' and hold_until<=clock_timestamp()) or (state in ('review','request') and starts_at<=clock_timestamp()) order by id for update loop
   update bookings set state='expired' where id=v.id;
   if v.state='review' then
     update claims set status='exception',issue='Visit time passed during review' where booking=v.id;
     insert into cases(booking,reason) values(v.id,'Payment unresolved at visit time') on conflict(booking) do nothing;
   end if;
   insert into audit(booking,action,detail) values(v.id,'expired',v.state);
 end loop;
 delete from limits where expires<now();
 delete from sessions where expires<now();
end $$;
revoke all on all functions in schema uc from public;
do $$ declare t text; begin
 for t in select tablename from pg_tables where schemaname='uc' loop
 execute format('alter table uc.%I enable row level security',t);
 end loop;
 if exists(select from pg_roles where rolname='anon') then
 revoke all on schema uc from anon, authenticated;
 revoke all on all tables in schema uc from anon, authenticated;
 revoke all on all functions in schema uc from anon, authenticated;
 end if;
end $$;
reset search_path;

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20261221000100_urban.sql','312cadf4f32cb46ffea3a01df08f1a2b9036bbbc54b942ac88116a67b035cc5d');
  execute $migration$
-- The standalone test cluster has neither Supabase Storage nor pg_cron.
do $$ begin
 if to_regclass('storage.buckets') is not null then
  insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
  values('merchant-private','merchant-private',false,2097152,array['image/png','image/jpeg']) on conflict(id) do nothing;
 end if;
 if current_database()='postgres' and exists(select from pg_available_extensions where name='pg_cron') then
   create extension if not exists pg_cron;
   perform cron.schedule('urban-expiry','* * * * *','select uc.expire_visits()');
 end if;
end $$;

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20261221000200_supabase.sql','064ad4ab37045baa78e60cdfdeb9fc8beb4868457aba731aa83367f0b17989dd');
  execute $migration$
-- A dedicated application role for a Supabase project. It cannot sign in
-- until an operator sets credentials. Never grant membership to API roles.
do $$ declare t text;
begin
 if exists(select 1 from pg_roles where rolname='authenticator') then
   if not exists(select 1 from pg_roles where rolname='urban_runtime') then
     create role urban_runtime nologin noinherit;
   end if;
   grant usage on schema uc to urban_runtime;
   grant usage on all sequences in schema uc to urban_runtime;
   grant execute on function uc.expire_visits() to urban_runtime;
   grant select, insert on uc.audit,uc.payments,uc.simulated_transactions to urban_runtime;
   grant select, insert, update on uc.customers,uc.bookings,uc.shop,uc.chairs,uc.services,uc.hours,uc.claims,uc.cases,uc.staff to urban_runtime;
   grant select, insert, update, delete on uc.shifts,uc.skills,uc.periods,uc.overrides,uc.limits,uc.sessions to urban_runtime;
   for t in select tablename from pg_tables where schemaname='uc' and tablename <> 'demo_users' loop
     execute format('create policy server_only on uc.%I for all to urban_runtime using (true) with check (true)',t);
   end loop;
 end if;
end $$;

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20261221000300_access.sql','d1c889913a3ab8046685b09034b808d174c0997cb67ba22a9eacc03aacc08fa5');
  execute $migration$
-- Local outbox only. This table stays empty in all hosted modes.
create table uc.demo_recovery (
 digest text primary key, user_id uuid not null references uc.demo_users(id), expires timestamptz not null
);
alter table uc.demo_recovery enable row level security;
revoke all on uc.demo_recovery from public;

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20261221000400_demo_recovery.sql','78b923fe01f96e18d53abe6450423b1b0065f1f0140c369bdef2c6166e9d2b40');
  execute $migration$
set search_path=uc,pg_catalog;
create table waitlist (
  id uuid primary key default gen_random_uuid(),
  customer uuid not null references customers(id),
  service text not null references services(id),
  barber uuid references staff(id),
  day date not null,
  created_at timestamptz not null default clock_timestamp(),
  unique(customer,service,day)
);
create index waitlist_day_service on waitlist(day,service);
reset search_path;

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20261222000100_waitlist.sql','8a1e5406cb63d143591a8d56a9abb76618cf69bfa1667b1cd8c9313975f100bd');
  execute $migration$
set search_path=uc,pg_catalog;
create table waitlist_alerts (
  id uuid primary key default gen_random_uuid(),
  entry uuid not null references waitlist(id) on delete cascade,
  starts_at timestamptz not null,
  created_at timestamptz not null default clock_timestamp(),
  unique(entry,starts_at)
);
reset search_path;

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20261222000200_waitlist_alerts.sql','cc941f132f35b495e9929092438b3eb8ce96433dc38096d29faa5f77936cb07d');
  execute $migration$
set search_path=uc,pg_catalog;
create table booking_reminders (
  booking uuid primary key references bookings(id) on delete cascade,
  email text not null,
  sent_for timestamptz
);
reset search_path;

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20261222000300_booking_reminders.sql','7061ebec6b963ca3c9032700db24f980e85e1f6f3c4aaf1d699f76f1e40d1e30');
  execute $migration$
set search_path=uc,pg_catalog;
alter table cases
  add column refund_status text check(refund_status in ('pending','processing','refunded','no-refund')),
  add column refund_amount int check(refund_amount >= 0),
  add column refund_updated_at timestamptz;
update cases x set refund_status='pending',refund_updated_at=clock_timestamp()
from payments p where p.booking=x.booking and x.resolution is null;
reset search_path;

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20261222000400_refund_tracking.sql','2645fd327c296e4843e75d02c3651abd1c55c461cdf5ef024a4e2867d700273d');
  execute $migration$
set search_path=uc,pg_catalog;
alter table cases add column category text not null default 'other'
  check(category in ('amount','not-found','duplicate','late','refund','other'));
update cases set category='refund' where refund_status is not null;
reset search_path;

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20261222000500_payment_issue_categories.sql','efa8fb5e0263809c30c6a86158cc827127662da268f22999ed8f49bae431fe86');
  execute $migration$
set search_path=uc,pg_catalog;
alter table bookings add column checked_in_at timestamptz;
reset search_path;

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20261223000100_arrival_times.sql','08503ea61ccc2870f3620a6f7f4c3cc2655b4be2cfc1b40dbde9c80c0d9422ea');
  execute $migration$
set search_path=uc,pg_catalog;
alter table bookings add column service_started_at timestamptz, add column completed_at timestamptz;
reset search_path;

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20261223000200_service_times.sql','72ac352b6984e354238a1853e5cdd0632d9c32b5fbddbb6ae8cbb11329f4c09c');
  execute $migration$
set search_path=uc,pg_catalog;
alter table bookings add column no_show_at timestamptz, add column no_show_reason text not null default '';
reset search_path;

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20261223000300_no_show_records.sql','a60fb149954a2a105f2c0dc25f1ddf0eff055a49235cf822c6f903cf223c1234');
  execute $migration$
set search_path=uc,pg_catalog;
alter table waitlist_alerts
  add column expires_at timestamptz not null default (clock_timestamp() + interval '30 minutes');
reset search_path;

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20261223000400_waitlist_offer_expiry.sql','270cbcad97d6f990aadc77cdf74500402387a1502892cf10eb154129842da65e');
  execute $migration$
set search_path=uc,pg_catalog;
alter table booking_reminders
  add column attempts int not null default 0 check(attempts>=0),
  add column last_attempt_at timestamptz,
  add column last_error text not null default '';
reset search_path;

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20261223000500_reminder_delivery_log.sql','582191dbfd68dafa4df380868f1979dbeec4db0418595d25f065a14595e41a6c');
  execute $migration$
set search_path=uc,pg_catalog;
alter table waitlist add column email text not null default '';
alter table waitlist_alerts
  add column notified_at timestamptz,
  add column notification_attempts int not null default 0 check(notification_attempts>=0),
  add column notification_started_at timestamptz,
  add column notification_error text not null default '';
reset search_path;

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20261223000600_waitlist_offer_email.sql','51c121976849699675389d6ae0a4eecda5a38e77fca9cc127637120131903b85');
  execute $migration$
set search_path=uc,pg_catalog;
update waitlist_alerts set expires_at=clock_timestamp();
alter table waitlist_alerts
  add column barber uuid references staff,
  add column chair int references chairs,
  add column blocked_until timestamptz,
  add constraint waitlist_alert_resource_check check (
    (barber is null and chair is null and blocked_until is null) or
    (barber is not null and chair is not null and blocked_until is not null)
  );
reset search_path;

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20261223000700_waitlist_offer_slot_lock.sql','4782c4779611d40492a80e41d5c7c63dfe186be71453346f61391b5eb8c24394');
  execute $migration$
set search_path=uc,pg_catalog;
create table booking_updates (
  id uuid primary key default gen_random_uuid(),
  booking uuid not null references bookings(id) on delete cascade,
  kind text not null check(kind in ('rescheduled','cancelled')),
  previous_at timestamptz not null,
  next_at timestamptz,
  created_at timestamptz not null default clock_timestamp(),
  sent_at timestamptz,
  attempts int not null default 0 check(attempts>=0),
  last_error text not null default '',
  check((kind='cancelled' and next_at is null) or (kind='rescheduled' and next_at is not null))
);
create index booking_updates_pending on booking_updates(created_at) where sent_at is null;
reset search_path;

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20261223000800_booking_update_emails.sql','c7d03f5a8b824059f654fe93229b1b893200880addf619316edd055a5d64d35c');
  execute $migration$
set search_path=uc,pg_catalog;
create table waitlist_closure_notices (
  id uuid primary key default gen_random_uuid(),
  entry uuid not null references waitlist(id) on delete cascade,
  closed_day date not null,
  alternative_at timestamptz not null,
  created_at timestamptz not null default clock_timestamp(),
  sent_at timestamptz,
  attempts int not null default 0 check(attempts>=0),
  last_error text not null default '',
  unique(entry,closed_day)
);
create index waitlist_closure_notices_pending on waitlist_closure_notices(created_at) where sent_at is null;
reset search_path;

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20261223000900_waitlist_closure_notices.sql','892b5932749c2bd74b6c4582c1fc35eee627f7e9f4c90d1b2b6fe07ee87fbee4');
  execute $migration$
do $$ declare t text;
begin
  for t in select tablename from pg_tables where schemaname='uc' loop
    execute format('alter table uc.%I enable row level security',t);
  end loop;

  if exists(select 1 from pg_roles where rolname='urban_runtime') then
    grant select,insert,update,delete on uc.waitlist,uc.waitlist_alerts,uc.booking_reminders,
      uc.booking_updates,uc.waitlist_closure_notices to urban_runtime;
    for t in select tablename from pg_tables where schemaname='uc' and tablename<>'demo_users' loop
      if not exists(select 1 from pg_policies where schemaname='uc' and tablename=t and policyname='server_only') then
        execute format('create policy server_only on uc.%I for all to urban_runtime using (true) with check (true)',t);
      end if;
    end loop;
  end if;
end $$;

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20261223001000_runtime_access_updates.sql','f9f5ee1baf3fe90142d3b9ba331b2ebc62cc8995b3011ed0e4a07aa1fd8fcabd');
  execute $migration$
do $$ declare t text;
begin
  if not exists(select 1 from pg_roles where rolname='urban_runtime') then
    create role urban_runtime nologin noinherit;
  end if;

  grant usage on schema uc to urban_runtime;
  grant usage on all sequences in schema uc to urban_runtime;
  grant execute on function uc.expire_visits() to urban_runtime;
  grant select,insert on uc.audit,uc.payments,uc.simulated_transactions to urban_runtime;
  grant select,insert,update on uc.customers,uc.bookings,uc.shop,uc.chairs,uc.services,uc.hours,
    uc.claims,uc.cases,uc.staff to urban_runtime;
  grant select,insert,update,delete on uc.shifts,uc.skills,uc.periods,uc.overrides,uc.limits,uc.sessions,
    uc.waitlist,uc.waitlist_alerts,uc.booking_reminders,uc.booking_updates,uc.waitlist_closure_notices to urban_runtime;

  for t in select tablename from pg_tables
    where schemaname='uc' and tablename not in ('demo_users','demo_recovery') loop
    if not exists(select 1 from pg_policies where schemaname='uc' and tablename=t and policyname='server_only') then
      execute format('create policy server_only on uc.%I for all to urban_runtime using (true) with check (true)',t);
    end if;
  end loop;
end $$;

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20261223001100_postgres_runtime_role.sql','ae6436dae616f018e204b29d04f1ac98a8c3d0237fb2211500dec85e6943ecbd');
  execute $migration$
-- Existing shops retain the original defaults until the owner saves a profile.
alter table uc.shop
  add column profile jsonb not null default '{}' check (jsonb_typeof(profile) = 'object'),
  add column revision integer not null default 0;

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20261225000100_business_profile.sql','4dcc885488a7874f686172474a7454a7de03c9fa6eb28275475572234d57fc87');
  execute $migration$
create table uc.shop_images (
  kind text primary key check (kind in ('logo','hero')),
  id uuid unique not null,
  content bytea not null
);
alter table uc.shop_images enable row level security;
grant select, insert, update, delete on uc.shop_images to urban_runtime;
create policy server_only on uc.shop_images for all to urban_runtime using (true) with check (true);

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20261225000200_shop_images.sql','5936064219e428125c82e85542e3e3fdbcd43ae7c14159821231c7709e15f019');
  execute $migration$
alter table uc.bookings
  add column change_cutoff integer check(change_cutoff between 0 and 1440),
  add column balance_method text not null default '';
update uc.bookings set change_cutoff=(select cutoff from uc.shop) where change_cutoff is null;

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20261225000300_visit_terms.sql','39283a4b2eb29118caab3d34ff2dc0f4413df2a6efe04971200edc4738187fbb');
  execute $migration$
-- Imported contacts are independent of authenticated customer accounts.
create table uc.shop_contacts (
  phone text primary key,
  name text not null check (char_length(name) between 1 and 80)
);
alter table uc.shop_contacts enable row level security;
grant select, insert, delete on uc.shop_contacts to urban_runtime;
create policy server_only on uc.shop_contacts for all to urban_runtime using (true) with check (true);

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20261225000400_shop_contacts.sql','d8e32837ab62d00a0881564f26ee60afb251d85b91b226a12a3f04b89200fc06');
  execute $migration$
-- Keep all issued references, receipts and customer links intact.
alter table uc.bookings alter column code set default
  ('LB-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 9)));

alter table uc.shop
  alter column address set default 'Studio 04, Sample Plaza (demo)',
  alter column facebook set default 'https://github.com/libresuitex/librebarber/blob/main/SUPPORT.md';

-- Replace only exact stock values on demo or unconfigured installations.
update uc.shop set
  address = case when address = 'RBM Compound, Kabacan Avenue'
    then 'Studio 04, Sample Plaza (demo)' else address end,
  facebook = case when facebook = 'https://www.facebook.com/p/Urban-Cuts-Kabacan-61581443932536/'
    then 'https://github.com/libresuitex/librebarber/blob/main/SUPPORT.md' else facebook end,
  merchant = case when demo and merchant_account = 'simulation' and merchant = 'Urban Cuts • Simulation'
    then 'LibreBarber • Simulation' else merchant end,
  profile = profile - array_remove(array[
    case when profile->>'name' = 'Urban Cuts Kabacan' then 'name' end,
    case when profile->>'location' = 'Kabacan, Philippines' then 'location' end
  ], null)
where demo or not exists (select 1 from uc.staff);

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20261226000100_librebarber.sql','065fdf72b1a8a6094d1784daaf70b44702c032a50ed96843fc693e3099533442');
  execute $migration$
-- Private device addresses are deliberately excluded from portable snapshots.
create table uc.push_devices (
 id uuid primary key default gen_random_uuid(), account uuid not null,
 endpoint text not null unique, keys jsonb not null
);
create index push_by_account on uc.push_devices(account);
create table uc.push_log (
 device uuid references uc.push_devices on delete cascade,
 booking uuid not null, visit_time timestamptz not null,
 primary key(device,booking,visit_time)
);
alter table uc.push_devices enable row level security;
alter table uc.push_log enable row level security;
create policy server_only on uc.push_devices for all to urban_runtime using(true) with check(true);
create policy server_only on uc.push_log for all to urban_runtime using(true) with check(true);
grant select,insert,delete on uc.push_devices,uc.push_log to urban_runtime;

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20261227000100_device_reminders.sql','3e6d121c7bbd3419fb1c1839bcd695e64b32923697f68dcf327dc46a73e3a4f6');
  if exists(select from pg_roles where rolname='urban_runtime' and rolcanlogin) then
    raise exception 'Existing login preserved.';
  end if;
  app_password := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  execute format('alter role urban_runtime login password %L',app_password);
  if pg_temp.shop_status() <> 'ALREADY PREPARED' then
    raise exception 'Setup checks failed. No changes saved. Check your Supabase project.';
  end if;
  status := 'PREPARED';
  return next;
end $install$;

select * from pg_temp.prepare_shop();
