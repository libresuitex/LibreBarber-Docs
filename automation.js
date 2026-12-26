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
tools.templates = () => {
  const content = `<p>Before inviting customers, configure ${dashboard('SMTP Settings', 'auth/smtp')} with your email provider.</p>
    <p>In ${dashboard('Emails → Templates', 'auth/templates')}, open <b>Confirm signup</b>. Under <b>Body → Source</b>, paste the matching template below. Click <b>Save changes</b>.</p>
    <p>Repeat for <b>Reset password</b>. Test both links before opening bookings.</p>
    ${assetButton('Confirm signup', 'templates/confirm.txt')}${assetButton('Reset password', 'templates/reset.txt')}`
  if (matchMedia('print').matches) return '<h2>Later · Customer email setup</h2>' + content
  return `<details class="issue" id="customer-mail"><summary>Later · Set up customer emails</summary>${content}</details>`
}
// Keep this reference flat for paper. On screen, put each instruction beside its keys.

function settingGroup(id, title, rows, description, extra = '') {
  const initial =
    { connection: 'db', supabase: 'supabase', secrets: 'secrets' }[location.hash.split('/')[2]] || 'site'
  return `<details class="setting-group" id="group-${id}" name="settings" ${id === initial ? 'open' : ''}>
  <summary>${title} ${icon('CaretDown')}</summary>
  ${description}
  ${rows
    .map(([key, value]) => {
      const generate = ['SESSION_SECRET', 'MAINTENANCE_JOB_SECRET'].includes(key)
      return `<div class="setting-row variable">
      <div><b>Key</b><code>${key}</code><button data-copy aria-label="Copy key ${key}">${icon('Copy')} Copy key</button></div>
      <p><b>Value</b> ${value === 'false' || value === 'production' ? 'Type <code>' + value + '</code>' : value}</p>
      ${generate ? `<button data-secret aria-label="Generate value for ${key}">Generate value</button><div class="generated" role="status"></div>` : ''}
    </div>`
    })
    .join('')}
  ${extra}</details>`
}
// Only public connection parameters belong here. The password goes directly into the host.
function connectionGuide() {
  const netlify = location.hash.startsWith('#online/')
  const destination = netlify ? 'Netlify' : 'your website host'
  return `<section class="connection">
    <p>We’ll make one setting called <code>DATABASE_URL</code>. If your website already uses it, leave it unchanged.</p>
    <h3>1. Find the two rows in Supabase</h3>
    <p>Look for <b>Connection parameters</b> below the long connection string. Check that <b>port</b> says <b>6543</b>.</p>
    <details class="pool-help"><summary>Can’t see Connection parameters?</summary>
      <ol><li>In your Supabase project, click <b>Connect</b> at the top.</li>
      <li>Choose the <b>Direct</b> tab.</li>
      <li>Under <b>Connection Method</b>, choose <b>Transaction pooler</b>.</li>
      <li>Set <b>Type</b> to <b>URI</b>. Scroll down past <b>Shared pooler</b>.</li></ol>
    </details>
    <h3>2. Copy the first row</h3>
    <p><b>Supabase</b> · Click the two overlapping squares on the right of <b>host</b>. Skip <b>Copy all</b>.</p>
    <label>Paste host here<input id="pool-host" autocomplete="off" spellcheck="false" autocapitalize="none" placeholder="…pooler.supabase.com"></label>
    <h3>3. Copy the last row</h3>
    <p><b>Supabase</b> · Click the same icon beside <b>user</b>. Keep the entire value, including <b>postgres.</b></p>
    <label>Paste user here<input id="pool-user" autocomplete="off" spellcheck="false" autocapitalize="none" placeholder="postgres.…"></label>
    <p role="status" id="pool-message"></p>
    <div id="pool-output" hidden>
      <h3>4. Open ${destination}</h3>
      ${
        netlify
          ? `<ol><li>Open your shop’s <b>Environment variables</b> tab.</li>
      <li>Click <b>Add a variable</b>.</li><li>Choose <b>Add a single variable</b>. Leave the form open.</li></ol>`
          : '<p>Add a private server variable.</p>'
      }
      <h3>5. Fill in Key</h3>
      <p>Click <b>Copy key</b> here. Switch to ${destination} and paste into <b>Key</b>.</p>
      <div class="setting-row"><div><code>DATABASE_URL</code><button data-copy>Copy key</button></div></div>
      ${netlify ? '<p>Check <b>Contains secret values</b>. Leave <b>Functions</b> checked. Under <b>Values</b>, select <b>Different value for each deploy context</b>. Fill only <b>Production</b>.</p>' : ''}
      <h3>6. Fill in Value</h3>
      <p>Click <b>Copy template</b> here. Switch back to ${destination}. Paste into ${netlify ? 'the <b>Production</b> value field' : '<b>Value</b>'}. Wait before saving.</p>
      <div class="pool-value"><div><code id="pool-url"></code><button data-copy>Copy template</button></div></div>
      <h3>7. Add the password in ${destination}</h3>
      <p>The address contains the word <b>PASSWORD</b> as a temporary marker. Your saved app password goes in that spot.</p>
      ${netlify ? `<div class="deploy-note"><b>Seeing dots?</b><p>In Netlify, find <b>Production</b> under Values. Click the little <b>eye</b> at the far right of that box to see the address. Keep your screen private.</p></div>` : ''}
      <ol><li>Find <code>:PASSWORD@</code> in the address. If the word is hidden off to the left, click inside the box and press <b>Home</b>.</li>
      <li>Copy the 64-character <b>app_password</b> you saved during database setup.</li>
      <li>Back in ${destination}, drag across just the eight letters <mark>PASSWORD</mark>. Leave the colon and @ outside the selection.</li>
      <li>Press <b>Ctrl + V</b> (Mac <b>⌘ + V</b>). The rest of the address should stay in place.</li>
      ${netlify ? '<li>Click the eye again to hide the address. Click <b>Create variable</b> at the bottom left.</li>' : '<li>Save the variable.</li>'}</ol>
      <p><b>Can’t find PASSWORD?</b> If you already replaced it, skip the edit. If you’re unsure or didn’t save the app password, pause before saving. Never share the address or a screenshot of it.</p>
      <p class="deploy-note">You’re done when <b>DATABASE_URL</b> appears in the variable list. Return here and open <b>3. Supabase keys</b> below.</p>
    </div>
  </section>`
}
main.addEventListener('input', (event) => {
  const area = event.target.closest('.connection')
  if (!area) return
  const host = area.querySelector('#pool-host').value.trim()
  const user = area.querySelector('#pool-user').value.trim()
  const output = area.querySelector('#pool-output')
  const url = area.querySelector('#pool-url')
  const feedback = area.querySelector('#pool-message')
  output.hidden = true
  url.textContent = ''
  area.querySelectorAll('textarea').forEach((el) => el.remove())
  const button = url.nextElementSibling
  button.textContent = 'Copy template'
  button.removeAttribute('aria-label')
  feedback.textContent = ''
  const match = /^postgres\.([a-z0-9]{20})$/.exec(user)
  if (host && !/^[a-z0-9-]+\.pooler\.supabase\.com$/.test(host)) {
    feedback.textContent = 'Copy just the host row ending in .pooler.supabase.com.'
  } else if (user && !match) {
    feedback.textContent = 'Copy just the user row starting with postgres. Include the full username.'
  } else if (host && match) {
    url.textContent = `postgresql://urban_runtime.${match[1]}:PASSWORD@${host}:6543/postgres?sslmode=require`
    output.hidden = false
    feedback.textContent = 'Template ready. Add the password only in your website settings.'
  }
})

