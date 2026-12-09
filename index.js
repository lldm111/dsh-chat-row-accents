import { readFileSync, writeFileSync, existsSync, unlinkSync, mkdirSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const PLUGIN_DIR = dirname(fileURLToPath(import.meta.url))

/**
 * Personal binding lives outside the package: a published bundle must never
 * carry an account id, project name or a private workspace path. The legacy
 * in-package config.json is migrated on first run and left untouched.
 */
const DSH_HOME = process.env.DSH_HOME || resolve(process.env.USERPROFILE || process.env.HOME || '.', '.dsh')
const DATA_DIR = resolve(DSH_HOME, 'plugin-data', 'cloudflare-pages')
const CONFIG_FILE = resolve(DATA_DIR, 'config.json')
const LEGACY_CONFIG = resolve(PLUGIN_DIR, 'config.json')
const PROXY_LAUNCHER = resolve(DATA_DIR, 'proxy-launcher.cmd')

const DEFAULTS = {
  accountId: '',
  projectName: '',
  workspaceRoot: '',
  siteDir: '',
  buildCwd: '',
  buildCommand: '',
  proxyEnabled: 'false',
  proxyUrl: 'http://127.0.0.1:9099'
}
const FIELDS = Object.keys(DEFAULTS)

function norm(p) {
  return String(p || '').trim().replace(/\\/g, '/')
}

function ensureDir() {
  try { mkdirSync(DATA_DIR, { recursive: true }) } catch (e) {}
}

function loadRaw() {
  let raw = {}
  try { raw = JSON.parse(readFileSync(CONFIG_FILE, 'utf8')) } catch (e) {
    try { raw = JSON.parse(readFileSync(LEGACY_CONFIG, 'utf8')) } catch (err) {}
  }
  const cfg = {}
  for (const f of FIELDS) cfg[f] = typeof raw[f] === 'string' ? raw[f].trim() : undefined
  return cfg
}

function readConfig() {
  const raw = loadRaw()
  const cfg = {}
  for (const f of FIELDS) cfg[f] = raw[f] === undefined ? DEFAULTS[f] : raw[f]
  return cfg
}

function absPath(cfg, p) {
  const v = norm(p)
  if (!v) return ''
  if (/^[a-zA-Z]:\//.test(v) || v.indexOf('//') === 0) return v
  if (v.startsWith('/')) return v
  const base = norm(cfg.workspaceRoot)
  return base ? resolve(base, v) : resolve(v)
}

function writeConfig(partial) {
  ensureDir()
  const merged = loadRaw()
  for (const f of FIELDS) {
    if (typeof partial[f] === 'string') merged[f] = partial[f].trim()
  }
  writeFileSync(CONFIG_FILE, JSON.stringify(merged, null, 2) + '\n')
  return readConfig()
}

const PROXY_ENV_KEYS = ['HTTP_PROXY', 'HTTPS_PROXY', 'ALL_PROXY', 'http_proxy', 'https_proxy', 'all_proxy']

function proxySettings(cfg) {
  return {
    enabled: String(cfg.proxyEnabled || 'false') === 'true',
    url: String(cfg.proxyUrl || '').trim()
  }
}

/** True once this plugin has written proxy variables, so turning it off only undoes our own write. */
let proxyEnvOwned = false

/** Push the proxy into this process's environment so later child processes inherit it. */
function applyProxyEnv(cfg) {
  const settings = proxySettings(cfg)
  if (settings.enabled && settings.url) {
    for (const key of PROXY_ENV_KEYS) process.env[key] = settings.url
    process.env.NODE_USE_ENV_PROXY = '1'
    const noProxy = process.env.NO_PROXY || 'localhost,127.0.0.1,::1'
    process.env.NO_PROXY = noProxy
    process.env.no_proxy = noProxy
    proxyEnvOwned = true
  } else if (proxyEnvOwned) {
    // Only undo what we set; never clear an environment the user configured.
    for (const key of PROXY_ENV_KEYS) delete process.env[key]
    delete process.env.NODE_USE_ENV_PROXY
    delete process.env.NO_PROXY
    delete process.env.no_proxy
    proxyEnvOwned = false
  }
  try {
    ensureDir()
    if (settings.enabled && settings.url) {
      const lines = [
        '@echo off',
        'set "HTTP_PROXY=' + settings.url + '"',
        'set "HTTPS_PROXY=' + settings.url + '"',
        'set "ALL_PROXY=' + settings.url + '"',
        'set "NODE_USE_ENV_PROXY=1"',
        'set "NO_PROXY=localhost,127.0.0.1,::1"',
        'start "" "' + process.execPath + '"'
      ]
      writeFileSync(PROXY_LAUNCHER, lines.join('\r\n') + '\r\n')
    } else if (existsSync(PROXY_LAUNCHER)) {
      unlinkSync(PROXY_LAUNCHER)
    }
  } catch (e) {}
  return settings
}

function wranglerCfgPath() {
  const base = process.env.APPDATA || ((process.env.HOME || '') + '/AppData/Roaming')
  return String(base).replaceAll('\\', '/') + '/xdg.config/.wrangler/config/default.toml'
}

function readToken() {
  try {
    const text = readFileSync(wranglerCfgPath(), 'utf8')
    for (const line of text.split('\n')) {
      if (line.indexOf('oauth_token') >= 0) {
        const a = line.indexOf('"')
        const b = line.lastIndexOf('"')
        if (a >= 0 && b > a) return line.slice(a + 1, b)
      }
    }
  } catch (e) {}
  return null
}

function run(cmd, args, cwd) {
  return new Promise(resolveDone => {
    let out = ''
    let child
    try {
      child = spawn(cmd, args, { cwd: cwd, windowsHide: true, env: process.env })
    } catch (e) {
      resolveDone({ code: -1, out: String(e) })
      return
    }
    const timer = setTimeout(() => { try { child.kill() } catch (e) {} }, 200000)
    child.stdout.on('data', d => { out += d.toString() })
    child.stderr.on('data', d => { out += d.toString() })
    child.on('error', e => { clearTimeout(timer); resolveDone({ code: -1, out: out + '\n' + String(e) }) })
    child.on('close', code => { clearTimeout(timer); resolveDone({ code: code == null ? -1 : code, out: out }) })
  })
}

function tail(text, n) {
  const s = String(text || '')
  return s.length > n ? s.slice(s.length - n) : s
}

async function cfJson(cfg, path) {
  const token = readToken()
  if (!token) throw new Error('未找到 wrangler 登录凭据，请先执行 npx wrangler login')
  const url = 'https://api.cloudflare.com/client/v4' + path
  const args = [
    '-sS',
    '--max-time', '30',
    '-H', 'Authorization: Bearer ' + token,
    '-H', 'Content-Type: application/json',
    '-w', 'HTTPSTATUS:%{http_code}',
    url
  ]
  const settings = proxySettings(cfg)
  if (settings.enabled && settings.url) args.unshift('-x', settings.url)
  const result = await run('curl.exe', args, PLUGIN_DIR)
  const raw = String(result.out || '')
  const marker = raw.lastIndexOf('HTTPSTATUS:')
  const body = marker >= 0 ? raw.slice(0, marker).trim() : raw.trim()
  const httpCode = marker >= 0 ? raw.slice(marker + 11).trim() : ''
  let json = null
  try { json = body ? JSON.parse(body) : null } catch (e) {}
  if (!json || json.success === false) {
    const msg = json && json.errors && json.errors[0] && json.errors[0].message
    throw new Error(msg || ('Cloudflare API 调用失败 HTTP ' + (httpCode || result.code)))
  }
  return json
}

async function buildState(cfg) {
  if (!cfg.accountId || !cfg.projectName) {
    return {
      configured: false,
      config: {
        projectName: cfg.projectName,
        workspaceRoot: norm(cfg.workspaceRoot),
        siteDir: cfg.siteDir ? absPath(cfg, cfg.siteDir) : '',
        siteDirExists: false,
        buildCwd: cfg.buildCwd ? absPath(cfg, cfg.buildCwd) : '',
        buildCommand: cfg.buildCommand
      },
      checkedAt: Date.now()
    }
  }
  const projJson = await cfJson(cfg, '/accounts/' + cfg.accountId + '/pages/projects/' + cfg.projectName)
  const proj = projJson.result || {}
  let list = []
  let total = null
  try {
    const depJson = await cfJson(cfg, '/accounts/' + cfg.accountId + '/pages/projects/' + cfg.projectName + '/deployments?per_page=10')
    list = Array.isArray(depJson.result) ? depJson.result : []
    total = depJson.result_info ? depJson.result_info.total_count : list.length
  } catch (e) {}
  const now = Date.now()
  const last7 = list.filter(d => d && d.created_on && (now - Date.parse(d.created_on)) < 7 * 86400000).length
  const latest = list[0] || null
  const siteDirAbs = absPath(cfg, cfg.siteDir)
  return {
    configured: true,
    project: proj.name || cfg.projectName,
    domain: proj.subdomain || (cfg.projectName + '.pages.dev'),
    domains: proj.domains || [],
    url: 'https://' + (proj.subdomain || (cfg.projectName + '.pages.dev')),
    totalDeployments: total == null ? list.length : total,
    last7dDeployments: last7,
    latest: latest ? {
      id: latest.short_id || latest.id,
      environment: latest.environment || '',
      status: (latest.latest_stage && latest.latest_stage.status) || '',
      url: latest.url || '',
      createdOn: latest.created_on || ''
    } : null,
    config: {
      projectName: cfg.projectName,
      workspaceRoot: norm(cfg.workspaceRoot),
      siteDir: siteDirAbs,
      siteDirExists: siteDirAbs ? existsSync(siteDirAbs) : false,
      buildCwd: cfg.buildCwd ? absPath(cfg, cfg.buildCwd) : '',
      buildCommand: cfg.buildCommand
    },
    checkedAt: now
  }
}

function jsonResponse(obj, status) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
  })
}

