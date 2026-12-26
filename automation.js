const assetButton = (label, file) =>
  `<div class="resource"><a href="${file}" download>${icon('DownloadSimple')}${label}</a><button data-file="${file}">${icon('Copy')} Copy</button></div>`
tools.sql = () =>
  assetButton('Database setup SQL', 'setup.sql') +
  '<p class="hint">For a new shop only. This creates a restricted database login. It stops if a LibreBarber installation already exists.</p>'
tools.owner = () => assetButton('First owner SQL', 'owner.sql')
tools.templates = () =>
  assetButton('Confirm signup', 'templates/confirm.txt') +
  assetButton('Reset password', 'templates/reset.txt')
const settingsTable = tools.keys
tools.keys = () =>
  settingsTable() +
  `<div class="resource"><b>Generate a secret</b><button data-secret>${icon('LockKey')} Generate</button></div><p class="hint">This browser creates a new secret for each click. Paste it into one private setting immediately. Generate again for the other. Nothing is sent or saved.</p><div id="generated" role="status"></div>`
tools.deploy = () =>
  `<div class="resource"><b>Import your own fork</b><a href="https://app.netlify.com/start" target="_blank" rel="noopener">Connect repository ${icon('ArrowUpRight')}</a></div><p class="hint">Netlify reads the build settings from your copy. Review your project name and plan before approving deployment.</p>`
main.addEventListener('click', async (e) => {
  const file = e.target.closest('[data-file]')
  if (file) {
    try {
      const r = await fetch(file.dataset.file)
      if (!r.ok) throw Error()
      await copy(file, await r.text())
    } catch {
      file.textContent = 'Use download instead'
    }
  }
  if (e.target.closest('[data-secret]')) {
    const secret = Array.from(crypto.getRandomValues(new Uint8Array(32)), (n) =>
      n.toString(16).padStart(2, '0'),
    ).join('')
    const el = document.getElementById('generated')
    el.innerHTML = commands(secret)
    setTimeout(() => {
      if (el.textContent.includes(secret)) el.replaceChildren()
    }, 60000)
  }
})
