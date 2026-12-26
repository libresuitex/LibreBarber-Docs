// Simplified diagrams rather than screenshots of a provider dashboard.
const visuals = {
  'Get ready': ['GitHub', 'Netlify', 'Supabase', 'Your files, website and database'],
  'Copy LibreBarber': [
    'libresuitex / librebarber',
    'Fork → Create fork',
    'your account / librebarber',
    'Copy the app, not this documentation repository.',
  ],
  'Create a Supabase project': [
    'Supabase dashboard',
    'New project',
    'Connect → Transaction pooler',
    'Choose a new project reserved for this shop.',
  ],
  'Prepare the database': [
    'SQL Editor',
    'New query → Run',
    'Results → app_password',
    'Save this value privately before closing the tab.',
  ],
  'Connect Netlify': [
    'Import a project',
    'GitHub → your fork',
    'main → Deploy',
    'Check the repository name before you deploy.',
  ],
  'Enter server settings': [
    'Your project',
    'Environment variables',
    'Production → Save',
    'Enter private values only inside your hosting account.',
  ],
  'Set up sign in': [
    'Authentication',
    'URL Configuration',
    'Site URL + Redirect URLs',
    'Enter the same address that customers will open.',
  ],
  'Check the installation': [
    'Your shop address',
    '/health/ready',
    '204 · Ready',
    'A successful response has an empty body.',
  ],
  'Get the files': [
    'ZIP download',
    'Extract All',
    'Folder with package.json',
    'Open a command window inside the extracted folder.',
  ],
  'Start your demo': ['npm ci', 'npm run dev', '127.0.0.1:3000', 'Keep the command window open.'],
  'Start the containers': [
    'Settings files',
    'PostgreSQL',
    'LibreBarber',
    'The app and database use separate containers.',
  ],
  'Prepare your server': [
    'Shop address',
    'HTTPS proxy',
    'Local port 3000',
    'Keep the app and database behind the proxy.',
  ],
  'Check your host': [
    'GitHub repository',
    'Node 24 runtime',
    'HTTPS website',
    'Your host must be able to run server code.',
  ],
  'Protect your records': [
    'Snapshot',
    'Encrypted copy',
    'Test restore',
    'Test recovery on a separate database.',
  ],
}
const photos = {
  'Make yourself the owner': ['wizard', 'Look for Set up your shop in owner settings.'],
  'Create the first owner': ['wizard', 'The owner can now personalize the shop.'],
  'Try a reservation': [
    'booked',
    'The sample receipt after a verified deposit. Unpaid requests show a different balance.',
  ],
  'Stop and return': ['agenda', 'The staff agenda shows the day’s bookings.'],
}
function visual(s) {
  const photo = photos[s.title],
    diagram = visuals[s.title]
  if (photo)
    return `<figure class="photo"><a href="assets/${photo[0]}.webp" target="_blank" rel="noopener"><img alt="LibreBarber demo · ${photo[1]}" src="assets/${photo[0]}.webp"></a><figcaption>${photo[1]} Open image to enlarge ↗</figcaption></figure>`
  if (!diagram) return ''
  const icons = [
    'Get ready',
    'Start the containers',
    'Prepare your server',
    'Check your host',
    'Protect your records',
  ].includes(s.title)
    ? ['Desktop', 'HardDrives', 'Cloud']
    : ['Browsers', 'CaretRight', 'CheckCircle']
  return `<figure class="map"><div class="flow">${diagram
    .slice(0, 3)
    .map((t, i) => `${i ? icon('ArrowRight') : ''}<div>${icon(icons[i])}<b>${t}</b></div>`)
    .join('')}</div><figcaption>${diagram[3]}</figcaption></figure>`
}
const instructions = hooks.step
hooks.step = (s) => visual(s) + instructions(s)
