const fields = [
  ['APP_MODE', 'production'],
  ['APP_ORIGIN', 'Your site URL without a final slash'],
  [
    'DATABASE_URL',
    'postgresql://urban_runtime.PROJECT_REF:APP_PASSWORD@POOLER_HOST:6543/postgres?sslmode=require',
  ],
  ['SUPABASE_URL', 'Your Supabase project URL'],
  ['SUPABASE_ANON_KEY', 'Your publishable key'],
  ['SUPABASE_SERVICE_ROLE_KEY', 'Your secret key, for the server only'],
  ['SESSION_SECRET', 'A random 64 character password'],
  ['MAINTENANCE_JOB_SECRET', 'A different random 64 character password'],
  ['ALLOW_LIVE_RESERVATIONS', 'false'],
  ['ALLOW_LIVE_GCASH', 'false'],
  ['REMINDERS_ENABLED', 'false'],
  ['PUSH_ENABLED', 'false'],
]
const tools = {
  keys: () =>
    `<dl>${fields.map(([key, value]) => `<div><dt><code>${key}</code></dt><dd>${value}</dd></div>`).join('')}</dl>`,
}
hooks.step = (s) =>
  `<ol>${(s.tasks || []).map((task) => `<li>${task}</li>`).join('')}</ol>${tools[s.tool]?.(s) || ''}`
hooks.extra = (s) =>
  `<div class="check">${icon('CheckCircle')}<div><strong>Before you continue</strong><p>${s.check || 'Open the instructions above.'}</p></div></div>`
