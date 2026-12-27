const fields = [
  ['APP_MODE', 'production'],
  ['APP_ORIGIN', 'Your main https:// address without a final slash.'],
  ['SUPABASE_POOLER_HOST', 'Host from Transaction pooler, port 6543'],
  ['SUPABASE_URL', 'Your project URL ending in .supabase.co'],
  ['APP_DATABASE_PASSWORD', 'The app_password you saved in database setup'],
  ['SUPABASE_ANON_KEY', 'Your publishable key'],
  ['SUPABASE_SERVICE_ROLE_KEY', 'Your secret key'],
  ['SESSION_SECRET', 'A new random secret'],
  ['MAINTENANCE_JOB_SECRET', 'A different random secret'],
  ['OWNER_SETUP_CODE', 'Generate a private owner code. Save it for first sign-in.'],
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
      return (
        addressField() +
        `<div class="sign-tasks" data-needs-address hidden>
      <section class="variable"><h2 tabindex="-1"><span>1 of 3</span> Save the homepage</h2>
      <p>Open ${dashboard('URL Configuration', 'auth/url-configuration')}. Paste the address below into <b>Site URL</b>. Save.</p>
      ${urlRow('Site URL', '')}</section>
      <section class="variable" hidden><h2 tabindex="-1"><span>2 of 3</span> Add two redirects</h2>
      <p>Stay on the same page. Under <b>Redirect URLs</b>, add each address separately. Save both.</p>
      ${urlRow('First address', '/account')}${urlRow('Second address', '/staff/login')}</section>
      <section class="variable" hidden><h2 tabindex="-1"><span>3 of 3</span> Turn on email sign-in</h2>
      <p>${tasks[3]} Save any changes.</p><p>${tasks[4]}</p>${tools.templates()}</section>
      <div class="variable-actions"><button data-sign="-1" hidden>Previous</button><button class="primary" data-sign="1">I saved the homepage</button></div>
      </div>`
      )
    }
    if (s.tool === 'owner') {
      return (
        addressField() +
        `<div data-needs-address hidden>
      <a id="staff-address" class="primary" target="_blank" rel="noopener noreferrer">Open owner setup ↗</a>
      ${instructionList(tasks.slice(1, 3))}
      <details class="issue"><summary>After the welcome screen opens</summary><p>${tasks[3]}</p>${netlifyLink('configuration/env', 'Open Netlify variables')}</details>
      ${tools.owner()}</div>`
      )
    }
  }
  if (screen && s.tool === 'verify')
    return tools.verify() + '<div id="test-steps" hidden>' + instructionList(tasks.slice(1)) + '</div>'
  return instructionList(tasks) + (tools[s.tool]?.(s) || '')
}
function displaySignTask(index, focus = false) {
  const area = main.querySelector('.sign-tasks')
  const article = area.closest('article')
  const cards = area.querySelectorAll('.variable')
  if (!cards[index]) return
  cards.forEach((card, n) => (card.hidden = n !== index))
  area.dataset.at = index
  const finish = index === cards.length - 1
  const next = area.querySelector('[data-sign="1"]')
  next.hidden = finish
  next.textContent = index ? 'I saved both redirects' : 'I saved the homepage'
  area.querySelector('[data-sign="-1"]').hidden = index === 0
  article.querySelector('.actions a:first-child').hidden = index !== 0
  article.querySelector('.check').hidden = !finish
  article.querySelector('.actions .primary').hidden = !finish
  if (focus) cards[index].querySelector('h2').focus()
}
main.addEventListener('click', (event) => {
  const button = event.target.closest('[data-sign]')
  if (button)
    displaySignTask(Number(button.closest('.sign-tasks').dataset.at) + Number(button.dataset.sign), true)
})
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
