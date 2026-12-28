-- LibreBarber · 9b9f48dff156b8ba07bd399b3ee622e18791f39f · Supabase SQL Editor as postgres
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
    if exists(select from auth.users) or exists(select from storage.buckets where id='merchant-private') then return 'CHECK PROJECT'; end if;
    return 'NEW PROJECT';
  end if;
  if to_regclass('librebarber_ops.migrations') is null
     or not exists(select from pg_roles where rolname='urban_runtime' and rolcanlogin
                   and not rolsuper and not rolbypassrls and not rolcreaterole and not rolcreatedb)
     or not exists(select from storage.buckets where id='merchant-private' and public=false)
     or exists(select required.name from unnest(array['shop','hours','overrides','services','chairs','customers','staff','skills','shifts','periods','bookings','claims','payments','cases','audit','limits','demo_users','sessions','simulated_transactions','demo_recovery','waitlist','waitlist_alerts','booking_reminders','booking_updates','waitlist_closure_notices','shop_images','shop_contacts','push_devices','push_log','register_shifts','sales','settlements','sale_corrections','products','suppliers','purchase_orders','recipes','stock_moves','club_settings','members','passports','client_notes','visit_feedback','reward_events','authenticators','privacy_requests','incidents','return_reminders','daily_digest']) as required(name)
               except select tablename::text from pg_tables where schemaname='uc' and rowsecurity)
  then return 'CHECK PROJECT'; end if;
  if (select count(*) from librebarber_ops.migrations) <> 40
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
                      ('20261227000100_device_reminders.sql','3e6d121c7bbd3419fb1c1839bcd695e64b32923697f68dcf327dc46a73e3a4f6'),
                      ('20261228000100_register.sql','2e24df2dbd3f10cf2f70601b495d2c65440069e66280d4f30a046af9bd88fbb0'),
                      ('20261229000100_inventory.sql','f51686cc6a810b3d873dad6874ac8b3c2c36298ff8c1a3766d3e25d5d694a53c'),
                      ('20261230000100_customers.sql','7c9577cac2a2839c761a5a1a5006cce5ebef1929c29c1a9eb3d716172a8db61f'),
                      ('20261231000100_shift_indexes.sql','361fd0a07b50dde3426d5659e9eeae903e020be080c40bf78945c213550f9fb4'),
                      ('20270101000100_sessions.sql','aa2106840ea67138e281c4302c2b9a7597ae6754396d7deef93e26eda6875696'),
                      ('20270101000200_authenticators.sql','fc6178c73a4d23ad039800872191dcc692530bb0630ee07d7a3cf6d914391f5e'),
                      ('20270101000300_privacy.sql','5917d714460e7839645bb66a4d6ea82a666911348e483bfb0a72a81c44d01a3f'),
                      ('20270101000400_hot_paths.sql','7227bdbd0e848c1bbaa2d991d433721d0ae4210bf53c2438c8c452afd0e2e1c9'),
                      ('20270101000500_incidents.sql','85033a31785f40111214295bb5f7a0ae4d68d727b0be7551e2a820e67fff6933'),
                      ('20270101000600_online_pause.sql','afe6be874a44abba2675057302136503d8915f6e3613d61c32208117d60168e7'),
                      ('20270102000100_portraits.sql','0b4c272e09519701bb96ce3c91f3710560ffabe6aeadbe9670ecd222eb5bfdf7'),
                      ('20270102000200_service_photos.sql','96bdeb400ac37c29a5411eecab088d220f7f8ec91710b9b2120457def7d387f4'),
                      ('20270103000100_rebooking.sql','04d70a717ed4394670eb68ec58c37935ec916935edb19ca0010afee7a1b7ab69'),
                      ('20270104000100_daily_digest.sql','f38dd3d62059b666281ce299f987d11330aba650f3bd3f36030fac87bb33c7c1')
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
  execute $migration$
