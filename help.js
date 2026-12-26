const issues = [
  [
    'Windows says npm is not recognized',
    'Install Node.js 24. Close the command window and open a fresh Command Prompt in the folder with package.json. Run node --version. If PowerShell blocks scripts, use Command Prompt instead.',
    'local/1',
  ],
  [
    'I see ENOENT or cannot find package.json',
    'Extract the ZIP first. Open the inner folder where package.json is visible. In Windows Explorer type cmd in that folder’s address bar. Run npm ci again.',
    'local/1',
  ],
  [
    'The local database refused the connection · ECONNREFUSED 55439',
    'Stop the demo with Ctrl+C. Close any duplicate demo windows. Start it again with npm run dev. If it still fails, check .local/postgres.log privately. Keep the original .env.local and database folder together. Never delete the database to troubleshoot.',
    'local/2',
  ],
  [
    'The local demo or Docker says port already in use',
    'Stop the other copy first. The demo and Docker website both use port 3000. Use docker compose stop in the Docker project folder before starting the demo.',
    'docker/3',
  ],
  [
    'The SQL editor reports an existing installation or duplicate role',
    'Stop. Do not delete tables or run the setup script again. Verify the project name and whether an earlier installation succeeded. For an existing shop use its original migration process after a backup. For a practice shop use an empty project.',
    'online/4',
  ],
  [
    'I lost the app password',
    'Do not rerun the setup script. If your host already has the connection string, check its private settings. Otherwise ask your database administrator to rotate the urban_runtime password and update DATABASE_URL before restarting the app.',
    'online/6',
  ],
  [
    'Netlify build failed or shows 404',
    'Check you chose your LibreBarber fork, not LibreBarber Docs. Select main. Use Node 24, npm run build and .next. Look at the first error in the deploy log. Rebuild after fixing the setting.',
    'online/5',
  ],
  [
    'The site is down or /health/ready returns 503',
    'Check /health/live first. If that works, confirm the database is running, all migrations finished and DATABASE_URL uses urban_runtime.PROJECT_REF with the transaction pooler host and port 6543. Check both Supabase keys and SESSION_SECRET. Save and redeploy.',
    'online/6',
  ],
  [
    'I received no confirmation email or the link is wrong',
    'Check spam and the exact Site URL. Make sure both redirect addresses and email templates are saved. Without custom SMTP, use a project team member’s address. Request a fresh link after correcting settings.',
    'online/7',
  ],
  [
    'Staff sign in fails or Settings is missing',
    'Use the verified account selected during first owner setup. Ordinary customer accounts cannot open Settings. If another owner already exists, contact them for an invitation. Never give yourself access on someone else’s shop.',
    'online/9',
  ],
  [
    'Docker is unhealthy or the private bucket check fails',
    'Run docker compose ps. Check that Docker is running, the database is healthy and the Supabase address is reachable inside the container. The bucket must stay private. Review docker compose logs --tail 30 app locally and remove secrets before seeking help.',
    'docker/3',
  ],
  [
    'Reservations or GCash are paused',
    'New shops start closed on purpose. Finish staff, service, chair and hours setup first. Review your launch checklist separately. Never enable real payments just to test a booking.',
    'online/9',
  ],
  [
    'The guide forgot my progress',
    'Use the same browser and device. Private browsing, blocked storage or clearing site data can erase checkmarks. Use the step numbers to return manually. Your actual shop is unaffected.',
    'start',
  ],
]
function results(value) {
  const query = value.trim().toLowerCase().split(/\s+/)
  return (
    issues
      .filter((row) => query.every((word) => row.join(' ').toLowerCase().includes(word)))
      .map(
        ([q, a, hash]) =>
          `<details class="issue"><summary>${q}</summary><p>${a}</p><a class="link" href="#${hash}">Return to instructions ${icon('ArrowRight')}</a></details>`,
      )
      .join('') || '<p>No match. Try “login”, “email” or “Windows”.</p>'
  )
}
hooks.pages.help = () =>
  `<section class="choices"><a class="back" href="#start">${icon('ArrowLeft')} All guides</a><h1>What went wrong?</h1><p>Search for a short phrase. Leave out passwords, private links and customer details.</p><label class="search">${icon('MagnifyingGlass')}<input type="search" id="search" aria-label="Search troubleshooting" placeholder="Try email or 503" autocomplete="off"></label><div id="matches">${results('')}</div><div class="check"><div><strong>Still stuck?</strong><p>Share the step number, device and a short description. GitHub issues are public. Remove all private information first.</p>${link('Visit LibreBarber support', app + '/blob/main/SUPPORT.md')}</div></div></section>`
main.addEventListener('input', (e) => {
  if (e.target.id === 'search') document.getElementById('matches').innerHTML = results(e.target.value)
})
