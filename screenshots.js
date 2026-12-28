// Source notes and provider licenses in SCREENSHOTS.md. Never capture an owner’s actual shop.
const screens = {
  install: [
    'New shop installer',
    'If you already saved app_password in Step 4, skip the database download. Go straight to Connect Netlify.',
  ],
  helper: [
    'Offline settings helper',
    'Open the downloaded file on your computer. Enter secrets only in the local file or your host settings.',
  ],

  gitfront: [
    'GitHub',
    'Choose Sign up at the top right. If you see your profile picture, you’re already signed in.',
  ],
  netlify: ['Netlify', 'Choose Continue with GitHub to use the account you just created.'],
  supabase: ['Supabase', 'Use Continue with GitHub or register with your business email.'],
  repo: [
    'LibreBarber on GitHub',
    'Check the name at the top left. Use Fork near the top right after signing in.',
  ],
  project: [
    'New Supabase project',
    'Choose a name and region. Save the database password privately. The example plan and region may differ.',
  ],
  pool: [
    'Transaction pooler',
    'This older example shows Transaction and port 6543. In your project use Connection parameters. Leave the connection string alone.',
  ],
  editor: [
    'Supabase SQL Editor',
    'Find Run below the editor. Use only the text you copied from the guide, never the sample query.',
  ],
  setup: [
    'Database setup file',
    'Use setup.sql only after NEW PROJECT. Copy the current file from this guide. The picture shows an earlier version.',
  ],
  netproject: [
    'Netlify project address',
    'After importing your GitHub copy, look for your own .netlify.app address. Copy your own site address, including https://.',
  ],
  confirm: [
    'Confirmation email',
    'Only after configuring custom SMTP, copy the entire template from the guide.',
  ],
  home: [
    'Demo homepage',
    'Look for My bookings and Book a cut. The sample shop is open for practice. A new hosted shop starts paused.',
  ],
  account: ['Customer sign in', 'Select Create account below Sign in. If registered, sign in instead.'],
  register: [
    'Create account',
    'For a new hosted shop, use the owner’s email. Check your inbox for the confirmation link.',
  ],
  owner: [
    'Set up my shop',
    'Paste the code you saved in Step 6 into Owner setup code. Select Set up my shop once.',
  ],
  login: [
    'Staff sign in',
    'Use the staff page after granting owner access. The heading should say Staff sign-in.',
  ],
  dashboard: [
    'Owner dashboard',
    'Choose Settings near the bottom of the left menu. A new shop will have no appointments.',
  ],
  settings: [
    'Shop settings',
    'Open Set up your shop at the top. If you have already saved your profile, look for Edit business profile.',
  ],
  profile: [
    'Shop details',
    'This is where installation ends. Enter your own business details when you are ready.',
  ],
  win: [
    'Windows installer',
    'Select v24, then find Windows Installer (.msi) in the prebuilt downloads. You can skip the PowerShell example.',
  ],
  signed: [
    'Customer account',
    'After signing in as the demo customer, choose Book a cut in the site menu.',
  ],
  service: [
    'Choose a haircut',
    'Select Regular haircut and leave Any available barber selected. Choose See available times.',
  ],
  slot: ['Pick a time', 'Select an available time, then Continue. Dates and examples will vary.'],
  request: ['Review the request', 'Choose Request without a deposit and scroll down to Send request.'],
  pending: [
    'Awaiting approval',
    'Keep this window open. The slot is still available until a staff member approves your request.',
  ],
  approval: [
    'Staff review',
    'Match the name and time in Requests & deposits. Choose Approve request in the review panel.',
  ],
  confirmed: [
    'Confirmed visit',
    'Refresh the customer window. You’re booked! and the green check mean the reservation was approved.',
  ],
  agenda: [
    'Staff agenda',
    'When you restart the demo, sign in as staff and open Calendar to find your appointments.',
  ],
}
const walkthroughs = {
  'Get ready': ['gitfront'],
  'Copy LibreBarber': ['repo'],
  'Create a Supabase project': ['supabase', 'project'],
  'Prepare the database': ['editor', 'setup'],
  'Connect Netlify': ['netlify', 'netproject'],
  'Enter server settings': ['pool', 'install', 'helper'],
  'Set up sign in': ['confirm'],
  'Check the installation': ['account', 'register', 'home'],
  'Make yourself the owner': ['owner', 'dashboard', 'settings', 'profile'],
  'Get the files': ['win'],
  'Start your demo': ['home'],
  'Try a reservation': [
    'account',
    'signed',
    'service',
    'slot',
    'request',
    'pending',
    'login',
    'approval',
    'confirmed',
  ],
  'Stop and return': ['agenda'],
  'Create the first owner': ['account', 'register', 'login', 'dashboard', 'settings', 'profile'],
  'Check your host': ['repo'],
}
// Coordinates are percentages of the original capture. Highlights scale with the image.
const highlights = {
  gitfront: [91, 3, 7, 10],
  repo: [81.8, 48, 7.8, 11],
  netlify: [27, 49.5, 46, 6.3],
  supabase: [11, 24, 75, 6.6],
  project: [76, 92.1, 19.5, 5.7],
  editor: [89, 78, 8.5, 6],
  pool: [34, 9, 62.5, 6.4],
  netproject: [51, 29, 36, 11],
  account: [6.4, 75.2, 21, 6.5],
  register: [7, 63.5, 86, 10],
  owner: [22.8, 53.4, 54.4, 6.2],
  dashboard: [0.8, 32.5, 14.8, 5.8],
}
function screenImage(id) {
  const image = `<img src="assets/${id}.webp" alt="${screens[id][0]} screenshot. ${screens[id][1]}">`
  if (!Object.hasOwn(highlights, id)) return image
  const [x, y, w, h] = highlights[id]
  return `<span class="annotated">${image}<svg aria-hidden="true" class="highlight" viewBox="0 0 100 100" preserveAspectRatio="none">
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="0.8" vector-effect="non-scaling-stroke"/>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="0.8" vector-effect="non-scaling-stroke"/></svg></span>`
}
function frame(ids, index, expanded = false) {
  const id = ids[index]
  const [name, note] = screens[id]
  return `<div class="shot-bar">
 <span>${icon('Browsers')} ${ids.length === 1 ? 'Screenshot' : 'Screen ' + (index + 1) + ' of ' + ids.length}</span>
 ${expanded ? `<button data-action="zoom" aria-pressed="false">${icon('MagnifyingGlass')} Zoom</button><button data-action="close">${icon('X')} Close</button>` : `<button data-action="expand">${icon('MagnifyingGlass')} Enlarge</button>`}</div>
 <div class="shot-body"><button data-action="${expanded ? 'zoom' : 'expand'}" aria-label="${expanded ? 'Toggle zoom' : 'Enlarge'} ${name}">${screenImage(id)}</button></div>
 <div class="shot-caption">
 ${ids.length > 1 ? `<button data-action="prev" aria-label="Previous screenshot">${icon('ArrowLeft')}<span>Previous</span></button>` : ''}
 <div aria-live="polite" aria-atomic="true"><strong>${name}</strong>${note}</div>
 ${ids.length > 1 ? `<button data-action="next" aria-label="Next screenshot"><span>Next</span>${icon('ArrowRight')}</button>` : ''}
 </div>`
}
function walkthrough(title) {
  const ids = walkthroughs[title]
  return ids
    ? `<section class="screens" aria-label="Screenshots for ${title}" data-title="${title}" data-index="0">${frame(ids, 0)}</section>`
    : ''
}
const viewer = document.createElement('dialog')
viewer.className = 'screens viewer'
viewer.setAttribute('aria-label', 'Enlarged screenshots')
document.body.append(viewer)
viewer.addEventListener('close', () => viewer.replaceChildren())
window.addEventListener('hashchange', () => viewer.close())
function moveScreen(action) {
  const panel = main.querySelector('.screens')
  if (!panel || !panel.querySelector('[data-action="next"]')) return
  const ids = walkthroughs[panel.dataset.title]
  const previous = Number(panel.dataset.index)
  const index = (previous + (action === 'next' ? 1 : -1) + ids.length) % ids.length
  panel.dataset.index = index
  for (const container of viewer.open ? [panel, viewer] : [panel]) {
    const focused = container.contains(document.activeElement)
    const replacement = document.createElement('div')
    replacement.innerHTML = frame(ids, index, container === viewer)
    // Keep navigation controls and the live region mounted for keyboard and screen reader users.
    container.querySelector('.shot-caption div').innerHTML =
      replacement.querySelector('.shot-caption div').innerHTML
    container.querySelector('.shot-bar span').innerHTML =
      replacement.querySelector('.shot-bar span').innerHTML
    container.querySelector('.shot-body').replaceWith(replacement.querySelector('.shot-body'))
    container.querySelector('[aria-pressed]')?.setAttribute('aria-pressed', 'false')
    if (focused && !container.contains(document.activeElement))
      container.querySelector('[data-action="' + action + '"]').focus({ preventScroll: true })
  }
}
document.addEventListener('click', (e) => {
  if (e.target === viewer) {
    const rect = viewer.getBoundingClientRect()
    if (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    )
      viewer.close()
  }
  const action = e.target.closest('.screens [data-action]')?.dataset.action
  if (action === 'expand') {
    const panel = main.querySelector('.screens')
    viewer.innerHTML = frame(walkthroughs[panel.dataset.title], Number(panel.dataset.index), true)
    viewer.showModal()
    viewer.querySelector('[data-action="close"]').focus()
  } else if (action === 'close') viewer.close()
  else if (action === 'zoom') {
    const body = viewer.querySelector('.shot-body')
    viewer.querySelector('[aria-pressed]').setAttribute('aria-pressed', body.classList.toggle('zoomed'))
  } else if (action === 'prev' || action === 'next') moveScreen(action)
})
document.addEventListener('keydown', (e) => {
  if (!e.target.closest('.screens') || e.altKey || e.ctrlKey || e.metaKey) return
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    if (viewer.querySelector('.zoomed')) return
    e.preventDefault()
    moveScreen(e.key === 'ArrowLeft' ? 'prev' : 'next')
  }
})
