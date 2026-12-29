// This folder as GitHub Pages serves it. The projects live in their own
// repositories, so their addresses are taken from the real site.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const live = 'https://sp1ker2.github.io'
const projects = /^\/(doroga|okno|kvartal|doska|arena|birzha|smena|polka|pulse)\//
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' }

createServer(async (req, res) => {
  const { pathname, search } = new URL(req.url, 'http://localhost')
  try {
    if (projects.test(pathname)) {
      const answer = await fetch(live + pathname + search, { signal: AbortSignal.timeout(20_000) })
      res.writeHead(answer.status, { 'Content-Type': answer.headers.get('content-type') ?? 'application/octet-stream' })
      return res.end(Buffer.from(await answer.arrayBuffer()))
    }
    const file = normalize(pathname === '/' ? '/index.html' : pathname)
    const body = await readFile(join(root, file))
    res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' }).end(body)
  } catch (e) {
    res.writeHead(e.code === 'ENOENT' ? 404 : 502).end()
  }
}).listen(Number(process.env.PORT ?? 8130), '127.0.0.1')
