// Positions refer to the same ordered list printed in the manual.
const groups = [
  ['Website', 0, 2],
  ['Database connection', 2, 3],
  ['Supabase keys', 3, 6],
  ['Secrets and switches', 6, 12],
]
const settingCount = fields.length
const settingLabels = [
  'Website mode',
  'Website address',
  'Database connection',
  'Supabase address',
  'Publishable key',
  'Secret key',
  'Session secret',
  'Maintenance secret',
  'Bookings',
  'GCash',
  'Reminders',
  'Notifications',
]
function startingVariable(id) {
  const section = location.hash.split('/')[2]
  const links = { site: 0, connection: 2, supabase: 3, secrets: 6, deploy: settingCount }
  return Object.hasOwn(links, section) ? links[section] : (saved[id]?.variable ?? 0)
}
const copyLine = (value, label) =>
  `<div class="copy-line"><code>${value}</code><button data-copy>${icon('Copy')}${label}</button></div>`
const privateSetting = (index) => [2, 5, 6, 7].includes(index)
function settingValue(index, netlify) {
  switch (index) {
    case 1:
      return netlify
        ? addressField() + `<div data-needs-address hidden>${urlRow('Value', '')}</div>`
        : '<p>Use the main https:// address without a final slash.</p>'
    case 3:
      return `<div id="project-address" hidden></div><p id="project-hint">In Supabase, open <b>Connect → Framework</b>. Copy just the URL from <code>https://</code> through <code>.supabase.co</code>.</p>`
    case 4:
    case 5: {
      const key = index === 4 ? 'Publishable' : 'Secret'
      return `<p>Open ${dashboard('Supabase API Keys', 'settings/api-keys')}. Copy the full <b>${key} key</b> starting with <code>sb_${key.toLowerCase()}_</code>. Paste it only in ${netlify ? 'Netlify' : 'your host'}.</p>`
    }
    case 6:
    case 7:
      return `<button class="make-secret" data-secret>Generate and copy value</button><div class="generated" role="status"></div><p class="hint">Use a different value for each secret. Keep existing secrets if already set.</p>`
    default:
      return copyLine(fields[index][1], 'Copy value')
  }
}
function settingCard(index, netlify) {
  const key = fields[index][0]
  const save = netlify ? 'Click <b>Create variable</b> in Netlify.' : 'Save the variable on your host.'
  const value = netlify ? 'Production' : 'Value'
  const setup = netlify
    ? `<p>In <b>Environment variables</b>, choose <b>Add a variable → Add a single variable</b>.</p>`
    : '<p>Open your host’s private server settings and add a variable.</p>'
  const privacy = netlify
    ? `<p>${privateSetting(index) ? 'Check <b>Contains secret values</b>. Keep <b>Functions</b> included. ' : ''}Select <b>Different value for each deploy context</b>. Fill only <b>Production</b>.</p>`
    : ''
  const form = `<div class="setting-row">${setup}
 <h3>Paste into Key</h3>${copyLine(key, 'Copy key')}${privacy}
 <h3>Paste into ${value}</h3>${index === 2 ? databaseValue(netlify) : settingValue(index, netlify)}
 <p class="save-instruction">${save}</p></div>`
  return index === 2 ? connectionGuide(form) : form
}
function connectionGuide(form) {
  return `<section class="connection">
 <p>In Supabase, choose <b>Connect → Direct → Transaction pooler</b>. Set <b>Type</b> to <b>URI</b>. Check for port <b>6543</b>.</p>
 <details class="pool-help"><summary>Where are host and user?</summary>
 <p>Under <b>Connection parameters</b>, use the copy icon on the right of each row. Host comes first, user comes last. Skip <b>Copy all</b>.</p></details>
 <label>Paste host here<input id="pool-host" autocomplete="off" spellcheck="false" autocapitalize="none" placeholder="…pooler.supabase.com"></label>
 <label>Paste user here<input id="pool-user" autocomplete="off" spellcheck="false" autocapitalize="none" placeholder="postgres.…"></label>
 <p role="status" id="pool-message"></p>
 <div id="pool-output" hidden>${form}</div></section>`
}
function databaseValue(netlify) {
  return `<div class="pool-value copy-line"><code id="pool-url"></code><button data-copy>Copy template</button></div>
 <ol>${netlify ? '<li>Seeing dots in Production? In private, click the <b>eye</b> on the far right.</li>' : ''}
 <li>In <code>:PASSWORD@</code>, select only <b>PASSWORD</b>. Keep the colon and @.</li>
 <li>Paste the 64 characters from <b>app_password</b> saved during setup. ${netlify ? 'Click the eye again to hide the address.' : ''}</li></ol>
 <details><summary>Missing the password?</summary><p>Pause before saving. Check your password manager. If the website already connects, keep its existing value. Never share this address.</p></details>`
}
// Keep private credentials out of the guide. Only the two public rows are accepted.
main.addEventListener('input', (event) => {
  if (!event.target.matches('#pool-host, #pool-user')) return
  const area = event.target.closest('.settings-guide')
  const host = area.querySelector('#pool-host').value.trim()
  const user = area.querySelector('#pool-user').value.trim()
  const output = area.querySelector('#pool-output')
  const url = area.querySelector('#pool-url')
  const feedback = area.querySelector('#pool-message')
  const project = area.querySelector('#project-address')
  const hint = area.querySelector('#project-hint')
  project.replaceChildren()
  project.hidden = output.hidden = true
  hint.hidden = false
  url.textContent = ''
  output.querySelectorAll('textarea').forEach((el) => el.remove())
  url.nextElementSibling.textContent = 'Copy template'
  feedback.textContent = ''
  const match = /^postgres\.([a-z0-9]{20})$/.exec(user)
  if (host && !/^[a-z0-9-]+\.pooler\.supabase\.com$/.test(host)) {
    feedback.textContent = 'Copy just the host row ending in .pooler.supabase.com.'
  } else if (user && !match) {
    feedback.textContent = 'Copy just the full user row starting with postgres.'
  } else if (host && match) {
    url.textContent = `postgresql://urban_runtime.${match[1]}:PASSWORD@${host}:6543/postgres?sslmode=require`
    project.innerHTML =
      copyLine('https://' + match[1] + '.supabase.co', 'Copy value') +
      '<p>From the Supabase user row you entered.</p>'
    project.hidden = output.hidden = false
    hint.hidden = true
    feedback.textContent = 'Template ready. Add the password only in your website settings.'
  }
})
function settingsGuide(s) {
  const id = location.hash.split('/')[0].slice(1)
  const netlify = id === 'online'
  const current = startingVariable(id)
  const options = groups
    .map(
      ([title, from, to]) =>
        `<optgroup label="${title}">${fields
          .slice(from, to)
          .map(([key], i) => `<option value="${from + i}">${from + i + 1}. ${key}</option>`)
          .join('')}</optgroup>`,
    )
    .join('')
  return `<section class="settings-guide" data-guide="${id}" data-current="${current}">
 <label class="setting-jump">Jump to a setting<select id="variable-picker">${options}<option value="${settingCount}">After all 12 settings</option></select></label>
 ${fields
   .map(
     (_, index) => `<section class="variable" hidden>
 <h2 tabindex="-1"><span>${index + 1} of ${settingCount}</span> ${settingLabels[index]}</h2>
 ${settingCard(index, netlify)}</section>`,
   )
   .join('')}
 <section class="variable" hidden><h2 tabindex="-1">Apply all 12 settings</h2><p>${s.tasks[3]}</p></section>
 <div class="variable-actions">
 <button data-move="-1">${icon('ArrowLeft')} Previous</button>
 <button data-move="1" class="primary"></button></div>
 </section>`
}
function showVariable(area, index, focus = true) {
  if (!Number.isInteger(index) || index < 0 || index > settingCount) return
  const id = area.dataset.guide
  area.dataset.current = index
  area.querySelector('#variable-picker').value = index
  area.querySelectorAll('.variable').forEach((row, i) => {
    row.hidden = i !== index
  })
  const next = area.querySelector('[data-move="1"]')
  next.hidden = index === settingCount
  next.innerHTML =
    (index === settingCount - 1 ? 'Show deploy steps' : 'Next variable') + icon('ArrowRight')
  area.querySelector('[data-move="-1"]').hidden = !index
  const article = area.closest('article')
  const finished = index === settingCount
  article.querySelector('.check').hidden = !finished
  article.querySelector('.actions .primary').hidden = !finished
  article.querySelector('.actions a:first-child').hidden = index !== 0 && !finished
  saved[id].variable = index
  write()
  if (focus) {
    // Preserve the current choice on refresh even after following an old section link.
    history.replaceState(null, '', '#' + id + '/' + (saved[id].at + 1))
    const heading = area.querySelector('.variable:not([hidden]) h2')
    heading.focus({ preventScroll: true })
    if (heading.getBoundingClientRect().top < 0) area.scrollIntoView({ block: 'start' })
  }
}
main.addEventListener('change', (event) => {
  if (event.target.id === 'variable-picker')
    showVariable(event.target.closest('.settings-guide'), Number(event.target.value))
})
main.addEventListener('click', (event) => {
  const button = event.target.closest('[data-move]')
  if (!button) return
  const area = button.closest('.settings-guide')
  showVariable(area, Number(area.dataset.current) + Number(button.dataset.move))
})
