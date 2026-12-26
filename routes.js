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

const ref = '1fb1a721474ef2e78a89c60d7b5cb570a4014214'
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
  'Use Supabase for this step. If you already created a project just for this shop, open it and continue.',
  [
    'Open <a href="https://supabase.com/dashboard" target="_blank" rel="noopener">Supabase ↗</a>. Select <b>New project</b>. Choose your organization if asked.',
    'Enter your shop name. Save the <b>Database password</b> in your password manager as “Supabase database password”. You’ll get a separate app password later.',
    'Pick a nearby region. Review the plan, then choose <b>Create new project</b>. Wait until it finishes.',
  ],
  'Your shop’s project name appears at the top of Supabase. Leave that tab open.',
)
const auth = step(
  'Set up sign in',
  'Tell Supabase exactly where to return people after they confirm an email.',
  [
    `Open ${dashboard('URL Configuration', 'auth/url-configuration')} in Supabase. Select your shop if asked. Set <b>Site URL</b> to your public HTTPS address without a final slash. Save it.`,
    'Under <b>Redirect URLs</b>, add your address with <code>/account</code> on the end. Add it again with <code>/staff/login</code> instead. Save both.',
    `Open ${dashboard('Sign In / Providers', 'auth/providers')}. Make sure <b>Email</b> and <b>Confirm email</b> are enabled.`,
    `Open ${dashboard('Emails → Templates', 'auth/templates')}. Return here to copy <b>Confirm signup</b>. In Supabase, replace the matching message body and save. Repeat for <b>Reset password</b>.`,
    'Test with the email you use on the Supabase team. Before inviting anyone else, set up a custom SMTP service to send mail.',
  ],
  'The address matches your site and both email templates have been saved.',
  [['Email limits', mail]],
  'templates',
)
const verify = step(
  'Check the installation',
  'Make sure the website can reach the shop before adding any real details.',
  [
    'Open the public site in another tab. Check that the homepage loads with reservations paused.',
    'In <b>this guide</b>, enter your homepage and select <b>Check site</b>. This checks the icon. Then select <b>Check readiness</b>. A blank response can be normal. If you see 503, stop and open Help.',
    'Return to this guide. Select <b>Sign in</b> below the test result. On your shop’s account page, select <b>Create account</b>. Use your Supabase team email. Open the confirmation email and sign in.',
  ],
  'The shop is reachable and your verified account can sign in. Keep bookings and payments disabled.',
  [['Open troubleshooting', '#help']],
  'verify',
)
const owner = step(
  'Make yourself the owner',
  'This is the only account that can set prices and give staff access. Use your own verified email.',
  [
    'On this page, click <b>Copy</b> next to <b>First owner SQL</b>.',
    `Open ${dashboard('SQL Editor', 'sql/new?skip=true')} in Supabase. Check the shop name. Paste into the blank query. Leave it open without running it.`,
    `Open ${dashboard('Users', 'auth/users')} in another tab. Find your confirmed email in the same project. Copy that user’s UID.`,
    'Return to the SQL Editor tab. Replace only <code>YOUR_VERIFIED_USER_ID</code> with the UID. Keep the quotes. Click <b>Run</b> once.',
    'Open your site at <b>/staff/login</b>. Sign in with that email and password. Follow the welcome screen. To reopen it, choose <b>Settings → Open guided setup</b>.',
  ],
  'You can open Settings as Owner. Your installation is complete. Review staff access, backups and payment policies before opening reservations.',
  [['Shop setup guide', app + '/blob/main/docs/shop-setup.md']],
  'owner',
)
const keys = step(
  'Enter server settings',
  'These values connect your website to your database. Keep them in your host’s private settings.',
  [
    'In your Netlify project, open <b>Project configuration → Environment variables</b>. If your dashboard shows <b>Manage</b>, search there for <b>Environment variables</b>. Add one variable at a time. Use the production context and include Functions. Keep secrets out of previews and public builds.',
    'In Supabase, choose <b>Connect</b> at the top. Find the <b>Transaction pooler</b> address with port <b>6543</b>. In the example below, replace <code>PROJECT_REF</code> with the part after <code>postgres.</code> in the username, <code>POOLER_HOST</code> with the text between <code>@</code> and <code>:6543</code>, and <code>APP_PASSWORD</code> with the 64 characters you saved when preparing the database.',
    `Open ${dashboard('API Keys', 'settings/api-keys')} in Supabase. Use the publishable key and secret key in the matching fields. Find the project URL in Connect.`,
    'Use two different random secrets. Leave the live switches off. Save, then start a new production deploy from the Deploys tab so the changes take effect.',
  ],
  'Netlify shows a successful deploy. No secrets were pasted into GitHub, this guide or a support chat.',
  [
    ['Netlify settings guide', 'https://docs.netlify.com/build/environment-variables/get-started/'],
    ['Supabase connections', 'https://supabase.com/docs/guides/database/connecting-to-postgres'],
  ],
  'keys',
)
paths.online.steps = [
  step(
    'Get ready',
    'Start with GitHub and Supabase on a computer. You won’t need Netlify until Step 5.',
    [
      '<a href="https://github.com/" target="_blank" rel="noopener">Open GitHub ↗</a> and sign in. New here? Choose <b>Sign up</b> and confirm your email. GitHub keeps your copy of LibreBarber.',
      '<a href="https://supabase.com/dashboard/sign-up" target="_blank" rel="noopener">Sign up for Supabase ↗</a> or sign in with your existing account. Supabase stores the shop’s bookings.',
    ],
    'You can sign in to GitHub and Supabase. Leave both open. Check plan limits before adding a card.',
    [
      ['Supabase plans', 'https://supabase.com/pricing'],
      ['Try a local demo instead', '#local/1'],
    ],
  ),
  step(
    'Copy LibreBarber',
    'GitHub calls your own copy a fork. Keep it on GitHub until Step 5.',
    [
      'Sign in to GitHub and select <b>Create your fork</b> below. On the form, choose your account under <b>Owner</b>.',
      'Keep the main branch and select <b>Create fork</b>. A public fork is visible to everyone. Never put passwords in it.',
      'Wait for GitHub to show your copy. Leave the files as they are.',
    ],
    'Your GitHub username appears above the files, next to the name you chose for your copy.',
    [
      ['Create your fork', app + '/fork'],
      ['View the original app', app],
    ],
  ),
  database,
  step(
    'Prepare the database',
    'Use this guide and Supabase. Leave your GitHub copy alone until the database is ready.',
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
    'This is the first time you need Netlify. Have your app password saved before you start. Already imported this fork? Use the existing website and skip to the last instruction.',
    [
      '<a href="https://app.netlify.com/signup" target="_blank" rel="noopener">Sign up for Netlify ↗</a> with GitHub or sign in. Use the GitHub account that owns your fork.',
      `Open <a href="${net}" target="_blank" rel="noopener">Netlify’s import page ↗</a>. Select <b>GitHub</b>. Allow Netlify to see your copy of LibreBarber.`,
      'Select <b>your fork</b> and the <code>main</code> branch. Keep the included build settings. Pick a name, review the plan and deploy once.',
      'Copy the website address ending in <code>.netlify.app</code>. The website may show a settings error until Step 6.',
    ],
    'You have one Netlify website and its https:// address. Keep reservations off.',
    [
      ['Netlify plans', 'https://www.netlify.com/pricing/'],
      ['Netlify guide', 'https://docs.netlify.com/start/choose-your-path/'],
    ],
  ),
  keys,
  auth,
  verify,
  owner,
]
const download = step(
  'Get the files',
  'Use a computer with Node.js 24. A ZIP file is a packed folder. Extract it before opening anything inside.',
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
    'Run these lines one at a time. Copy the first line into the command window, press Enter and wait for it to finish. Then repeat with the second line.',
    [
      'The first line downloads the app’s required tools. An internet connection is needed.',
      'The second starts a sample shop and its own database. Leave this window open. The first start can take a few minutes.',
      'Open the demo link on this same computer when the window says Ready. Never put this sample site on the public internet.',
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
    'Run the database check. Sign in at <b>/staff/login</b>, then choose Settings → Set up your shop. Keep payments and bookings off until the shop is ready.',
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
    tasks: [
      'Find the private environment variables or secrets panel on your host. Add the following settings for the server only.',
      ...keys.tasks.slice(1, 3),
      'Set two separate secrets. Leave the live switches off. Save, build and restart with your provider. Schedule npm run maintenance every 15 minutes using the same private server environment.',
    ],
    check: 'Your host reports a successful build and a running web service.',
    links: keys.links.slice(1),
  },
  auth,
  verify,
  owner,
]
