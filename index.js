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

const SITE_FIELDS = ['name', 'accountId', 'projectName', 'workspaceRoot', 'siteDir', 'buildCwd', 'buildCommand']
const SITE_DEFAULTS = {
  name: '',
  accountId: '',
  projectName: '',
  workspaceRoot: '',
  siteDir: '',
  buildCwd: '',
  buildCommand: ''
}
const CONFIG_DEFAULTS = {
  proxyEnabled: 'false',
  proxyUrl: 'http://127.0.0.1:9099'
}
const CONFIG_VERSION = 2

function norm(p) {
  return String(p || '').trim().replace(/\\/g, '/')
}

function ensureDir() {
  try { mkdirSync(DATA_DIR, { recursive: true }) } catch (e) {}
}

function newSiteId() {
  return 'site-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7)
}

/** Normalise one site entry, keeping unknown input harmless and assigning an id. */
function normalizeSite(raw, index) {
  const site = {}
  for (const field of SITE_FIELDS) {
    site[field] = typeof raw[field] === 'string' ? raw[field].trim() : SITE_DEFAULTS[field]
  }
  site.id = typeof raw.id === 'string' && raw.id !== '' ? raw.id : newSiteId()
  if (site.name === '') site.name = site.projectName !== '' ? site.projectName : ('站点 ' + (index + 1))
  return site
}

function loadRaw() {
  let raw = {}
  try { raw = JSON.parse(readFileSync(CONFIG_FILE, 'utf8')) } catch (e) {
    try { raw = JSON.parse(readFileSync(LEGACY_CONFIG, 'utf8')) } catch (err) {}
  }
  return raw !== null && typeof raw === 'object' ? raw : {}
}

/**
 * Read the multi-site config. A v1 file (flat accountId/projectName/...) is
 * folded into one site entry, so the existing binding keeps working.
 */
function readConfig() {
  const raw = loadRaw()
  const config = {
    version: CONFIG_VERSION,
    activeSiteId: typeof raw.activeSiteId === 'string' ? raw.activeSiteId : '',
    proxyEnabled: typeof raw.proxyEnabled === 'string' ? raw.proxyEnabled : CONFIG_DEFAULTS.proxyEnabled,
    proxyUrl: typeof raw.proxyUrl === 'string' && raw.proxyUrl.trim() !== '' ? raw.proxyUrl.trim() : CONFIG_DEFAULTS.proxyUrl,
    sites: []
  }
  if (Array.isArray(raw.sites)) {
    config.sites = raw.sites
      .filter(site => site !== null && typeof site === 'object')
      .map((site, index) => normalizeSite(site, index))
  } else if (typeof raw.projectName === 'string' && raw.projectName.trim() !== '') {
    config.sites = [normalizeSite(raw, 0)]
  }
  if (config.activeSiteId === '' || !config.sites.some(site => site.id === config.activeSiteId)) {
    config.activeSiteId = config.sites.length > 0 ? config.sites[0].id : ''
  }
  return config
}

function absPath(site, p) {
  const v = norm(p)
  if (!v) return ''
  if (/^[a-zA-Z]:\//.test(v) || v.indexOf('//') === 0) return v
  if (v.startsWith('/')) return v
  const base = norm(site.workspaceRoot)
  return base ? resolve(base, v) : resolve(v)
}

function saveConfig(config) {
  ensureDir()
  writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2) + '\n')
  return readConfig()
}

function updateConfig(partial) {
  const config = readConfig()
  if (typeof partial.proxyEnabled === 'string') config.proxyEnabled = partial.proxyEnabled === 'true' ? 'true' : 'false'
  if (typeof partial.proxyUrl === 'string') config.proxyUrl = partial.proxyUrl.trim()
  if (Array.isArray(partial.sites)) {
    config.sites = partial.sites
      .filter(site => site !== null && typeof site === 'object')
      .map((site, index) => normalizeSite(site, index))
  }
  if (typeof partial.activeSiteId === 'string') config.activeSiteId = partial.activeSiteId
  if (config.activeSiteId === '' || !config.sites.some(site => site.id === config.activeSiteId)) {
    config.activeSiteId = config.sites.length > 0 ? config.sites[0].id : ''
  }
  config.version = CONFIG_VERSION
  return saveConfig(config)
}

