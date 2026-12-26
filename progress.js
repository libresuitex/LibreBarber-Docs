const progressKey = 'librebarber:docs:487cb1f'
let persisted = true
let saved = {}
function read() {
  try {
    const raw = JSON.parse(localStorage.getItem(progressKey) || '{}')
    for (const [id, p] of Object.entries(paths)) {
      const record = raw?.[id]
      if (Number.isInteger(record?.at) && p.steps[record.at] && Array.isArray(record.done)) {
        saved[id] = {
          at: record.at,
          done: [...new Set(record.done.filter((i) => Number.isInteger(i) && p.steps[i]))],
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
hooks.home = () =>
  Object.keys(saved).length
    ? `<div class="resume"><div><strong>Your guides</strong><p>${persisted ? 'Saved in this browser' : 'Available only in this tab'}. Only step numbers are kept.</p>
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
  const r = (saved[id] ??= { done: [], at: i })
  r.at = i
  write()
  const aside = main.querySelector('aside')
  const status = document.createElement('div')
  status.className = 'progress'
  aside.querySelector('h2').after(status)
  const toggle = document.createElement('button')
  toggle.className = 'mark'
  article.querySelector('.check').after(toggle)
  const next = article.querySelector('.actions .primary')
  function paint() {
    status.innerHTML = `<progress max="${total}" value="${r.done.length}" aria-label="Steps completed"></progress><span>${r.done.length} of ${total} done · ${persisted ? 'Saved here' : 'Session only'}</span>`
    aside.querySelectorAll('nav a').forEach((a, n) => {
      const done = r.done.includes(n)
      a.querySelector('span').innerHTML = done ? icon('Check') : String(n + 1)
      a.classList.toggle('done', done)
      a.setAttribute('aria-label', `Step ${n + 1} ${p.steps[n].title}${done ? ', completed' : ''}`)
    })
    const marked = r.done.includes(i)
    toggle.setAttribute('aria-pressed', marked)
    toggle.innerHTML =
      icon(marked ? 'CheckCircle' : 'Check') + (marked ? 'Completed · Undo' : 'Mark this step done')
    const missing = p.steps.findIndex((_, n) => !r.done.includes(n) && n !== i)
    const last = i === total - 1
    const target = last ? missing : i + 1
    next.href = target < 0 ? '#start' : `#${id}/${target + 1}`
    const label =
      p.steps[i].tool === 'sql' ? `Step ${target + 1} · ${p.steps[target].title}` : 'Continue'
    next.innerHTML =
      (last ? (missing < 0 ? 'Finish guide' : 'Next unfinished step') : label) + icon('ArrowRight')
  }
  function mark(done) {
    r.done = r.done.filter((n) => n !== i)
    if (done) r.done.push(i)
    write()
    paint()
  }
  toggle.onclick = () => mark(!r.done.includes(i))
  next.addEventListener('click', (e) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey) mark(true)
  })
  paint()
  const active = aside.querySelector('[aria-current]')
  const nav = aside.querySelector('nav')
  if (active) nav.scrollLeft = active.offsetLeft - nav.offsetLeft - 60
}
