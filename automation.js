const assetButton = (label, file) =>
  `<div class="resource"><a href="${file}" download>${icon('DownloadSimple')}${label}</a><button aria-label="Copy ${label}" data-file="${file}">${icon('Copy')} Copy</button></div>`
tools.sql = (s) => {
  if (!matchMedia('print').matches) return databaseGuide()
  const guide = 'https://libresuitex.github.io/LibreBarber-Docs/#' + (s.manualPath || 'online/4')
  return `
<div class="deploy-note"><b>Warning after Run?</b> Choose <b>Run query</b> if asked. If offered two RLS options, use <b>Run without RLS</b> only for the full file from the guide. Setup enables row level security itself.</div>
<p><b>NEW PROJECT</b> · In the <a href="${guide}">guide</a>, choose <b>Copy setup SQL</b> for your new shop. Repeat steps 2–3 above in a blank query. Look for PREPARED and save the 64 characters under <b>app_password</b> in your password manager.</p>
<p><b>ALREADY PREPARED</b> · Skip setup. The check never shows a password. If you didn’t save it, <a href="${guide}/connection">continue here</a>. You don’t need to create a website. Only replace a password for your own unused project. Stop if you’re unsure.</p>
<p><b>SHOP IN USE or CHECK PROJECT</b> · Stop. Keep all data and passwords. Check the project name and ask for help.</p>
<p><b>WAIT FOR SUPABASE</b> · Wait for startup. Repeat the check only.</p>`
}
tools.owner = () => assetButton('First owner SQL', 'owner.sql')
tools.templates = () =>
  assetButton('Confirm signup', 'templates/confirm.txt') +
  assetButton('Reset password', 'templates/reset.txt')
// Keep this reference flat for paper. On screen, put each instruction beside its keys.

function settingGroup(id, title, rows, description, extra = '') {
  return `<details class="setting-group" id="group-${id}" name="settings" ${id === 'site' ? 'open' : ''}>
  <summary>${title} ${icon('CaretDown')}</summary>
  <p>${description}</p>
  ${rows
    .map(
      ([
        key,
        value,
      ]) => `<div class="setting-row"><div><code>${key}</code><button data-copy aria-label="Copy name ${key}">${icon('Copy')} Copy name</button></div>
  <p>${value}</p></div>`,
    )
    .join('')}
  ${extra}</details>`
}
function settingsGuide(s) {
  const generator = `<div class="resource"><b>Generate a secret</b><button data-secret>${icon('LockKey')} Generate</button></div>
  <p class="hint">Generate and copy one secret for SESSION_SECRET. Paste it into your host. Generate a new one for MAINTENANCE_JOB_SECRET. Each value disappears here after one minute.</p><div id="generated" role="status"></div>`
  return `<div class="settings-guide">
    <p>${s.tasks[0]}</p>
    <p class="help-copy">Work through these four groups in order. Copy each name into the host’s key field. Enter its value there. Never paste a password here.</p>
    ${settingGroup('site', '1. Website', fields.slice(0, 2), 'Use production for the first value and your complete website address starting with https:// for the second.')}
    ${settingGroup('db', '2. Database connection', fields.slice(2, 3), 'Already connected to this database? Leave the existing value alone. For a new connection, edit the example in the private value field. ' + s.tasks[1] + ' Keep <code>urban_runtime.</code> at the start of the username.')}
    ${settingGroup('supabase', '3. Supabase keys', fields.slice(3, 6), s.tasks[2])}
    ${settingGroup('secrets', '4. Secrets and live switches', fields.slice(6), 'Create two different secrets. For each of the last four values, type <b>false</b> to keep these features off.', generator)}
    <div class="deploy-note"><b>After all 12 settings</b><p>${s.tasks[3]}</p></div>
  </div>`
}
main.addEventListener('click', async (e) => {
  const file = e.target.closest('[data-file]')
  if (file) {
    try {
      const r = await fetch(file.dataset.file, { cache: 'no-store' })
      if (!r.ok) throw Error()
      await copy(file, await r.text())
    } catch {
      file.textContent = 'Use download instead'
    }
  }
  if (e.target.closest('[data-secret]')) {
    const secret = Array.from(crypto.getRandomValues(new Uint8Array(32)), (n) =>
      n.toString(16).padStart(2, '0'),
    ).join('')
    const el = document.getElementById('generated')
    el.innerHTML = commands(secret)
    el.querySelector('button').setAttribute('aria-label', 'Copy generated secret')
    setTimeout(() => {
      if (el.textContent.includes(secret)) el.replaceChildren()
    }, 60000)
  }
})
