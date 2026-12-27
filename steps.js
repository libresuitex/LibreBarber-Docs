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
function instructionList(tasks) {
  return '<ol>' + tasks.map((task) => '<li>' + task + '</li>').join('') + '</ol>'
}
function downloadGuide() {
  const systems = [
    [
      'Windows',
      'Choose the <b>Windows Installer (.msi)</b> for your computer. Run the installer.',
      'Right click the ZIP. Choose <b>Extract All</b>.',
      'Click the folder address bar, type <code>cmd</code> and press Enter.',
    ],
    [
      'Mac',
      'Download and run the <b>macOS Installer (.pkg)</b>.',
      'Double click the ZIP.',
      'Open Terminal. Type <code>cd</code> and a space, drag the folder into Terminal, then press Return.',
    ],
    [
      'Linux',
      'Follow the Linux instructions for your distribution.',
      'Extract the ZIP.',
      'Open a terminal in this folder.',
    ],
  ]
  return (
    `<label class="system">Your computer <select id="platform">${systems.map(([name], i) => `<option value="${i}">${name}</option>`).join('')}</select></label>` +
    systems
      .map(
        ([, install, extract, open], i) =>
          `<div data-os="${i}" ${i ? 'hidden' : ''}>${instructionList([
            'Open <b>Get Node 24</b> below. Select version <b>24</b>. ' + install,
            'Click <b>Download app ZIP</b> below. ' + extract,
            'Open the extracted folder until you see <code>package.json</code>.',
            open,
          ])}</div>`,
      )
      .join('')
  )
}
main.addEventListener('change', (event) => {
  if (event.target.id === 'platform')
    for (const panel of main.querySelectorAll('[data-os]'))
      panel.hidden = panel.dataset.os !== event.target.value
})
hooks.step = (s, id, i) => {
  const tasks = [...(s.tasks || [])]
  const screen = !matchMedia('print').matches
  if (screen && s.tool === 'sql') return tools.sql()
  if (screen && s.tool === 'keys') return settingsGuide(s)
  if (screen && s.tool === 'download') return downloadGuide()
  if (screen && s.tool === 'startLocal') {
    tasks[0] += commands('npm ci')
    tasks[1] += commands('npm run dev')
    return (
      instructionList(tasks) +
      '<details class="demo-test"><summary>Optional · Check the demo</summary>' +
      verification() +
      '</details>'
    )
  }
  if (screen && id === 'online') {
    if (i === 4) return instructionList(tasks) + addressField()
    if (s.tool === 'templates') {
      const setup = [
        `Open ${dashboard('URL Configuration', 'auth/url-configuration')}. Paste this into <b>Site URL</b> and save.
          ${urlRow('Site URL', '')}`,
        `Under <b>Redirect URLs</b>, add these two addresses separately. Save both.
          ${urlRow('First address', '/account')}${urlRow('Second address', '/staff/login')}`,
        tasks[3],
        tasks[4],
      ]
      return (
        addressField() +
        '<div data-needs-address hidden>' +
        instructionList(setup) +
        '</div><div data-manual>' +
        instructionList(tasks) +
        '</div>' +
        tools.templates()
      )
    }
    if (s.tool === 'owner') {
      tasks[0] += tools.owner()
      if (shopOrigin)
        tasks[5] =
          'Open <a id="staff-address" target="_blank" rel="noopener noreferrer">Staff sign in ↗</a> and use the same account.'
      return instructionList(tasks)
    }
  }
  if (screen && s.tool === 'verify')
    return tools.verify() + '<div id="test-steps" hidden>' + instructionList(tasks.slice(1)) + '</div>'
  return instructionList(tasks) + (tools[s.tool]?.(s) || '')
}
hooks.extra = (s) =>
  `<div class="check">${icon('CheckCircle')}<div><strong>Ready to continue?</strong><p>${s.check || 'Open the instructions above.'}</p></div></div>`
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
    if (button.hasAttribute('aria-label')) button.setAttribute('aria-label', 'Copied')
  } catch {
    const previous = button.parentElement.nextElementSibling
    if (previous?.matches('textarea')) previous.remove()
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
