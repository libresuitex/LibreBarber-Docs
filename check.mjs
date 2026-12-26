// Read-only. Node 24. No credentials, writes or redirects.
import { createInterface } from 'node:readline/promises'
import { stdin, stdout } from 'node:process'
const ui = createInterface({ input: stdin, output: stdout })
try {
  const u = new URL(process.argv[2] || (await ui.question('Public shop address including https:// ? ')))
  if (
    !(
      u.protocol === 'https:' ||
      (u.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(u.hostname))
    ) ||
    u.username ||
    u.password ||
    u.search ||
    u.hash ||
    u.pathname !== '/'
  )
    throw Error()
  for (const [path, label, expected] of [
    ['/health/live', 'Server', 204],
    ['/health/ready', 'Shop database', 204],
    ['/manifest.webmanifest', 'App details', 200],
    ['/app-icon/192', 'Shop icon', 200],
  ]) {
    try {
      const r = await fetch(u.origin + path, { redirect: 'error', signal: AbortSignal.timeout(10000) })
      if (
        r.status !== expected ||
        (path.startsWith('/manifest') && !(await r.json()).name) ||
        (path.includes('icon') && !r.headers.get('content-type')?.includes('image/png'))
      )
        throw Error()
      console.log('PASS', label)
    } catch {
      console.log('CHECK', label, '· Review the address, host settings and deployment.')
      process.exitCode = 1
    }
  }
  console.log('Verify sign in and permissions separately before opening the shop.')
} catch {
  console.error('Use the plain HTTPS website address or a local demo address.')
  process.exitCode = 1
} finally {
  ui.close()
}
