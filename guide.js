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
  const question = (title, answer) =>
    `<details class="issue"><summary>${title}</summary><p>${answer}</p></details>`
  const milestones = [
    ['GithubLogo', 'Get your copy', 'Save LibreBarber to your GitHub account.'],
    ['Database', 'Connect your shop', 'Set up the database and website.'],
    ['ShieldCheck', 'Sign in as owner', 'Check the site before taking bookings.'],
  ]
  return `<section class="hero">
 <div class="intro"><div class="eyebrow">${icon('BookOpen')} Installation guide</div>
 <h1>Set up your<br><span>barbershop.</span></h1>
 <p>Build your LibreBarber booking site in nine steps. Start with a computer and your business email.</p>
 <a class="primary launch" href="${online}">${hooks.launch?.() || 'Start online setup'} ${icon('ArrowRight')}</a>
 </div>
 <img class="book" src="assets/handbook.svg" alt="" width="420" height="270">
 </section>
 ${hooks.home()}
 <section class="overview" aria-label="Online setup overview">
 ${milestones.map(([symbol, title, body]) => `<div>${icon(symbol)}<div><h2>${title}</h2><p>${body}</p></div></div>`).join('')}
 </section>
 <div class="start">
 <section class="choices"><h2>Other ways to start</h2>
 <div class="paths">${pathLink('local')}</div>
 <details class="advanced"><summary>${icon('HardDrives')} Other hosting options ${icon('CaretDown')}</summary>
 <p>For people who manage their own servers.</p>
 <div class="paths">${['docker', 'server', 'other'].map(pathLink).join('')}</div></details>
 </section>
 <section class="before"><h2>Before you start</h2>
 ${question('Which accounts will I need?', 'GitHub keeps your copy, Supabase stores your bookings and Netlify runs the website. You can sign up as you go.')}
 ${question('How much does it cost?', 'LibreBarber is free. The sample shop runs on your computer. Online providers may charge for hosting, backups, email or a custom domain. Check their limits first.')}
 ${question('Can I come back later?', 'Yes. Use the same browser on this device. It saves your place and checkmarks. You’ll need to enter your website address again after reloading.')}
 ${question('When can customers book?', 'You decide when to open. After signing in as owner, set up services, staff, hours and customer email. Bookings stay paused until you enable them.')}
 <a class="link" href="#help">Find a fix ${icon('ArrowRight')}</a>
 </section></div>`
}

function guide(id, i) {
  const path = paths[id],
    steps = path.steps,
    step = steps[i]
  if (!step) return home()
  const provider =
    id === 'online'
      ? [
          'GitHub',
          'GitHub',
          'Supabase',
          'Supabase',
          'Netlify',
          'Netlify',
          'Supabase',
          'Your shop',
          'Your shop',
        ][i]
      : path.name
  const links = (step.links || []).map(([label, url]) => link(label, url)).join('')
  return `<div class="layout" data-path="${id}"><aside>
 <a class="back" href="#start">${icon('ArrowLeft')} All guides</a>
 <h2>${path.name}</h2>
 <label class="jump"><select aria-label="Jump to a step">${steps.map((s, n) => `<option value="#${id}/${n + 1}" ${n === i ? 'selected' : ''}>${n + 1}. ${s.title}</option>`).join('')}</select>${icon('CaretDown')}</label>
 <nav aria-label="Installation steps">${steps.map((s, n) => `<a href="#${id}/${n + 1}" ${n === i ? 'aria-current="step"' : ''}><span>${n + 1}</span> ${s.title}</a>`).join('')}</nav>
 </aside>
 <article>
 <div class="step-meta"><div class="eyebrow">Step ${i + 1} of ${steps.length}</div><span>${provider}</span></div>
 <h1>${step.title}</h1>
 <p class="lead">${step.body}</p>
 ${hooks.step(step, id, i)}
 ${links ? `<div class="references">${links}</div>` : ''}
 ${hooks.extra(step, id, i)}
 <div class="actions"><a href="${i ? '#' + id + '/' + i : '#start'}">${icon('ArrowLeft')} Back</a><a class="primary" href="${i + 1 < steps.length ? '#' + id + '/' + (i + 2) : '#start'}">Continue ${icon('ArrowRight')}</a></div>
 </article></div>`
}
main.addEventListener('change', (event) => {
  if (event.target.matches('.jump select')) location.hash = event.target.value
})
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
  fillAddress(id)
  document.querySelector('header a[href="#start"]').toggleAttribute('data-active', id !== 'help')
  document.querySelector('header a[href="#help"]').toggleAttribute('data-active', id === 'help')
  main.focus({ preventScroll: true })
  window.scrollTo(0, 0)
}
document.querySelector('.skip').addEventListener('click', (e) => {
  e.preventDefault()
  main.focus()
})
window.addEventListener('hashchange', render)
window.addEventListener('DOMContentLoaded', render)
