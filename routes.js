const app = 'https://github.com/libresuitex/librebarber'
const paths = {
  online: {
    name: 'Netlify + Supabase',
    icon: 'Cloud',
    level: 'Recommended',
    intro: 'Put your shop online so customers can book from their phones.',
    url: app + '/blob/main/docs/setup-and-launch.md',
  },
  local: {
    name: 'Try it on my computer',
    icon: 'Desktop',
    level: 'Easiest',
    intro: 'Explore a sample shop on Windows, Mac or Linux without paying for hosting.',
    url: app + '#run-the-demo',
  },
  docker: {
    name: 'Docker Compose',
    icon: 'Cube',
    level: 'Intermediate',
    intro: 'Run the app and its database together on a private computer.',
    url: app + '/blob/main/docs/self-hosting.md',
  },
  server: {
    name: 'My own server',
    icon: 'HardDrives',
    level: 'Advanced',
    intro: 'Manage your own server, backups and web address.',
    url: app + '/blob/main/docs/self-hosting.md',
  },
  other: {
    name: 'Another hosting provider',
    icon: 'Globe',
    level: 'Advanced',
    intro: 'Use a managed Node.js host and a separate database.',
    url: app + '/blob/main/docs/setup-and-launch.md',
  },
}

const ref = '9b9f48dff156b8ba07bd399b3ee622e18791f39f'
const zip = app + '/archive/' + ref + '.zip'
const supa = 'https://supabase.com/dashboard'
const dashboard = (label, page) =>
  `<a href="${supa}/project/_/${page}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`
