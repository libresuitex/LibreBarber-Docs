const fields = [
  ['APP_MODE', 'production'],
  ['APP_ORIGIN', 'The exact public homepage, including https://. No final slash or /account.'],
  [
    'DATABASE_URL',
    'postgresql://urban_runtime.PROJECT_REF:APP_PASSWORD@POOLER_HOST:6543/postgres?sslmode=require',
  ],
  ['SUPABASE_URL', 'Your Supabase project URL'],
  ['SUPABASE_ANON_KEY', 'Your publishable key'],
  ['SUPABASE_SERVICE_ROLE_KEY', 'Your secret key, for the server only'],
  ['SESSION_SECRET', 'A random 64 character password'],
  ['MAINTENANCE_JOB_SECRET', 'A different random 64 character password'],
  ['ALLOW_LIVE_RESERVATIONS', 'false'],
  ['ALLOW_LIVE_GCASH', 'false'],
  ['REMINDERS_ENABLED', 'false'],
  ['PUSH_ENABLED', 'false'],
]
const tools = {
  keys: () =>
    `<dl>${fields.map(([key, value]) => `<div><dt><code>${key}</code></dt><dd>${value}</dd></div>`).join('')}</dl>`,
}
hooks.step = (s) =>
  s.tool === 'sql' && !matchMedia('print').matches
    ? tools.sql()
    : s.tool === 'keys' && !matchMedia('print').matches
      ? settingsGuide(s)
      : `<ol>${(s.tasks || []).map((task) => `<li>${task}</li>`).join('')}</ol>${tools[s.tool]?.(s) || ''}`
hooks.extra = (s) =>
  `<div class="check">${icon('CheckCircle')}<div><strong>Before you continue</strong><p>${s.check || 'Open the instructions above.'}</p></div></div>`
const commands = (...lines) =>
  lines
    .map(
      (line) =>
        `<div class="command"><code>${line}</code><button data-copy aria-label="Copy ${line}">${icon('Copy')} Copy</button></div>`,
    )
    .join('')
tools.startLocal = () => commands('npm ci', 'npm run dev')
async function copy(button, value) {
  try {
    await navigator.clipboard.writeText(value)
    button.textContent = 'Copied'
    if (button.hasAttribute('aria-label'))
      button.setAttribute(
        'aria-label',
        button.closest('.variable') && !button.closest('.generated') ? 'Copied ' + value : 'Copied',
      )
  } catch {
    const field = document.createElement('textarea')
    field.readOnly = true
    field.value = value
    field.setAttribute('aria-label', 'Select and copy this text')
    button.parentElement.after(field)
    field.select()
    button.textContent = 'Copy the selected text'
    button.removeAttribute('aria-label')
  }
}
main.addEventListener('click', (e) => {
  const b = e.target.closest('[data-copy]')
  if (b) void copy(b, b.previousElementSibling.textContent)
})
tools.operator = () => commands('npm run owner:setup', 'npm run doctor -- --database')
tools.dockerStart = () =>
  commands(
    'npm ci',
    'npm run setup',
    'npm run doctor',
    'npm run providers -- --init-storage --probe',
    'docker compose up -d --wait db',
    'npm run migrate -- --plan',
    'npm run migrate',
    'docker compose up --build -d --wait',
    'docker compose ps',
  )
tools.operations = () => commands('npm run backup')
