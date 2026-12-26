// Local guide only. Never ask for database URLs, credentials or query output.
const dbChoice = (target, label) => `<button data-db="${target}">${label}${icon('ArrowRight')}</button>`
const dbExample = (status, password = false) =>
  `<div class="db-example"><small>Example · Supabase Results</small>
  <table><thead><tr><th>status</th>${password ? '<th>app_password</th>' : ''}</tr></thead>
  <tbody><tr><td>${status}</td>${password ? '<td>••••••••••••</td>' : ''}</tr></tbody></table></div>`
const dbRun = (name, file, expected, detail) => {
  const password = file !== 'check.sql'
  return `<h2 tabindex="-1">${name}</h2><p>${detail}</p>
  <ol><li>Click <b>Copy</b> below. This copies instructions for Supabase.
  ${assetButton(name, file)}</li>
  <li>Switch to <b>Supabase</b>. Check the project name. Open <b>SQL Editor</b> and click <b>+</b> to start a blank query.</li>
  <li>Paste with <b>Ctrl + V</b> (Mac: <b>⌘ + V</b>). Leave the text unselected. Click the green <b>Run</b> button once.
  <div class="deploy-note"><b>Only if prompted</b> · Choose <b>Run query</b>. If asked about RLS, choose <b>Run without RLS</b> for these files only. The installer enables row level security itself.</div></li>
  <li>Look at <b>Results</b> under the editor. ${password ? 'Find the second column, <b>app_password</b>. Scroll right if needed.' : 'Read the word or words under <b>status</b>.'}
  ${dbExample(expected, password)}</li>
  ${password ? '<li>Copy the 64 characters under <b>app_password</b> into your password manager. Save them as <b>LibreBarber app password</b>. Never share that value or a screenshot of it.</li>' : ''}</ol>
  ${password ? dbChoice('saved', 'I saved the app password') + dbChoice('missing', 'The password is missing or blank') : dbChoice('results', 'I can see my status')}
  ${dbChoice('error', 'I see an error')}`
}
const databaseSteps = {
  start: () =>
    dbRun(
      'Check database',
      'check.sql',
      'ALREADY PREPARED',
      'This checks whether LibreBarber is installed. Expect one status column only. This check never displays a password.',
    ),
  results:
    () => `<h2 tabindex="-1">What does your status say?</h2><p>Choose the exact words under Results. Keep passwords private.</p>
  ${dbChoice('prepared', 'ALREADY PREPARED')}${dbChoice('new', 'NEW PROJECT')}${dbChoice('used', 'SHOP IN USE')}${dbChoice('partial', 'CHECK PROJECT')}${dbChoice('wait', 'WAIT FOR SUPABASE')}${dbChoice('error', 'Something else')}`,
  prepared: () => `<h2 tabindex="-1">Your database is already prepared.</h2>
  ${dbExample('ALREADY PREPARED')}
  <p>You ran the check. It never shows a password. Skip the installation script.</p>
  <p><b>Did you save the LibreBarber app password?</b> This is the 64-character value from the first successful setup. Your website uses it to connect to the database. Your Supabase sign-in password is different.</p>
  ${dbChoice('host', 'I don’t have it or I’m not sure')}${dbChoice('saved', 'Yes, I saved it')}`,
  host: () => `<h2 tabindex="-1">Check Netlify before replacing anything</h2>
  <p>Leave Supabase alone for now. Replacing a password that a website uses can disconnect it.</p>
  <ol><li>${link('Open Netlify', 'https://app.netlify.com/')} and sign in to the team you used for your shop.</li>
  <li>Open your shop under <b>Projects</b> or <b>Apps</b>. If you never created one and no other host uses this database, choose the first option below.</li>
  <li>Choose <b>Project configuration → Environment variables</b>. If you see <b>Manage</b>, open it and search for <b>Environment variables</b>.</li>
  <li>Look for the name <code>DATABASE_URL</code>. Keep the value hidden.</li></ol>
  ${dbChoice('unused', 'No website uses this database')}${dbChoice('connected', 'I see DATABASE_URL')}${dbChoice('unsure', 'I can’t tell')}`,
  unsure: () =>
    `<h2 tabindex="-1">Keep the current password</h2><p>Do not run more SQL. If you cannot see the settings, ask the person who set up the website whether it uses this Supabase project. Check other teams or hosts too. If someone helps you, ask “Does our shop already use this Supabase database?” Send only the project name.</p>${dbChoice('host', 'Show me where to check again')}`,
  connected: () =>
    `<h2 tabindex="-1">Keep your saved connection</h2><p>Leave <code>DATABASE_URL</code> unchanged. If it already connects this shop, you do not need to enter the password again. When the other settings are ready, use the site check in this guide. If you are unsure which database it uses, ask the person who set up the site.</p>${link('Review website settings', location.hash.startsWith('#online/') ? '#online/6' : '#other/4')}`,
  unused: () =>
    `<h2 tabindex="-1">Is this your own unused project?</h2><p>Only replace the password if no website uses this database and nobody has started using the shop. The old app password will stop working.</p>${dbChoice('replace', 'Yes, it’s mine and unused')}${dbChoice('unsure', 'No or unsure')}`,
  replace: () =>
    dbRun(
      'Replace lost password',
      'recover.sql',
      'PASSWORD REPLACED',
      'Run this once in your unused project. It creates a replacement app password. Save the new value before closing Results.',
    ),
  new: () =>
    dbRun(
      'Set up a new shop',
      'setup.sql',
      'PREPARED',
      'Only continue if the check showed NEW PROJECT in a fresh Supabase project for this shop. This creates the tables and the app password.',
    ),
  missing: () =>
    `<h2 tabindex="-1">Leave the query open</h2><p>If the status says PREPARED or PASSWORD REPLACED, scroll right under Results to find <b>app_password</b>. If it is blank, do not run that query again. Check the status before continuing.</p>${dbChoice('saved', 'I found and saved it')}${dbChoice('prepared', 'It says ALREADY PREPARED')}`,
  saved: () =>
    `<h2 tabindex="-1">One last check</h2><p>In Supabase, open <b>Storage</b>. Find <code>merchant-private</code>. It must be private. If it is public or missing, stop and check the project.</p>${dbChoice('ready', 'It’s private and I saved the password')}${dbChoice('partial', 'It’s public or missing')}`,
  ready: () =>
    `<h2 tabindex="-1">Database ready</h2><p>Keep the app password in your password manager. You’ll use it in the website’s private <code>DATABASE_URL</code> setting.</p>`,
  wait: () =>
    `<h2 tabindex="-1">Give Supabase time to start</h2><p>Wait for the project to finish starting. Then repeat only the database check.</p>${dbChoice('start', 'Show the check')}`,
  used: () =>
    `<h2 tabindex="-1">This project has existing accounts or shop records</h2><p>Stop here. Keep the existing password and records. Confirm the project name with the shop owner.</p>`,
  partial: () =>
    `<h2 tabindex="-1">Check the project name</h2><p>Some setup items are different or missing. Don’t delete tables or replace the password. Confirm the project name and ask for help if it matches.</p>`,
  error: () =>
    `<h2 tabindex="-1">Pause before running anything else</h2><p>If you see “Existing installation detected” (P0001), run only Check database in a blank query. For other errors, open Help. Keep private details out of reports.</p>${dbChoice('start', 'Show the check')}`,
}
function databaseGuide() {
  const first = location.hash.endsWith('/prepared')
    ? 'prepared'
    : location.hash.endsWith('/connection')
      ? 'host'
      : 'start'
  return `<section class="db-guide" data-stage="${first}">${databasePanel(first)}</section>`
}
function databasePanel(stage) {
  const back =
    stage === 'results'
      ? '<button class="link" data-db="start">Back to the check</button>'
      : '<button class="link" data-db="results">Back to status choices</button>'
  if (stage === 'start') return dbChoice('results', 'I already ran the check') + databaseSteps.start()
  const help = ['partial', 'error', 'used', 'unsure'].includes(stage) ? link('Open Help', '#help') : ''
  if (stage === 'host' && location.hash.startsWith('#other/')) {
    return `<h2 tabindex="-1">Check your website host first</h2><p>Open your web service’s private settings and look for the name <code>DATABASE_URL</code> under environment variables or secrets. Leave its value hidden.</p>${dbChoice('connected', 'I see DATABASE_URL')}${dbChoice('unused', 'No website uses this database')}${dbChoice('unsure', 'I can’t tell')}${back}`
  }
  return databaseSteps[stage]() + help + back
}
main.addEventListener('click', (e) => {
  const stage = e.target.closest('[data-db]')?.dataset.db
  if (!stage || !Object.hasOwn(databaseSteps, stage)) return
  const panel = main.querySelector('.db-guide')
  panel.dataset.stage = stage
  panel.innerHTML = databasePanel(stage)
  const heading = panel.querySelector('h2')
  heading.focus({ preventScroll: true })
  panel.scrollIntoView({ block: 'start' })
})
