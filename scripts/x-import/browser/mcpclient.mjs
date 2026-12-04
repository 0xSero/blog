// Minimal stdio MCP client for `sitegeist mcp` so page data can be written to disk
// without passing through the model context.
import { spawn } from 'node:child_process'

export async function connect() {
  const child = spawn('sitegeist', ['mcp'], {
    stdio: ['pipe', 'pipe', 'inherit'],
    env: { ...process.env, SITEGEIST_CLIENT_NAME: 'x-article-import' },
  })
  let buf = ''
  let nextId = 1
  const pending = new Map()
  child.stdout.setEncoding('utf8')
  child.stdout.on('data', (d) => {
    buf += d
    let i
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).trim()
      buf = buf.slice(i + 1)
      if (!line) continue
      let msg
      try {
        msg = JSON.parse(line)
      } catch {
        continue
      }
      if (msg.id != null && pending.has(msg.id) && (msg.result !== undefined || msg.error)) {
        const { resolve, reject } = pending.get(msg.id)
        pending.delete(msg.id)
        if (msg.error) reject(new Error(JSON.stringify(msg.error)))
        else resolve(msg.result)
      } else if (msg.id != null && msg.method) {
        // Server-initiated request (e.g. a permission prompt). Never auto-approve.
        child.stdin.write(
          JSON.stringify({
            jsonrpc: '2.0',
            id: msg.id,
            error: { code: -32601, message: 'not supported by this client' },
          }) + '\n'
        )
      }
    }
  })
  const request = (method, params) =>
    new Promise((resolve, reject) => {
      const id = nextId++
      pending.set(id, { resolve, reject })
      child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n')
    })
  await request('initialize', {
    protocolVersion: '2025-06-18',
    capabilities: {},
    clientInfo: { name: 'x-article-import', version: '1.0.0' },
  })
  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n')

  const call = async (name, args = {}) => {
    const res = await request('tools/call', { name, arguments: args })
    const text = (res.content || [])
      .filter((c) => c.type === 'text')
      .map((c) => c.text)
      .join('')
    if (res.isError) throw new Error(`${name}: ${text.slice(0, 500)}`)
    try {
      return JSON.parse(text)
    } catch {
      return text
    }
  }
  return { call, close: () => child.kill() }
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
