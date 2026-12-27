// This guide only copies public files. It never reads the clipboard or connects to a shop.
const dbChoice = (target, label, style = '') =>
  `<button class="${style}" data-db="${target}">${label}${icon('ArrowRight')}</button>`
const dbHeading = (place, title) => `<div class="db-place">${place}</div><h2 tabindex="-1">${title}</h2>`
const here = (title) => dbHeading('LibreBarber Docs · this tab', title)
const dbExample = (status, password = false) =>
  `<div class="db-example"><small>Example · Supabase Results</small>
  <table><thead><tr><th>status</th>${password ? '<th>app_password</th>' : ''}</tr></thead>
  <tbody><tr><td>${status}</td>${password ? '<td>••••••••••••</td>' : ''}</tr></tbody></table></div>`
const dbFiles = {
  start: ['check.sql', 'Copy database check', 'checkRun'],
  new: ['setup.sql', 'Copy setup SQL', 'setupRun'],
  replace: ['recover.sql', 'Copy replacement SQL', 'replaceRun'],
}
function dbCopy(stage) {
  const [file, label] = dbFiles[stage]
  return `<button class="primary" data-db-file="${file}">${icon('Copy')}${label}</button>
    <div class="db-feedback" role="status"></div>`
}
function dbRun(action, target) {
  return `${dbHeading('Switch to Supabase', action + ' copied')}
    <ol><li>Open ${dashboard('SQL Editor', 'sql/new?skip=true')}. Choose your shop if asked. Check the name at the top.
    <details><summary>Already in SQL Editor?</summary><p>If the editor is blank, use it. Otherwise click the <b>+</b> after the last tab at the top. Ignore the + beside Search queries.</p>
    <div class="db-tabs" aria-hidden="true">Untitled query <b>+</b> ← This one</div></details></li>
    <li>Click the first line of the blank editor. Press <b>Ctrl + V</b> (Mac <b>⌘ + V</b>). Leave the text unselected.</li>
    <li>Click the green <b>Run</b> once.
    <details><summary>Did a warning appear?</summary><p>If asked to confirm, choose <b>Run query</b>. If offered two RLS choices, choose <b>Run without RLS</b> only for the complete file copied here. LibreBarber sets up row level security itself. Leave existing protections on.</p></details></li></ol>
    <details class="examples"><summary>Where is Run?</summary>${walkthrough('Prepare the database')}</details>
    <p>Read <b>Results</b> below the editor. Come back to <b>this guide</b> and choose below.</p>
    ${dbChoice(target, 'I see results', 'primary')}${dbChoice('error', 'I see an error')}`
}
function dbPassword(status) {
  return `${dbHeading('Supabase · Results', 'Save the app password')}
    ${dbExample(status, true)}
    <p>If you see <b>${status}</b>, copy the 64 characters under <b>app_password</b> into your password manager. Scroll right if needed.</p>
    <p>Your website uses this password. Keep it private. You won’t see it again in the check.</p>
    ${dbChoice('ready', 'I saved the 64 characters', 'primary')}
    ${dbChoice('missing', 'No password or a different result')}`
}
const netlifyPath = () => location.hash.startsWith('#online/')
const websiteLater = () =>
  netlifyPath() ? 'Netlify starts in <b>Step 5</b>. Keep your fork on GitHub for now.' : ''
