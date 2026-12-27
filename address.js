// Public addresses only. Keep them in this tab, never in links, logs or saved progress.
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
        ? 'Ready to copy. This address stays in this tab.'
        : 'Paste the main website address from Netlify to reuse it in this tab. No passwords or preview links.'
  }
  const manual = main.querySelector('[data-manual]')
  if (manual) manual.hidden = !!shopOrigin
  for (const box of main.querySelectorAll('[data-needs-address]')) box.hidden = !shopOrigin
  for (const code of main.querySelectorAll('code[data-path]')) {
    code.textContent = shopOrigin ? shopOrigin + code.dataset.path : ''
    code.nextElementSibling.textContent = 'Copy'
    code.closest('.address-line').querySelector('textarea')?.remove()
  }
  const login = main.querySelector('#staff-address')
  if (login && shopOrigin) login.href = shopOrigin + '/staff/login?setup=owner'
}
function fillAddress(id) {
  if (id !== 'online') return
  const input = main.querySelector('#shop-url, #site')
  if (
    main.querySelector('#customer-mail [data-manual], article [data-manual]') &&
    main.querySelector('#customer-mail')
  )
    main.querySelector('.lead').textContent =
      'Enter your homepage to get the three addresses to copy into Supabase.'

  if (input) input.value = shopOrigin
  refreshAddress()
}
main.addEventListener('input', (event) => {
  if (!event.target.matches('[data-path="online"] #shop-url, [data-path="online"] #site')) return
  shopOrigin = ''
  try {
    const origin = publicAddress(event.target.value)
    if (origin.startsWith('https://')) shopOrigin = origin
  } catch {
    /* Show guidance in the form. */
  }
  refreshAddress()
})