-- Keep original receipts intact. Corrections are independent ledger events.
create table uc.register_shifts (
 id uuid primary key default gen_random_uuid(), cashier uuid not null references uc.staff,
 opened timestamptz not null default clock_timestamp(), opening integer not null check(opening>=0),
 closed timestamptz, counted bigint check(counted>=0), expected bigint,
 check ((closed is null and counted is null and expected is null) or
 (closed is not null and counted is not null and expected is not null))
);
create unique index one_open_drawer on uc.register_shifts(cashier) where closed is null;
create table uc.sales (
 id uuid primary key, cashier uuid not null references uc.staff, booking uuid references uc.bookings,
 drawer uuid references uc.register_shifts, created timestamptz not null default clock_timestamp(),
 receipt jsonb not null, fingerprint text not null
);
create index sales_by_time on uc.sales(created);
create index sales_by_drawer on uc.sales(drawer);
create table uc.settlements (
 booking uuid primary key references uc.bookings, sale uuid unique not null references uc.sales
);
create table uc.sale_corrections (
 sale uuid primary key references uc.sales, actor uuid not null references uc.staff,
 drawer uuid references uc.register_shifts, created timestamptz not null default clock_timestamp(),
 kind text not null check(kind in ('refund','void')), reason text not null check(length(trim(reason)) between 1 and 200)
);
create index corrections_by_time on uc.sale_corrections(created);
create table uc.products (
 id uuid primary key default gen_random_uuid(), name text not null check(length(trim(name)) between 1 and 80),
 price integer not null check(price>0), active boolean not null default true
);
create unique index active_product on uc.products(lower(name)) where active;
do $$
declare relation text;
begin
 foreach relation in array array['register_shifts','sales','settlements','sale_corrections','products'] loop
  execute format('alter table uc.%I enable row level security',relation);
  execute format('create policy server_only on uc.%I for all to urban_runtime using(true) with check(true)',relation);
  execute format('grant select,insert on uc.%I to urban_runtime',relation);
 end loop;
end $$;
grant update(active) on uc.products to urban_runtime;
grant update(closed,counted,expected) on uc.register_shifts to urban_runtime;
grant delete on uc.settlements to urban_runtime;

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20261228000100_register.sql','2e24df2dbd3f10cf2f70601b495d2c65440069e66280d4f30a046af9bd88fbb0');
  execute $migration$
-- Existing register items remain untracked until an owner opts in.
alter table uc.products
 drop constraint products_price_check,
 add column supply boolean not null default false,
 add column tracked boolean not null default false,
 add column unit text not null default 'pcs' check(unit in ('pcs','ml','g')),
 add column quantity integer not null default 0 check(quantity>=0),
 add column worth bigint not null default 0 check(worth between 0 and 9007199254740991),
 add column threshold integer not null default 0 check(threshold>=0),
 add column revision integer not null default 0,
 add column category text not null default '',
 add column description text not null default '',
 add column barcode text,
 add column photo text not null default '',
 add constraint product_type check((supply and price=0 and tracked) or (not supply and price>0 and unit='pcs')),
 add constraint tracked_stock check(tracked or (quantity=0 and worth=0));
create unique index distinct_barcode on uc.products(barcode) where active;
grant update(name,price,tracked,quantity,worth,revision,category,description,threshold,barcode,photo) on uc.products to urban_runtime;

create table uc.suppliers (
 id uuid primary key default gen_random_uuid(), name text not null, contact text not null,
 notes text not null, revision integer not null default 0
);
create unique index supplier_name on uc.suppliers(lower(name));
create table uc.purchase_orders (
 id uuid primary key, supplier uuid not null references uc.suppliers,
 lines jsonb not null, created timestamptz not null default clock_timestamp(),
 actor uuid not null references uc.staff, status text not null default 'ordered' check(status in ('ordered','received','cancelled')),
 resolved timestamptz, resolved_by uuid references uc.staff
);
create table uc.recipes (
 service text references uc.services, product uuid references uc.products, amount integer not null check(amount>0),
 primary key(service,product)
);
create table uc.stock_moves (
 id uuid primary key default gen_random_uuid(), product uuid not null references uc.products,
 actor uuid not null references uc.staff, created timestamptz not null default clock_timestamp(),
 kind text not null, delta integer not null check(delta<>0), balance integer not null check(balance>=0),
 cost bigint not null, revenue bigint not null default 0, note text not null default '',
 sale uuid references uc.sales, booking uuid references uc.bookings, purchase uuid references uc.purchase_orders
);
create index stock_date on uc.stock_moves(created desc,id);
create index product_history on uc.stock_moves(product,created desc);
create unique index sale_stock_once on uc.stock_moves(sale,product,kind) where sale is not null;
create unique index visit_stock_once on uc.stock_moves(booking,product) where booking is not null;
create unique index order_stock_once on uc.stock_moves(purchase,product) where purchase is not null;
do $$
declare relation text;
begin
 foreach relation in array array['suppliers','purchase_orders','recipes','stock_moves'] loop
  execute format('alter table uc.%I enable row level security',relation);
  execute format('create policy server_only on uc.%I for all to urban_runtime using(true) with check(true)',relation);
  execute format('grant select,insert on uc.%I to urban_runtime',relation);
 end loop;
