function publicAddress(text) {
  const u = new URL(text)
  const local = ['localhost', '127.0.0.1'].includes(u.hostname) && u.port === '3000'
  if (
    !((u.protocol === 'https:' && !u.port) || (local && u.protocol === 'http:')) ||
    u.hostname === 'app.netlify.com' ||
    (u.hostname.endsWith('.netlify.app') && u.hostname.includes('--')) ||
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
  const hosted = location.hash.startsWith('#online/') || location.hash.startsWith('#other/')
  return `<section class="probe"><h2>Check your site</h2><label for="site">Public shop address</label>
 <p class="hint">${hosted ? 'Use your main website address. This checks the website and database without signing in.' : 'Use the homepage only. This checks your shop icon.'}</p>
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
 <p>If the error remains, confirm the latest deploy is published and includes Functions.</p></details>`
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
    document.getElementById('origin-help')?.removeAttribute('open')
    delete document.getElementById('result').dataset.state
    const steps = document.getElementById('test-steps')
    if (steps) setCheckInstructions(steps, false)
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
  if (steps) setCheckInstructions(steps, false)
  document.getElementById('origin-help')?.removeAttribute('open')
  const input = document.getElementById('site')
  const entered = input.value
  let origin
  try {
    origin = publicAddress(entered)
    if (location.hash.startsWith('#online/') && !origin.startsWith('https://')) throw Error()
  } catch {
    output.textContent = 'Use your main shop homepage. Remove paths, passwords and preview links.'
    return
  }
  const box = document.getElementById('origin-value')
  if (box) {
    box.querySelector('code').textContent = origin
    box.querySelector('button').textContent = 'Copy'
    box.querySelector('textarea')?.remove()
    box.hidden = false
  }
  if (steps) {
    await inspectShop(origin, button, input, entered, steps, output, dest)
    return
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
    addLink('Check readiness', '/health/ready')
    addLink('Sign in', '/account')
  }
  addLink('Open shop', '/')
  if (success) showLinks()
})

function setCheckInstructions(steps, show) {
  steps.hidden = !show
  steps.closest('article').dispatchEvent(new Event('sitecheck'))
}
// This is a credential-free read of a public status. Never follow a redirect to a different site.
async function inspectShop(origin, button, input, entered, steps, output, dest) {
  const netlify = location.hash.startsWith('#online/')
  const settings = netlify ? '#online/6' : '#other/4'
  const provider = netlify ? 'Netlify' : 'your host'
  const messages = {
    mode: [
      'Check website mode. Set APP_MODE to production on the main site and deploy again.',
      'Check website mode',
      '/site',
    ],
    origin: [
      'The site address does not match APP_ORIGIN. Save the exact homepage in ' +
        provider +
        ' and deploy again.',
      'Check website address',
      '/address',
    ],
    settings: [
      'Some server settings are missing. Check SESSION_SECRET and both Supabase keys in ' +
        provider +
        ', then deploy again.',
      'Check server settings',
      '/supabase',
    ],
    database: [
      'The database did not respond as expected. Check the host, Supabase address and app password in ' +
        provider +
        '. Keep your database intact.',
      'Review database settings',
      '/connection',
    ],
    unreachable: [
      'Could not check this address. Try the account page below. For an older copy, sync your fork in Step 2 and deploy the update.',
      'Check my website',
      null,
    ],
    ready: ['Website and database connected. Next, confirm your email.'],
  }
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 12000)
  button.disabled = true
  output.dataset.state = 'pending'
  output.textContent = 'Checking the website and database…'
  let result = 'unreachable'
  try {
    const r = await fetch(origin + '/health/setup?site=' + encodeURIComponent(origin), {
      cache: 'no-store',
      redirect: 'error',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: controller.signal,
    })
    if (r.ok && r.headers.get('content-type')?.includes('application/json')) {
      const data = await r.json()
      if (
        data?.librebarber === 1 &&
        typeof data.result === 'string' &&
        Object.hasOwn(messages, data.result)
      )
        result = data.result
    }
  } catch {
    /* Offer a manual check if the browser or an earlier app version cannot respond. */
  } finally {
    clearTimeout(timeout)
    button.disabled = false
  }
  if (!button.isConnected || input.value !== entered) return
  const [message, label, path] = messages[result]
  output.textContent = message
  if (result !== 'origin') document.getElementById('origin-help')?.removeAttribute('open')
  output.dataset.state = result === 'ready' ? 'success' : 'warning'
  const a = document.createElement('a')
  a.className = 'link'
  if (path) {
    a.href = settings + path
    a.textContent = label + ' →'
    if (result === 'origin') document.getElementById('origin-help')?.setAttribute('open', '')
  } else {
    a.href = origin + '/account'
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
    a.textContent = result === 'ready' ? 'Open my account page ↗' : 'Open account page manually ↗'
    if (result === 'ready') setCheckInstructions(steps, true)
    else {
      const manual = document.createElement('button')
      manual.className = 'link'
      manual.textContent = 'I can see the sign-in form'
      manual.onclick = () => {
        manual.remove()
        setCheckInstructions(steps, true)
        output.textContent = 'Manual check only. Confirm you can sign in before continuing.'
      }
      dest.append(manual)
    }
  }
  dest.prepend(a)
}
