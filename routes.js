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

const ref = '487cb1f4fb3d3ea828c9c4ccd89121300421ab87'
const source = app + '/tree/' + ref
const zip = app + '/archive/' + ref + '.zip'
const supa = 'https://supabase.com/dashboard'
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
  'Supabase keeps the schedule, manages sign in and stores private payment images.',
  [
    'Sign in to Supabase with a business email you control. Choose <b>New project</b> and select your organization.',
    'Give it a clear name. Choose a nearby region and save the generated database password in a password manager.',
    'Wait for the project to be ready. Open <b>Connect</b> and find the project reference and the host under <b>Transaction pooler</b>. Keep this tab open.',
  ],
  'You are looking at a new, empty project dedicated to this shop.',
  [
    ['Open Supabase', supa],
    ['Compare plans', 'https://supabase.com/pricing'],
  ],
)
const auth = step(
  'Set up sign in',
  'Tell Supabase exactly where to return people after they confirm an email.',
  [
    'In Supabase open <b>Authentication → URL Configuration</b>. Set Site URL to your exact public HTTPS address with no final slash.',
    'Under Redirect URLs add that address twice, once with <code>/account</code> and once with <code>/staff/login</code> at the end.',
    'Enable email sign in and email confirmation. In <b>Email Templates</b>, replace the bodies of Confirm signup and Reset password with the matching files below. Save each one.',
    'Use a project team member’s address for initial tests. Before inviting anyone else, connect a custom SMTP service for outgoing mail and test both messages.',
  ],
  'The address matches your site and both email templates have been saved.',
  [
    ['Confirmation template', app + '/blob/' + ref + '/supabase/templates/confirmation.html'],
    ['Reset template', app + '/blob/' + ref + '/supabase/templates/recovery.html'],
    ['Email limits', mail],
  ],
  'templates',
)
const verify = step(
  'Check the installation',
  'Make sure the website can reach the shop before adding any real details.',
  [
    'Open the public site in another tab. Check that the homepage loads with reservations paused.',
    'Use the installation check below. Then open <b>/health/ready</b> on your site. A working server returns HTTP 204 with no content. An error page or 503 means the database or settings need attention.',
    'Visit <b>/account</b>. Register with the owner’s email and follow the confirmation email. Use your own Supabase team email if custom mail is still off.',
  ],
  'The shop is reachable and your verified account can sign in. Keep bookings and payments disabled.',
  [['Open troubleshooting', '#help']],
  'verify',
)
const owner = step(
  'Make yourself the owner',
  'This is the only account that can set prices and give staff access. Use your own verified email.',
  [
    'Open <b>Authentication → Users</b> in Supabase. Find the account you just confirmed. Check the email carefully, then copy its User UID.',
    'In the private Supabase SQL Editor, open a new query. Paste the owner script and replace only <code>YOUR_VERIFIED_USER_ID</code> with your UID. Keep the quotes. Run once.',
    'Open your site at <b>/staff/login</b>. Sign in with that email and password. Choose <b>Settings → Set up your shop</b> to begin your shop profile.',
  ],
  'You can open Settings as Owner. Your installation is complete. Review staff access, backups and payment policies before opening reservations.',
  [
    ['Open Supabase', supa],
    ['Shop setup guide', app + '/blob/main/docs/shop-setup.md'],
  ],
  'owner',
)
const keys = step(
  'Enter server settings',
  'These values connect your website to your database. Keep them in your host’s private settings.',
  [
    'In Netlify open <b>Project configuration → Environment variables</b>. Add each key below separately, without quotes. Choose the production context and include Functions. Keep private values out of previews and public builds.',
    'For <b>DATABASE_URL</b>, take the transaction pooler address from Supabase Connect. Use the restricted login below with the password from the setup script. Replace all three placeholders in your private settings.',
    'In Supabase <b>Project Settings → API Keys</b>, use the publishable key and the server secret key in the two indicated fields. Find the project URL in Connect.',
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
    'You’ll use three accounts. All three should belong to you or your business.',
    [
      'Use a computer and a password manager. Create a GitHub account to keep your copy of LibreBarber.',
      'Create a Netlify account for the website and a Supabase account for bookings and sign in. Use the same business email where practical.',
      'Check current plan limits before agreeing to charges. Low usage may fit free allowances. Custom domains, email, backups and extra traffic can cost money. To try the system without any hosting bill, choose the local demo.',
    ],
    'You can sign in to GitHub, Netlify and Supabase.',
    [
      ['Join GitHub', 'https://github.com/signup'],
      ['Netlify plans', 'https://www.netlify.com/pricing/'],
      ['Supabase plans', 'https://supabase.com/pricing'],
    ],
  ),
  step(
    'Copy LibreBarber',
    'Your copy lets you decide when the shop receives updates.',
    [
      'Open the LibreBarber repository. Choose <b>Fork → Create a new fork</b> and select your own GitHub account.',
      'Keep the main branch and select <b>Create fork</b>. A public fork is visible to everyone. Never put passwords in it.',
      'Look for your account name above the files. Find <code>netlify.toml</code>. This guide covers revision <code>487cb1f</code>. If your copy is newer, review migration changes before continuing.',
    ],
    'The repository address begins with your GitHub username and ends in librebarber.',
    [
      ['Create your fork', app + '/fork'],
      ['Reviewed source', source],
    ],
  ),
  database,
  step(
    'Prepare the database',
    'This step creates the shop tables and a restricted login for LibreBarber. Only use a brand new Supabase project.',
    [
      'Open <b>SQL Editor → New query</b> in Supabase. Check the project name. Read the setup script below before running it.',
      'Paste the full setup script into the empty editor. Click <b>Run</b> once. It applies all 26 database changes in order.',
      'Save the returned <code>app_password</code> immediately in your password manager. Use it only for the app. If the script reports an error, stop and read the help guide.',
      'Check <b>Storage</b> for a private bucket named <code>merchant-private</code>. Keep it private. Never add the <code>uc</code> database schema to exposed schemas.',
    ],
    'The query returned a password and you saved it privately. The bucket is private.',
    [
      ['Open SQL Editor', supa],
      ['View migrations', source + '/supabase/migrations'],
    ],
    'sql',
  ),
  step(
    'Connect Netlify',
    'Netlify builds the website from your GitHub copy. The initial deploy gives you the address for the next steps.',
    [
      'Sign in to Netlify. Choose <b>Add new project → Import an existing project</b> or use the link below. Choose GitHub and allow access to your fork.',
      'Select your copy of LibreBarber, branch <code>main</code>. Keep the included build settings. The build runs <code>npm run build</code> with Node 24 and publishes <code>.next</code>. Do not upload the ZIP as a static site.',
      'Choose the site name and deploy. Copy the resulting address, such as <code>https://myshop.netlify.app</code>. Keep it private during setup. Until settings are added, the app may report a configuration error.',
    ],
    'You have a site address beginning with https:// and access to Project configuration.',
    [
      ['Connect GitHub to Netlify', net],
      ['Netlify guide', 'https://docs.netlify.com/start/choose-your-path/'],
    ],
    'deploy',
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
    'Install Node.js 24 for your computer. Keep the default settings. Use Windows x64, macOS or Linux.',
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
      'Open Customer account and sign in as <code>customer@example.test</code>. Choose Book a cut, a service and a time. Use fictional contact details.',
      'Choose <b>Request without a deposit → Send request</b>. Open a private browser window at <code>http://127.0.0.1:3000/staff/login</code> and sign in as <code>owner@example.test</code>.',
      'Open <b>Requests & deposits</b> and approve the request. Refresh My bookings in the first window. No payment or email is sent.',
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