/** Resolve a site by id, falling back to the active one and then the first. */
function siteById(config, id) {
  if (typeof id === 'string' && id !== '') {
    const found = config.sites.find(site => site.id === id)
    if (found !== undefined) return found
  }
  const active = config.sites.find(site => site.id === config.activeSiteId)
  return active !== undefined ? active : config.sites[0]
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

/** Read the stored wrangler OAuth token together with its expiry instant. */
function readTokenState() {
  const state = { token: null, expiresAt: null }
  try {
    const text = readFileSync(wranglerCfgPath(), 'utf8')
    for (const line of text.split('\n')) {
      if (line.indexOf('oauth_token') >= 0) {
        const a = line.indexOf('"')
        const b = line.lastIndexOf('"')
        if (a >= 0 && b > a) state.token = line.slice(a + 1, b)
      }
      if (line.indexOf('expiration_time') >= 0) {
        const eq = line.indexOf('=')
        if (eq >= 0) {
          const raw = line.slice(eq + 1).trim().replace(/^"|"$/g, '')
          const at = Date.parse(raw)
          if (isFinite(at)) state.expiresAt = at
        }
      }
    }
  } catch (e) {}
  return state
}

let tokenRefresh = null

/**
 * Cloudflare OAuth access tokens live about an hour, and wrangler refreshes them
 * on its own commands. The panel reads the same store, so it has to trigger that
 * refresh before using an expired token instead of failing with 401.
 */
async function ensureToken() {
  const state = readTokenState()
  if (state.token !== null && (state.expiresAt === null || Date.now() < state.expiresAt - 120000)) {
    return state.token
  }
  if (tokenRefresh === null) {
    tokenRefresh = run('cmd.exe', ['/c', 'npx --yes wrangler whoami'], PLUGIN_DIR)
      .catch(() => ({ code: -1, out: '' }))
      .finally(() => { tokenRefresh = null })
  }
  await tokenRefresh
  return readTokenState().token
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

async function cfJson(site, path) {
  const token = await ensureToken()
  if (!token) throw new Error('未找到 wrangler 登录凭据，请先在终端执行 npx wrangler login')
  const url = 'https://api.cloudflare.com/client/v4' + path
  const args = [
    '-sS',
    '--max-time', '30',
    '-H', 'Authorization: Bearer ' + token,
    '-H', 'Content-Type: application/json',
    '-w', 'HTTPSTATUS:%{http_code}',
    url
  ]
  const settings = proxySettings(readConfig())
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
    if (httpCode === '401' || /authentication/i.test(String(msg || ''))) {
      throw new Error('Cloudflare 凭据已过期或无效，请在终端执行 npx wrangler login 重新登录（' + (msg || 'HTTP 401') + '）')
    }
    throw new Error(msg || ('Cloudflare API 调用失败 HTTP ' + (httpCode || result.code)))
  }
  return json
}

async function buildState(site) {
  if (site === undefined) {
    return { configured: false, missing: true, checkedAt: Date.now() }
  }
  if (!site.accountId || !site.projectName) {
    return {
      configured: false,
      site: { id: site.id, name: site.name },
      config: {
        projectName: site.projectName,
        workspaceRoot: norm(site.workspaceRoot),
        siteDir: site.siteDir ? absPath(site, site.siteDir) : '',
        siteDirExists: false,
        buildCwd: site.buildCwd ? absPath(site, site.buildCwd) : '',
        buildCommand: site.buildCommand
      },
      checkedAt: Date.now()
    }
  }
  const projJson = await cfJson(site, '/accounts/' + site.accountId + '/pages/projects/' + site.projectName)
  const proj = projJson.result || {}
  let list = []
  let total = null
  try {
    const depJson = await cfJson(site, '/accounts/' + site.accountId + '/pages/projects/' + site.projectName + '/deployments?per_page=10')
    list = Array.isArray(depJson.result) ? depJson.result : []
    total = depJson.result_info ? depJson.result_info.total_count : list.length
  } catch (e) {}
  const now = Date.now()
  const last7 = list.filter(d => d && d.created_on && (now - Date.parse(d.created_on)) < 7 * 86400000).length
  const latest = list[0] || null
  const siteDirAbs = absPath(site, site.siteDir)
  return {
    configured: true,
    site: { id: site.id, name: site.name },
    project: proj.name || site.projectName,
    domain: proj.subdomain || (site.projectName + '.pages.dev'),
    domains: proj.domains || [],
    url: 'https://' + (proj.subdomain || (site.projectName + '.pages.dev')),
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
      accountId: site.accountId,
      projectName: site.projectName,
      workspaceRoot: norm(site.workspaceRoot),
      siteDir: siteDirAbs,
      siteDirExists: siteDirAbs ? existsSync(siteDirAbs) : false,
      buildCwd: site.buildCwd ? absPath(site, site.buildCwd) : '',
      buildCommand: site.buildCommand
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
      let siteId = ''
      try {
        const body = await readBody(req)
        if (body !== '') {
          const parsed = JSON.parse(body)
          if (parsed !== null && typeof parsed === 'object' && typeof parsed.siteId === 'string') siteId = parsed.siteId
        }
      } catch (e) { siteId = '' }
      const config = readConfig()
      const target = siteById(config, siteId)
      if (target === undefined) throw new Error('尚未配置任何站点，请先在设置里添加')
      if (!target.projectName) throw new Error('站点「' + target.name + '」尚未配置 Cloudflare 项目名')
      const root = target.workspaceRoot ? absPath(target, target.workspaceRoot) : PLUGIN_DIR
      const siteDir = absPath(target, target.siteDir)
      if (!siteDir) throw new Error('站点「' + target.name + '」未配置站点目录（部署源）')
      if (!existsSync(siteDir)) throw new Error('站点目录不存在：' + siteDir)
      if (target.buildCommand) {
        const bcwd = target.buildCwd ? absPath(target, target.buildCwd) : root
        const b = await run('cmd.exe', ['/c', target.buildCommand], bcwd)
        steps.push({ name: '构建', code: b.code, out: tail(b.out, 4000) })
        if (b.code !== 0) throw new Error('构建失败（exit ' + b.code + '）')
      }
      const cmd = 'npx --yes wrangler pages deploy ' + siteDir + ' --project-name=' + target.projectName + ' --branch=production --commit-dirty=true'
      const d = await run('cmd.exe', ['/c', cmd], root)
      steps.push({ name: '部署', code: d.code, out: tail(d.out, 6000) })
      if (d.code !== 0) throw new Error('部署失败（exit ' + d.code + '）')
      const log = steps.map(s => '【' + s.name + '】exit ' + s.code + '\n' + s.out).join('\n\n')
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true, steps: steps, log: log, siteId: target.id, siteName: target.name, site: siteDir, project: target.projectName }))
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
      const config = updateConfig(partial)
      applyProxyEnv(config)
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true, config: config }))
    } catch (e) {
      res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, error: String((e && e.message) || e) }))
    }
  })()
}

