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
          { key: 'reasoning', variable: '--cra-reasoning', color: '#8b5cf6' },
          { key: 'context', variable: '--cra-context', color: '#0d9488' },
          { key: 'code', variable: '--cra-code', color: '#d97706' },
          { key: 'read', variable: '--cra-read', color: '#2563eb' },
          { key: 'write', variable: '--cra-write', color: '#db2777' },
          { key: 'search', variable: '--cra-search', color: '#059669' },
          { key: 'shell', variable: '--cra-shell', color: '#475569' },
          { key: 'web', variable: '--cra-web', color: '#0284c7' },
          { key: 'subagent', variable: '--cra-subagent', color: '#7c3aed' },
        ],
      },
      {
        key: 'content',
        note: 'contentNote',
        items: [
          { key: 'heading', variable: '--cra-heading', color: '#6b7cff', mix: 42 },
          { key: 'strong', variable: '--cra-strong', color: '#f0a35e', mix: 45 },
          { key: 'inlineCode', variable: '--cra-inline-code', color: '#94a3b8', mix: 35 },
          { key: 'link', variable: '--cra-link', color: '#3b82f6', mix: 70 },
          { key: 'quote', variable: '--cra-quote', color: '#8b95a8', mix: 55 },
          { key: 'structure', variable: '--cra-structure', color: '#7f8fb3', mix: 50 },
          { key: 'codeWash', variable: '--cra-code-wash', color: '#64748b', mix: 100 },
        ],
      },
    ]

    const ITEMS = GROUPS.flatMap(group => group.items)
    const DEFAULTS = {}
    for (const item of ITEMS) DEFAULTS[item.key] = item.color

    /** Display toggles: which enhanced surfaces the plugin contributes. */
    const DISPLAY_DEFAULTS = { slider: true, modelMenu: true, inlineDiff: true, statusBar: true, modelPopover: true }

    const STORAGE_KEY = 'chat-row-accents:colors'
    const STORAGE_VERSION = 3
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
        // v3 keeps a user's palette; anything older resets to the shipped design.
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
        '  color: var(--cra-accent);',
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
        ),
        tab === 'colors' ? colorsPane : displayPane,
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
      },
    }
  },
})
