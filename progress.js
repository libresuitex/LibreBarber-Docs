const progressKey = 'librebarber:docs:487cb1f'
let persisted = true
let saved = {}
function read() {
  try {
    const raw = JSON.parse(localStorage.getItem(progressKey) || '{}')
    for (const [id, p] of Object.entries(paths)) {
      const record = raw?.[id]
      if (Number.isInteger(record?.at) && p.steps[record.at] && Array.isArray(record.done)) {
        // Older versions used a different list of settings and marked skipped checks as done.
        const oldFlow = !Array.isArray(record.confirmed) && (id === 'online' || id === 'other')
        const settingsIndex = p.steps.findIndex((step) => step.tool === 'keys')
        saved[id] = {
          at: oldFlow && record.at >= settingsIndex ? settingsIndex : record.at,
          confirmed: Array.isArray(record.confirmed)
            ? [
                ...new Set(
                  record.confirmed.filter((n) => Number.isInteger(n) && n >= 0 && n < settingCount),
                ),
              ]
            : [],
          variable:
            !oldFlow &&
            Number.isInteger(record.variable) &&
            record.variable >= 0 &&
            record.variable <= settingCount
              ? record.variable
              : 0,
          done: [
            ...new Set(
              record.done.filter(
                (i) => Number.isInteger(i) && p.steps[i] && (!oldFlow || i < settingsIndex),
              ),
            ),
          ],
        }
      }
    }
  } catch {
    persisted = false
  }
}
read()
function write() {
  try {
    localStorage.setItem(progressKey, JSON.stringify(saved))
  } catch {
    persisted = false
  }
}
hooks.href = (id) => '#' + id + '/' + ((saved[id]?.at ?? 0) + 1)
hooks.launch = () => {
  const state = saved.online
  if (!state) return 'Start online setup'
  if (state.done.length === paths.online.steps.length) return 'Review online setup'
  return 'Continue at step ' + (state.at + 1)
}
hooks.home = () =>
  Object.keys(saved).length
    ? `<div class="resume"><div><strong>Saved progress</strong><p>${persisted ? 'In this browser' : 'Available only in this tab'}. No passwords saved.</p>
 ${Object.entries(saved)
   .map(
     ([id, r]) =>
       `<a class="link" href="${hooks.href(id)}">${r.done.length === paths[id].steps.length ? 'Review' : 'Resume'} ${paths[id].name} · ${r.done.length}/${paths[id].steps.length} ${icon('ArrowRight')}</a>`,
   )
   .join('')}</div>
 <button id="reset">Clear progress</button></div>`
    : ''
main.addEventListener('click', (e) => {
  if (
    e.target.closest('#reset') &&
    confirm('Clear the saved steps in this browser? Your actual shop will stay unchanged.')
  ) {
    shopOrigin = ''
    poolRows = null
    saved = {}
    write()
    render()
  }
})
hooks.open = (id, i) => {
  const article = main.querySelector('.layout article')
  if (!article) return
  const p = paths[id],
    total = p.steps.length
  const previous = saved[id]?.at
  if (id === 'online' && i === 0 && previous > 0 && saved[id].done.length < total) {
    const resume = document.createElement('a')
    resume.className = 'link'
    resume.href = hooks.href(id)
    resume.textContent =
      'Already started? Resume Step ' + (previous + 1) + ' · ' + p.steps[previous].title
    article.querySelector('h1').after(resume)
  }
  const r = (saved[id] ??= { done: [], at: i, confirmed: [] })
  if (!(id === 'online' && i === 0 && previous > 0)) r.at = i
  write()
  const aside = main.querySelector('aside')
  const status = document.createElement('div')
  status.className = 'progress'
  aside.querySelector('h2').after(status)
  const toggle = document.createElement('button')
  toggle.className = 'mark'
  article.querySelector('.check').append(toggle)
  const next = article.querySelector('.actions .primary')
  const tool = p.steps[i].tool
  if (id === 'online' && tool === 'templates') toggle.hidden = true
  const label = {
    verify: 'I signed in and saw Your account',
    owner: 'I opened the shop setup or owner settings',
    keys: 'My new deploy finished successfully',
  }[tool]
  const checkpoint = article.querySelector('.check')
  const confirmStep = document.createElement('input')
  if (label) {
    toggle.hidden = true
    const line = document.createElement('label')
    line.className = 'confirm-step'
    confirmStep.type = 'checkbox'
    line.append(confirmStep, label)
    checkpoint.querySelector('div').append(line)
    confirmStep.onchange = () => {
      if (!confirmStep.checked) mark(false)
      else paint()
    }
  }
  function paint() {
    status.innerHTML = `<progress max="${total}" value="${r.done.length}" aria-label="Steps completed"></progress><span>${r.done.length} of ${total} done · ${persisted ? 'Saved here' : 'Session only'}</span>`
    aside.querySelectorAll('nav a').forEach((a, n) => {
      const done = r.done.includes(n)
      a.querySelector('span').innerHTML = done ? icon('Check') : String(n + 1)
      a.classList.toggle('done', done)
      a.setAttribute('aria-label', `Step ${n + 1} ${p.steps[n].title}${done ? ', completed' : ''}`)
    })
    const marked = r.done.includes(i)
    if (label) next.hidden = !confirmStep.checked || checkpoint.hidden
    toggle.setAttribute('aria-pressed', marked)
    toggle.innerHTML = icon(marked ? 'CheckCircle' : 'Check') + (marked ? 'Done · Undo' : 'Mark done')
    const missing = p.steps.findIndex((_, n) => !r.done.includes(n) && n !== i)
    const last = i === total - 1
    const target = last ? missing : i + 1
    next.href = target < 0 ? '#start' : `#${id}/${target + 1}`
    const nextLabel = last ? '' : `Step ${target + 1} · ${p.steps[target].title}`
    next.innerHTML =
      (last ? (missing < 0 ? 'Finish guide' : 'Next unfinished step') : nextLabel) + icon('ArrowRight')
  }
  function mark(done) {
    r.done = r.done.filter((n) => n !== i)
    if (done) r.done.push(i)
    write()
    paint()
  }
  toggle.onclick = () => mark(!r.done.includes(i))
  next.addEventListener('click', (e) => {
    if (next.hidden || (label && !confirmStep.checked)) return e.preventDefault()
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    mark(true)
    if (id === 'online' && i === total - 1 && r.done.length === total) {
      e.preventDefault()
      article.innerHTML = `<div class="step-meta"><div class="eyebrow">9 of 9 complete</div></div>
        <h1 tabindex="-1">Your next step is on your shop website</h1>
        <p class="lead">Return to the welcome screen you just opened. Enter your shop name, services and hours. Keep bookings off until you’ve tried a practice booking.</p>
        <p>Remove <b>OWNER_SETUP_CODE</b> from Netlify and redeploy after owner setup. Use <b>/staff/login</b> next time.</p>
        <div class="references">${link('Shop setup guide', app + '/blob/main/docs/shop-setup.md')}</div>`
      article.querySelector('h1').focus()
      window.scrollTo(0, 0)
    }
  })
  if (tool === 'verify') {
    checkpoint.hidden = true
    article.addEventListener('sitecheck', () => {
      const waiting = article.querySelector('#test-steps').hidden
      checkpoint.hidden = waiting
      confirmStep.checked = false
      if (waiting && r.done.includes(i)) mark(false)
      else paint()
    })
  }
  paint()
  const settings = article.querySelector('.settings-guide')
  if (settings) showVariable(settings, Number(settings.dataset.current), false)
}