function handleState(req, res) {
  ;(async () => {
    try {
      let siteId = ''
      try {
        const url = new URL(req.url || '/', 'http://localhost')
        siteId = url.searchParams.get('site') || ''
      } catch (e) { siteId = '' }
      const config = readConfig()
      const target = siteById(config, siteId)
      const state = await buildState(target)
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({
        ...state,
        activeSiteId: target === undefined ? config.activeSiteId : target.id,
        site: target === undefined ? null : target,
        sites: config.sites.map(item => Object.assign({}, item))
      }))
    } catch (e) {
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ error: String((e && e.message) || e) }))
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
      const config = updateConfig({ proxyEnabled: enabled ? 'true' : 'false', proxyUrl: url })
      const settings = applyProxyEnv(config)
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
    ctx.webServer.register({ kind: 'exact', path: '/plugins/cloudflare-pages/state', handler: handleState }),
    ctx.webServer.register({ kind: 'exact', path: '/plugins/cloudflare-pages/config', handler: handleConfig }),
    ctx.webServer.register({ kind: 'exact', path: '/plugins/cloudflare-pages/deploy', handler: handleDeploy }),
    ctx.webServer.register({ kind: 'exact', path: '/plugins/cloudflare-pages/proxy', handler: handleProxy }),
    ctx.webServer.register({ kind: 'exact', path: '/plugins/cloudflare-pages/proxy/test', handler: handleProxyTest })
  ]
  ctx.effect(() => () => {
    for (const d of disposers) { try { d() } catch (e) {} }
  })
}
