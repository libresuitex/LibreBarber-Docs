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
