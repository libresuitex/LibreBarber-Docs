import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
const ref = '9b9f48dff156b8ba07bd399b3ee622e18791f39f'
const repo = process.argv[2]
if (!repo) throw Error('Pass the path to a LibreBarber checkout.')
const git = (...args) => execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8' })
const paths = git('ls-tree', '-r', '--name-only', ref, 'supabase/migrations').trim().split('\n')
if (paths.length !== 40) throw Error('Check migration count.')
const migrations = paths.map((path) => {
  const name = path.split('/').pop()
  const sql = git('show', ref + ':' + path).replaceAll('\r\n', '\n')
  if (!/^\d+_[a-z_]+\.sql$/.test(name) || /\$(install|migration)\$/.test(sql)) throw Error(name)
  const hash = createHash('sha256').update(sql).digest('hex')
  return { sql, record: "('" + name + "','" + hash + "')" }
})
const tables = migrations.flatMap(({ sql }) =>
  Array.from(sql.matchAll(/^create table (?:uc\.)?(\w+)/gim), (m) => m[1]),
)
if (new Set(tables).size !== 49) throw Error('Review the expected shop tables.')
const header = `-- LibreBarber · ${ref} · Supabase SQL Editor as postgres
-- Run the complete file. Temporary helpers disappear when the session ends.
`
const check = `create or replace function pg_temp.shop_status() returns text language plpgsql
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
     or exists(select required.name from unnest(array[${tables.map((t) => "'" + t + "'").join(',')}]) as required(name)
               except select tablename::text from pg_tables where schemaname='uc' and rowsecurity)
  then return 'CHECK PROJECT'; end if;
  if (select count(*) from librebarber_ops.migrations) <> ${paths.length}
     or exists(values ${migrations.map((m) => m.record).join(',\n                      ')}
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
`
writeFileSync(
  'check.sql',
  header +
    '-- Checks only. No shop records or passwords are changed or returned.\n' +
    check +
    'select pg_temp.shop_status() as status;\n',
)

// Execute the migrations only for a fresh project. A single function call is atomic,
// and the last statement returns the result grid even in editors that hide earlier rows.
const changes = migrations
  .map(
    ({ sql, record }) => `  execute $migration$
${sql}
$migration$;
  insert into librebarber_ops.migrations(name,checksum) values${record};`,
  )
  .join('\n')
for (const recovery of [false, true]) {
  const action = recovery ? 'replace_unused_password' : 'prepare_shop'
  const guard = recovery ? 'ALREADY PREPARED' : 'NEW PROJECT'
  const instructions = recovery
    ? 'Only for a verified unused installation BEFORE connecting a host. Replaces the old app password.'
    : 'Only for a new project. The script enables RLS. A repeat never changes a password.'
  writeFileSync(
    recovery ? 'recover.sql' : 'setup.sql',
    header +
      `-- ${instructions}
${check}
create or replace function pg_temp.${action}() returns table(status text,app_password text)
language plpgsql set search_path=pg_catalog as $install$
begin
  perform pg_advisory_xact_lock(721442);
  status := pg_temp.shop_status();
  if status <> '${guard}' then
    return next;
    return;
  end if;
${
  recovery
    ? `  if exists(select from uc.shop where approved or reservations)
     or exists(select from uc.audit) or exists(select from uc.shop_contacts) then
    status := 'SHOP IN USE';
    return next;
    return;
  end if;`
    : `  create schema librebarber_ops;
  create table librebarber_ops.migrations(name text primary key, checksum text not null, applied_at timestamptz default now());
  alter table librebarber_ops.migrations enable row level security;
${changes}
  if exists(select from pg_roles where rolname='urban_runtime' and rolcanlogin) then
    raise exception 'Existing login preserved.';
  end if;`
}
  app_password := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  execute format('alter role urban_runtime login password %L',app_password);
  if pg_temp.shop_status() <> 'ALREADY PREPARED' then
    raise exception 'Setup checks failed. No changes saved. Check your Supabase project.';
  end if;
  status := '${recovery ? 'PASSWORD REPLACED' : 'PREPARED'}';
  return next;
end $install$;

select * from pg_temp.${action}();
`,
  )
}
