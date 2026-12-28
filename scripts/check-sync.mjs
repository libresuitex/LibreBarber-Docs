import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'

const repo = resolve(process.argv[2] || '../librebarber')
const text = (path) => readFileSync(path, 'utf8').replaceAll('\r\n', '\n')
const ref = text('scripts/bundle.mjs').match(/const ref = '([a-f0-9]{40})'/)?.[1]
assert.ok(
  ref && text('routes.js').includes(ref) && text('README.md').includes(ref),
  'Align the guide and database version',
)
const changed = execFileSync(
  'git',
  [
    '-C',
    repo,
    'diff',
    '--name-only',
    ref,
    'HEAD',
    '--',
    'supabase/migrations',
    'lib/database-url.ts',
    'scripts/hosting.mjs',
    'docs/settings.html',
  ],
  { encoding: 'utf8' },
)
assert.equal(changed, '', 'Installation requirements changed. Review ' + changed)
const files = ['check.sql', 'recover.sql', 'setup.sql']
const before = files.map(text)
execFileSync(process.execPath, ['scripts/bundle.mjs', repo])
for (const [i, file] of files.entries())
  assert.ok(text(file) === before[i], file + ' needs to be regenerated from the reviewed commit')
console.log('Guide and app setup agree.')
