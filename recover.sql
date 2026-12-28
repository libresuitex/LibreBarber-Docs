-- LibreBarber · 9b9f48dff156b8ba07bd399b3ee622e18791f39f · Supabase SQL Editor as postgres
-- Run the complete file. Temporary helpers disappear when the session ends.
-- Only for a verified unused installation BEFORE connecting a host. Replaces the old app password.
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

create or replace function pg_temp.replace_unused_password() returns table(status text,app_password text)
language plpgsql set search_path=pg_catalog as $install$
begin
  perform pg_advisory_xact_lock(721442);
  status := pg_temp.shop_status();
  if status <> 'ALREADY PREPARED' then
    return next;
    return;
  end if;
  if exists(select from uc.shop where approved or reservations)
     or exists(select from uc.audit) or exists(select from uc.shop_contacts) then
    status := 'SHOP IN USE';
    return next;
    return;
  end if;
  app_password := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  execute format('alter role urban_runtime login password %L',app_password);
  if pg_temp.shop_status() <> 'ALREADY PREPARED' then
    raise exception 'Setup checks failed. No changes saved. Check your Supabase project.';
  end if;
  status := 'PASSWORD REPLACED';
  return next;
end $install$;

select * from pg_temp.replace_unused_password();
