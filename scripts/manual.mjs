import { chromium } from 'playwright'
import { serve } from './server.mjs'
const server = await serve()
const browser = await chromium.launch()
try {
  const page = await browser.newPage()
  await page.goto(server.url)
  await page.emulateMedia({ media: 'print' })
  const pages = await page.evaluate(async () => {
    const live = 'https://libresuitex.github.io/LibreBarber-Docs/'
    const base = 'https://github.com/libresuitex/LibreBarber-Docs/blob/main/'
    const html = []
    const images = Object.keys(screens)
    const plate = (id) => 'screens-' + Math.floor(images.indexOf(id) / 2)
    let toc = ''
    for (const [id, path] of Object.entries(paths)) {
      toc += `<a class="contents" href="#${id}-0"><b>${path.name}</b>${html.length + 2}</a>`
      path.steps.forEach((s, i) => {
        const panel = document.createElement('div')
        panel.innerHTML = hooks.step(s)
        const examples = walkthroughs[s.title]
        if (examples)
          panel.querySelector('.screens').outerHTML =
            `<a class="visual-ref" href="#${plate(examples[0])}">See screenshots · ${screens[examples[0]][0]} ↗</a>`
        panel.querySelectorAll('button,.probe').forEach((el) => el.remove())
        if (s.tool === 'sql')
          panel.insertAdjacentHTML(
            'afterbegin',
            `<p><a href="${live}#${id}/${i + 1}">Open this step in LibreBarber Docs</a> for the Copy buttons.</p>`,
          )
        if (s.tool === 'owner') panel.querySelector('details')?.setAttribute('open', '')
        if (s.tool === 'keys') {
          panel.querySelector('dl > div:nth-child(3) dd').innerHTML =
            `<a href="${live}#${id}/${i + 1}/connection">Copy your host here</a>`
          panel.querySelectorAll('.resource,.hint').forEach((el) => el.remove())
          panel.insertAdjacentHTML(
            'beforeend',
            `<p class="hint">Generate both secrets and the owner code separately in the <a href="${live}#${id}/${i + 1}">interactive guide</a>.</p>`,
          )
        }
        if (s.tool === 'verify')
          panel.insertAdjacentHTML(
            'beforeend',
            `<p>Use the <a href="${live}#${id}/${i + 1}">website checker</a> to check your site address and database. Confirm email delivery and account access separately.</p>`,
          )
        panel.querySelectorAll('a[download]').forEach((a) => {
          a.href = base + a.getAttribute('href')
          a.removeAttribute('download')
        })
        html.push(
          `<section id="${id}-${i}"><div class="eyebrow">${path.name} &nbsp; / &nbsp; ${i + 1} of ${path.steps.length}</div><h1>${s.title}</h1><p class="lead">${s.body}</p>${panel.innerHTML}<div class="links">${s.links.map(([txt, url]) => link(txt, url.startsWith('#') ? live + url : url)).join('')}</div>${hooks.extra(s)}</section>`,
        )
      })
    }
    toc += `<a class="contents" href="#troubleshoot"><b>Troubleshooting</b>${html.length + 2}</a>`
    for (let i = 0; i < issues.length; i += 4) {
      html.push(
        `<section id="${i ? 'more' + i : 'troubleshoot'}"><div class="eyebrow">Help · ${i / 4 + 1} of ${Math.ceil(issues.length / 4)}</div><h1>Troubleshooting</h1>${issues
          .slice(i, i + 4)
          .map(
            ([q, a, hash]) =>
              `<h2>${q}</h2><p>${a}</p><a href="${live}#${hash}">Open instructions ↗</a>`,
          )
          .join('')}</section>`,
      )
    }
    toc += `<a class="contents" href="#screens-0"><b>Screenshot reference</b>${html.length + 2}</a>`
    for (let i = 0; i < images.length; i += 2) {
      const plates = images
        .slice(i, i + 2)
        .map((key) => {
          const [label, note] = screens[key]
          return `<figure class="plate"><a href="${live}assets/${key}.webp">${screenImage(key)}</a><figcaption><b>${label}</b>${note}</figcaption></figure>`
        })
        .join('')
      html.push(
        `<section id="screens-${i / 2}"><div class="eyebrow">Screenshot reference · ${i / 2 + 1} of ${Math.ceil(images.length / 2)}</div><p>Open an image for the full size view. Your details and provider screens may differ.</p>${plates}<a href="#contents">Back to contents</a></section>`,
      )
    }
    html.unshift(
      `<section class="cover" id="contents"><img width="310" src="assets/handbook.svg" alt=""><div class="eyebrow">LibreSuiteX · LibreBarber ${ref.slice(0, 7)}</div><h1>Installation manual</h1><p class="lead">Choose one path. Use the links for the latest provider screens, setup files and tools.</p>${toc}<div class="check"><p>Keep private keys in your password manager. Never write passwords on a shared copy of this guide.</p></div><a href="${live}">libresuitex.github.io/LibreBarber-Docs/</a></section>`,
    )
    document.title = 'LibreBarber installation manual'
    document.body.innerHTML = html
      .map(
        (item, i) =>
          `<div class="sheet"><div class="bar"><img src="assets/icon.svg" width="28" height="28">LibreBarber Docs</div>${item}<div class="foot">LibreSuiteX &nbsp; / &nbsp; Installation guide <b>${i + 1} &nbsp; / &nbsp; ${html.length}</b></div></div>`,
      )
      .join('')
    await Promise.all([...document.images].map((img) => img.decode()))
    await document.fonts.ready
    return html.length
  })
  const tooTall = await page.evaluate(() =>
    [...document.querySelectorAll('.sheet')].flatMap((el, i) =>
      el.scrollHeight > el.clientHeight + 1 ||
      el.querySelector('section').getBoundingClientRect().bottom >
        el.querySelector('.foot').getBoundingClientRect().top - 6
        ? [i + 1]
        : [],
    ),
  )
  if (tooTall.length) throw Error('Review manual overflow on pages ' + tooTall)
  await page.pdf({
    path: 'LibreBarber-Manual.pdf',
    format: 'A4',
    printBackground: true,
    tagged: true,
    outline: true,
  })
  console.log('Generated', pages, 'pages')
} finally {
  await browser.close()
  server.close()
}