const net = 'https://app.netlify.com/start'
const mail = 'https://supabase.com/docs/guides/auth/auth-smtp'
const step = (title, body, tasks, check, links = [], tool = '') => ({
  title,
  body,
  tasks,
  check,
  links,
  tool,
})
const database = step(
  'Create a Supabase project',
  'This is where your shop will store bookings. Already created a project for this shop? Open it and continue.',
  [
    '<a href="https://supabase.com/dashboard" target="_blank" rel="noopener">Open Supabase ↗</a> and sign in. New here? <a href="https://supabase.com/dashboard/sign-up" target="_blank" rel="noopener">Create an account ↗</a> first.',
    'Click <b>New project</b>. Choose your organization if asked.',
    'Enter your shop name. Save the <b>Database password</b> in your password manager.',
    'Pick a nearby region, check the plan and click <b>Create new project</b>.',
  ],
  'Wait for your shop’s name to appear at the top of Supabase.',
  [['Supabase plans', 'https://supabase.com/pricing']],
)
const auth = step(
  'Set up sign in',
  'Use your shop address to set up email sign-in in Supabase.',
  [
    `Open ${dashboard('URL Configuration', 'auth/url-configuration')}. Set <b>Site URL</b> to your public HTTPS address without a final slash. Save.`,
    'Under <b>Redirect URLs</b>, add the same address ending in <code>/account</code>.',
    'Add it again ending in <code>/staff/login</code>. Save both entries.',
    `In ${dashboard('Sign In / Providers', 'auth/providers')}, turn on <b>Email</b> and <b>Confirm email</b>.`,
    'Leave the email templates unchanged for this test. Set up customer email before opening bookings.',
  ],
  'You saved the site address and both redirects. Test with the email you used to sign in to Supabase.',
  [],
  'templates',
)
const verify = step(
  'Check the installation',
  'Check that your website opens, then create your account.',
  [
    'Click <b>Check site</b>. Wait for <b>Website and database connected</b>. If a check fails, follow the fix and try again.',
    'Open your account page. Click <b>Create account</b>. If already verified, skip to sign-in.',
    'For a new account, use the email you signed in to Supabase with. Choose a new password with at least 10 characters.',
    'In your inbox, click <b>Confirm email address</b> or <b>Confirm your account</b>.',
    'Return to your account page. Sign in with the same email and password. Look for <b>Your account</b>.',
  ],
  'You can sign in to your shop. Keep bookings paused.',
  [['Open troubleshooting', '#help']],
  'verify',
)
const owner = step(
  'Make yourself the owner',
  'Confirm this is your own website before entering the code you saved in Step 6.',
  [
    'Open <b>/staff/login?setup=owner</b> on your website. Look for <b>Set up my shop</b>.',
    'Enter your shop email and password. Paste the <b>Owner setup code</b> you saved in Step 6.',
    'Click <b>Set up my shop</b> once. Wait for the welcome screen.',
    'After setup, remove <b>OWNER_SETUP_CODE</b> from your host and redeploy. Use <b>/staff/login</b> for future visits.',
  ],
  'You can open Settings. Follow the welcome screen to add your services, staff and hours.',
  [['Shop setup guide', app + '/blob/main/docs/shop-setup.md']],
  'owner',
)
const keys = step(
  'Enter server settings',
  'In Netlify, open <b>Project configuration → Environment variables</b>. Keep that tab open. Only add missing settings. Used the offline helper and imported its settings? Skip to Step 7 after the deploy succeeds.',
  [
    'In Netlify, open your project’s <b>Environment variables</b>. Choose <b>Add a variable → Add a single variable</b> for each Key. Enter its Value in Production. Click <b>Create variable</b>.',
    'In Supabase choose <b>Connect → Direct → Transaction pooler</b>. Under Connection parameters, copy the host for port 6543. Enter the saved app password separately. A working DATABASE_URL takes precedence.',
    `In Supabase, copy the project URL from Connect → Framework. Open ${dashboard('API Keys', 'settings/api-keys')} for the publishable and secret keys. Keep secrets in Production with Functions access.`,
    'For a new shop, save the owner code privately. Keep bookings and payments off. In Netlify, open <b>Deploys → Trigger deploy → Deploy project</b>. Wait for the new deploy to finish.',
  ],
  'Continue when Netlify shows a successful deploy.',
  [
    ['Netlify settings guide', 'https://docs.netlify.com/build/environment-variables/get-started/'],
    ['Supabase connections', 'https://supabase.com/docs/guides/database/connecting-to-postgres'],
  ],
  'keys',
)
paths.online.steps = [
  step(
    'Get ready',
    'Start on a computer with an email you control. GitHub will keep your copy of LibreBarber.',
    [
      '<a href="https://github.com/" target="_blank" rel="noopener">Open GitHub ↗</a>. If you have an account, choose <b>Sign in</b>.',
      'New to GitHub? Choose <b>Sign up</b> and follow the prompts. Confirm your email.',
      'Leave GitHub open and return to this guide.',
    ],
    'Your profile picture appears in the top right of GitHub.',
    [['Try a sample shop instead', '#local/1']],
  ),
  step(
    'Copy LibreBarber',
    'GitHub calls your copy a fork. You only need one. If you made a copy earlier, open it and choose <b>Sync fork → Update branch</b> if available. Stop if GitHub reports conflicts.',
    [
      `Open <a href="${app}/fork" target="_blank" rel="noopener">Create your fork ↗</a>. Choose your account under <b>Owner</b>.`,
      'Keep the <b>main</b> branch selected. Click <b>Create fork</b>.',
      'Wait for the files to appear. Keep passwords out of this public copy.',
    ],
    'Your GitHub username appears above the files next to your copy’s name.',
    [['View the original app', app]],
  ),
  database,
  step(
    'Prepare the database',
    'Use an empty project. Already finished database setup at /install? Keep the saved app password and skip to Step 5.',
    [
      'In the guide, click <b>Copy database check</b>. The check only reports a status.',
      'In Supabase, check the project name. In <b>SQL Editor</b>, use a blank query. To open one, click the <b>+</b> after the last tab at the top, above the text.',
      'Paste the full text with Ctrl + V (Mac ⌘ + V). Leave it unselected. Click the green <b>Run</b> once.',
      'Read <b>Results → status</b>. Return to the guide and select the matching words there.',
    ],
    'Save the 64-character app password privately before connecting your website. Never share it.',
    [],
    'sql',
  ),
  step(
    'Connect Netlify',
    'Netlify turns your GitHub copy into a website. If you already imported it, go to the last instruction.',
    [
      '<a href="https://app.netlify.com/signup" target="_blank" rel="noopener">Join Netlify ↗</a> or sign in with the GitHub account that owns your copy.',
      `Open <a href="${net}" target="_blank" rel="noopener">Import a project ↗</a>. Choose <b>GitHub</b> and allow access to your copy.`,
      'Select your copy and the <b>main</b> branch. Keep the build settings. Choose a name, review the plan and deploy.',
      'Copy your main address ending in <b>.netlify.app</b>. Keep it for the next steps. Paste it below. A settings error can appear until Step 6.',
    ],
    'You have one website address. Keep the Netlify project open.',
    [['Netlify plans', 'https://www.netlify.com/pricing/']],
  ),
  keys,
  auth,
  verify,
  owner,
]
const download = step(
  'Get the files',
  'Install Node.js 24, then download and unpack the app. Skip the installation if you already have Node.js 24.',
  [
    'Open <b>Get Node 24</b>. Select a version starting with <b>v24.</b> On Windows, scroll to the prebuilt downloads and choose <b>Windows Installer (.msi)</b> for x64. On a Mac use the .pkg installer. On Linux follow the instructions for your distribution.',
    'Download the LibreBarber ZIP below. On Windows, right click it and choose <b>Extract All</b>. On Mac, double click it. On Linux, choose Extract.',
    'Open the extracted folder until you see <code>package.json</code>. On Windows click the folder address bar, type <code>cmd</code> and press Enter. On Mac or Linux open Terminal, type <code>cd </code> with a space, drag the folder into Terminal and press Enter.',
  ],
  'The command window is open in the folder containing package.json.',
  [
    ['Get Node 24', 'https://nodejs.org/en/download'],
    ['Download app ZIP', zip],
  ],
  'download',
)
paths.local.steps = [
  download,
  step(
    'Start your demo',
    'Paste each command into the window you opened. Press Enter after each one.',
    [
      'Download the tools. Wait until the command finishes.',
      'Start the sample shop. Leave this window open. The first start can take a few minutes.',
      'When the window says <b>Ready</b>, click <b>Open demo</b> below. Keep the demo private.',
    ],
    'You see the LibreBarber homepage. If you get an error, keep the window open and check Help.',
    [['Open demo', 'http://127.0.0.1:3000']],
    'startLocal',
  ),
  step(
    'Try a reservation',
    'All accounts use fictional records. Use the demo password <code>LibreBarber!2026</code> for a fresh installation.',
    [
      'Open <b>Customer account</b> and sign in as <code>customer@example.test</code>. Choose <b>Book a cut</b>, a haircut, then <b>See available times</b>. Pick a time and continue.',
      'Enter a sample name and phone number. Select <b>Request without a deposit → Send request</b>. Leave the <b>Awaiting approval</b> page open.',
      'Open <b>Staff sign in</b> in a private window and use <code>owner@example.test</code>. Under <b>Requests & deposits</b>, find your sample name and time, then select <b>Approve request</b>.',
      'Refresh the original customer window. Look for <b>You’re booked!</b> No money changes hands.',
    ],
    'The customer sees a confirmed booking. Sample payments never move real money.',
    [
      ['Customer account', 'http://127.0.0.1:3000/account'],
      ['Staff sign in', 'http://127.0.0.1:3000/staff/login'],
    ],
    'demo',
  ),
  step(
    'Stop and return',
    'The sample shop stays on your computer. It is for testing only.',
    [
      'In the command window, hold Ctrl and press C. If asked to end the job, type Y and press Enter.',
      'To return, reopen the same extracted folder and run <code>npm run dev</code>. Reuse the original folder to keep the demo records.',
      'For a real shop, start a separate installation using the online path. Never copy demo accounts or settings into a live shop.',
    ],
    'You can stop and restart the demo without creating a new copy.',
    [['Online guide', '#online/1']],
  ),
]
const privateGuide = app + '/blob/' + ref + '/docs/self-hosting.md'
const operator = step(
  'Create the first owner',
  'The shop starts with reservations disabled. Only the first verified account you explicitly choose receives owner access.',
  [
    'Register your email at <b>/account</b> on the new site and confirm it. Return to your private command window in the project folder.',
    'Run <code>npm run owner:setup</code>. Enter your verified email and display name. Check the email before typing <code>YES</code>.',
    'Run the database check. Sign in at <b>/staff/login</b>, then choose Settings → Open guided setup. Keep payments and bookings off until the shop is ready.',
  ],
  'You can access owner settings, and the database check reports a restricted connection.',
  [['Recovery guide', privateGuide + '#backup-and-recovery']],
  'operator',
)
const dockerStart = step(
  'Start the containers',
  'Docker runs the website and database in separate packages called containers. Install Docker with Compose v2 and start it first.',
  [
    'Use a new folder. Run the first two commands to download dependencies and generate settings. Leave the two generated files private.',
    'In <code>.env.host</code>, set SUPABASE_URL to the project URL, SUPABASE_ANON_KEY to the publishable key and SUPABASE_SERVICE_ROLE_KEY to the secret key. Use a Supabase host reachable from inside Docker. Keep live switches off.',
    'Save it. Run the other commands in order. The provider check creates a private bucket if missing, then uploads and removes a test image. Stop if any command fails.',
    'Review the planned database changes before running migrate. Wait until the app and database are healthy.',
  ],
  'Docker reports two healthy services. The database uses a persistent volume.',
  [
    ['Get Docker', 'https://docs.docker.com/get-started/get-docker/'],
    ['Operator guide', privateGuide],
  ],
  'dockerStart',
)
const privateAuth = {
  ...auth,
  body: 'For this private installation, use http://127.0.0.1:3000 as the exact site address.',
  tasks: [auth.tasks[0].replace('public HTTPS address', 'local address'), ...auth.tasks.slice(1)],
}
const serverAdmin = step(
  'Prepare your server',
  'Use a Linux server you control. This route requires server administration experience.',
  [
    'Point your domain to the server. Install Docker Engine with Compose v2, Node.js 24 and a reverse proxy such as Caddy. Restrict administration access and keep database ports private.',
    'Transfer the extracted folder securely to the server. Use a dedicated account. Run the remaining commands inside that folder on the server.',
    'Configure the proxy to forward HTTPS requests for your domain to <code>127.0.0.1:3000</code>. Only expose the web proxy. Check your firewall and certificate before signing in.',
  ],
  'You control the domain, proxy and server. No database or admin port is publicly exposed.',
  [
    ['Caddy guide', 'https://caddyserver.com/docs/quick-starts/reverse-proxy'],
    ['Docker Engine', 'https://docs.docker.com/engine/install/'],
  ],
)
const operations = step(
  'Protect your records',
  'Plan for a lost computer or server before entering real customer information.',
  [
    'Run <code>npm run backup</code> in the operator folder and keep an encrypted copy away from the server. Back up Supabase Auth separately. Follow the recovery guide to rehearse a restore on an empty database.',
    'Schedule <code>npm run maintenance</code> every 15 minutes from the project folder for waitlist updates. On a private practice installation you can leave email disabled.',
    'On Compose use <code>docker compose stop</code> to pause and <code>docker compose up -d --wait</code> to restart. Never delete the shop volume. Recheck the database and owner login after updates.',
  ],
  'You have a tested backup and a plan for updates. A real launch needs a separate review.',
  [['Read the recovery guide', privateGuide + '#backup-and-recovery']],
  'operations',
)
paths.docker.steps = [download, database, dockerStart, privateAuth, operator, operations]
paths.server.steps = [
  download,
  serverAdmin,
  database,
  {
    ...dockerStart,
    tasks: [
      dockerStart.tasks[0],
      dockerStart.tasks[1] + ' Set APP_ORIGIN to your exact public HTTPS address without a final slash.',
      ...dockerStart.tasks.slice(2),
    ],
  },
  auth,
  operator,
  operations,
]
paths.other.steps = [
  step(
    'Check your host',
    'Choose a managed host that runs a Node.js server. Static file hosting cannot process reservations.',
    [
      'Confirm support for Node 24, server environment variables, outbound PostgreSQL connections, HTTPS and scheduled jobs.',
      'Create a GitHub fork of LibreBarber and connect it to a new web service. Choose main. Use <code>npm ci &amp;&amp; npm run build</code> to build and <code>npm run start</code> to run.',
      'Reserve a site address. Check your provider’s rates, usage limits and backup options. This path uses Supabase for both PostgreSQL and account services.',
    ],
    'You have a web service with a stable HTTPS address.',
    [
      ['Create fork', app + '/fork'],
      ['Other PostgreSQL options', privateGuide + '#use-your-own-postgresql-server'],
    ],
  ),
  database,
  { ...paths.online.steps[3], manualPath: 'other/3' },
  {
    ...keys,
    body: 'Add one setting at a time in your host’s private environment variables.',
    tasks: [
      'Find the private environment variables or secrets panel on your host. Add the following settings for the server only.',
      ...keys.tasks.slice(1, 3),
      'Save the owner code in your password manager. Leave the live switches off. Save, build and restart with your provider. Schedule npm run maintenance every 15 minutes using the same private server environment.',
    ],
    check: 'Your host reports a successful build and a running web service.',
    links: keys.links.slice(1),
  },
  auth,
  verify,
  owner,
]