function readBody(req) {
  return new Promise(done => {
    let b = ''
    req.on('data', d => { b += d })
    req.on('end', () => done(b))
    req.on('error', () => done(''))
  })
}

let deploying = false

function handleDeploy(req, res) {
  if (req.method !== 'POST') {
    res.writeHead(405, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({ ok: false, error: '仅支持 POST' }))
    return
  }
  if (deploying) {
    res.writeHead(409, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({ ok: false, error: '已有部署进行中，请稍候' }))
    return
  }
  deploying = true
  const steps = []
  ;(async () => {
    try {
      const cfg = readConfig()
      if (!cfg.projectName) throw new Error('尚未配置 Cloudflare 项目名')
      const root = cfg.workspaceRoot ? absPath(cfg, cfg.workspaceRoot) : PLUGIN_DIR
      const site = absPath(cfg, cfg.siteDir)
      if (!site) throw new Error('未配置站点目录（部署源）')
      if (!existsSync(site)) throw new Error('站点目录不存在：' + site)
      if (cfg.buildCommand) {
        const bcwd = cfg.buildCwd ? absPath(cfg, cfg.buildCwd) : root
        const b = await run('cmd.exe', ['/c', cfg.buildCommand], bcwd)
        steps.push({ name: '构建', code: b.code, out: tail(b.out, 4000) })
        if (b.code !== 0) throw new Error('构建失败（exit ' + b.code + '）')
      }
      const cmd = 'npx --yes wrangler pages deploy ' + site + ' --project-name=' + cfg.projectName + ' --branch=production --commit-dirty=true'
      const d = await run('cmd.exe', ['/c', cmd], root)
      steps.push({ name: '部署', code: d.code, out: tail(d.out, 6000) })
      if (d.code !== 0) throw new Error('部署失败（exit ' + d.code + '）')
      const log = steps.map(s => '【' + s.name + '】exit ' + s.code + '\n' + s.out).join('\n\n')
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true, steps: steps, log: log, site: site, project: cfg.projectName }))
    } catch (e) {
      const log = steps.map(s => '【' + s.name + '】exit ' + s.code + '\n' + s.out).join('\n\n')
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, error: String((e && e.message) || e), steps: steps, log: log }))
    } finally {
      deploying = false
    }
  })()
}

