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
function pathLink(id) {
  const p = paths[id]
  return `<a class="path" href="${hooks.href(id)}"><span class="tile">${icon(p.icon)}</span><div><h3>${p.name} <small>${p.steps.length} steps</small></h3><p>${p.intro}</p></div>${icon('ArrowRight')}</a>`
}
function home() {
  const online = hooks.href('online')
  const tagline = ['Try a booking today.', 'Open when you’re ready.']
  const question = (title, answer) =>
    `<details class="issue"><summary>${title}</summary><p>${answer}</p></details>`
  return `<section class="hero">
 <div class="intro"><div class="eyebrow">${icon('BookOpen')} Installation guide</div>
 <h1>Set up <br>LibreBarber<span>.</span></h1>
 <p>Put your barbershop online with Netlify and Supabase. Follow nine illustrated steps from sign up to owner access.</p>
 <a class="primary launch" href="${online}">${online === '#online/1' ? 'Start online setup' : 'Continue online setup'} ${icon('ArrowRight')}</a>
 </div>
 <div class="preview" aria-hidden="true">
  <div class="window"><div class="rail"><i></i><i></i><i></i></div><img src="assets/home.webp" alt="" width="1320" height="727"></div>
  <img class="book" src="assets/handbook.svg" alt="">
 </div></section>
 ${hooks.home()}
 <section class="choices start">
 <h2>Want to try it first?</h2>
 <div class="paths">${pathLink('local')}</div>
 <details class="advanced"><summary>${icon('HardDrives')} Docker, private servers and other hosts ${icon('CaretDown')}</summary>
 <p>These options require some experience running a server.</p>
 <div class="paths">${['docker', 'server', 'other'].map(pathLink).join('')}</div></details>
 <div class="before"><div><div class="eyebrow">${icon('Compass')} Before you start</div>
 <h2 class="reveal">${tagline
   .map((line) =>
     line
       .split(' ')
       .map((word) => `<span>${word}</span>`)
       .join(' '),
   )
   .join('<br>')}</h2></div>
 <div>
 ${question('What do I need?', 'A computer and internet access. For online setup, have your business email ready. The guide shows you how to create the three provider accounts.')}
 ${question('How much does it cost?', 'LibreBarber is free to use. Run the sample shop on your computer without a hosting bill. Online providers can charge for usage, email, backups and domains. Check their plans in the first step.')}
 ${question('Can I come back later?', 'Yes. Use this browser on the same device. The guide remembers the last step you opened and which ones you marked done. Clearing browser data removes progress.')}
 ${question('When can customers book?', 'The online guide ends when you can sign in as the owner. Bookings stay paused until you configure your shop and enable them.')}
 <a class="link" href="#help">Troubleshoot a setup problem ${icon('ArrowRight')}</a></div>
 </div></section>`
}
const revealWords =
  typeof IntersectionObserver === 'function'
    ? new IntersectionObserver(
        (entries) => {
          for (const entry of entries)
            if (entry.isIntersecting) {
              entry.target.classList.add('shown')
              revealWords.unobserve(entry.target)
            }
        },
        { threshold: 0.4 },
      )
    : null
function animateGuide() {
  revealWords?.disconnect()
  if (!revealWords || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const tagline = main.querySelector('.reveal')
  if (tagline) {
    tagline.classList.add('waiting')
    revealWords.observe(tagline)
  }
}
function guide(id, i) {
  const path = paths[id],
    steps = path.steps || [
      { title: path.name, body: path.intro, links: [['Read setup instructions', path.url]] },
    ]
  const step = steps[i]
  if (!step) return home()
  return `<div class="layout"><aside><a class="back" href="#start">${icon('ArrowLeft')} All guides</a><h2>${path.name}</h2>
 <nav aria-label="Installation steps">${steps.map((s, n) => `<a href="#${id}/${n + 1}" ${n === i ? 'aria-current="step"' : ''}><span>${n + 1}</span> ${s.title}</a>`).join('')}</nav></aside>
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
  animateGuide()
  main.focus({ preventScroll: true })
  window.scrollTo(0, 0)
}
document.querySelector('.skip').addEventListener('click', (e) => {
  e.preventDefault()
  main.focus()
})
window.addEventListener('hashchange', render)
window.addEventListener('DOMContentLoaded', render)