const databaseSteps = {
  start: () => `${here('Check your database')}
    <p>Start with a check. It shows one status and leaves your data unchanged. ${websiteLater()}</p>
    ${dbCopy('start')}
    <div class="db-divider">Already have a result?</div>
    ${dbChoice('prepared', 'I see ALREADY PREPARED')}${dbChoice('results', 'I see another result')}`,
  checkRun: () => dbRun('Database check', 'results'),
  results: () => `${here('What does the status say?')}
    <p>In Supabase, look under <b>Results → status</b>. These words are plain text. Select the matching answer <b>on this page</b>.</p>
    ${dbChoice('new', 'NEW PROJECT')}${dbChoice('prepared', 'ALREADY PREPARED')}
    ${dbChoice('used', 'SHOP IN USE')}${dbChoice('partial', 'CHECK PROJECT')}
    ${dbChoice('wait', 'WAIT FOR SUPABASE')}${dbChoice('other', 'Something else')}`,
  other: () => `${here('Which result do you see?')}
    ${dbChoice('setupResult', 'PREPARED')}${dbChoice('replaceResult', 'PASSWORD REPLACED')}${dbChoice('error', 'An error or no result')}`,
  new: () => `${here('Set up your new database')}
    <p>Continue only if the check says <b>NEW PROJECT</b> and this is a fresh project for your shop. Setup creates the tables and a password for the website.</p>
    ${dbCopy('new')}`,
  setupRun: () => dbRun('Setup SQL', 'setupResult'),
  setupResult: () => dbPassword('PREPARED'),
  missing: () => `${here('Check the word under status')}
    <p>If it says <b>ALREADY PREPARED</b>, the password column can be empty. Leave the query alone.</p>
    ${dbChoice('prepared', 'ALREADY PREPARED')}${dbChoice('results', 'Choose another status')}
    ${dbChoice('unsure', 'It says PREPARED or PASSWORD REPLACED but the value is blank')}`,
  prepared: () => `${here('You already installed the database')}
    ${dbExample('ALREADY PREPARED')}
    <p>This is normal. The check never shows a password. <b>Skip setup.</b> ${websiteLater()}</p>
    <p>Did you save the <b>app_password</b> from the first setup? It’s a 64-character password for your website.</p>
    ${dbChoice('host', 'I don’t have it or I’m not sure')}${dbChoice('ready', 'Yes, I saved it')}`,
  host: () => `${here('How far did you get?')}
    <p>Your result was <b>ALREADY PREPARED</b>. ${websiteLater()}</p>
    ${netlifyPath() ? '<p>Signing up for Netlify alone doesn’t connect a website.</p>' : ''}
    ${dbChoice('unused', netlifyPath() ? 'I only set up GitHub and Supabase' : 'No website uses this database')}
    ${dbChoice('connected', 'A website already uses this database')}
    ${dbChoice('unsure', 'I’m not sure')}`,
  unsure: () => `${here('Pause here')}
    <p>Keep the current password. Don’t run more SQL or create a website.</p>
    <p>If someone helped you, ask them “Did you connect a website to this Supabase project?” Share only the project name.</p>`,
  connected: () => `${here('Keep the existing website')}
    <p>Skip setup and password replacement. Keep the private <code>DATABASE_URL</code> setting. You do not need a second website.</p>
    ${link('Review the other website settings', netlifyPath() ? '#online/6' : '#other/4')}`,
  unused: () => `${here('Is this a new, unused shop?')}
    <p>You can get a new password in Supabase if you own this project and no website uses it. The old password will stop working.</p>
    ${dbChoice('replace', 'Yes, it’s my project and no website uses it')}${dbChoice('unsure', 'No or I’m not sure')}`,
  replace: () => `${here('Replace a lost app password')}
    <p>Copy the instructions here. Running them in Supabase will replace the old password. Save the new one when it appears.</p>
    ${dbCopy('replace')}`,
  replaceRun: () => dbRun('Replacement SQL', 'replaceResult'),
  replaceResult: () => dbPassword('PASSWORD REPLACED'),
  ready: () => `${here('Database ready')}
    <p>Keep the password in your password manager. ${netlifyPath() ? 'Now you can connect your GitHub copy to Netlify in Step 5. You’ll use the password in Step 6.' : 'You’ll need it for your website settings.'}</p>`,
  wait: () => `${here('Wait for Supabase to finish starting')}
    <p>When the project is ready, repeat only the check.</p>${dbChoice('start', 'Return to the database check')}`,
  used: () => `${here('This shop already has records')}
    <p>Stop here. Keep the current password and data. Check the project name with the shop owner.</p>`,
  partial: () => `${here('Check the project name')}
    <p>Some setup items are different or missing. Stop here. Keep the tables and password. Ask for help if the project name is correct.</p>`,
  error: () => `${here('Leave the database unchanged')}
    <p><b>Existing installation detected (P0001)</b> means setup stopped. If you already saw ALREADY PREPARED, choose it below. Otherwise run only the database check.</p>
    ${dbChoice('prepared', 'I saw ALREADY PREPARED')}${dbChoice('start', 'Show the database check')}
    <p>For other errors, stop and open Help. Keep passwords private.</p>`,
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
    stage === 'start' ? '' : `<button class="link" data-db-back>${icon('ArrowLeft')} Back</button>`
  const help = ['partial', 'error', 'used', 'unsure'].includes(stage) ? link('Open Help', '#help') : ''
  return databaseSteps[stage]() + '<div class="db-nav">' + back + help + '</div>'
}
function advanceDatabase(panel, stage, back = false) {
  const trail = (panel.trail ??= [])
  // After running SQL, go back to the status choices, never to a command to run it again.
  if (back) stage = trail.pop() || (panel.dataset.stage === 'host' ? 'prepared' : 'start')
  else if (stage === 'start' || stage === 'results') trail.length = 0
  else if (panel.dataset.stage.endsWith('Run') || stage === 'error')
    trail.splice(0, trail.length, 'results')
  else trail.push(panel.dataset.stage)
  panel.dataset.stage = stage
  panel.innerHTML = databasePanel(stage)
  panel.querySelector('h2').focus({ preventScroll: true })
  if (panel.getBoundingClientRect().top < 0) panel.scrollIntoView({ block: 'start' })
}
async function copyDatabaseFile(panel, button) {
  const [file, , next] = dbFiles[panel.dataset.stage]
  const feedback = panel.querySelector('.db-feedback')
  button.disabled = true
  let sql
  try {
    const response = await fetch(file, { cache: 'no-store' })
    if (!response.ok) throw Error()
    sql = await response.text()
    if (!sql.startsWith('-- LibreBarber') || !panel.contains(button) || !button.isConnected)
      throw Error()
  } catch {
    feedback.textContent = 'Could not load this file. Check your connection and try again.'
    button.disabled = false
    return
  }
  try {
    await navigator.clipboard.writeText(sql)
  } catch {
    button.hidden = true
    feedback.innerHTML = `<p>Automatic copy is blocked. With the text below selected, press <b>Ctrl + C</b> (Mac <b>⌘ + C</b>).</p>
      <textarea readonly aria-label="SQL to copy"></textarea>${dbChoice(next, 'I copied the full text', 'primary')}`
    const field = feedback.querySelector('textarea')
    field.value = sql
    field.focus()
    field.select()
    return
  }
  if (button.isConnected) advanceDatabase(panel, next)
}
main.addEventListener('click', (e) => {
  const button = e.target.closest('.db-guide button')
  if (!button) return
  const panel = button.closest('.db-guide')
  if (button.hasAttribute('data-db-file')) return void copyDatabaseFile(panel, button)
  if (button.hasAttribute('data-db-back')) return advanceDatabase(panel, null, true)
  if (Object.hasOwn(databaseSteps, button.dataset.db)) advanceDatabase(panel, button.dataset.db)
})
