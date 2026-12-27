const assetButton = (label, file) =>
  `<div class="resource"><a href="${file}" download>${icon('DownloadSimple')}${label}</a><button aria-label="Copy ${label}" data-file="${file}">${icon('Copy')} Copy</button></div>`
tools.sql = (s) => {
  if (!matchMedia('print').matches) return databaseGuide()
  const guide = 'https://libresuitex.github.io/LibreBarber-Docs/#' + (s.manualPath || 'online/4')
  return `
<div class="deploy-note"><b>Warning after Run?</b> Choose <b>Run query</b> if asked. If offered two RLS options, use <b>Run without RLS</b> only for the full file from the guide. Setup enables row level security itself.</div>
<p><b>NEW PROJECT</b> · In the <a href="${guide}">guide</a>, choose <b>Copy setup SQL</b> for your new shop. Repeat steps 2–3 above in a blank query. Look for PREPARED and save the 64 characters under <b>app_password</b> in your password manager.</p>
<p><b>ALREADY PREPARED</b> · Skip setup. The check never shows a password. If you didn’t save it, <a href="${guide}/connection">continue here</a>. You don’t need to create a website. Only replace a password for your own unused project. Stop if you’re unsure.</p>
<p><b>SHOP IN USE or CHECK PROJECT</b> · Stop. Keep all data and passwords. Check the project name and ask for help.</p>
<p><b>WAIT FOR SUPABASE</b> · Wait for startup. Repeat the check only.</p>`
}
tools.owner = () =>
  '<details class="issue"><summary>Lost your owner code?</summary><p>Already set up? Use staff sign-in. For an empty shop, generate a new code in the server settings step. Edit the existing OWNER_SETUP_CODE on your host, save that same code privately, redeploy and try again.</p></details>'
tools.templates = () => {
  const content = `<p>Before inviting customers, configure ${dashboard('SMTP Settings', 'auth/smtp')} with your email provider. ${link('Email setup instructions', mail)}</p>
    <p>In ${dashboard('Emails → Templates', 'auth/templates')}, open <b>Confirm signup</b>. Under <b>Body → Source</b>, paste the matching template below. Click <b>Save changes</b>.</p>
    <p>Repeat for <b>Reset password</b>. Test both links before opening bookings.</p>
    ${assetButton('Confirm signup', 'templates/confirm.txt')}${assetButton('Reset password', 'templates/reset.txt')}`
  if (matchMedia('print').matches) return '<h2>Later · Customer email setup</h2>' + content
  return `<details class="issue" id="customer-mail"><summary>Later · Set up customer emails</summary>${content}</details>`
}
const activeSecrets = new WeakMap()
main.addEventListener('click', async (e) => {
  const file = e.target.closest('[data-file]')
  if (file) {
    try {
      const r = await fetch(file.dataset.file, { cache: 'no-store' })
      if (!r.ok) throw Error()
      await copy(file, await r.text())
    } catch {
      file.textContent = 'Use download instead'
    }
  }
  const generate = e.target.closest('[data-secret]')
  if (generate) {
    const el = generate.nextElementSibling
    if (!activeSecrets.has(generate)) {
      const secret = Array.from(crypto.getRandomValues(new Uint8Array(32)), (n) =>
        n.toString(16).padStart(2, '0'),
      ).join('')
      activeSecrets.set(generate, secret)
      setTimeout(() => {
        activeSecrets.delete(generate)
        el.replaceChildren()
        generate.textContent = 'Generate and copy value'
      }, 60000)
    }
    const secret = activeSecrets.get(generate)
    try {
      await navigator.clipboard.writeText(secret)
      generate.textContent = 'Copy again'
      el.textContent = 'Copied. Paste it in your host now.'
    } catch {
      el.innerHTML = commands(secret)
      el.querySelector('button').setAttribute('aria-label', 'Copy generated value')
    }
  }
})
