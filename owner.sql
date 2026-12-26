-- Private Supabase SQL Editor only. Replace the placeholder with your verified account UID.
do $$
declare account uuid := 'YOUR_VERIFIED_USER_ID';
begin
  perform pg_advisory_xact_lock(721442);
  if exists(select from uc.staff where owner)
    or not exists(select from uc.shop where id=1 and demo=false) then
    raise exception 'An owner already exists or this is not a new shop.';
  end if;
  if not exists(select from auth.users where id=account and email_confirmed_at is not null
    and deleted_at is null and banned_until is not distinct from null) then
    raise exception 'Confirm your account first and check its UID.';
  end if;
  insert into uc.staff(id,name,owner,barber) values(account,'Owner',true,false);
  insert into uc.audit(actor,action) values(account,'First owner bootstrap');
end $$;
