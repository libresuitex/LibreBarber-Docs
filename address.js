// Public addresses only. Build links to the selected providers without persisting project details.
let poolRows = null
function providerLinks() {
  const match = /^https:\/\/([a-z0-9-]+)\.netlify\.app$/.exec(shopOrigin)
  for (const a of main.querySelectorAll('a[data-netlify]')) {
    a.hidden = !match
    if (match) a.href = 'https://app.netlify.com/projects/' + match[1] + '/' + a.dataset.netlify
    else a.removeAttribute('href')
  }
  for (const a of main.querySelectorAll('a[href^="https://supabase.com/dashboard/project/"]')) {
    const ref = poolRows?.ref || '_'
    if (a.closest('[data-path="online"]'))
      a.href = a.href.replace(/\/project\/[^/]+\//, '/project/' + ref + '/')
  }
}
const netlifyLink = (page, label) =>
  `<a hidden class="provider-link" data-netlify="${page}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`

let shopOrigin = ''
function addressField() {
  return `<div class="address">
    <label for="shop-url">Public shop address</label>
    <input id="shop-url" type="url" autocomplete="off" spellcheck="false" placeholder="https://yourshop.netlify.app" aria-describedby="address-note">
    <p id="address-note" role="status"></p>
  </div>`
}
const urlRow = (label, path) =>
  `<div class="address-line"><b>${label}</b><div class="copy-line"><code data-path="${path}"></code><button data-copy>Copy</button></div></div>`

function refreshAddress() {
  const input = main.querySelector('#shop-url')
  const note = main.querySelector('#address-note')
  if (note) {
    const invalid = !shopOrigin && !!input.value
    input.setAttribute('aria-invalid', String(invalid))
    note.textContent = invalid
      ? 'Use the full https:// homepage. Remove paths, passwords and private links.'
      : shopOrigin
        ? 'This address stays in this tab.'
        : 'Paste the main website address from Netlify to reuse it in this tab. No passwords or preview links.'
  }
  providerLinks()
  const article = main.querySelector('article')
  if (article?.querySelector('.sign-tasks')) displaySignTask(0)
  if (article?.querySelector('#staff-address')) {
    article.querySelector('.check').hidden = !shopOrigin
    article.querySelector('.confirm-step input').checked = false
    article.querySelector('.actions .primary').hidden = true
  }
  if (input && main.querySelector('[data-current="1"]'))
    main.querySelector('[data-move="1"]').disabled = !shopOrigin
  for (const box of main.querySelectorAll('[data-needs-address]')) box.hidden = !shopOrigin
  for (const code of main.querySelectorAll('code[data-path]')) {
    code.textContent = shopOrigin ? shopOrigin + code.dataset.path : ''
    code.nextElementSibling.textContent = 'Copy'
    code.closest('.address-line').querySelector('textarea')?.remove()
  }
  const login = main.querySelector('#staff-address')
  if (login) {
    if (shopOrigin) login.href = shopOrigin + '/staff/login?setup=owner'
    else login.removeAttribute('href')
  }
}
function fillAddress(id) {
  if (id !== 'online') return
  const input = main.querySelector('#shop-url, #site')
  if (poolRows && main.querySelector('#pool-host')) {
    main.querySelector('#pool-host').value = poolRows.host
    const user = main.querySelector('#pool-user')
    user.value = 'postgres.' + poolRows.ref
    user.dispatchEvent(new Event('input', { bubbles: true }))
  }
  if (input) input.value = shopOrigin
  refreshAddress()
}
main.addEventListener('input', (event) => {
  if (!event.target.matches('[data-path="online"] #shop-url, [data-path="online"] #site')) return
  const previous = shopOrigin
  shopOrigin = ''
  try {
    const origin = publicAddress(event.target.value)
    if (origin.startsWith('https://')) shopOrigin = origin
  } catch {
    /* Show guidance in the form. */
  }
  if (previous && previous !== shopOrigin) poolRows = null
  refreshAddress()
})