function settingsGuide(s) {
  const netlify = location.hash.startsWith('#online/')
  const instructions = (count) =>
    netlify
      ? `<p><b>Create ${count} variables in Netlify.</b> Repeat for each row.</p>
    <ol><li>Click <b>Add a variable → Add a single variable</b>.</li>
    <li>Copy the <b>Key</b> here. Paste it into Netlify’s <b>Key</b> box.</li>
    <li>Choose <b>Different value for each deploy context</b>. Paste or type the <b>Value</b> in <b>Production</b> only.</li>
    <li>Click <b>Create variable</b>. Start again for the next row.</li></ol>`
      : '<p>Add each Key and Value separately in your host’s private environment settings.</p>'
  const secret = netlify
    ? 'Check <b>Contains secret values</b>. Keep <b>Functions</b> included.'
    : 'Keep this private.'
  return `<div class="settings-guide">
    ${settingGroup('site', '1. Website', fields.slice(0, 2), netlify ? '<p>Open your Netlify project’s <b>Environment variables</b>.</p>' + instructions(2) : '<p>' + s.tasks[0] + '</p>')}
    ${settingGroup('db', '2. Database connection', [], '', connectionGuide())}
    ${settingGroup(
      'supabase',
      '3. Supabase keys',
      [
        [
          'SUPABASE_URL',
          'Supabase → <b>Connect → Framework</b>. Copy only the project URL, starting with <code>https://</code> and ending in <code>.supabase.co</code>.',
        ],
        [
          'SUPABASE_ANON_KEY',
          dashboard('Supabase API Keys', 'settings/api-keys') +
            ' → copy the full <b>Publishable key</b> starting with <code>sb_publishable_</code>.',
        ],
        [
          'SUPABASE_SERVICE_ROLE_KEY',
          dashboard('Supabase API Keys', 'settings/api-keys') +
            ' → copy the full <b>Secret key</b> starting with <code>sb_secret_</code>. ' +
            secret,
        ],
      ],
      instructions(3),
      '<p>Paste Supabase keys only in your host. Then open section 4.</p>',
    )}
    ${settingGroup(
      'secrets',
      '4. Secrets and live switches',
      fields
        .slice(6)
        .map(([key, value]) => [
          key,
          value === 'false' ? value : 'Click <b>Generate value</b> below, then <b>Copy</b>. ' + secret,
        ]),
      instructions(6),
    )}
    <div class="deploy-note"><b>After all 12 variables</b><p>${s.tasks[3]}</p></div>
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
    const el = e.target.closest('[data-secret]').nextElementSibling
    el.innerHTML = commands(secret) + '<p>Disappears here in 60 seconds.</p>'
    el.querySelector('button').setAttribute('aria-label', 'Copy generated secret')
    setTimeout(() => {
      if (el.textContent.includes(secret)) el.replaceChildren()
    }, 60000)
  }
})