end $$;
grant update on uc.suppliers to urban_runtime;
grant update(status,resolved,resolved_by) on uc.purchase_orders to urban_runtime;
grant update(amount),delete on uc.recipes to urban_runtime;

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20261229000100_inventory.sql','f51686cc6a810b3d873dad6874ac8b3c2c36298ff8c1a3766d3e25d5d694a53c');
  execute $migration$
create table uc.club_settings (
 id integer primary key check(id=1), rules jsonb not null default '{}', revision integer not null default 0
);
insert into uc.club_settings(id) values (1);
create table uc.members (
 customer uuid primary key references uc.customers,
 joined boolean not null default false,
 code uuid unique not null default gen_random_uuid(),
 referred_by uuid references uc.customers,
 birthday text, reminders boolean not null default false,
 check(customer is distinct from referred_by)
);
create table uc.passports (
 booking uuid primary key references uc.bookings,
 customer uuid not null references uc.customers,
 style text not null default '', guard text not null default '', length text not null default '',
 instructions text not null default '', shared boolean not null default false,
 photo text, consented timestamptz, check((photo is null)=(consented is null)),
 revision integer not null default 0
);
create table uc.client_notes (
 customer uuid primary key references uc.customers, actor uuid not null references uc.staff,
 body text not null, revision integer not null default 0
);
create table uc.visit_feedback (
 booking uuid primary key references uc.bookings, customer uuid not null references uc.customers,
 stars int not null check(stars between 1 and 5), body text not null, created timestamptz default clock_timestamp()
);
-- One row per source payment and beneficiary. Corrections invalidate the row through a join.
create table uc.reward_events (
 sale uuid references uc.sales, customer uuid references uc.customers,
 points int not null, stamps int not null, perk text not null, birthday_year integer,
 primary key(sale,customer)
);
create index rewards_by_customer on uc.reward_events(customer);
do $$
declare relation text;
begin
 foreach relation in array array['members','club_settings','passports','client_notes','visit_feedback','reward_events'] loop
  execute format('alter table uc.%I enable row level security',relation);
  execute format('create policy server_only on uc.%I for all to urban_runtime using(true) with check(true)',relation);
  execute format('grant select,insert on uc.%I to urban_runtime',relation);
 end loop;
end $$;
grant update on uc.members,uc.club_settings,uc.passports,uc.client_notes to urban_runtime;
grant delete on uc.passports,uc.visit_feedback to urban_runtime;

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20261230000100_customers.sql','7c9577cac2a2839c761a5a1a5006cce5ebef1929c29c1a9eb3d716172a8db61f');
  execute $migration$
-- Keep historical sales and closed visits out of the active scheduling indexes.
create index if not exists booking_deadlines on uc.bookings(hold_until)
  where state='hold';
create index if not exists pending_visits on uc.bookings(starts_at)
  where state in ('review','request');
create index if not exists reserved_until on uc.bookings(blocked_until)
  where state in ('hold','review','confirmed');
create index if not exists shift_activity on uc.audit(action text_pattern_ops,id desc);

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20261231000100_shift_indexes.sql','361fd0a07b50dde3426d5659e9eeae903e020be080c40bf78945c213550f9fb4');
  execute $migration$
alter table uc.sessions
  add column handle uuid not null default gen_random_uuid() unique,
  add column device text not null default 'Browser',
  add column created timestamptz not null default now();
create index sessions_by_account on uc.sessions(user_id,expires);

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20270101000100_sessions.sql','aa2106840ea67138e281c4302c2b9a7597ae6754396d7deef93e26eda6875696');
  execute $migration$