function handleConfig(req, res) {
  ;(async () => {
    if (req.method === 'GET') {
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true, config: readConfig(), storage: CONFIG_FILE }))
      return
    }
    if (req.method !== 'POST') {
      res.writeHead(405, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, error: '仅支持 GET/POST' }))
      return
    }
    try {
      const body = await readBody(req)
      let partial = {}
      if (body) partial = JSON.parse(body)
      if (typeof partial !== 'object' || partial === null || Array.isArray(partial)) throw new Error('请求体需为 JSON 对象')
      const cfg = writeConfig(partial)
      applyProxyEnv(cfg)
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true, config: cfg }))
    } catch (e) {
      res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, error: String((e && e.message) || e) }))
    }
  })()
}

function handleProxy(req, res) {
  ;(async () => {
    try {
      if (req.method === 'GET') {
        const settings = proxySettings(readConfig())
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({
          ok: true,
          enabled: settings.enabled,
          url: settings.url,
          nodeUseEnvProxy: process.env.NODE_USE_ENV_PROXY || '',
          httpProxy: process.env.HTTP_PROXY || ''
        }))
        return
      }
      if (req.method !== 'POST') {
        res.writeHead(405, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, error: '仅支持 GET/POST' }))
        return
      }
      const body = await readBody(req)
      const partial = body ? JSON.parse(body) : {}
      const enabled = partial.enabled === true
      const url = String(partial.url || '').trim()
      if (enabled && !/^https?:\/\/[^\s]+$/i.test(url)) {
        throw new Error('代理地址需形如 http://127.0.0.1:9099')
      }
      const cfg = writeConfig({ proxyEnabled: enabled ? 'true' : 'false', proxyUrl: url })
      const settings = applyProxyEnv(cfg)
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true, enabled: settings.enabled, url: settings.url }))
    } catch (e) {
      res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, error: String((e && e.message) || e) }))
    }
  })()
}

