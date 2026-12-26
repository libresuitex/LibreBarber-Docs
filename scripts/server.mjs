import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'
import { once } from 'node:events'
const types = {
  '.js': 'text/javascript',
  '.html': 'text/html',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain',
  '.sql': 'text/plain',
}
export async function serve() {
  const server = createServer(async (req, res) => {
    const path = new URL(req.url, 'http://localhost').pathname.slice(1) || 'index.html'
    if (!/^(?:(?:assets|templates)\/)?[a-zA-Z0-9_-]+\.[a-z0-9]+$/.test(path))
      return res.writeHead(404).end()
    try {
      const file = await readFile(path)
      res
        .writeHead(200, { 'Content-Type': types[extname(path)] || 'application/octet-stream' })
        .end(file)
    } catch {
      res.writeHead(404).end()
    }
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  return { url: 'http://127.0.0.1:' + server.address().port + '/', close: () => server.close() }
}
