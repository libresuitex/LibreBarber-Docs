const main = document.querySelector('main')
const icon = (name) => `<svg aria-hidden="true"><use href="assets/icons.svg#${name}"></use></svg>`
const link = (text, url) =>
  `<a class="link" href="${url}" ${url.startsWith('#') ? '' : 'target="_blank" rel="noopener noreferrer"'}>${text} ${icon('ArrowUpRight')}</a>`
const hooks = {
  home: () => '',
  step: () => '',
  extra: () => '',
  open: () => {},
  pages: {},
  href: (id) => '#' + id,
}
function home() {
  return `<section class="hero"><div><div class="eyebrow">${icon('BookOpen')} Installation guide</div><h1>Set up LibreBarber<span>.</span></h1><p>From your first click to a working booking site. Choose a path and follow one step at a time.</p></div><img src="assets/handbook.svg" alt=""></section>
${hooks.home()}<section class="choices"><h2>Where do you want to run it?</h2><p>For online bookings, start with Netlify and Supabase. Check each provider’s current plan limits before you commit.</p>
<div class="paths">${Object.entries(paths)
    .map(
      ([id, p]) =>
        `<a class="path" href="${hooks.href(id)}"><span class="tile">${icon(p.icon)}</span><div><h3>${p.name} <small>${p.level}</small></h3><p>${p.intro}</p></div>${icon('ArrowRight')}</a>`,
    )
    .join('')}</div></section>`
}
function guide(id, i) {
  const path = paths[id],
    steps = path.steps || [
      { title: path.name, body: path.intro, links: [['Read setup instructions', path.url]] },
    ]
  const step = steps[i]
  if (!step) return home()
  return `<div class="layout"><aside><a class="back" href="#start">${icon('ArrowLeft')} All guides</a><h2>${path.name}</h2>
 <nav aria-label="Installation steps">${steps.map((s, n) => `<a href="#${id}/${n + 1}" ${n === i ? 'aria-current="step"' : ''}><span>${n + 1}</span>${s.title}</a>`).join('')}</nav></aside>
<article><div class="eyebrow">Step ${i + 1} of ${steps.length}</div><h1>${step.title}</h1>
<p class="lead">${step.body}</p>${hooks.step(step, id, i)}${(step.links || []).map(([label, url]) => link(label, url)).join('')}
${hooks.extra(step, id, i)}
<div class="actions"><a href="${i ? '#' + id + '/' + i : '#start'}">${icon('ArrowLeft')} Back</a><a class="primary" href="${i + 1 < steps.length ? '#' + id + '/' + (i + 2) : '#start'}">${i + 1 < steps.length ? 'Next step' : 'All guides'} ${icon('ArrowRight')}</a></div></article></div>`
}
function render() {
  const [id, n] = location.hash.slice(1).split('/')
  if (id === 'main' && main.querySelector('h1')) return main.focus()
  const i = Number(n || 1) - 1
  main.innerHTML = Object.hasOwn(paths, id)
    ? guide(id, i)
    : Object.hasOwn(hooks.pages, id)
      ? hooks.pages[id]()
      : home()
  document.title = main.querySelector('h1').textContent + ' · LibreBarber Docs'
  hooks.open(id, i)
  main.focus({ preventScroll: true })
  window.scrollTo(0, 0)
}
document.querySelector('.skip').addEventListener('click', (e) => {
  e.preventDefault()
  main.focus()
})
window.addEventListener('hashchange', render)
window.addEventListener('DOMContentLoaded', render)