function handleProxyTest(req, res) {
  ;(async () => {
    try {
      if (req.method !== 'POST') {
        res.writeHead(405, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, error: '仅支持 POST' }))
        return
      }
      const settings = proxySettings(readConfig())
      if (!settings.enabled || !settings.url) throw new Error('请先开启代理并保存')
      const result = await run('curl.exe', ['-x', settings.url, '-sS', '-o', 'NUL', '-w', '%{http_code} %{time_total}', '--max-time', '20', 'https://www.google.com'], PLUGIN_DIR)
      const raw = String(result.out || '').trim()
      const parts = raw.split(/\s+/)
      const httpCode = parts[0] || ''
      const timeTotal = Number(parts[1])
      const latencyMs = Number.isFinite(timeTotal) ? Math.round(timeTotal * 1000) : null
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({
        ok: httpCode === '200' && latencyMs !== null,
        httpCode: httpCode,
        latencyMs: latencyMs,
        exitCode: result.code,
        out: tail(result.out, 800)
      }))
    } catch (e) {
      res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, error: String((e && e.message) || e) }))
    }
  })()
}

export const name = 'chat-row-accents'
export const inject = ['webServer']

export function apply(ctx) {
  applyProxyEnv(readConfig())
  const disposers = [
    ctx.webServer.register({
      kind: 'exact',
      path: '/plugins/cloudflare-pages/state',
      resource: async () => {
        try { return jsonResponse(await buildState(readConfig())) }
        catch (e) { return jsonResponse({ error: String((e && e.message) || e) }) }
      }
    }),
    ctx.webServer.register({ kind: 'exact', path: '/plugins/cloudflare-pages/config', handler: handleConfig }),
    ctx.webServer.register({ kind: 'exact', path: '/plugins/cloudflare-pages/deploy', handler: handleDeploy }),
    ctx.webServer.register({ kind: 'exact', path: '/plugins/cloudflare-pages/proxy', handler: handleProxy }),
    ctx.webServer.register({ kind: 'exact', path: '/plugins/cloudflare-pages/proxy/test', handler: handleProxyTest })
  ]
  ctx.effect(() => () => {
    for (const d of disposers) { try { d() } catch (e) {} }
  })
}
