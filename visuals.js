// Simplified diagrams rather than screenshots of a provider dashboard.
const visuals = {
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
  'Protect your records': [
    'Snapshot',
    'Encrypted copy',
    'Test restore',
    'Test recovery on a separate database.',
  ],
}
function visual(s) {
  const diagram = visuals[s.title]
  if (!diagram) return ''
  const icons = ['Desktop', 'HardDrives', 'Cloud']
  return `<figure class="map"><div class="flow">${diagram
    .slice(0, 3)
    .map((t, i) => `${i ? icon('ArrowRight') : ''}<div>${icon(icons[i])}<b>${t}</b></div>`)
    .join('')}</div><figcaption>${diagram[3]}</figcaption></figure>`
}
const instructions = hooks.step
hooks.step = (s) => {
  const gallery = walkthrough(s.title)
  if (s.tool === 'templates' && !matchMedia('print').matches)
    return instructions(s).replace('</details>', gallery + '</details>')
  return gallery ? instructions(s) + gallery : visual(s) + instructions(s)
}
