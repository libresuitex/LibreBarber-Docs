const assetButton = (label, file) =>
  `<div class="resource"><a href="${file}" download>${icon('DownloadSimple')}${label}</a><button aria-label="Copy ${label}" data-file="${file}">${icon('Copy')} Copy</button></div>`
tools.sql = () => {
  if (matchMedia('print').matches)
    return `
<p>Open <a href="https://libresuitex.github.io/LibreBarber-Docs/#online/4">Step 4 online</a> for Copy buttons, or open <a href="check.sql" download>Check database</a> and copy the entire file.</p>
<div class="deploy-note"><b>RLS warning?</b> Choose <b>Run without RLS</b> for these files only. Setup enables row level security itself. If the only confirmation is <b>Run query</b>, select it.</div>
<p><b>NEW PROJECT</b> · For a new shop, run <a href="setup.sql" download>Database setup SQL</a> once. Save the <code>app_password</code> next to PREPARED in your password manager.</p>
<p><b>ALREADY PREPARED</b> · The check never shows a password. Skip setup. If you lost the password, <a href="https://libresuitex.github.io/LibreBarber-Docs/#online/4/connection">check Netlify first</a>. Look under Project configuration → Environment variables for DATABASE_URL. If it exists or you are unsure, stop. Only for your own unused project with no host, run <a href="recover.sql" download>Replace lost password</a> once. Save the replacement. The old password stops working.</p>
<p><b>SHOP IN USE or CHECK PROJECT</b> · Stop. Keep all data. Verify your project and contact support.</p>
<p><b>WAIT FOR SUPABASE</b> · Wait for startup and repeat the check.</p>`
  return databaseGuide()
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
    ${settingGroup('db', '2. Database connection', fields.slice(2, 3), s.tasks[1] + ' Edit the example in your host’s private value field. Keep <code>urban_runtime.</code> at the start of the username.')}
    ${settingGroup('supabase', '3. Supabase keys', fields.slice(3, 6), s.tasks[2])}
    ${settingGroup('secrets', '4. Secrets and live switches', fields.slice(6), 'Create two different secrets. For each of the last four values, type <b>false</b> to keep these features off.', generator)}
    <div class="deploy-note"><b>After all 12 settings</b><p>${s.tasks[3]}</p></div>
  </div>`
}
tools.deploy = () =>
  `<div class="resource"><b>Import your own fork</b><a href="https://app.netlify.com/start" target="_blank" rel="noopener">Connect repository ${icon('ArrowUpRight')}</a></div><p class="hint">Netlify reads the build settings from your copy. Review your project name and plan before approving deployment.</p>`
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
