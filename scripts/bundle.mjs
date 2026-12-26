import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
const ref = '487cb1f4fb3d3ea828c9c4ccd89121300421ab87'
const repo = process.argv[2]
if (!repo) throw Error('Pass the path to a LibreBarber checkout.')
const git = (...args) => execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8' })
const paths = git('ls-tree', '-r', '--name-only', ref, 'supabase/migrations').trim().split('\n')
if (paths.length !== 26) throw Error('Check migration count.')
let sql = `-- LibreBarber · ${ref} · NEW SUPABASE PROJECT ONLY
-- See LICENSE. Use the private SQL Editor as postgres. Run the entire file once.
begin;
do $$begin
 perform pg_advisory_xact_lock(721442);
 if to_regnamespace('uc') is not null or to_regnamespace('librebarber_ops') is not null
    or exists(select from pg_roles where rolname='urban_runtime') then
   raise exception 'Existing installation detected. Nothing was changed.';
 end if;
 if to_regclass('auth.users') is null or to_regclass('storage.buckets') is null then
   raise exception 'Wait for Auth and Storage to finish starting.';
 end if;
end$$;
create schema librebarber_ops;
create table librebarber_ops.migrations(name text primary key, checksum text not null, applied_at timestamptz default now());
`
for (const path of paths) {
  const name = path.split('/').pop()
  if (!/^\d+_[a-z_]+\.sql$/.test(name)) throw Error(name)
  const source = git('show', ref + ':' + path).replaceAll('\r\n', '\n')
  const hash = createHash('sha256').update(source).digest('hex')
  sql +=
    '\n-- ' +
    name +
    '\n' +
    source +
    "\ninsert into librebarber_ops.migrations(name,checksum) values('" +
    name +
    "','" +
    hash +
    "');\n"
}
sql += `
-- Generate the login in the database. No password is embedded in query history.
create function pg_temp.first_login() returns text language plpgsql as $body$
declare pw text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
begin
 if not exists(select from storage.buckets where id='merchant-private' and public=false) then
   raise exception 'Private storage is unavailable.';
 end if;
 if exists(select from pg_roles where rolname='urban_runtime' and rolcanlogin) then
   raise exception 'Existing login preserved.';
 end if;
 execute format('alter role urban_runtime login password %L',pw);
 return pw;
end $body$;
select pg_temp.first_login() as app_password;
commit;
`
writeFileSync('setup.sql', sql.trimEnd() + '\n')
