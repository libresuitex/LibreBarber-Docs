// Positions refer to the same ordered list printed in the manual.
const groups = [
  ['Website', 0, 2],
  ['Database', 2, 5],
  ['Supabase keys', 5, 7],
  ['Private values', 7, 10],
]
const settingCount = fields.length
const settingLabels = [
  'Website mode',
  'Website address',
  'Database host',
  'Supabase address',
  'App password',
  'Publishable key',
  'Secret key',
  'Session secret',
  'Maintenance secret',
  'Owner setup code',
]
function startingVariable(id) {
  const section = location.hash.split('/')[2]
  const links = {
    site: 0,
    connection: 2,
    supabase: 5,
    secrets: 7,
    owner: 9,
    address: 1,
    deploy: settingCount,
  }
  return Object.hasOwn(links, section) ? links[section] : (saved[id]?.variable ?? 0)
}
const copyLine = (value, label) =>
  `<div class="copy-line"><code>${value}</code><button data-copy>${icon('Copy')}${label}</button></div>`
const privateSetting = (index) => [4, 6, 7, 8, 9].includes(index)
function settingValue(index, netlify) {
  switch (index) {
    case 1:
      return netlify
        ? addressField() + `<div data-needs-address hidden>${urlRow('Value', '')}</div>`
        : '<p>Use the main https:// address without a final slash.</p>'
    case 3:
      return `<div id="project-address" hidden></div><p id="project-hint">In Supabase, open <b>Connect → Framework</b>. Copy just the URL from <code>https://</code> through <code>.supabase.co</code>.</p>`
    case 4:
      return '<p>Paste the <b>app_password</b> you saved in Step 4 directly into the private value field. It has 64 characters. The website builds the connection for you.</p><details><summary>Missing this password?</summary><p>Keep any working connection. For a new shop, return to the database check before replacing anything.</p></details>'
    case 5:
    case 6: {
      const key = index === 5 ? 'Publishable' : 'Secret'
      return `<p>${index === 5 ? 'Open' : 'Return to the same'} ${dashboard('Supabase API Keys', 'settings/api-keys')}${index === 5 ? '. Keep this tab for the next key' : ''}. Copy the full <b>${key} key</b> starting with <code>sb_${key.toLowerCase()}_</code>. Paste it only in ${netlify ? 'Netlify' : 'your host'}.</p>`
    }
    case 7:
    case 8:
    case 9:
      return `<button class="make-secret" data-secret>Generate and copy value</button><div class="generated" role="status"></div><p class="hint">${index === 9 ? 'Save this same code in your password manager as <b>Owner setup code</b>. You need it once in Step 9. Anyone with this code and a verified account can claim an empty shop.' : 'Keep the existing value if already saved.'}</p>`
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
 <h3>Paste into ${value}</h3>${index === 2 ? '<div class="pool-value copy-line"><code id="pool-url"></code><button data-copy>Copy value</button></div>' : settingValue(index, netlify)}
 <p class="save-instruction">${save}</p></div>`
  return index === 2 ? connectionGuide(form) : form
}
function connectionGuide(form) {
  return `<section class="connection"><div id="pool-input">
 <details><summary>Already connected with DATABASE_URL?</summary><p>Keep the working connection. You can skip both the host and app password.</p><button class="link" data-keep-connection>Keep my existing connection</button></details><p>In Supabase, choose <b>Connect → Direct → Transaction pooler</b>. Set <b>Type</b> to <b>URI</b>. Check for port <b>6543</b>.</p>
 <p>Under <b>Connection parameters</b>, copy only <b>host</b> and <b>user</b> below. Never paste a password.</p>
 <label>Paste host here<input id="pool-host" autocomplete="off" spellcheck="false" autocapitalize="none" placeholder="…pooler.supabase.com"></label>
 <label>Paste user here<input id="pool-user" autocomplete="off" spellcheck="false" autocapitalize="none" placeholder="postgres.…"></label>
 <p role="status" id="pool-message"></p></div>
 <div id="pool-output" hidden>${form}<button class="link" data-edit-host>Change host or user</button></div></section>`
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
  url.nextElementSibling.textContent = 'Copy value'
  feedback.textContent = ''
  const match = /^postgres\.([a-z0-9]{20})$/.exec(user)
  if (host && !/^[a-z0-9-]+\.pooler\.supabase\.com$/.test(host)) {
    feedback.textContent = 'Copy just the host row ending in .pooler.supabase.com.'
  } else if (user && !match) {
    feedback.textContent = 'Copy just the full user row starting with postgres.'
  } else if (host && match) {
    url.textContent = host
    project.innerHTML =
      copyLine('https://' + match[1] + '.supabase.co', 'Copy value') +
      '<p>From the Supabase user row you entered.</p>'
    project.hidden = false
    hint.hidden = true
    feedback.textContent = 'Both rows are ready. Keep Supabase open.'
  }
  if (area.dataset.guide === 'online') {
    poolRows = project.hidden ? null : { host, ref: match[1] }
    providerLinks()
  }
  if (area.dataset.current === '2') hostControls(area)
})
function hostControls(area) {
  const input = area.querySelector('#pool-input')
  const next = area.querySelector('[data-move="1"]')
  next.disabled = area.querySelector('#project-address').hidden
  const host = area.dataset.guide === 'online' ? 'Netlify' : 'website settings'
  next.innerHTML = (input.hidden ? 'Saved or kept · Next' : 'Continue to ' + host) + icon('ArrowRight')
  area.closest('article').querySelector('.examples').hidden = input.hidden
}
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
 ${netlify ? netlifyLink('configuration/env', 'Open Netlify variables') : ''}
 <label class="setting-jump">Jump to a setting<select id="variable-picker">${options}<option value="${settingCount}">After all ${settingCount} settings</option></select></label>
 ${fields
   .map(
     (_, index) => `<section class="variable" hidden>
 <h2 tabindex="-1"><span>${index + 1} of ${settingCount}</span> ${settingLabels[index]}</h2>
 ${settingCard(index, netlify)}</section>`,
   )
   .join('')}
 <section class="variable" hidden><h2 tabindex="-1">Apply all ${settingCount} settings</h2><div id="missing-vars" hidden><p></p><button type="button" class="link" data-resume>Review next setting</button></div><p id="apply-vars">${s.tasks[3]} ${netlify ? netlifyLink('deploys', 'Open Deploys') : ''}</p></section>
 <div class="variable-actions">
 <button data-move="-1">${icon('ArrowLeft')} Previous</button>
 <button data-move="1" class="primary"></button></div>
 </section>`
}
function showVariable(area, index, focus = true) {
  if (!Number.isInteger(index) || index < 0 || index > settingCount) return
  const id = area.dataset.guide
  area.dataset.current = index
  const picker = area.querySelector('#variable-picker')
  picker.value = index
  const confirmed = saved[id].confirmed
  fields.forEach(([key], n) => {
    picker.options[n].textContent = (confirmed.includes(n) ? '✓ ' : '') + (n + 1) + '. ' + key
  })
  const pending = settingCount - confirmed.length
  area.querySelector('#missing-vars').hidden = pending === 0
  area.querySelector('#missing-vars p').textContent =
    pending +
    ' of ' +
    settingCount +
    ' still to confirm. For each setting you saved or kept, use the blue button.'
  area.querySelector('#apply-vars').hidden = pending !== 0
  area.querySelectorAll('.variable').forEach((row, i) => {
    row.hidden = i !== index
  })
  const next = area.querySelector('[data-move="1"]')
  next.hidden = index === settingCount
  next.disabled =
    (index === 1 && id === 'online' && !shopOrigin) ||
    (index === 2 && area.querySelector('#pool-output').hidden)
  const examples = area.closest('article').querySelector('.examples')
  if (examples) examples.hidden = index !== 2
  next.innerHTML =
    (index === settingCount - 1 ? 'I saved the code' : 'Saved or kept · Next') + icon('ArrowRight')
  if (index === 2) hostControls(area)
  area.querySelector('[data-move="-1"]').hidden = !index
  const article = area.closest('article')
  const finished = index === settingCount && pending === 0
  article.querySelector('.check').hidden = !finished
  article.querySelector('.actions .primary').hidden =
    !finished || !article.querySelector('.confirm-step input').checked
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
  const button = event.target.closest(
    '[data-move], [data-resume], [data-keep-connection], [data-edit-host]',
  )
  if (!button) return
  const area = button.closest('.settings-guide')
  const record = saved[area.dataset.guide]
  const current = Number(area.dataset.current)
  const input = area.querySelector('#pool-input')
  if (
    button.hasAttribute('data-edit-host') ||
    (current === 2 && !input.hidden && button.dataset.move === '1')
  ) {
    input.hidden = !input.hidden
    area.querySelector('#pool-output').hidden = !input.hidden
    hostControls(area)
    area.querySelector('.variable:not([hidden]) h2').focus()
    return
  }
  if (button.hasAttribute('data-keep-connection')) {
    record.confirmed = [...new Set([...record.confirmed, 2, 4])]
    area.dataset.connected = 'true'
    return showVariable(area, 3)
  }
  if (current === 3 && button.dataset.move === '1' && area.dataset.connected === 'true') {
    if (!record.confirmed.includes(3)) record.confirmed.push(3)
    return showVariable(area, 5)
  }
  if (button.hasAttribute('data-resume'))
    return showVariable(
      area,
      fields.findIndex((_, n) => !record.confirmed.includes(n)),
    )
  if (button.dataset.move === '1' && !record.confirmed.includes(current)) record.confirmed.push(current)
  showVariable(area, current + Number(button.dataset.move))
})
