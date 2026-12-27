function publicAddress(text) {
  const u = new URL(text)
  const local = ['localhost', '127.0.0.1'].includes(u.hostname) && u.port === '3000'
  if (
    !((u.protocol === 'https:' && !u.port) || (local && u.protocol === 'http:')) ||
    u.username ||
    u.password ||
    u.pathname !== '/' ||
    u.search ||
    u.hash
  )
    throw Error()
  return u.origin
}
function verification() {
  return `<section class="probe"><h2>Check your site</h2><label for="site">Public shop address</label>
 <p class="hint">Use the homepage only. Check site looks for your shop icon.</p>
 <div class="inline"><input id="site" type="url" autocomplete="off" spellcheck="false" placeholder="https://myshop.netlify.app"><button class="primary" id="inspect">Check site</button></div>
 <p role="status" id="result"></p><div id="dest"></div>
 ${
   location.hash.startsWith('#online/8')
     ? `<details id="origin-help"><summary>Invalid request origin?</summary>
 <ol><li>Type the public homepage above and click <b>Check site</b>. Use your main site, never a deploy preview.
 <div id="origin-value" hidden><b>Expected APP_ORIGIN</b><div class="command"><code></code><button data-copy>Copy</button></div></div></li>
 <li>In your Netlify project, open <b>Project configuration → Environment variables</b>. Click <b>APP_ORIGIN → Options → Edit</b>.</li>
 <li>Set <b>Production</b> to the exact address shown here. No final slash, quotes or <b>/account</b>. Include <b>Functions</b> and save.</li>
 <li>Choose <b>Deploys → Trigger deploy → Deploy project</b>. Once published, reload your account page.</li></ol>
 <p>The site check cannot see Netlify settings. If the error remains, check the active deploy and its Functions settings.</p></details>`
     : ''
 }
 <details><summary>Optional · Check with Node.js</summary><p>Browsers limit what one website can read from another. For an exact pass or fail, download this read only checker on a computer with Node.js 24. In the download folder, run the command below and enter your public shop address.</p>
 <a class="link" href="check.mjs" download>${icon('DownloadSimple')} Download checker</a>${commands('node check.mjs')}
 <p>Look for four PASS lines. This checks the server, database settings, app details and icon. It cannot confirm payments, email delivery or account access.</p></details></section>`
}
tools.verify = verification
for (const name of ['startLocal', 'operator']) {
  const original = tools[name]
  tools[name] = () => original() + verification()
}
main.addEventListener('input', (e) => {
  if (e.target.id === 'site') {
    const box = document.getElementById('origin-value')
    if (box) box.hidden = true
    const steps = document.getElementById('test-steps')
    if (steps) steps.hidden = true
    document.getElementById('dest').replaceChildren()
    document.getElementById('result').textContent = ''
  }
})
main.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.id === 'site') document.getElementById('inspect').click()
})
main.addEventListener('click', async (e) => {
  const button = e.target.closest('#inspect')
  if (!button) return
  const output = document.getElementById('result'),
    dest = document.getElementById('dest')
  dest.replaceChildren()
  const steps = document.getElementById('test-steps')
  if (steps) steps.hidden = true
  const input = document.getElementById('site')
  const entered = input.value
  let origin
  try {
    origin = publicAddress(entered)
    if (location.hash.startsWith('#online/') && !origin.startsWith('https://')) throw Error()
  } catch {
    output.textContent = 'Use your homepage address. Remove paths, passwords and private links.'
    return
  }
  const box = document.getElementById('origin-value')
  if (box) {
    box.querySelector('code').textContent = origin
    box.querySelector('button').textContent = 'Copy'
    box.querySelector('textarea')?.remove()
    box.hidden = false
  }
  output.textContent = 'Checking the public icon…'
  button.disabled = true
  const img = new Image()
  img.referrerPolicy = 'no-referrer'
  const success = await new Promise((resolve) => {
    const timer = setTimeout(() => resolve(false), 10000)
    const finish = (value) => {
      clearTimeout(timer)
      resolve(value)
    }
    img.onload = () => finish(img.naturalWidth === 192 && img.naturalHeight === 192)
    img.onerror = () => finish(false)
    img.src = origin + '/app-icon/192?check=' + Date.now()
  })
  button.disabled = false
  if (document.getElementById('inspect') !== button || input.value !== entered) return
  output.textContent = success
    ? 'Shop icon found. Open your shop and check that bookings are paused.'
    : 'Could not verify the shop icon. Check the address and latest deploy. If the address is yours, open the shop to check it manually.'
  const addLink = (label, path) => {
    const a = document.createElement('a')
    a.href = origin + path
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
    a.textContent = label + ' ↗'
    a.className = 'link'
    dest.append(a)
  }
  const showLinks = () => {
    if (steps) steps.hidden = false
    addLink('Check readiness', '/health/ready')
    addLink('Sign in', '/account')
  }
  addLink('Open shop', '/')
  if (success) showLinks()
  else if (steps) {
    const manual = document.createElement('button')
    manual.className = 'link'
    manual.textContent = 'My shop opens · Show the next steps'
    manual.onclick = () => {
      manual.remove()
      showLinks()
    }
    dest.append(manual)
  }
})
