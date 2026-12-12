window.__ModuleLoader__.load({
  id: '@lldm111/chat-row-accents',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useMemo, useRef } = React

    /**
     * Accent palette. Row entries write straight into the rail, icon and text of a row.
     * Content entries carry a mix ratio: the stored color is a hue base blended with the
     * host's label color, so one palette stays readable in both themes.
     */
    const GROUPS = [
      {
        key: 'rows',
        items: [
          { key: 'reasoning', variable: '--cra-reasoning', color: '#9a8cf5' },
          { key: 'context', variable: '--cra-context', color: '#2fb3a6' },
          { key: 'code', variable: '--cra-code', color: '#e0a458' },
          { key: 'read', variable: '--cra-read', color: '#4ea8de' },
          { key: 'write', variable: '--cra-write', color: '#e06c9f' },
          { key: 'search', variable: '--cra-search', color: '#5fbf8f' },
          { key: 'shell', variable: '--cra-shell', color: '#8b93a7' },
          { key: 'web', variable: '--cra-web', color: '#35c2d6' },
          { key: 'subagent', variable: '--cra-subagent', color: '#b57be8' },
        ],
      },
      {
        key: 'content',
        note: 'contentNote',
        items: [
          { key: 'heading', variable: '--cra-heading', color: '#4d6bfe', mix: 68 },
          { key: 'strong', variable: '--cra-strong', color: '#7fa3ff', mix: 64 },
          { key: 'inlineCode', variable: '--cra-inline-code', color: '#9aa7c7', mix: 52 },
          { key: 'link', variable: '--cra-link', color: '#4ea8de', mix: 84 },
          { key: 'quote', variable: '--cra-quote', color: '#9aa6bd', mix: 72 },
          { key: 'structure', variable: '--cra-structure', color: '#8fa0c4', mix: 66 },
          { key: 'codeWash', variable: '--cra-code-wash', color: '#4a5878', mix: 100 },
        ],
      },
    ]

    const ITEMS = GROUPS.flatMap(group => group.items)
    const DEFAULTS = {}
    for (const item of ITEMS) DEFAULTS[item.key] = item.color

    /** Display toggles: which enhanced surfaces the plugin contributes. */
    const DISPLAY_DEFAULTS = { slider: true, modelMenu: true, inlineDiff: true, statusBar: true, modelPopover: true }

    const STORAGE_KEY = 'chat-row-accents:colors'
    const STORAGE_VERSION = 5
    const NAMESPACE = 'chat-row-accents'

    const DICTIONARIES = {
      zh: {
        title: '会话行配置',
        tabColors: '颜色',
        tabDisplay: '显示',
        hint: '给会话行和回复内容选强调色。改动立即生效并保存在本机，点“恢复默认”可以全部还原。',
        contentNote: '回复内容的颜色是色相基调，显示时会按比例与主题正文色融合，因此浅色和深色主题下都保持可读。',
        displayHint: '这些开关控制本插件提供的增强界面，关掉后回到 DSH 原本的样子。',
        reset: '恢复默认',
        rows: '会话行',
        content: '回复内容',
        reasoning: '思考',
        context: '上下文注入',
        code: '代码',
        read: '读取',
        write: '写入与编辑',
        search: '搜索',
        shell: '终端',
        web: '网络',
        subagent: '子智能体',
        heading: '标题',
        strong: '强调文字',
        inlineCode: '行内代码',
        link: '链接',
        quote: '引用块',
        structure: '列表与表格',
        codeWash: '行内代码底纹',
        toggleSlider: '思考强度滑块',
        toggleSliderHint: '在模型菜单底部用滑块切换推理强度，替代原本的强度列表。',
        toggleModelMenu: '模型菜单增强',
        toggleModelMenuHint: '给模型名称加上提供方图标，一眼区分不同来源。',
        toggleInlineDiff: '展开区红绿对比',
        toggleInlineDiffHint: '展开编辑或写入行时，用红底显示被替换的旧内容、绿底显示写入的新内容。',
        toggleStatusBar: '底部状态栏美化',
        toggleStatusBarHint: '把输入框下方的统计胶囊、模型档位和上下文占用做成更醒目的圆角样式，并让上下文百分比随占用升高由绿转琥珀再转红。',
        toggleModelPopover: '模型菜单美化',
        toggleModelPopoverHint: '美化模型选择弹层：圆角卡片与阴影、清晰的搜索框与分组标题、悬停与选中态高亮。',
        tabCloudflare: 'Cloudflare',
        cfSub: '文档站部署面板',
        cfReload: '刷新',
        cfLoading: '加载中…',
        cfReadFailed: '读取失败：',
        cfTotal: '部署总数',
        cfLast7: '近 7 天部署',
        cfLatest: '最近部署',
        cfLatestTime: '最近时间',
        cfNotConfigured: '尚未绑定 Cloudflare 项目。请在下方「绑定」中填写项目名与账户 ID，或到 设置 › 会话行配置 › Cloudflare 页签填写。',
        cfBoundProject: '绑定项目',
        cfSiteDirShort: '站点目录',
        cfBuildShort: '构建',
        cfNoBuild: '无（直接上传站点目录）',
        cfEditBinding: '编辑绑定',
        cfDeploy: '重新构建并部署',
        cfDeploying: '部署中…',
        cfConsole: '控制台',
        cfDeployOk: '✓ 部署成功',
        cfDeployFail: '✕ 部署失败',
        cfProxy: '网络代理（Clash Verge）',
        cfProxyOn: '已开启',
        cfProxyOff: '已关闭（直连）',
        cfSave: '保存绑定',
        cfSaving: '保存中…',
        cfSaveProxy: '保存代理',
        cfTestProxy: '测试代理',
        cfProjectName: 'Pages 项目名',
        cfAccountId: 'Cloudflare 账户 ID',
        cfWorkspaceRoot: '工作区根目录（相对路径的基准）',
        cfSiteDir: '站点目录（要上传的文件夹，绝对路径或相对工作区）',
        cfBuildCwd: '构建工作目录（可选）',
        cfBuildCommand: '构建命令（可选，留空跳过构建）',
        cfSettingsHint: '这里配置 Cloudflare Pages 面板的绑定与网络代理。面板本身在右侧栏的 Cloudflare Pages 标签页。配置保存在本机用户目录，不会随插件包发布。',
        cfBindingTitle: '项目绑定',
        cfStorage: '配置文件：',
        cfSiteName: '站点名称',
        cfNewSite: '新站点',
        cfSitesTitle: '部署站点',
        cfAddSite: '添加站点',
        cfNoSites: '还没有站点，点「添加站点」新建一个。',
        cfEdit: '编辑',
        cfDelete: '删除',
        cfSaved: '已保存',
        cfSaveFailed: '保存失败：',
        cfCancel: '取消',
        effort: '思考强度',
        effortUnavailable: '当前模型没有推理强度选项',
        rowEdit: '编辑',
        rowWrite: '写入',
      },
      en: {
        title: 'Chat row settings',
        tabColors: 'Colors',
        tabDisplay: 'Display',
        hint: 'Pick an accent for conversation rows and reply content. Changes apply immediately and are saved on this machine; Reset restores the defaults.',
        contentNote: 'Reply colors are hue bases blended with the theme label color, so the same palette stays readable in light and dark.',
        displayHint: 'These switches control the enhanced surfaces this plugin contributes. Turn one off to get the stock DSH control back.',
        reset: 'Reset to defaults',
        rows: 'Conversation rows',
        content: 'Reply content',
        reasoning: 'Reasoning',
        context: 'Context injection',
        code: 'Code',
        read: 'Read',
        write: 'Write and edit',
        search: 'Search',
        shell: 'Terminal',
        web: 'Web',
        subagent: 'Subagent',
        heading: 'Headings',
        strong: 'Bold text',
        inlineCode: 'Inline code',
        link: 'Links',
        quote: 'Blockquotes',
        structure: 'Lists and tables',
        codeWash: 'Inline code background',
        toggleSlider: 'Reasoning effort slider',
        toggleSliderHint: 'Use a slider at the bottom of the model menu instead of the stock effort list.',
        toggleModelMenu: 'Model menu icons',
        toggleModelMenuHint: 'Show a provider icon before each model name.',
        toggleInlineDiff: 'Inline red/green diff',
        toggleInlineDiffHint: 'Expand an edit or write row to see the replaced text on red and the written text on green.',
        toggleStatusBar: 'Composer status bar polish',
        toggleStatusBarHint: 'Restyle the statistics pills, effort badge and context meter under the composer, and tint the context percentage from green to amber to red as usage grows.',
        toggleModelPopover: 'Model picker polish',
        toggleModelPopoverHint: 'A rounded card with softer shadow, a clearer search field and group headings, and distinct hover and selected states.',
        tabCloudflare: 'Cloudflare',
        cfSub: 'Docs site deployment panel',
        cfReload: 'Refresh',
        cfLoading: 'Loading…',
        cfReadFailed: 'Read failed: ',
        cfTotal: 'Deployments',
        cfLast7: 'Last 7 days',
        cfLatest: 'Latest deploy',
        cfLatestTime: 'Latest time',
        cfNotConfigured: 'No Cloudflare project bound yet. Fill in the project name and account id below, or in Settings > Chat row settings > Cloudflare.',
        cfBoundProject: 'Project',
        cfSiteDirShort: 'Site dir',
        cfBuildShort: 'Build',
        cfNoBuild: 'None (upload the site directory)',
        cfEditBinding: 'Edit binding',
        cfDeploy: 'Rebuild and deploy',
        cfDeploying: 'Deploying…',
        cfConsole: 'Dashboard',
        cfDeployOk: '✓ Deployed',
        cfDeployFail: '✕ Deploy failed',
        cfProxy: 'Network proxy (Clash Verge)',
        cfProxyOn: 'On',
        cfProxyOff: 'Off (direct)',
        cfSave: 'Save binding',
        cfSaving: 'Saving…',
        cfSaveProxy: 'Save proxy',
        cfTestProxy: 'Test proxy',
        cfProjectName: 'Pages project name',
        cfAccountId: 'Cloudflare account id',
        cfWorkspaceRoot: 'Workspace root (base for relative paths)',
        cfSiteDir: 'Site directory (folder to upload)',
        cfBuildCwd: 'Build working directory (optional)',
        cfBuildCommand: 'Build command (optional; empty skips the build)',
        cfSettingsHint: 'Configure the Cloudflare Pages panel binding and proxy here. The panel itself is the Cloudflare Pages tab in the right sidebar. Settings are stored in your user directory, never in the published package.',
        cfBindingTitle: 'Project binding',
        cfStorage: 'Config file: ',
        cfSiteName: 'Site name',
        cfNewSite: 'New site',
        cfSitesTitle: 'Deployment sites',
        cfAddSite: 'Add site',
        cfNoSites: 'No sites yet. Choose "Add site" to create one.',
        cfEdit: 'Edit',
        cfDelete: 'Delete',
        cfSaved: 'Saved',
        cfSaveFailed: 'Save failed: ',
        cfCancel: 'Cancel',
        effort: 'Reasoning effort',
        effortUnavailable: 'This model has no reasoning levels',
        rowEdit: 'Edit',
        rowWrite: 'Write',
      },
    }

    let language = 'zh'
    function translate(key) {
      return DICTIONARIES[language]?.[key] ?? DICTIONARIES.en[key] ?? key
    }

    function readStored() {
      const state = { colors: { ...DEFAULTS }, display: { ...DISPLAY_DEFAULTS } }
      try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (raw === null) return state
        const parsed = JSON.parse(raw)
        if (typeof parsed !== 'object' || parsed === null) return state
        // v4 ships the warm Claude-aligned palette; older palettes reset to it.
        if (parsed.v !== STORAGE_VERSION) {
          if (parsed.v === 2 && typeof parsed.colors === 'object') {
            for (const item of ITEMS) {
              const value = parsed.colors?.[item.key]
              if (typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value)) state.colors[item.key] = value
            }
          }
          return state
        }
        for (const item of ITEMS) {
          const value = parsed.colors?.[item.key]
          if (typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value)) state.colors[item.key] = value
        }
        for (const key of Object.keys(DISPLAY_DEFAULTS)) {
          const value = parsed.display?.[key]
          if (typeof value === 'boolean') state.display[key] = value
        }
      } catch (error) {
        console.warn('[chat-row-accents] ignoring unreadable settings', error)
      }
      return state
    }

    let stored = readStored()
    const listeners = new Set()

    function publish(next) {
      stored = next
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ v: STORAGE_VERSION, colors: stored.colors, display: stored.display }))
      } catch (error) {
        console.warn('[chat-row-accents] could not persist settings', error)
      }
      for (const listener of listeners) listener()
    }

    function setColor(key, value) {
      publish({ ...stored, colors: { ...stored.colors, [key]: value } })
    }

    function setDisplay(key, value) {
      publish({ ...stored, display: { ...stored.display, [key]: value } })
    }

    function resetAll() {
      publish({ colors: { ...DEFAULTS }, display: { ...DISPLAY_DEFAULTS } })
    }

    function useStored() {
      const [snapshot, setSnapshot] = useState(stored)
      useEffect(() => {
        const listener = () => setSnapshot(stored)
        listeners.add(listener)
        listener()
        return () => { listeners.delete(listener) }
      }, [])
      return snapshot
    }

    function blend(item) {
      if (item.mix === undefined || item.mix >= 100) return 'var(' + item.variable + ')'
      return 'color-mix(in srgb, var(' + item.variable + ') ' + item.mix + '%, var(--dsw-alias-label-primary))'
    }

    /**
     * The trigger caption renders outside this plugin's subtree, so the live level
     * colour is published on :root and the caption rule below reads it.
     */
    function publishLevelColor(hex) {
      try {
        if (hex === undefined || hex === null) document.documentElement.style.removeProperty('--cra-level')
        else document.documentElement.style.setProperty('--cra-level', hex)
      } catch (error) {
        /* no document (tests) */
      }
    }

    /**
     * A single hue ramp for the context percentage: green while there is room,
     * amber as it fills, red when the window is nearly spent.
     */
    function contextTint(percent) {
      const clamped = Math.max(0, Math.min(100, percent))
      const hue = 150 - 150 * (clamped / 100)
      const sat = 60 + Math.round(clamped * 0.12)
      return 'hsl(' + hue.toFixed(0) + ' ' + sat + '% 47%)'
    }

    /**
     * The context meter is host-rendered, so its value-driven colour is applied
     * by reading the percentage straight off its trigger and writing a CSS
     * variable the stylesheet consumes. Re-run whenever the dock mutates.
     */
    function applyContextTint(element, percent) {
      element.style.setProperty('--cra-ctx-color', contextTint(percent))
      element.setAttribute('data-cra-ctx-level', percent >= 90 ? 'high' : percent >= 70 ? 'warn' : 'ok')
    }

    function contextPercentOf(element) {
      const match = /^(\d{1,3})%$/.exec((element.textContent || '').trim())
      return match === null ? null : Number(match[1])
    }

    /**
     * The context meter is host- or claude-style-rendered, so its value-driven
     * colour is applied by reading the percentage straight off its trigger and
     * writing a CSS variable the stylesheet consumes. Re-run on every mutation.
     */
    function enhanceContextMeters() {
      try {
        if (stored.display.statusBar === false) return
        if (typeof document === 'undefined') return
        // DSH's own ring, when the composer dock is not taken over.
        for (const dock of document.querySelectorAll('[data-composer-dock]')) {
          for (const button of dock.querySelectorAll('button')) {
            if (button.querySelector('svg[viewBox="0 0 14 14"]') === null) continue
            const percent = contextPercentOf(button)
            if (percent !== null) applyContextTint(button, percent)
          }
        }
        // dsh-claude-style marks the ring with data-dsh-claude-context-meter.
        for (const meter of document.querySelectorAll('[data-dsh-claude-context-meter]')) {
          const button = meter.querySelector('button')
          const span = button === null ? null : button.querySelector('span')
          const holder = span !== null ? span : (button !== null ? button : meter)
          const percent = contextPercentOf(holder)
          if (percent !== null) applyContextTint(meter, percent)
        }
      } catch (error) {
        /* DOM not ready yet — the next mutation retries. */
      }
    }

    /** Known reasoning-effort labels, quietest to strongest, plus a few aliases. */
    const EFFORT_LABEL_ORDER = ['off', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max', 'default', 'auto']
    const EFFORT_LABEL_ZH = { '关闭': 'off', '自动': 'auto', '默认': 'default', '低': 'low', '中': 'medium', '高': 'high', '较高': 'xhigh', '最高': 'max' }

    function effortColorFromLabel(text) {
      let label = String(text || '').trim().toLowerCase()
      if (label === '') return undefined
      if (EFFORT_LABEL_ZH[label] !== undefined) label = EFFORT_LABEL_ZH[label]
      let index = EFFORT_LABEL_ORDER.indexOf(label)
      if (index === -1) {
        for (let i = 0; i < EFFORT_LABEL_ORDER.length; i++) {
          if (label.includes(EFFORT_LABEL_ORDER[i])) { index = i; break }
        }
      }
      if (index === -1) return undefined
      const ratio = EFFORT_LABEL_ORDER.length <= 1 ? 0 : index / (EFFORT_LABEL_ORDER.length - 1)
      return levelColor(Math.round(ratio * (LEVEL_COLORS.length - 1)))
    }

    /**
     * dsh-claude-style draws the composer's effort pill itself; recolour it from
     * the visible label so it always matches the active Session's effort instead
     * of a tint left over from the previous one.
     */
    function enhanceEffortPills() {
      try {
        if (typeof document === 'undefined') return
        const pills = document.querySelectorAll('.dsh-claude-model-seat-effort > .dsh-claude-effort-btn')
        for (const pill of pills) {
          const labelEl = pill.querySelector('.dsh-claude-effort-btn-label')
          const color = effortColorFromLabel((labelEl === null ? pill : labelEl).textContent)
          if (color === undefined) pill.style.removeProperty('--cra-level')
          else pill.style.setProperty('--cra-level', color)
        }
      } catch (error) {
        /* DOM not ready yet */
      }
    }

    function buildCss(colors, display) {
      const byKey = {}
      for (const item of ITEMS) byKey[item.key] = item
      const heading = blend(byKey.heading)
      const strong = blend(byKey.strong)
      const inlineCode = blend(byKey.inlineCode)
      const link = blend(byKey.link)
      const quote = blend(byKey.quote)
      const structure = blend(byKey.structure)
      return [
        ':root {',
        ...ITEMS.map(item => '  ' + item.variable + ': ' + colors[item.key] + ';'),
        '}',
        '',
        '/* One accent per row category, keyed on the host data attributes. */',
        '[data-variant="think"] { --cra-accent: var(--cra-reasoning); }',
        '[data-chat-flow-kind="context"] { --cra-accent: var(--cra-context); }',
        '[data-tool="run_code"] { --cra-accent: var(--cra-code); }',
        '[data-tool="read"], [data-tool="read_image"] { --cra-accent: var(--cra-read); }',
        '[data-tool="write"], [data-tool="edit"], [data-tool="apply_patch"], [data-tool="str_replace_editor"] { --cra-accent: var(--cra-write); }',
        '[data-tool="grep"], [data-tool="glob"], [data-tool="ls"] { --cra-accent: var(--cra-search); }',
        '[data-tool="bash"], [data-tool="pwsh"], [data-tool="terminal_send"] { --cra-accent: var(--cra-shell); }',
        '[data-tool="web_search"], [data-tool="web_fetch"] { --cra-accent: var(--cra-web); }',
        '[data-tool="subagent"], [data-tool="subagent_fork"] { --cra-accent: var(--cra-subagent); }',
        '',
        ':where([data-tool], [data-variant="think"], [data-chat-flow-kind="context"]) { --cra-accent: #64748b; }',
        '',
        '[data-tool], [data-variant="think"], [data-chat-flow-kind="context"] {',
        '  box-shadow: inset 2px 0 0 0 var(--cra-accent);',
        '  padding-left: 12px !important;',
        '}',
        '',
        '[data-tool] svg, [data-variant="think"] svg, [data-chat-flow-kind="context"] svg {',
        '  width: 17px; height: 17px; flex: 0 0 auto; color: var(--cra-accent) !important;',
        '}',

        '',
        '/* Reply content: structure carries the tint, the body text stays the host default. */',
        '[data-chat-flow-kind="assistant-step"] :is(h1, h2, h3, h4, h5, h6) { color: ' + heading + '; }',
        '[data-chat-flow-kind="assistant-step"] strong { color: ' + strong + '; }',
        '[data-chat-flow-kind="assistant-step"][data-chat-flow-kind] :not(pre) > code {',
        '  color: ' + inlineCode + ' !important;',
        '  background-color: color-mix(in srgb, var(--cra-code-wash) 14%, transparent);',
        '  border-color: color-mix(in srgb, ' + inlineCode + ' 32%, transparent);',
        '  border-radius: var(--dsw-radius-xs, 4px);',
        '  padding: 0 5px;',
        '}',
        '[data-chat-flow-kind="assistant-step"] a {',
        '  color: ' + link + ';',
        '  text-decoration-color: color-mix(in srgb, ' + link + ' 60%, transparent);',
        '}',
        '[data-chat-flow-kind="assistant-step"] blockquote {',
        '  color: ' + quote + ';',
        '  border-inline-start-color: color-mix(in srgb, ' + quote + ' 75%, transparent);',
        '}',
        '[data-chat-flow-kind="assistant-step"] li::marker { color: ' + structure + '; }',
        '[data-chat-flow-kind="assistant-step"] th { color: ' + structure + '; }',
        '[data-chat-flow-kind="assistant-step"] :is(table, thead, tbody, tr, th, td) {',
        '  border-color: color-mix(in srgb, ' + structure + ' 45%, transparent);',
        '}',
        '[data-chat-flow-kind="assistant-step"] hr {',
        '  border-color: color-mix(in srgb, ' + structure + ' 55%, transparent);',
        '}',
        '',
        '/* The composer trigger prints the current level beside the model name.',
        '   Scoped to that one control: the model label carries data-provider-id,',
        '   so unrelated menu triggers (account, More, tool menus) stay untouched. */',
        'button[aria-haspopup="menu"]:has([data-provider-id]) > span:last-of-type {',
        '  color: var(--cra-level, currentColor);',
        '  font-weight: 600;',
        '}',
        '',
        '/* dsh-claude-style renders its own effort pill; keep it on the active',
        '   Session level colour so a previous Session cannot paint it. */',
        'body[data-dsh-claude-style][data-dsh-claude-composer-active] .dsh-claude-model-seat-effort > .dsh-claude-effort-btn {',
        '  color: var(--cra-level, inherit) !important;',
        '}',
        'body[data-dsh-claude-style][data-dsh-claude-composer-active] .dsh-claude-model-seat-effort > .dsh-claude-effort-btn .dsh-claude-effort-btn-label {',
        '  color: inherit !important;',
        '}',
        '',
        '/* Effort slider: a capsule track with a per-level gradient and a travelling sheen. */',
        '.cra-effort { display: flex; flex-direction: column; gap: 10px; padding: 12px 14px 14px; }',
        '.cra-effort-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; font-size: 12px; }',
        '.cra-effort-label { color: var(--dsw-alias-label-secondary); }',
        '.cra-effort-value { color: var(--dsw-alias-label-primary); font-weight: 600; }',
        '.cra-effort-track { position: relative; height: 30px; border-radius: 999px; background: var(--dsw-alias-border-l2); overflow: visible; }',
        '.cra-effort-fill {',
        '  position: absolute; left: 0; top: 0; bottom: 0; width: var(--cra-fill, 0%);',
        '  border-radius: 999px; overflow: hidden;',
        '  transition: width 140ms cubic-bezier(.22,1,.36,1);',
        '}',
        '.cra-effort-pulse {',
        '  position: absolute; inset: 0; border-radius: inherit;',
        '  background: linear-gradient(100deg, transparent 15%, rgba(255,255,255,0.5) 50%, transparent 85%);',
        '  animation: cra-sweep 2.8s linear infinite;',
        '}',
        '@keyframes cra-sweep { 0% { transform: translateX(-110%); } 100% { transform: translateX(110%); } }',
        '.cra-effort-bubble {',
        '  position: absolute; bottom: -10px; border-radius: 50%;',
        '  background: radial-gradient(circle at 35% 30%, rgba(255,255,255,0.95), rgba(255,255,255,0.35));',
        '  animation: cra-bubble var(--cra-dur, 2.6s) ease-in infinite;',
        '  animation-delay: var(--cra-delay, 0s);',
        '  opacity: 0;',
        '}',
        '@keyframes cra-bubble {',
        '  0% { transform: translateY(0) scale(0.5); opacity: 0; }',
        '  18% { opacity: 0.9; }',
        '  70% { opacity: 0.55; }',
        '  100% { transform: translateY(-42px) scale(1.05); opacity: 0; }',
        '}',
        '.cra-effort-range {',
        '  position: absolute; left: 0; right: 0; top: 50%; transform: translateY(-50%); width: 100%; height: 46px; margin: 0;',
        '  -webkit-appearance: none; appearance: none; background: transparent; cursor: pointer; outline: none;',
        '}',
        '.cra-effort-range::-webkit-slider-runnable-track { height: 30px; background: transparent; border-radius: 999px; }',
        '.cra-effort-range::-webkit-slider-thumb {',
        '  -webkit-appearance: none; appearance: none; width: 39px; height: 39px; margin-top: -4.5px;',
        '  border-radius: 50%; background: #fff; border: 3px solid var(--cra-thumb, var(--dsw-alias-state-business-primary));',
        '  box-shadow: 0 1px 5px rgba(0,0,0,0.45); transition: transform 120ms ease, border-color 200ms ease;',
        '}',
        '/* Firefox centres its own thumb; keep the same 39px size. */',
        '.cra-effort-range::-moz-range-thumb {',
        '  width: 39px; height: 39px; border-radius: 50%; background: #fff;',
        '  border: 3px solid var(--cra-thumb, var(--dsw-alias-state-business-primary));',
        '  box-shadow: 0 1px 5px rgba(0,0,0,0.45);',
        '}',
        '.cra-effort-range:active::-webkit-slider-thumb { transform: scale(1.12); }',
        '.cra-effort-range:focus-visible::-webkit-slider-thumb {',
        '  box-shadow: 0 0 0 3px var(--dsw-focus-ring-color, rgba(59,130,246,0.55));',
        '}',
        '.cra-effort-range:disabled, .cra-effort-range[aria-disabled="true"] { cursor: default; }',
        '.cra-effort[data-locked] { opacity: 0.75; }',
        '.cra-effort-ticks { display: flex; justify-content: space-between; gap: 4px; font-size: 11px; }',
        '.cra-effort-tick { color: var(--dsw-alias-label-tertiary); white-space: nowrap; transition: color 150ms ease; }',
        '.cra-effort-tick[data-on] { font-weight: 600; }',
        '@media (prefers-reduced-motion: reduce) { .cra-effort-pulse { animation: none; opacity: 0; } .cra-effort-bubble { display: none; } }',
        '',
        '/* Custom edit/write row: same accent language as the rest of the timeline. */',
        '.cra-fm-head { display: flex; align-items: center; gap: 8px; min-width: 0; cursor: pointer; }',
        '.cra-fm-head[data-static] { cursor: default; }',
        '.cra-fm-icon { display: inline-flex; align-items: center; flex: 0 0 auto; }',
        '.cra-fm-title { font-size: 13px; font-weight: 500; flex: 0 0 auto; }',
        '.cra-fm-path {',
        '  font-size: 12px; color: var(--dsw-alias-label-secondary); min-width: 0; max-width: 55%;',
        '  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;',
        '  text-decoration: underline dotted; text-underline-offset: 2px; cursor: pointer;',
        '}',
        '.cra-fm-stat { margin-left: 16px; display: inline-flex; gap: 6px; font-size: 12px; font-weight: 600; font-variant-numeric: tabular-nums; flex: 0 0 auto; }',
        '.cra-fm-add { color: var(--dsw-alias-state-success-primary, #22c55e); }',
        '.cra-fm-del { color: var(--dsw-alias-state-error-primary, #ef4444); }',
        '.cra-fm-body { margin: 8px 0 0 24px; }',
        '.cra-fm-pre {',
        '  margin: 0; max-height: 280px; overflow: auto; padding: 8px 10px;',
        '  font-family: var(--dsw-font-mono, ui-monospace, monospace); font-size: 12px; line-height: 1.55;',
        '  white-space: pre-wrap; word-break: break-word;',
        '  background: color-mix(in srgb, var(--cra-code-wash) 12%, transparent);',
        '  border-radius: var(--dsw-radius-xs, 4px); color: var(--dsw-alias-label-secondary);',
        '}',
        '.cra-fm-more { font-size: 11px; color: var(--dsw-alias-label-tertiary); margin-top: 4px; }',
        '.cra-fm-pre { display: flex; flex-direction: column; padding: 0; overflow-x: auto; }',
        '.cra-fm-pre-removed { margin-bottom: 2px; }',
        '.cra-fm-line {',
        '  display: flex; align-items: flex-start; min-width: 100%; box-sizing: border-box;',
        '  font-variant-ligatures: none; line-height: 1.55;',
        '}',
        '.cra-fm-ln {',
        '  flex: 0 0 auto; width: 18px; text-align: center;',
        '  user-select: none; font-weight: 700; opacity: 0.85;',
        '}',
        '.cra-fm-del-line .cra-fm-ln { color: var(--dsw-alias-state-error-primary, #ef4444); }',
        '.cra-fm-add-line .cra-fm-ln { color: var(--dsw-alias-state-success-primary, #22c55e); }',
        '.cra-fm-text { flex: 1 1 auto; white-space: pre; padding-right: 10px; }',
        '.cra-fm-add-line {',
        '  background: color-mix(in srgb, var(--dsw-alias-state-success-primary, #22c55e) 16%, transparent);',
        '  box-shadow: inset 3px 0 0 0 var(--dsw-alias-state-success-primary, #22c55e);',
        '}',
        '.cra-fm-del-line {',
        '  background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #ef4444) 16%, transparent);',
        '  box-shadow: inset 3px 0 0 0 var(--dsw-alias-state-error-primary, #ef4444);',
        '}',
        '.cra-fm-add-line { color: var(--dsw-alias-label-primary); }',
        '.cra-fm-del-line { color: var(--dsw-alias-label-secondary); text-decoration: line-through; text-decoration-color: color-mix(in srgb, var(--dsw-alias-state-error-primary, #ef4444) 60%, transparent); }',
        '',
        '/* File-change totals: keep the concrete numbers legible and tabular. */',
        '[data-tool] [class*="diffAdded"] {',
        '  color: var(--dsw-alias-state-success-primary, #22c55e) !important;',
        '  font-weight: 600; font-variant-numeric: tabular-nums;',
        '}',
        '[data-tool] [class*="diffRemoved"] {',
        '  color: var(--dsw-alias-state-error-primary, #ef4444) !important;',
        '  font-weight: 600; font-variant-numeric: tabular-nums;',
        '}',
        ...(display.slider ? [
          '',
          '/* The stock Effort cell steps aside while the slider stands in for it. */',
          '[role="menu"] > button[role="menuitem"] + button[role="menuitem"] { display: none !important; }',
        ] : []),
        ...(display.statusBar ? [
          '',
          '/* ---- Composer status bar polish ---- */',
          '[data-composer-dock] [data-composer-stat] { --cra-stat-tint: #64748b; }',
          '[data-composer-dock] [data-composer-stat="activity"] { --cra-stat-tint: #8b5cf6; }',
          '[data-composer-dock] [data-composer-stat="usage"] { --cra-stat-tint: #0d9488; }',
          '[data-composer-dock] [data-composer-stat] [class*="_pill"] {',
          '  border-radius: 999px; padding: 2px 10px 2px 8px; gap: 5px;',
          '  color: var(--dsw-alias-label-secondary);',
          '  background: color-mix(in srgb, var(--cra-stat-tint) 9%, transparent);',
          '  border: 1px solid color-mix(in srgb, var(--cra-stat-tint) 24%, transparent);',
          '  transition: background 150ms ease, border-color 150ms ease, color 150ms ease, transform 150ms ease;',
          '}',
          '[data-composer-dock] [data-composer-stat] [class*="_pill"] svg { color: var(--cra-stat-tint); width: 13px; height: 13px; opacity: .92; }',
          '[data-composer-dock] [data-composer-stat] [class*="_pill"]:hover {',
          '  background: color-mix(in srgb, var(--cra-stat-tint) 17%, transparent);',
          '  border-color: color-mix(in srgb, var(--cra-stat-tint) 45%, transparent);',
          '  color: var(--dsw-alias-label-primary); transform: translateY(-1px);',
          '}',
          '[data-composer-dock] [data-composer-stat] [class*="_sep"] { margin: 0 5px; color: color-mix(in srgb, var(--cra-stat-tint) 50%, var(--dsw-alias-label-tertiary)); }',
          '/* Context meter: the ring and percentage take a value-driven tint the enhancer sets. */',
          '[data-composer-dock] button:has(> svg[viewBox="0 0 14 14"]) {',
          '  border-radius: 999px; padding: 2px 9px 2px 7px; gap: 5px;',
          '  color: var(--cra-ctx-color, var(--dsw-alias-label-tertiary));',
          '  background: color-mix(in srgb, var(--cra-ctx-color, #64748b) 9%, transparent);',
          '  border: 1px solid color-mix(in srgb, var(--cra-ctx-color, #64748b) 24%, transparent);',
          '  transition: background 200ms ease, border-color 200ms ease, color 200ms ease;',
          '}',
          '[data-composer-dock] button:has(> svg[viewBox="0 0 14 14"]) > span { color: var(--cra-ctx-color, var(--dsw-alias-label-tertiary)); font-weight: 600; }',
          '[data-composer-dock] button:has(> svg[viewBox="0 0 14 14"]) svg circle:nth-of-type(1) { stroke: color-mix(in srgb, var(--cra-ctx-color, #64748b) 22%, transparent); }',
          '[data-composer-dock] button:has(> svg[viewBox="0 0 14 14"]) svg circle:nth-of-type(2) { stroke: var(--cra-ctx-color, var(--dsw-alias-label-tertiary)) !important; transition: stroke 220ms ease; }',
          '[data-composer-dock] button[data-cra-ctx-level="high"]:has(> svg[viewBox="0 0 14 14"]) { box-shadow: 0 0 0 1px color-mix(in srgb, var(--cra-ctx-color) 40%, transparent), 0 0 10px -2px color-mix(in srgb, var(--cra-ctx-color) 55%, transparent); }',
          '/* Effort caption becomes a compact badge in the live level colour. */',
          'button[aria-haspopup="menu"]:has([data-provider-id]) > span:last-of-type:not(:has([data-provider-id])) {',
          '  font-weight: 600; font-size: 11px; line-height: 1.5; padding: 1px 7px; border-radius: 999px;',
          '  color: var(--cra-level, currentColor);',
          '  background: color-mix(in srgb, var(--cra-level, #64748b) 14%, transparent);',
          '  border: 1px solid color-mix(in srgb, var(--cra-level, #64748b) 30%, transparent);',
          '}',
          '',
          '/* ---- dsh-claude-style footer: its inline stats row + context meter ---- */',
          'body[data-dsh-claude-style][data-dsh-claude-composer-active] .dsh-claude-inline-stats {',
          '  gap: 8px; padding: 3px 11px; border-radius: 999px;',
          '  background: color-mix(in srgb, var(--dsw-alias-label-tertiary) 8%, transparent);',
          '  border: 1px solid color-mix(in srgb, var(--dsw-alias-label-tertiary) 18%, transparent);',
          '  transition: background 160ms ease, border-color 160ms ease;',
          '}',
          'body[data-dsh-claude-style][data-dsh-claude-composer-active] .dsh-claude-inline-stats:hover {',
          '  background: color-mix(in srgb, var(--dsw-alias-label-tertiary) 13%, transparent);',
          '  border-color: color-mix(in srgb, var(--dsw-alias-label-tertiary) 32%, transparent);',
          '}',
          'body[data-dsh-claude-style][data-dsh-claude-composer-active] .dsh-claude-inline-stats .dsh-claude-inline-seg { color: var(--dsw-alias-label-secondary); }',
          'body[data-dsh-claude-style][data-dsh-claude-composer-active] .dsh-claude-inline-stats .dsh-claude-inline-speed,',
          'body[data-dsh-claude-style][data-dsh-claude-composer-active] .dsh-claude-inline-stats .dsh-claude-inline-total { color: var(--dsw-alias-label-primary); font-weight: 600; }',
          'body[data-dsh-claude-style][data-dsh-claude-composer-active] .dsh-claude-inline-stats .dsh-claude-inline-input { color: #3b82f6; }',
          'body[data-dsh-claude-style][data-dsh-claude-composer-active] .dsh-claude-inline-stats .dsh-claude-inline-output { color: #10b981; }',
          'body[data-dsh-claude-style][data-dsh-claude-composer-active] .dsh-claude-inline-stats .dsh-claude-inline-cost { color: #f59e0b; }',
          'body[data-dsh-claude-style][data-dsh-claude-composer-active] .dsh-claude-inline-stats .dsh-claude-inline-figure { color: var(--dsw-alias-label-tertiary); }',
          '/* Context meter: a matching capsule whose ink and ring follow the percentage. */',
          'body[data-dsh-claude-style][data-dsh-claude-composer-active] [data-dsh-claude-context-meter] { display: inline-flex; align-items: center; }',
          'body[data-dsh-claude-style][data-dsh-claude-composer-active] [data-dsh-claude-context-meter] button {',
          '  border-radius: 999px; padding: 2px 9px 2px 7px; gap: 5px;',
          '  background: color-mix(in srgb, var(--cra-ctx-color, #64748b) 10%, transparent);',
          '  border: 1px solid color-mix(in srgb, var(--cra-ctx-color, #64748b) 26%, transparent);',
          '  transition: background 200ms ease, border-color 200ms ease;',
          '}',
          'body[data-dsh-claude-style][data-dsh-claude-composer-active] [data-dsh-claude-context-meter] button > span { color: var(--cra-ctx-color, var(--dsw-alias-label-tertiary)) !important; font-weight: 600; }',
          'body[data-dsh-claude-style][data-dsh-claude-composer-active] [data-dsh-claude-context-meter] circle[stroke-dasharray] { stroke: var(--cra-ctx-color, var(--dsw-alias-label-tertiary)) !important; transition: stroke 220ms ease; }',
          'body[data-dsh-claude-style][data-dsh-claude-composer-active] [data-dsh-claude-context-meter][data-cra-ctx-level="high"] button {',
          '  box-shadow: 0 0 0 1px color-mix(in srgb, var(--cra-ctx-color) 40%, transparent), 0 0 10px -2px color-mix(in srgb, var(--cra-ctx-color) 55%, transparent);',
          '}',
        ] : []),
        ...(display.modelPopover ? [
          '',
          '/* ---- dsh-claude-style model picker popover ---- */',
          'body[data-dsh-claude-style][data-dsh-claude-composer-active] .dsh-claude-model-popover {',
          '  border-radius: 16px; padding: 8px; gap: 4px;',
          '  border: 1px solid color-mix(in srgb, var(--dsw-alias-label-tertiary) 16%, transparent);',
          '  box-shadow: 0 18px 48px -18px rgba(0,0,0,.5), 0 2px 8px -2px rgba(0,0,0,.3);',
          '}',
          'body[data-dsh-claude-style][data-dsh-claude-composer-active] .dsh-claude-model-popover .dsh-claude-popover-body { padding: 2px; }',
          'body[data-dsh-claude-style][data-dsh-claude-composer-active] .dsh-claude-model-search { padding: 4px 2px 8px; }',
          'body[data-dsh-claude-style][data-dsh-claude-composer-active] .dsh-claude-model-search-field {',
          '  height: 34px; border-radius: 10px;',
          '  border: 1px solid color-mix(in srgb, var(--dsw-alias-label-tertiary) 26%, transparent);',
          '  background: color-mix(in srgb, var(--dsw-alias-label-tertiary) 8%, transparent);',
          '  transition: border-color 160ms ease, box-shadow 160ms ease, background 160ms ease;',
          '}',
          'body[data-dsh-claude-style][data-dsh-claude-composer-active] .dsh-claude-model-search-field:focus-within {',
          '  border-color: var(--dsw-alias-state-business-primary, #3b82f6);',
          '  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-business-primary, #3b82f6) 20%, transparent);',
          '}',
          'body[data-dsh-claude-style][data-dsh-claude-composer-active] .dsh-claude-model-search-input { font-size: 13px; }',
          'body[data-dsh-claude-style][data-dsh-claude-composer-active] .dsh-claude-model-group-section { gap: 2px; }',
          'body[data-dsh-claude-style][data-dsh-claude-composer-active] .dsh-claude-model-group-section + .dsh-claude-model-group-section { margin-top: 6px; padding-top: 8px; border-top: 1px solid color-mix(in srgb, var(--dsw-alias-label-tertiary) 14%, transparent); }',
          'body[data-dsh-claude-style][data-dsh-claude-composer-active] .dsh-claude-model-rule { padding: 2px 4px; }',
          'body[data-dsh-claude-style][data-dsh-claude-composer-active] .dsh-claude-model-rule-name {',
          '  font-size: 11px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase;',
          '  color: var(--dsw-alias-label-tertiary);',
          '}',
          'body[data-dsh-claude-style][data-dsh-claude-composer-active] .dsh-claude-model-group-caret { color: var(--dsw-alias-label-tertiary); }',
          'body[data-dsh-claude-style][data-dsh-claude-composer-active] .dsh-claude-model-option {',
          '  min-height: 36px; border-radius: 9px; padding: 6px 9px; gap: 9px;',
          '  transition: background 140ms ease, box-shadow 140ms ease;',
          '}',
          'body[data-dsh-claude-style][data-dsh-claude-composer-active] .dsh-claude-model-option:hover {',
          '  background: color-mix(in srgb, var(--dsw-alias-label-tertiary) 10%, transparent);',
          '}',
          'body[data-dsh-claude-style][data-dsh-claude-composer-active] .dsh-claude-model-option[aria-checked="true"] {',
          '  background: color-mix(in srgb, var(--dsw-alias-state-business-primary, #3b82f6) 15%, transparent);',
          '  box-shadow: inset 2px 0 0 0 var(--dsw-alias-state-business-primary, #3b82f6);',
          '}',
          'body[data-dsh-claude-style][data-dsh-claude-composer-active] .dsh-claude-model-option[aria-checked="true"] .dsh-claude-model-name {',
          '  color: var(--dsw-alias-state-business-primary, #3b82f6);',
          '}',
          'body[data-dsh-claude-style][data-dsh-claude-composer-active] .dsh-claude-model-name { font-weight: 500; }',
          'body[data-dsh-claude-style][data-dsh-claude-composer-active] .dsh-claude-model-desc { color: var(--dsw-alias-label-tertiary); }',
          'body[data-dsh-claude-style][data-dsh-claude-composer-active] .dsh-claude-model-tag { border-radius: 999px; }',
        ] : []),
      ].join('\n')
    }

    /* ---------- provider marks ---------- */

    const PROVIDER_MARKS = [
      { match: ['deepseek', 'account'], hue: 210, glyph: 'whale' },
      { match: ['anthropic', 'claude'], hue: 26, glyph: 'asterisk' },
      { match: ['google', 'gemini'], hue: 265, glyph: 'spark' },
      { match: ['tencent', 'hunyuan'], hue: 190, glyph: 'globe' },
      { match: ['openai', 'gpt'], hue: 160, glyph: 'ring' },
    ]

    function providerMark(id) {
      const key = String(id ?? '').toLowerCase()
      for (const mark of PROVIDER_MARKS) {
        if (mark.match.some(word => key.includes(word))) return mark
      }
      let hash = 0
      for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) % 360
      return { hue: hash, glyph: 'dot' }
    }

    function glyphShape(glyph) {
      switch (glyph) {
        case 'whale':
          return h('path', { fill: 'currentColor', d: 'M2.8 8.6c1.9 0 2.7-1 4-1 1.4 0 2.1 1 3.8 1 1.2 0 2-.5 2.6-.5v2c-.7 0-1.5.5-2.6.5-1.7 0-2.5-1-3.8-1-1.2 0-1.9 1-4 1z' })
        case 'asterisk':
          return h('path', { d: 'M10 3.4v13.2M4.3 6.7l11.4 6.6M15.7 6.7L4.3 13.3', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' })
        case 'spark':
          return h('path', { d: 'M10 3.2l1.7 4.9 4.9 1.7-4.9 1.7L10 16.8 8.3 11.5 3.4 9.8l4.9-1.7z' })
        case 'globe':
          return h('g', { fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' },
            h('circle', { cx: 10, cy: 10, r: 6.5 }),
            h('path', { d: 'M3.6 10h12.8M10 3.5c2.4 2 2.4 11 0 13M10 3.5c-2.4 2-2.4 11 0 13' }))
        case 'ring':
          return h('g', { fill: 'none', stroke: 'currentColor', strokeWidth: 1.9 },
            h('circle', { cx: 10, cy: 10, r: 5.4 }))
        default:
          return h('circle', { cx: 10, cy: 10, r: 4.8, fill: 'currentColor' })
      }
    }

    function ProviderIcon({ id, name, size }) {
      const mark = providerMark(id)
      const px = size ?? 12
      if (mark.glyph === 'dot') {
        const letter = String(name ?? id ?? '?').trim().charAt(0).toUpperCase()
        return h('span', {
          'aria-hidden': 'true',
          style: {
            width: px, height: px, borderRadius: Math.max(3, px * 0.3), flex: '0 0 auto',
            background: 'hsl(' + mark.hue + ' 62% 50%)', color: '#fff',
            fontSize: px * 0.64, fontWeight: 700, lineHeight: 1,
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          },
        }, letter)
      }
      return h('svg', {
        width: px, height: px, viewBox: '0 0 20 20',
        style: { flex: '0 0 auto', color: 'hsl(' + mark.hue + ' 68% 58%)', fill: 'currentColor' },
        'aria-hidden': 'true',
      }, glyphShape(mark.glyph))
    }

    /* ---------- surfaces ---------- */

    function AccentStyles() {
      const state = useStored()
      return h('style', { 'data-plugin': 'chat-row-accents' }, buildCss(state.colors, state.display))
    }

    function ModelLabel(props) {
      const state = useStored()
      if (!state.display.modelMenu) return h('span', null, props.model.name)
      // The option the menu is currently on gets the accent treatment; every other
      // row stays quiet so the list still scans quickly.
      const selected = props.selected === true
      return h('span', {
        style: { display: 'inline-flex', alignItems: 'center', gap: '6px', minWidth: 0 },
      },
        h(ProviderIcon, { id: props.provider.id, name: props.provider.name, size: 12 }),
        h('span', {
          style: {
            overflow: 'hidden', textOverflow: 'ellipsis',
            ...(selected ? { color: '#7aaaff', fontWeight: 600 } : {}),
          },
        }, props.model.name),
      )
    }

    /** Read one session's shared model directory store. */
    function useDirectoryStore(directory) {
      const [state, setState] = useState(() => (directory === undefined ? undefined : directory.store.getSnapshot()))
      useEffect(() => {
        if (directory === undefined) { setState(undefined); return undefined }
        setState(directory.store.getSnapshot())
        return directory.store.subscribe(() => setState(directory.store.getSnapshot()))
      }, [directory])
      return state
    }

    let clientContext

    /** One colour per reasoning level, from the quietest to the strongest. */
    const LEVEL_COLORS = ['#64748b', '#0ea5e9', '#8b5cf6', '#d946ef', '#f43f5e']

    /** Count the lines a block of text contributes, ignoring a trailing newline. */
    function lineCount(text) {
      if (typeof text !== 'string' || text === '') return 0
      const lines = text.split('\n')
      if (lines[lines.length - 1] === '') lines.pop()
      return lines.length
    }

    function shortenPath(value, cwd) {
      if (typeof value !== 'string' || value === '') return undefined
      if (typeof cwd === 'string' && cwd !== '' && value.startsWith(cwd)) {
        const rest = value.slice(cwd.length).replace(/^[\\/]+/, '')
        return rest === '' ? value : rest
      }
      return value
    }

    /**
     * Replacement view for the edit and write tool calls. The host renders no diff
     * totals for a settled edit, so this row derives them from the call arguments:
     * the removed lines are the old text, the added lines the new one.
     */
    function FileMutationRow(props) {
      const state = useStored()
      const inlineDiff = state.display.inlineDiff !== false
      const block = props.block ?? {}
      // args is a lazy scanner, not a plain object: read fields through text().
      const read = field => {
        const args = block.args
        if (args === undefined || args === null) return undefined
        try {
          return typeof args.text === 'function' ? args.text(field) : undefined
        } catch (error) {
          return undefined
        }
      }
      const isEdit = props.toolName === 'edit'
      const isError = block.isError === true
      const running = props.phase !== 'result'
      const rawPath = read('file_path')
      const label = shortenPath(rawPath, props.cwd)
      const oldText = isEdit ? read('old_string') ?? '' : ''
      const newText = isEdit ? read('new_string') ?? '' : read('content') ?? ''
      const added = lineCount(newText)
      const removed = lineCount(oldText)
      const disclosure = props.useDisclosure === undefined ? undefined : props.useDisclosure()
      const expanded = disclosure !== undefined && disclosure.expanded === true
      // Diff-tinted preview: added lines come from the new text, removed lines
      // from the old text an edit replaced. Both are marked, so the expanded
      // area reads like a patch instead of a plain dump.
      const preview = expanded && newText !== '' ? newText.split('\n') : []
      const shown = preview.slice(0, 40)
      const removedLines = expanded && isEdit && oldText !== '' ? oldText.split('\n').filter(l => l.trim() !== '') : []

      return h('div', { 'data-tool': props.toolName, 'data-state': isError ? 'error' : running ? 'running' : 'ok' },
        h('div', {
          className: 'cra-fm-head',
          ...(disclosure === undefined ? { 'data-static': '' } : {}),
          ...(disclosure === undefined ? {} : { onClick: () => disclosure.toggle() }),
        },
          h('span', { className: 'cra-fm-icon' }, glyphShape(isEdit ? 'asterisk' : 'whale')),
          h('span', { className: 'cra-fm-title' }, isEdit ? translate('rowEdit') : translate('rowWrite')),
          label === undefined
            ? null
            : h('span', {
              className: 'cra-fm-path',
              title: rawPath,
              onClick: event => {
                event.stopPropagation()
                if (props.openFile !== undefined && rawPath !== undefined) props.openFile(rawPath)
              },
            }, label),
          h('span', { className: 'cra-fm-stat' },
            h('span', { className: 'cra-fm-add' }, '+' + added),
            h('span', { className: 'cra-fm-del' }, '-' + removed),
          ),
        ),
        expanded && (preview.length > 0 || removedLines.length > 0)
          ? h('div', { className: 'cra-fm-body' },
            inlineDiff && removedLines.length > 0
              ? h('div', { className: 'cra-fm-pre cra-fm-pre-removed' },
                ...removedLines.map((line, index) => h('span', { key: 'r' + index, className: 'cra-fm-line cra-fm-del-line' },
                  h('span', { className: 'cra-fm-ln', 'aria-hidden': 'true' }, '-'),
                  h('span', { className: 'cra-fm-text' }, line),
                )))
              : null,
            shown.length > 0
              ? h('div', { className: 'cra-fm-pre cra-fm-pre-added' },
                ...shown.map((line, index) => h('span', {
                  key: 'a' + index,
                  className: inlineDiff ? 'cra-fm-line cra-fm-add-line' : 'cra-fm-line',
                },
                  h('span', { className: 'cra-fm-ln', 'aria-hidden': 'true' }, '+'),
                  h('span', { className: 'cra-fm-text' }, line),
                )))
              : null,
            preview.length > shown.length
              ? h('div', { className: 'cra-fm-more' }, '+' + (preview.length - shown.length) + ' …')
              : null,
          )
          : null,
      )
    }

    /** Fixed bubble schedule: position, size, stagger and travel time. */
    const BUBBLES = [
      { left: 8, size: 4, delay: 0, duration: 2.4 },
      { left: 22, size: 3, delay: 0.7, duration: 2.9 },
      { left: 36, size: 5, delay: 1.4, duration: 2.2 },
      { left: 50, size: 3, delay: 0.35, duration: 3.1 },
      { left: 63, size: 4, delay: 1.9, duration: 2.6 },
      { left: 76, size: 3, delay: 1.05, duration: 2.8 },
      { left: 88, size: 4, delay: 0.2, duration: 2.3 },
    ]

    function levelColor(index) {
      return LEVEL_COLORS[Math.min(Math.max(index, 0), LEVEL_COLORS.length - 1)]
    }

    /**
     * Keep the composer trigger's level colour in step with the active Session's
     * own reasoning effort. Only one composer dock is mounted at a time, so this
     * re-runs on every Session switch and clears a stale colour when the current
     * model has no reasoning levels — otherwise the previous Session's colour
     * would keep painting the caption.
     */
    function LevelColorSync(props) {
      const directory = useMemo(() => {
        if (props.sessionId === undefined || clientContext === undefined) return undefined
        try {
          const resolver = clientContext.get('modelDirectories')
          return resolver === undefined ? undefined : resolver.directoryFor(props.sessionId)
        } catch (error) {
          return undefined
        }
      }, [props.sessionId])
      const snapshot = useDirectoryStore(directory)
      useEffect(() => {
        if (directory === undefined || snapshot === undefined || snapshot.current === null) {
          publishLevelColor(undefined)
          return
        }
        const group = snapshot.groups.find(g => g.id === snapshot.current.provider)
        const model = group === undefined ? undefined : group.models.find(m => m.id === snapshot.current.model)
        const efforts = model === undefined || model.reasoning === undefined ? undefined : model.reasoning.efforts
        if (efforts === undefined || efforts.length === 0) {
          publishLevelColor(undefined)
          return
        }
        const current = snapshot.current.reasoningEffort ?? model.reasoning.defaultEffort
        const index = Math.max(0, efforts.findIndex(level => level.id === current))
        publishLevelColor(levelColor(index))
      }, [snapshot, directory])
      return null
    }

    function EffortSlider(props) {
      const state = useStored()
      const directory = useMemo(() => {
        if (props.sessionId === undefined || clientContext === undefined) return undefined
        try {
          const resolver = clientContext.get('modelDirectories')
          return resolver === undefined ? undefined : resolver.directoryFor(props.sessionId)
        } catch (error) {
          return undefined
        }
      }, [props.sessionId])
      const snapshot = useDirectoryStore(directory)
      const reasoning = useMemo(() => {
        if (snapshot === undefined || snapshot.current === null) return undefined
        const group = snapshot.groups.find(g => g.id === snapshot.current.provider)
        const model = group === undefined ? undefined : group.models.find(m => m.id === snapshot.current.model)
        return model === undefined ? undefined : model.reasoning
      }, [snapshot])
      const levels = reasoning === undefined || reasoning.efforts === undefined ? [] : reasoning.efforts
      const effective = snapshot?.current?.reasoningEffort ?? reasoning?.defaultEffort
      const currentIndex = Math.max(0, levels.findIndex(level => level.id === effective))
      const [draft, setDraft] = useState(undefined)
      const inFlight = useRef(false)
      const dragIndex = draft ?? currentIndex

      // The preview survives until the selection it previews actually lands, so the
      // thumb never snaps back to the previous level and then forward again.
      useEffect(() => {
        if (draft === undefined) return
        const previewed = levels[draft]
        if (previewed !== undefined && previewed.id === effective) setDraft(undefined)
      }, [effective, draft, levels])

      useEffect(() => { setDraft(undefined) }, [snapshot?.current?.provider, snapshot?.current?.model])

      if (!state.display.slider || directory === undefined || snapshot === undefined) return null
      if (snapshot.current === null) return null
      if (levels.length === 0) return null

      const commit = (index) => {
        if (index === currentIndex) return
        if (inFlight.current) return
        const level = levels[index]
        if (level === undefined) return
        inFlight.current = true
        void directory.select({
          provider: snapshot.current.provider,
          model: snapshot.current.model,
          reasoningEffort: level.id,
        }).then((result) => {
          if (result !== undefined && result.ok === false) {
            setDraft(undefined)
            props.reportFailure(String(result.error?.message ?? 'model selection failed'))
          }
        }, (error) => {
          setDraft(undefined)
          props.reportFailure(error instanceof Error ? error.message : String(error))
        }).finally(() => { inFlight.current = false })
      }

      const max = Math.max(1, levels.length - 1)
      publishLevelColor(levelColor(dragIndex))
      const fill = levels.length <= 1 ? 100 : (dragIndex / max) * 100
      const activeLabel = levels[dragIndex]?.name ?? levels[currentIndex]?.name ?? ''
      const stops = []
      for (let i = 0; i <= dragIndex; i += 1) stops.push(levelColor(i))
      const fillBackground = stops.length <= 1
        ? levelColor(dragIndex)
        : 'linear-gradient(90deg, ' + stops.join(', ') + ')'

      return h('div', { className: 'cra-effort', ...(props.locked === true ? { 'data-locked': '' } : {}) },
        h('div', { className: 'cra-effort-head' },
          h('span', { className: 'cra-effort-label' }, translate('effort')),
          h('span', { className: 'cra-effort-value', style: { color: levelColor(dragIndex) } }, activeLabel),
        ),
        h('div', { className: 'cra-effort-track' },
          h('div', { className: 'cra-effort-fill', style: { '--cra-fill': fill + '%', background: fillBackground } },
            ...BUBBLES.map((bubble, index) => h('span', {
              key: index,
              className: 'cra-effort-bubble',
              style: {
                left: bubble.left + '%',
                width: bubble.size + 'px',
                height: bubble.size + 'px',
                '--cra-delay': bubble.delay + 's',
                '--cra-dur': bubble.duration + 's',
              },
            })),
            h('div', { className: 'cra-effort-pulse' }),
          ),
          h('input', {
            type: 'range',
            className: 'cra-effort-range',
            min: 0, max, step: 1,
            value: dragIndex,
            'aria-disabled': props.locked === true,
            'aria-label': translate('effort'),
            'aria-valuetext': activeLabel,
            style: { '--cra-thumb': levelColor(dragIndex) },
            onChange: event => setDraft(Number(event.target.value)),
            onPointerUp: event => {
              const input = event.currentTarget
              if (draft !== undefined) commit(draft)
              if (input !== null) input.focus()
            },
            onKeyUp: event => {
              const input = event.currentTarget
              if (draft !== undefined) commit(draft)
              if (input !== null) input.focus()
            },
          }),
        ),
        h('div', { className: 'cra-effort-ticks' },
          ...levels.map((level, index) => h('span', {
            key: level.id,
            className: 'cra-effort-tick',
            style: { color: index === dragIndex ? levelColor(index) : undefined },
            ...(index === dragIndex ? { 'data-on': '' } : {}),
          }, level.name)),
        ),
      )
    }

    /* ---------- Cloudflare Pages panel (merged) ---------- */

    const CF_TAB_ID = '@lldm111/chat-row-accents/cloudflare-pages'

    const CF_CSS = [
      '.cfpp-root{display:flex;flex-direction:column;gap:12px;padding:16px 16px 20px;box-sizing:border-box;color:var(--dsw-alias-label-primary);scrollbar-gutter:stable}',
      '.cfpp-head{display:flex;align-items:center;gap:10px}',
      '.cfpp-headicon{width:30px;height:30px;border-radius:9px;background:var(--dsw-alias-button-info-fill);display:flex;align-items:center;justify-content:center;color:var(--dsw-alias-label-on-color);flex:none}',
      '.cfpp-headtitle{font-size:13px;font-weight:600;line-height:1.25}',
      '.cfpp-headsub{font-size:11px;color:var(--dsw-alias-label-tertiary);margin-top:1px}',
      '.cfpp-refresh{margin-left:auto;width:28px;height:28px;border-radius:7px;border:none;background:transparent;color:var(--dsw-alias-label-secondary);display:flex;align-items:center;justify-content:center;cursor:pointer;flex:none}',
      '.cfpp-refresh:hover{background:var(--dsw-alias-interactive-bg-hover-solid)}',
      '.cfpp-site{display:flex;align-items:center;gap:8px;padding:11px 14px;border-radius:12px;background:var(--dsw-alias-card-fill);border:1px solid var(--dsw-alias-border-l1)}',
      '.cfpp-sitelink{color:var(--dsw-alias-link);text-decoration:none;font-weight:500;font-size:12.5px;word-break:break-all}',
      '.cfpp-tag{margin-left:auto;font-size:10.5px;font-weight:600;color:var(--dsw-alias-label-secondary);border:1px solid var(--dsw-alias-border-l2);border-radius:999px;padding:2px 9px;flex:none}',
      '.cfpp-sites{display:flex;flex-wrap:wrap;gap:6px}',
      '.cfpp-sitechip{border:1px solid var(--dsw-alias-border-l2);background:transparent;color:var(--dsw-alias-label-secondary);border-radius:999px;padding:4px 12px;font-size:12px;cursor:pointer;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.cfpp-sitechip[data-active]{background:color-mix(in srgb, var(--dsw-alias-state-business-primary, #3b82f6) 16%, transparent);border-color:color-mix(in srgb, var(--dsw-alias-state-business-primary, #3b82f6) 45%, transparent);color:var(--dsw-alias-label-primary);font-weight:600}',
      '.cfpp-siterow{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid var(--dsw-alias-border-l1)}',
      '.cfpp-siterow:first-of-type{border-top:0}',
      '.cfpp-siterow-main{flex:1;min-width:0}',
      '.cfpp-siterow-actions{display:flex;gap:6px;flex:none}',
      '.cfpp-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}',
      '.cfpp-tile{padding:11px 14px;border-radius:12px;background:var(--dsw-alias-card-fill);border:1px solid var(--dsw-alias-border-l1);display:flex;flex-direction:column;gap:4px;min-width:0}',
      '.cfpp-tilelabel{font-size:11px;color:var(--dsw-alias-label-secondary)}',
      '.cfpp-tilevalue{font-size:15px;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.cfpp-badge{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:600}',
      '.cfpp-dot{width:7px;height:7px;border-radius:50%;flex:none}',
      '.cfpp-note{font-size:11px;line-height:1.6;color:var(--dsw-alias-label-caption)}',
      '.cfpp-block{padding:12px 14px;border-radius:12px;background:var(--dsw-alias-card-fill);border:1px solid var(--dsw-alias-border-l1);display:flex;flex-direction:column;gap:9px}',
      '.cfpp-row{display:flex;align-items:baseline;gap:10px;font-size:12px}',
      '.cfpp-rowlabel{color:var(--dsw-alias-label-secondary);flex:none}',
      '.cfpp-rowval{color:var(--dsw-alias-label-primary);font-family:var(--dsw-font-mono, ui-monospace, monospace);font-size:11.5px;word-break:break-all;text-align:right;min-width:0}',
      '.cfpp-form{display:flex;flex-direction:column;gap:9px}',
      '.cfpp-field{display:flex;flex-direction:column;gap:4px;min-width:0}',
      '.cfpp-flabel{font-size:11px;color:var(--dsw-alias-label-secondary)}',
      '.cfpp-input{border:1px solid var(--dsw-alias-border-l2);border-radius:7px;background:var(--dsw-alias-markdown-code-block);color:var(--dsw-alias-label-primary);padding:7px 9px;font-size:12px;font-family:var(--dsw-font-mono, ui-monospace, monospace);outline:none;width:100%;box-sizing:border-box}',
      '.cfpp-input:focus{border-color:var(--dsw-alias-link)}',
      '.cfpp-formbtns{display:flex;gap:8px}',
      '.cfpp-mini{border:1px solid var(--dsw-alias-border-l2);border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary);padding:3px 10px;font-size:11px;cursor:pointer;flex:none}',
      '.cfpp-mini:hover{background:var(--dsw-alias-interactive-bg-hover-solid)}',
      '.cfpp-primary-mini{flex:1;display:inline-flex;align-items:center;justify-content:center;gap:6px;border:none;border-radius:7px;padding:7px 12px;font-size:12px;font-weight:600;cursor:pointer;color:var(--dsw-alias-label-on-color);background:var(--dsw-alias-button-info-fill)}',
      '.cfpp-primary-mini:hover:not([disabled]){background:var(--dsw-alias-button-info-hover)}',
      '.cfpp-primary-mini[disabled]{opacity:.55;cursor:default}',
      '.cfpp-deploy{flex:1;display:inline-flex;align-items:center;justify-content:center;gap:7px;border:none;border-radius:8px;padding:8px 12px;font-size:12.5px;font-weight:600;cursor:pointer;color:var(--dsw-alias-label-on-color);background:var(--dsw-alias-button-info-fill)}',
      '.cfpp-deploy[disabled]{opacity:.55;cursor:default}',
      '.cfpp-ghost{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;padding:8px 12px;font-size:12.5px;color:var(--dsw-alias-label-secondary);text-decoration:none;background:transparent;flex:none}',
      '.cfpp-actions{display:flex;gap:8px}',
      '.cfpp-statusline{display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600}',
      '.cfpp-log{margin:0;padding:10px 11px;border-radius:8px;background:var(--dsw-alias-markdown-code-block);border:1px solid var(--dsw-alias-border-l1);font-family:var(--dsw-font-mono, ui-monospace, monospace);font-size:11px;line-height:1.55;color:var(--dsw-alias-label-secondary);white-space:pre-wrap;word-break:break-word;max-height:220px;overflow-y:auto}',
      '.cfpp-err{font-size:11.5px;color:var(--dsw-alias-state-error-primary);line-height:1.55;word-break:break-word}',
      '.cfpp-muted{color:var(--dsw-alias-label-tertiary);font-size:12px}',
      '.cfpp-spin{width:12px;height:12px;border-radius:50%;border:2px solid currentColor;border-top-color:transparent;animation:cfpp-rotate .7s linear infinite;flex:none;opacity:.9}',
      '@keyframes cfpp-rotate{to{transform:rotate(360deg)}}'
    ].join('\n')

    function CfGlyph(props) {
      const size = props.size || 16
      return h('svg', { width: size, height: size, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true, className: props.className },
        h('path', { d: 'M11.67 12.67a3 3 0 0 0 .28-5.99 4 4 0 0 0-7.37-1.4A3 3 0 0 0 4.33 12.67h7.34Z', stroke: 'currentColor', strokeWidth: 1.3, strokeLinejoin: 'round' }),
        h('path', { d: 'M8 10V6.8M8 6.8 6.6 8.2M8 6.8l1.4 1.4', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round' })
      )
    }

    function CfRefreshGlyph(props) {
      const size = props.size || 14
      return h('svg', { width: size, height: size, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true },
        h('path', { d: 'M13 8a5 5 0 1 1-1.46-3.54M13 2.6v2.9h-2.9', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round' })
      )
    }

    function CfExternalGlyph(props) {
      const size = props.size || 12
      return h('svg', { width: size, height: size, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true },
        h('path', { d: 'M6.5 3.5H4A1.5 1.5 0 0 0 2.5 5v7A1.5 1.5 0 0 0 4 13.5h7A1.5 1.5 0 0 0 12.5 12V9.5M9.5 2.5h4v4M13 3 8 8', stroke: 'currentColor', strokeWidth: 1.2, strokeLinecap: 'round', strokeLinejoin: 'round' })
      )
    }

    function cfFmtAbs(iso) {
      if (!iso) return '—'
      try { return new Date(iso).toLocaleString('zh-CN', { hour12: false }) } catch (error) { return String(iso) }
    }

    function cfFmtRel(iso) {
      const at = Date.parse(iso)
      if (!isFinite(at)) return '—'
      const seconds = (Date.now() - at) / 1000
      if (seconds < 60) return '刚刚'
      if (seconds < 3600) return Math.floor(seconds / 60) + ' 分钟前'
      if (seconds < 86400) return Math.floor(seconds / 3600) + ' 小时前'
      return Math.floor(seconds / 86400) + ' 天前'
    }

    function cfStatusTone(status) {
      if (status === 'success') return 'var(--dsw-alias-state-success-primary)'
      if (status === 'failed' || status === 'dropped') return 'var(--dsw-alias-state-error-primary)'
      if (status === 'queued' || status === 'active' || status === 'init') return 'var(--dsw-alias-state-warn-primary)'
      return 'var(--dsw-alias-label-tertiary)'
    }

    const CF_STATUS_ZH = { success: '成功', failed: '失败', dropped: '已放弃', queued: '排队中', active: '进行中', init: '初始化' }

    const CF_FIELD_DEFS = [
      ['projectName', 'cfProjectName'],
      ['accountId', 'cfAccountId'],
      ['workspaceRoot', 'cfWorkspaceRoot'],
      ['siteDir', 'cfSiteDir'],
      ['buildCwd', 'cfBuildCwd'],
      ['buildCommand', 'cfBuildCommand'],
    ]

    async function cfFetchJson(url, init) {
      const response = await fetch(url, init)
      const text = await response.text()
      let json = null
      try { json = text ? JSON.parse(text) : null } catch (error) { json = null }
      if (json === null) {
        throw new Error(response.status === 404 ? '宿主端路由未加载，请完全退出并重启 DSH 后重试' : ('HTTP ' + response.status))
      }
      return json
    }

    function CfField(props) {
      return h('div', { className: 'cfpp-field' },
        h('span', { className: 'cfpp-flabel' }, props.label),
        h('input', {
          className: 'cfpp-input',
          value: props.value === undefined || props.value === null ? '' : String(props.value),
          placeholder: props.placeholder === undefined ? '' : props.placeholder,
          onChange: event => props.onChange(event.target.value),
        }),
      )
    }

    /** Edit one site and save the whole site list back. */
    function CfConfigForm(props) {
      const [draft, setDraft] = useState(props.value || {})
      const [saving, setSaving] = useState(false)
      const [message, setMessage] = useState('')
      useEffect(() => { setDraft(props.value || {}) }, [props.value])
      const field = key => draft[key] === undefined || draft[key] === null ? '' : String(draft[key])
      const update = (key, text) => setDraft(Object.assign({}, draft, { [key]: text }))
      const save = async () => {
        setSaving(true)
        setMessage('')
        try {
          // 先取完整配置再合并，避免用被裁剪过的站点列表回写导致其他站点字段丢失。
          let sourceSites = props.sites || []
          try {
            const cfgJson = await cfFetchJson('/plugins/cloudflare-pages/config', { cache: 'no-store' })
            if (cfgJson && cfgJson.config && Array.isArray(cfgJson.config.sites)) sourceSites = cfgJson.config.sites
          } catch (e) {}
          const list = sourceSites.slice()
          const index = list.findIndex(site => site.id === draft.id)
          if (index === -1) list.push(draft)
          else list[index] = Object.assign({}, list[index], draft)
          const json = await cfFetchJson('/plugins/cloudflare-pages/config', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ sites: list, activeSiteId: draft.id }),
          })
          if (!json.ok) throw new Error(json.error || translate('cfSaveFailed'))
          if (props.onSaved !== undefined) props.onSaved(json.config)
          setMessage(translate('cfSaved'))
        } catch (error) {
          setMessage(translate('cfSaveFailed') + String((error && error.message) || error))
        } finally {
          setSaving(false)
        }
      }
      return h('div', { className: 'cfpp-form' },
        h(CfField, { key: 'name', label: translate('cfSiteName'), value: field('name'), onChange: text => update('name', text) }),
        ...CF_FIELD_DEFS.map(def => h(CfField, {
          key: def[0],
          label: translate(def[1]),
          value: field(def[0]),
          onChange: text => update(def[0], text),
        })),
        h('div', { className: 'cfpp-formbtns' },
          h('button', { type: 'button', className: 'cfpp-primary-mini', onClick: save, disabled: saving }, saving ? translate('cfSaving') : translate('cfSave')),
          props.onCancel === undefined ? null : h('button', { type: 'button', className: 'cfpp-mini', style: { padding: '7px 12px' }, onClick: props.onCancel }, translate('cfCancel')),
        ),
        message === '' ? null : h('div', { className: 'cfpp-note' }, message),
      )
    }

    function CfProxyBlock() {
      const [enabled, setEnabled] = useState(false)
      const [url, setUrl] = useState('http://127.0.0.1:9099')
      const [saving, setSaving] = useState(false)
      const [testing, setTesting] = useState(false)
      const [message, setMessage] = useState('')
      const [testResult, setTestResult] = useState(null)

      const load = React.useCallback(async () => {
        try {
          const json = await cfFetchJson('/plugins/cloudflare-pages/proxy', { cache: 'no-store' })
          if (json.ok) {
            setEnabled(json.enabled === true)
            setUrl(json.url || 'http://127.0.0.1:9099')
            setMessage('')
          }
        } catch (error) {
          setMessage('代理功能不可用：' + String((error && error.message) || error))
        }
      }, [])
      useEffect(() => { load() }, [load])

      const save = async (nextEnabled) => {
        const want = typeof nextEnabled === 'boolean' ? nextEnabled : enabled
        setSaving(true)
        setMessage('')
        try {
          const json = await cfFetchJson('/plugins/cloudflare-pages/proxy', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ enabled: want, url: url }),
          })
          if (!json.ok) throw new Error(json.error || '保存失败')
          setEnabled(json.enabled === true)
          setMessage(json.enabled ? '已开启代理：新启动的命令/脚本将走 ' + json.url : '已关闭代理，恢复直连')
        } catch (error) {
          setMessage('保存失败：' + String((error && error.message) || error))
        } finally {
          setSaving(false)
        }
      }

      const test = async () => {
        setTesting(true)
        setMessage('')
        setTestResult(null)
        try {
          const json = await cfFetchJson('/plugins/cloudflare-pages/proxy/test', { method: 'POST' })
          setTestResult({ ok: json.ok === true, httpCode: json.httpCode || '', latencyMs: json.latencyMs, error: json.error || '' })
        } catch (error) {
          setTestResult({ ok: false, error: String((error && error.message) || error) })
        } finally {
          setTesting(false)
        }
      }

      return h('div', { className: 'cfpp-block' },
        h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' } },
          h('div', null,
            h('div', { style: { fontSize: '12px', fontWeight: 600 } }, translate('cfProxy')),
            h('div', { style: { fontSize: '11px', color: 'var(--dsw-alias-label-caption)', marginTop: '2px' } }, enabled ? translate('cfProxyOn') : translate('cfProxyOff')),
          ),
          h('button', {
            type: 'button',
            className: 'cfpp-mini',
            disabled: saving,
            style: enabled ? { color: 'var(--dsw-alias-state-success-primary)', borderColor: 'currentColor' } : {},
            onClick: () => save(!enabled),
          }, saving ? '…' : (enabled ? '关闭' : '开启')),
        ),
        h(CfField, { label: '', value: url, placeholder: 'http://127.0.0.1:9099', onChange: setUrl }),
        h('div', { className: 'cfpp-formbtns' },
          h('button', { type: 'button', className: 'cfpp-primary-mini', onClick: () => save(), disabled: saving }, saving ? translate('cfSaving') : translate('cfSaveProxy')),
          h('button', { type: 'button', className: 'cfpp-mini', style: { padding: '7px 12px' }, onClick: test, disabled: testing || !enabled }, testing ? '测试中…' : translate('cfTestProxy')),
        ),
        testResult === null
          ? (message === '' ? null : h('div', { className: 'cfpp-note' }, message))
          : h('div', { className: 'cfpp-note' }, testResult.ok
              ? ('测试通过：Google 返回 ' + String(testResult.httpCode || '200') + ' · 延迟 ' + (testResult.latencyMs === null || testResult.latencyMs === undefined ? '—' : String(testResult.latencyMs)) + ' ms')
              : ('测试失败：' + (testResult.error || ('HTTP ' + (testResult.httpCode || ''))))),
      )
    }

    function CfPanel() {
      const [state, setState] = useState(null)
      const [error, setError] = useState('')
      const [loading, setLoading] = useState(true)
      const [busy, setBusy] = useState(false)
      const [result, setResult] = useState(null)
      const [log, setLog] = useState('')
      const [editing, setEditing] = useState(false)
      const [sites, setSites] = useState([])
      const [activeId, setActiveId] = useState('')

      const load = React.useCallback(async (siteId) => {
        setLoading(true)
        try {
          const suffix = siteId === undefined || siteId === '' ? '' : ('?site=' + encodeURIComponent(siteId))
          const json = await cfFetchJson('/plugins/cloudflare-pages/state' + suffix, { cache: 'no-store' })
          if (json && json.error) { setError(json.error); setState(null) }
          else {
            setState(json)
            setError('')
            if (Array.isArray(json.sites)) setSites(json.sites)
            if (typeof json.activeSiteId === 'string' && json.activeSiteId !== '') setActiveId(json.activeSiteId)
          }
        } catch (e) { setError(String((e && e.message) || e)) }
        finally { setLoading(false) }
      }, [])
      useEffect(() => { load() }, [load])

      const selectSite = React.useCallback(async (id) => {
        setActiveId(id)
        setEditing(false)
        try {
          await cfFetchJson('/plugins/cloudflare-pages/config', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ activeSiteId: id }),
          })
        } catch (error) { /* switching still works without persisting */ }
        await load(id)
      }, [load])

      const deploy = async () => {
        setBusy(true); setResult(null); setLog('')
        try {
          const response = await fetch('/plugins/cloudflare-pages/deploy', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ siteId: activeId }),
          })
          const json = await response.json()
          setResult({ ok: json.ok === true, error: json.error || '' })
          setLog(json.log || '')
          if (json.ok) await load()
        } catch (e) { setResult({ ok: false, error: String((e && e.message) || e) }) }
        finally { setBusy(false) }
      }

      const latest = state && state.latest
      const statusText = latest ? (CF_STATUS_ZH[latest.status] || latest.status) : null
      const configured = state === null ? true : state.configured !== false

      return h('div', { className: 'cfpp-root' },
        h('style', null, CF_CSS),
        h('div', { className: 'cfpp-head' },
          h('span', { className: 'cfpp-headicon' }, h(CfGlyph, { size: 16 })),
          h('div', null,
            h('div', { className: 'cfpp-headtitle' }, 'Cloudflare Pages'),
            h('div', { className: 'cfpp-headsub' }, latest ? (latest.environment === 'production' ? '生产环境' : latest.environment) : translate('cfSub')),
          ),
          h('button', { type: 'button', className: 'cfpp-refresh', title: translate('cfReload'), onClick: () => load(activeId), disabled: loading || busy },
            loading ? h('span', { className: 'cfpp-spin' }) : h(CfRefreshGlyph, { size: 14 })),
        ),
        sites.length > 0 ? h('div', { className: 'cfpp-sites' },
          ...sites.map(site => h('button', {
            key: site.id,
            type: 'button',
            className: 'cfpp-sitechip',
            'data-active': site.id === activeId ? '' : undefined,
            title: site.projectName || site.name,
            onClick: () => selectSite(site.id),
          }, site.name || site.projectName || site.id)),
        ) : null,
        error ? h('div', { className: 'cfpp-err' }, translate('cfReadFailed') + error) : null,
        !state && !error ? h('div', { className: 'cfpp-muted' }, translate('cfLoading')) : null,
        state && configured && state.url ? h('div', { className: 'cfpp-site' },
          h('a', { className: 'cfpp-sitelink', href: state.url, target: '_blank', rel: 'noreferrer' }, state.domain || state.url),
          h(CfExternalGlyph, { size: 11 }),
          h('span', { className: 'cfpp-tag' }, 'Production'),
        ) : null,
        state && configured ? h('div', { className: 'cfpp-grid' },
          h('div', { className: 'cfpp-tile' }, h('span', { className: 'cfpp-tilelabel' }, translate('cfTotal')), h('span', { className: 'cfpp-tilevalue' }, String(state.totalDeployments))),
          h('div', { className: 'cfpp-tile' }, h('span', { className: 'cfpp-tilelabel' }, translate('cfLast7')), h('span', { className: 'cfpp-tilevalue' }, String(state.last7dDeployments))),
          h('div', { className: 'cfpp-tile' }, h('span', { className: 'cfpp-tilelabel' }, translate('cfLatest')),
            latest ? h('span', { className: 'cfpp-badge' }, h('span', { className: 'cfpp-dot', style: { background: cfStatusTone(latest.status) } }), statusText) : h('span', { className: 'cfpp-tilevalue' }, '—')),
          h('div', { className: 'cfpp-tile' }, h('span', { className: 'cfpp-tilelabel' }, translate('cfLatestTime')),
            latest ? h('span', { className: 'cfpp-tilevalue', title: cfFmtAbs(latest.createdOn), style: { fontSize: 13 } }, cfFmtRel(latest.createdOn)) : h('span', { className: 'cfpp-tilevalue' }, '—')),
        ) : null,
        !configured && state !== null ? h('div', { className: 'cfpp-block' },
          h('div', { className: 'cfpp-note' }, translate('cfNotConfigured')),
        ) : null,
        state && state.config ? h('div', { className: 'cfpp-block' },
          editing
            ? h(CfConfigForm, { value: state.site || {}, sites: sites, onSaved: () => { setEditing(false); load(activeId) } })
            : h(React.Fragment, null,
              h('div', { className: 'cfpp-row' }, h('span', { className: 'cfpp-rowlabel' }, translate('cfBoundProject')), h('span', { className: 'cfpp-rowval' }, state.config.projectName || '—')),
              h('div', { className: 'cfpp-row' }, h('span', { className: 'cfpp-rowlabel' }, translate('cfSiteDirShort')),
                h('span', { className: 'cfpp-rowval', style: state.config.siteDirExists ? null : { color: 'var(--dsw-alias-state-error-primary)' } },
                  (state.config.siteDir || '—') + (state.config.siteDir && !state.config.siteDirExists ? '（目录不存在）' : ''))),
              h('div', { className: 'cfpp-row' }, h('span', { className: 'cfpp-rowlabel' }, translate('cfBuildShort')),
                h('span', { className: 'cfpp-rowval' }, state.config.buildCommand ? state.config.buildCommand + (state.config.buildCwd ? '  @ ' + state.config.buildCwd : '') : translate('cfNoBuild'))),
              h('div', { style: { display: 'flex', justifyContent: 'flex-end' } },
                h('button', { type: 'button', className: 'cfpp-mini', onClick: () => setEditing(true) }, translate('cfEditBinding'))),
            ),
        ) : null,
        state && configured ? h('div', { className: 'cfpp-actions' },
          h('button', { type: 'button', className: 'cfpp-deploy', onClick: deploy, disabled: busy || loading },
            busy ? h('span', { className: 'cfpp-spin' }) : null,
            busy ? translate('cfDeploying') : translate('cfDeploy')),
          state.config && state.config.projectName
            ? h('a', { className: 'cfpp-ghost', href: 'https://dash.cloudflare.com/' + ((state.site && state.site.accountId) || '') + '/pages/view/' + state.config.projectName, target: '_blank', rel: 'noreferrer' }, translate('cfConsole'), h(CfExternalGlyph, { size: 11 }))
            : null,
        ) : null,
        result ? h('div', { className: 'cfpp-statusline', style: { color: result.ok ? 'var(--dsw-alias-state-success-primary)' : 'var(--dsw-alias-state-error-primary)' } },
          result.ok ? translate('cfDeployOk') : (translate('cfDeployFail') + (result.error ? '：' + result.error : ''))) : null,
        log ? h('pre', { className: 'cfpp-log' }, log) : null,
        h(CfProxyBlock, null),
      )
    }

    function CfTabTitle(props) {
      let label = 'Cloudflare'
      try {
        const info = props.useTabInfo()
        if (info && info.tab && info.tab.title) label = String(info.tab.title)
      } catch (error) { /* tab info optional */ }
      return h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: 6 } }, h(CfGlyph, { size: 13 }), label)
    }

    /** Settings tab: manage every deployment site plus the shared proxy. */
    function CfSettingsPane() {
      const [config, setConfig] = useState(null)
      const [storage, setStorage] = useState('')
      const [error, setError] = useState('')
      const [loading, setLoading] = useState(true)
      const [editingId, setEditingId] = useState('')

      const load = React.useCallback(async () => {
        setLoading(true)
        try {
          const json = await cfFetchJson('/plugins/cloudflare-pages/config', { cache: 'no-store' })
          if (json.ok) { setConfig(json.config || null); setStorage(json.storage || ''); setError('') }
          else setError(json.error || translate('cfReadFailed'))
        } catch (e) { setError(String((e && e.message) || e)) }
        finally { setLoading(false) }
      }, [])
      useEffect(() => { load() }, [load])

      const sites = config !== null && Array.isArray(config.sites) ? config.sites : []

      const saveSites = async (nextSites, activeSiteId) => {
        const json = await cfFetchJson('/plugins/cloudflare-pages/config', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ sites: nextSites, activeSiteId: activeSiteId }),
        })
        if (!json.ok) throw new Error(json.error || translate('cfSaveFailed'))
        setConfig(json.config)
        return json.config
      }

      const addSite = async () => {
        setError('')
        try {
          const draft = { name: translate('cfNewSite'), accountId: '', projectName: '', workspaceRoot: '', siteDir: '', buildCwd: '', buildCommand: '' }
          const next = await saveSites(sites.concat([draft]), config === null ? '' : config.activeSiteId)
          const created = (next.sites || [])[(next.sites || []).length - 1]
          if (created !== undefined) setEditingId(created.id)
        } catch (e) { setError(String((e && e.message) || e)) }
      }

      const removeSite = async site => {
        setError('')
        try {
          const nextSites = sites.filter(item => item.id !== site.id)
          const active = config !== null && config.activeSiteId === site.id
            ? (nextSites[0] === undefined ? '' : nextSites[0].id)
            : (config === null ? '' : config.activeSiteId)
          await saveSites(nextSites, active)
          if (editingId === site.id) setEditingId('')
        } catch (e) { setError(String((e && e.message) || e)) }
      }

      if (loading && config === null) return h('div', { className: 'cfpp-muted' }, translate('cfLoading'))
      return h('div', { className: 'cfpp-root' },
        h('style', null, CF_CSS),
        h('p', { style: { margin: '0 0 4px', fontSize: '13px', lineHeight: 1.7, opacity: 0.75 } }, translate('cfSettingsHint')),
        error ? h('div', { className: 'cfpp-err' }, error) : null,
        h('div', { className: 'cfpp-block' },
          h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' } },
            h('div', { className: 'cfpp-headtitle' }, translate('cfSitesTitle')),
            h('button', { type: 'button', className: 'cfpp-mini', onClick: addSite }, translate('cfAddSite')),
          ),
          sites.length === 0 ? h('div', { className: 'cfpp-note' }, translate('cfNoSites')) : null,
          ...sites.map(site => editingId === site.id
            ? h('div', { key: site.id, className: 'cfpp-block' },
              h(CfConfigForm, {
                value: site,
                sites: sites,
                onCancel: () => setEditingId(''),
                onSaved: next => { setConfig(next); setEditingId('') },
              }))
            : h('div', { key: site.id, className: 'cfpp-siterow' },
              h('div', { className: 'cfpp-siterow-main' },
                h('div', { className: 'cfpp-headtitle' }, site.name || site.projectName || translate('cfNewSite')),
                h('div', { className: 'cfpp-note' }, (site.projectName || '—') + ' · ' + (site.siteDir || '—')),
              ),
              h('div', { className: 'cfpp-siterow-actions' },
                h('button', { type: 'button', className: 'cfpp-mini', onClick: () => setEditingId(site.id) }, translate('cfEdit')),
                h('button', { type: 'button', className: 'cfpp-mini', onClick: () => removeSite(site) }, translate('cfDelete')),
              ),
            )),
        ),
        h(CfProxyBlock, null),
        storage === '' ? null : h('div', { className: 'cfpp-note' }, translate('cfStorage') + storage),
      )
    }

    /* ---------- settings ---------- */

    const rowStyle = { display: 'flex', alignItems: 'center', gap: '12px', padding: '5px 0' }
    const labelStyle = { flex: '1 1 auto', fontSize: '13px' }
    const swatchStyle = {
      width: '40px', height: '26px', padding: '0', border: '1px solid rgba(128,128,128,0.35)',
      borderRadius: '6px', background: 'transparent', cursor: 'pointer',
    }
    const codeStyle = { width: '78px', fontSize: '12px', opacity: 0.7, fontFamily: 'var(--dsw-font-mono, ui-monospace, monospace)' }
    const resetStyle = {
      marginTop: '18px', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer',
      border: '1px solid rgba(128,128,128,0.35)', background: 'transparent', color: 'inherit',
      fontSize: '13px',
    }
    const groupTitleStyle = {
      margin: '18px 0 6px', fontSize: '12px', fontWeight: '600', letterSpacing: '0.04em',
      textTransform: 'uppercase', opacity: 0.6,
    }
    const noteStyle = { margin: '-2px 0 8px', fontSize: '12px', lineHeight: 1.6, opacity: 0.55 }
    const tabBarStyle = {
      display: 'flex', gap: '4px', margin: '0 0 14px', padding: '3px',
      border: '1px solid rgba(128,128,128,0.25)', borderRadius: '8px', width: 'fit-content',
    }
    function tabStyle(active) {
      return {
        padding: '5px 14px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontSize: '13px',
        background: active ? 'rgba(128,128,128,0.22)' : 'transparent',
        color: 'inherit', fontWeight: active ? 600 : 400, opacity: active ? 1 : 0.7,
      }
    }

    function SwitchRow({ label, hint, checked, onChange }) {
      return h('div', { style: { display: 'flex', alignItems: 'flex-start', gap: '14px', padding: '10px 0' } },
        h('div', { style: { flex: '1 1 auto' } },
          h('div', { style: { fontSize: '13px' } }, label),
          hint === undefined ? null : h('div', { style: { fontSize: '12px', lineHeight: 1.6, opacity: 0.55, marginTop: '2px' } }, hint),
        ),
        h('button', {
          type: 'button',
          role: 'switch',
          'aria-checked': checked,
          'aria-label': label,
          onClick: () => onChange(!checked),
          style: {
            flex: '0 0 auto', width: '38px', height: '22px', borderRadius: '999px', border: 'none',
            cursor: 'pointer', position: 'relative', marginTop: '2px',
            background: checked ? 'var(--dsw-alias-state-business-primary, #3b82f6)' : 'rgba(128,128,128,0.35)',
            transition: 'background 150ms ease',
          },
        },
          h('span', {
            style: {
              position: 'absolute', top: '3px', left: checked ? '19px' : '3px',
              width: '16px', height: '16px', borderRadius: '50%', background: '#fff',
              transition: 'left 150ms cubic-bezier(.22,1,.36,1)',
            },
          }),
        ),
      )
    }

    function AccentSettings() {
      const state = useStored()
      const [tab, setTab] = useState('colors')
      const t = translate

      const colorRow = item => h('label', { key: item.key, style: rowStyle },
        h('span', { style: labelStyle }, t(item.key)),
        h('input', {
          type: 'color',
          value: state.colors[item.key],
          style: swatchStyle,
          'aria-label': t(item.key),
          onChange: event => setColor(item.key, event.target.value),
        }),
        h('code', { style: codeStyle }, state.colors[item.key]),
      )

      const colorsPane = h('div', null,
        h('p', { style: { margin: '0 0 4px', fontSize: '13px', lineHeight: 1.7, opacity: 0.75 } }, t('hint')),
        ...GROUPS.map(group => h('section', { key: group.key },
          h('h4', { style: groupTitleStyle }, t(group.key)),
          group.note === undefined ? null : h('p', { style: noteStyle }, t(group.note)),
          ...group.items.map(colorRow),
        )),
      )

      const displayPane = h('div', null,
        h('p', { style: { margin: '0 0 8px', fontSize: '13px', lineHeight: 1.7, opacity: 0.75 } }, t('displayHint')),
        h(SwitchRow, {
          label: t('toggleSlider'),
          hint: t('toggleSliderHint'),
          checked: state.display.slider,
          onChange: value => setDisplay('slider', value),
        }),
        h(SwitchRow, {
          label: t('toggleModelMenu'),
          hint: t('toggleModelMenuHint'),
          checked: state.display.modelMenu,
          onChange: value => setDisplay('modelMenu', value),
        }),
        h(SwitchRow, {
          label: t('toggleInlineDiff'),
          hint: t('toggleInlineDiffHint'),
          checked: state.display.inlineDiff !== false,
          onChange: value => setDisplay('inlineDiff', value),
        }),
        h(SwitchRow, {
          label: t('toggleStatusBar'),
          hint: t('toggleStatusBarHint'),
          checked: state.display.statusBar !== false,
          onChange: value => setDisplay('statusBar', value),
        }),
        h(SwitchRow, {
          label: t('toggleModelPopover'),
          hint: t('toggleModelPopoverHint'),
          checked: state.display.modelPopover !== false,
          onChange: value => setDisplay('modelPopover', value),
        }),
      )

      return h('div', null,
        h('div', { style: tabBarStyle, role: 'tablist' },
          h('button', { type: 'button', role: 'tab', 'aria-selected': tab === 'colors', style: tabStyle(tab === 'colors'), onClick: () => setTab('colors') }, t('tabColors')),
          h('button', { type: 'button', role: 'tab', 'aria-selected': tab === 'display', style: tabStyle(tab === 'display'), onClick: () => setTab('display') }, t('tabDisplay')),
          h('button', { type: 'button', role: 'tab', 'aria-selected': tab === 'cloudflare', style: tabStyle(tab === 'cloudflare'), onClick: () => setTab('cloudflare') }, t('tabCloudflare')),
        ),
        tab === 'colors' ? colorsPane : tab === 'display' ? displayPane : h(CfSettingsPane, null),
        h('button', { type: 'button', style: resetStyle, onClick: resetAll }, t('reset')),
      )
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        clientContext = ctx
        const locale = ctx.get('locale')
        if (locale !== undefined) {
          try {
            const snapshot = locale.getSnapshot()
            language = snapshot?.active?.startsWith('en') === true ? 'en' : 'zh'
            ctx.effect(() => locale.register(NAMESPACE, DICTIONARIES))
          } catch (error) {
            console.warn('[chat-row-accents] locale unavailable, using built-in labels', error)
          }
        }

        ctx.effect(() => {
          if (typeof document === 'undefined') return undefined
          let queued = false
          const enhanceLive = () => { enhanceContextMeters(); enhanceEffortPills() }
          const run = () => { queued = false; enhanceLive() }
          const schedule = () => { if (queued) return; queued = true; setTimeout(run, 50) }
          const observer = new MutationObserver(schedule)
          try {
            observer.observe(document.body, { subtree: true, childList: true, characterData: true })
          } catch (error) {
            /* body may not be ready; the interval below still polls. */
          }
          const timer = setInterval(enhanceLive, 1200)
          enhanceLive()
          return () => { observer.disconnect(); clearInterval(timer) }
        })

        // The dock slot is not rendered when a skin (dsh-claude-style) owns the
        // composer, so the stylesheet is injected straight into <head>; it stays
        // global and updates whenever the palette or toggles change.
        ctx.effect(() => {
          if (typeof document === 'undefined') return undefined
          const style = document.createElement('style')
          style.setAttribute('data-plugin', 'chat-row-accents')
          const render = () => { style.textContent = buildCss(stored.colors, stored.display) }
          render()
          document.head.appendChild(style)
          listeners.add(render)
          return () => { listeners.delete(render); if (style.parentNode !== null) style.parentNode.removeChild(style) }
        })

        ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
          name: 'conversation.composer.dock',
          id: 'chat-row-accents',
          order: 1000,
        }, AccentStyles))

        ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
          name: 'conversation.composer.dock',
          id: 'chat-row-accents-level',
          order: 999,
        }, LevelColorSync))

        ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section',
          id: 'chat-row-accents',
          order: 100,
          label: DICTIONARIES[language].title,
        }, AccentSettings))

        ctx.slots.inject('conversation.input.model.label', () => ctx.slots.register({
          name: 'conversation.input.model.label',
        }, ModelLabel))

        for (const key of ['edit', 'write']) {
          ctx.slots.inject('tool.call.toolview', () => ctx.slots.register({
            name: 'tool.call.toolview',
            key,
          }, FileMutationRow))
        }

        ctx.slots.inject('conversation.input.model.options', () => ctx.slots.register({
          name: 'conversation.input.model.options',
          id: 'chat-row-accents-effort',
          order: 50,
        }, EffortSlider))

        // Cloudflare Pages lives in the right sidebar. Register the tab only when
        // that service exists, so the styling half still loads without it.
        try {
          ctx.inject(['sidebarRightTabs'], scope => {
            const tabs = scope.sidebarRightTabs
            if (tabs === undefined) return
            ctx.effect(() => tabs.register({
              id: CF_TAB_ID,
              kind: 'cloudflare-pages',
              priority: 'extension',
              title: () => 'Cloudflare',
              icon: CfGlyph,
              guide: [{
                id: 'panel',
                order: 30,
                title: () => 'Cloudflare Pages',
                description: () => translate('cfSub'),
                icon: CfGlyph,
              }],
            }))
          })
        } catch (error) {
          console.warn('[chat-row-accents] sidebar tabs unavailable', error)
        }

        ctx.slots.inject('sidebar.right.pane.tab.title', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab.title',
          key: CF_TAB_ID,
        }, CfTabTitle))

        ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab',
          key: CF_TAB_ID,
        }, CfPanel))

      },
    }
  },
})