alter table uc.sessions add column pending boolean not null default false;
create table uc.authenticators (
 user_id uuid primary key,
 sealed text not null,
 counter bigint not null,
 recovery text not null
);
alter table uc.authenticators enable row level security;
grant select, insert, update, delete on uc.authenticators to urban_runtime;
create policy server_only on uc.authenticators for all to urban_runtime using(true) with check(true);

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20270101000200_authenticators.sql','fc6178c73a4d23ad039800872191dcc692530bb0630ee07d7a3cf6d914391f5e');
  execute $migration$
create table uc.privacy_requests(
 id uuid primary key default gen_random_uuid(),
 requester uuid not null,
 kind text not null check(kind in ('copy','delete')),
 created timestamptz not null default now(),
 reviewed timestamptz,
 reviewer uuid
);
create unique index privacy_outstanding on uc.privacy_requests(requester,kind) where reviewed is null;
alter table uc.privacy_requests enable row level security;
grant select,insert,update on uc.privacy_requests to urban_runtime;
create policy server_only on uc.privacy_requests for all to urban_runtime using(true) with check(true);

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20270101000300_privacy.sql','5917d714460e7839645bb66a4d6ea82a666911348e483bfb0a72a81c44d01a3f');
  execute $migration$
create index if not exists expiry_sessions on uc.sessions(expires);
create index if not exists expiry_limits on uc.limits(expires);
create index if not exists recent_completed on uc.bookings(completed_at)
  where state='confirmed' and attendance='completed';
create index if not exists visits_by_start on uc.bookings(starts_at);

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20270101000400_hot_paths.sql','7227bdbd0e848c1bbaa2d991d433721d0ae4210bf53c2438c8c452afd0e2e1c9');
  execute $migration$
create table uc.incidents (
 day date not null,
 area text not null,
 hits integer not null default 1,
 latest timestamptz not null default now(),
 primary key(day,area)
);
alter table uc.incidents enable row level security;
grant select,insert,update,delete on uc.incidents to urban_runtime;
create policy server_only on uc.incidents for all to urban_runtime using(true) with check(true);

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20270101000500_incidents.sql','85033a31785f40111214295bb5f7a0ae4d68d727b0be7551e2a820e67fff6933');
  execute $migration$
alter table uc.shop add column online_paused boolean not null default false;

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20270101000600_online_pause.sql','afe6be874a44abba2675057302136503d8915f6e3613d61c32208117d60168e7');
  execute $migration$
alter table uc.shop_images drop constraint shop_images_kind_check;
alter table uc.shop_images add constraint shop_images_kind_check
 check (kind in ('hero','logo') or kind like 'portrait:%');

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20270102000100_portraits.sql','0b4c272e09519701bb96ce3c91f3710560ffabe6aeadbe9670ecd222eb5bfdf7');
  execute $migration$
alter table uc.shop_images drop constraint shop_images_kind_check;
alter table uc.shop_images add constraint shop_images_kind_check
 check (kind in ('hero','logo') or kind like 'portrait:%' or kind like 'service:%');

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20270102000200_service_photos.sql','96bdeb400ac37c29a5411eecab088d220f7f8ec91710b9b2120457def7d387f4');
  execute $migration$
create table uc.return_reminders (
 account uuid primary key references uc.customers on delete cascade,
 opted_in timestamptz default now(),
 last_visit uuid,
 attempted_at timestamptz
);
alter table uc.return_reminders enable row level security;
grant select,insert,update,delete on uc.return_reminders to urban_runtime;
create policy server_only on uc.return_reminders for all to urban_runtime using(true) with check(true);
create index completed_customer_cuts on uc.bookings(customer,starts_at desc) where attendance='completed' and state='confirmed';

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20270103000100_rebooking.sql','04d70a717ed4394670eb68ec58c37935ec916935edb19ca0010afee7a1b7ab69');
  execute $migration$
create table uc.daily_digest (
 account uuid primary key references uc.staff on delete cascade,
 enabled boolean not null default true,
 last_day date,
 attempted_at timestamptz
);
alter table uc.daily_digest enable row level security;
grant select,insert,update,delete on uc.daily_digest to urban_runtime;
create policy server_only on uc.daily_digest for all to urban_runtime using(true) with check(true);

$migration$;
  insert into librebarber_ops.migrations(name,checksum) values('20270104000100_daily_digest.sql','f38dd3d62059b666281ce299f987d11330aba650f3bd3f36030fac87bb33c7c1');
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
