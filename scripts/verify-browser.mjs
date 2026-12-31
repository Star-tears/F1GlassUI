// Pass a page from an Ego Browser task space. The caller owns that space and page.
import { readFile } from 'node:fs/promises'

const source = (name) => readFile(new URL('../' + name, import.meta.url), 'utf8')
const checks = `
window.__f1Checks = []
addEventListener("error",e=>window.__f1Checks.push(String(e.message)))
addEventListener("unhandledrejection",e=>window.__f1Checks.push(String(e.reason)))
for(const level of ["warn","error"]){
  const original=console[level]
  console[level]=(...args)=>{
    window.__f1Checks.push(args.join(" ").slice(0,300))
    original.apply(console,args)
  }
}`

// Observe the first styled frame, before fonts.ready and hydration can conceal a jump.
function watchFirstLayout() {
  const changes = (window.__f1LayoutChanges = [])
  const initial = new Map()
  const selectors = [
    '.brand',
    '.search-trigger',
    'main h1',
    '#product > span:last-child',
    '.landing-actions',
    '.install-line',
    '.playground',
    '.catalog-tile',
  ]
  function sample() {
    if (
      document.querySelector('main h1') &&
      getComputedStyle(document.documentElement).getPropertyValue('--header')
    ) {
      for (const selector of selectors) {
        const element = document.querySelector(selector)
        if (!element?.offsetWidth) continue
        const rect = element.getBoundingClientRect()
        const box = [rect.left, rect.top, rect.width, rect.height]
        if (!initial.has(selector)) initial.set(selector, box)
        if (
          !changes.includes(selector) &&
          box.some((n, i) => Math.abs(n - initial.get(selector)[i]) > 1)
        )
          changes.push(selector)
      }
    }
    if (!window.__f1LayoutDone) requestAnimationFrame(sample)
  }
  requestAnimationFrame(sample)
}

export async function checkFirstLayout(page, { port = 4173, width = 1366, height = 900 } = {}) {
  const paths = [
    '/',
    '/zh/',
    '/zh/docs/installation/',
    '/components/?view=list',
    '/zh/components/button/?view=code',
    '/components/switch/?view=code&glass=solid',
    '/icons/?icon=Cloud',
  ]
  const problems = []
  const { identifier } = await page.cdp('Page.addScriptToEvaluateOnNewDocument', {
    source: checks + '\n(' + watchFirstLayout.toString() + ')()',
  })
  try {
    await page.cdp('Network.setCacheDisabled', { cacheDisabled: true })
    await page.cdp('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: width < 700,
    })
    for (const path of paths) {
      await page.goto('http://127.0.0.1:' + Number(port) + path)
      await page.waitForFunction(
        () => document.documentElement.dataset.page && !document.documentElement.dataset.entryView,
      )
      const issues = await page.evaluate(async () => {
        await document.fonts.ready
        await Promise.all(
          document
            .getAnimations()
            .filter((a) => a.effect?.getTiming().iterations === 1)
            .map((a) => a.finished.catch(() => {})),
        )
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
        window.__f1LayoutDone = true
        return [...window.__f1Checks, ...window.__f1LayoutChanges]
      })
      if (issues.length) problems.push({ path, issues })
    }
  } finally {
    await page.cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier })
    await page.cdp('Network.setCacheDisabled', { cacheDisabled: false })
    await page.cdp('Emulation.clearDeviceMetricsOverride')
  }
  return { width, height, count: paths.length, problems }
}

export async function checkPages(
  page,
  { locale = 'zh', theme = 'dark', width = 1366, height = 900, port = 4173 } = {},
) {
  const origin = 'http://127.0.0.1:' + Number(port)
  const registry = JSON.parse(await source('site/registry/index.json'))
  const axe = await source('node_modules/axe-core/axe.min.js')
  const base = [
    '/',
    '/components/',
    '/agents/',
    '/icons/',
    '/docs/',
    '/docs/installation/',
    '/docs/design/',
    '/docs/accessibility/',
    '/docs/agent/',
    '/themes/',
    '/skills/',
  ]
  const routes = [...base, ...registry.components.map((entry) => entry.path)]
  const problems = []
  const { identifier } = await page.cdp('Page.addScriptToEvaluateOnNewDocument', { source: checks })
  try {
    if (width < 700) await page.cdp('Emulation.setTouchEmulationEnabled', { enabled: true })
    await page.cdp('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: width < 700,
    })
    for (const path of routes) {
      const url = (locale === 'zh' ? '/zh' : '') + path
      await page.goto(origin + url)
      if (new URL(await page.url()).origin !== origin) throw new Error('Unexpected preview origin')
      await page.evaluate(axe + ';void 0')
      const issues = await page.evaluate(
        async ({ theme, locale }) => {
          const doc = document.documentElement
          doc.dataset.f1Theme = theme
          await document.fonts.ready
          // Check settled styles instead of measuring an intermediate theme-transition frame.
          document.body.getBoundingClientRect()
          for (const a of document.getAnimations())
            if (a.effect?.getTiming().iterations === 1) a.finish()
          const layout = []
          if (doc.scrollWidth > doc.clientWidth) layout.push('page overflow')
          if (!doc.lang.startsWith(locale) || !document.querySelector('main h1'))
            layout.push('page identity')
          const lead = document.querySelector('#product > span:first-child')
          if (lead && getComputedStyle(lead).fontStyle !== 'italic') layout.push('headline italic')
          if (lead) {
            const header = document.querySelector('.site-header')
            const hero = document.querySelector('.landing-hero')
            const showcase = document.querySelector('.showcase')
            if (
              header.offsetHeight + hero.offsetHeight < innerHeight - 1 ||
              showcase.getBoundingClientRect().top + scrollY < innerHeight - 1
            )
              layout.push('home showcase visible above the fold')
            // The card's decorative glass fill must not override the pressed
            // plate. Check the computed colors, not just the toggle attribute.
            for (const selector of ['.btn-demo', '.agent-live']) {
              const star = document.querySelector(selector + ' button[aria-pressed]')
              if (!star) {
                layout.push('missing favorite: ' + selector)
                continue
              }
              const idleInk = getComputedStyle(star).color
              star.click()
              await new Promise((resolve) => requestAnimationFrame(resolve))
              for (const animation of star.getAnimations({ subtree: true })) {
                if (animation.effect?.getTiming().iterations === 1) animation.finish()
              }
              const plate = getComputedStyle(star, '::before').backgroundColor
              const ink = getComputedStyle(star.querySelector('svg')).fill
              if (plate !== idleInk || ink === plate || ink === 'none')
                layout.push('indistinct favorite: ' + selector)
              star.click()
            }
          }
          const sizing = document.querySelector('.size-preview')
          if (sizing) {
            const height = parseFloat(getComputedStyle(sizing).getPropertyValue('--f1-control-md'))
            for (const control of sizing.querySelectorAll('.f1-button, .f1-input-frame, .f1-segment')) {
              if (control.offsetHeight !== height)
                layout.push('inconsistent height: ' + control.className)
            }
          }
          for (const button of document.querySelectorAll('.f1-button[data-shape="cut"]')) {
            const plate = getComputedStyle(button, '::before')
            const joined = button.matches('.f1-group > *, .f1-scene-index > *')
            if (joined) {
              if (plate.clipPath !== 'none') layout.push('cut through shared button plate')
            } else if (
              !plate.clipPath.startsWith('polygon(') ||
              plate.clipPath.split(',').length !== 6 ||
              plate.transform !== 'none' ||
              getComputedStyle(button).clipPath !== 'none'
            ) {
              layout.push('invalid cut button: ' + button.getAttribute('data-slot'))
            }
          }
          for (const action of document.querySelectorAll('.f1-prompt-spacer + .f1-icon-button')) {
            if (action.dataset.shape !== 'cut' || action.offsetWidth !== action.offsetHeight)
              layout.push('prompt action lost its cut square')
          }
          // Dialogs open outside the stage. Only check the resting thumbnail.
          for (const demo of document.querySelectorAll('.catalog-render > *')) {
            const rect = demo.getBoundingClientRect()
            if (!rect.width || !rect.height) continue
            const frame = demo.closest('.catalog-stage').getBoundingClientRect()
            if (
              rect.top < frame.top - 1 ||
              rect.left < frame.left - 1 ||
              rect.right > frame.right + 1 ||
              rect.bottom > frame.bottom + 1
            )
              layout.push('clipped preview: ' + demo.parentElement.dataset.component)
          }
          for (const el of document.querySelectorAll(
            '.f1-cut:not(.f1-menu), :is(.f1-group, .f1-scene-index):not([data-shape="rect"]), .f1-scene, .f1-avatar, .f1-item',
          )) {
            const edge = getComputedStyle(el, '::after')
            if (
              getComputedStyle(el).clipPath === 'none' ||
              edge.clipPath === 'none' ||
              edge.content === 'none'
            )
              layout.push('incomplete outline: ' + el.className)
          }
          for (const el of document.querySelectorAll('.f1-listbox, .f1-conversation, .docs-tree')) {
            if (el.clientWidth && el.scrollWidth > el.clientWidth)
              layout.push('unexpected horizontal scrolling: ' + el.className)
          }
          for (const rail of document.querySelectorAll('.f1-range-surface')) {
            if (rail.querySelector('input').clientWidth !== rail.clientWidth)
              layout.push('slider rail mismatch')
          }
          for (const option of document.querySelectorAll('.f1-listbox .f1-item')) {
            if (getComputedStyle(option).clipPath.split(',').length !== 6)
              layout.push('list option lost its cut corners')
          }
          for (const track of document.querySelectorAll('.f1-switch > .f1-check-box')) {
            const style = getComputedStyle(track)
            const height = parseFloat(style.height)
            const thumb = parseFloat(getComputedStyle(track, '::before').height)
            if (Math.abs(height - thumb) > 0.1) layout.push('switch thumb gap')
            if ([style, getComputedStyle(track, '::after')].some((s) => s.boxShadow.includes('inset')))
              layout.push('switch rim overlaps the track')
            const canvas = track.querySelector('canvas[data-drawn]')
            if (!canvas || !track.clientWidth) continue
            // Compare vertical coverage inside each half, away from the slanted sides.
            const ctx = canvas.getContext('2d')
            const column = (x) =>
              ctx.getImageData(Math.floor(x * canvas.width), 0, 1, canvas.height).data
            const left = column(0.36)
            const right = column(0.64)
            for (let i = 3; i < left.length; i += 4) {
              if (left[i] === right[i]) continue
              layout.push('uneven switch edges')
              break
            }
          }
          const panel = document.querySelector('.live-glass')?.getBoundingClientRect()
          if (panel) {
            for (const el of document.querySelectorAll(
              '.live-example>*,.live-example .f1-button,.live-example .f1-scene,.live-example .f1-preference,.live-example .f1-check',
            )) {
              const r = el.getBoundingClientRect()
              if (r.width > 0 && (r.left < panel.left - 1 || r.right > panel.right + 1))
                layout.push(el.className || el.tagName)
            }
          }
          const broken = performance
            .getEntriesByType('resource')
            .filter((r) => r.responseStatus >= 400)
            .map((r) => r.name)
          const report = await window.axe.run({
            runOnly: {
              type: 'tag',
              values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'],
            },
          })
          if (doc.scrollWidth > doc.clientWidth && !layout.includes('page overflow'))
            layout.push('late overflow')
          const toolbar = document.querySelector('.preview-bar')
          if (toolbar && toolbar.scrollWidth > toolbar.clientWidth + 1)
            layout.push('playground tools overflow')
          for (const week of document.querySelectorAll('.f1-week')) {
            if (week.scrollWidth > week.clientWidth + 1) layout.push('calendar row overflow')
            const days = [...week.querySelectorAll('button')].map((day) => day.getBoundingClientRect())
            if (
              days.some(
                (day, i) => i && day.top === days[i - 1].top && day.left < days[i - 1].right - 0.5,
              )
            )
              layout.push('overlapping calendar days')
          }
          const violations = report.violations.map((v) => ({
            rule: v.id,
            elements: v.nodes.map((n) => n.target),
          }))
          return [...window.__f1Checks, ...layout, ...broken, ...violations]
        },
        { locale, theme },
      )
      if (issues.length) problems.push({ url, issues })
    }
  } finally {
    await page.cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier })
    if (width < 700) await page.cdp('Emulation.setTouchEmulationEnabled', { enabled: false })
    await page.cdp('Emulation.clearDeviceMetricsOverride')
  }
  return { locale, theme, width, height, count: routes.length, problems }
}

// Follow rendered internal links in a single document. This exercises the
// transition hook, registry loading, route metadata and unmount cleanup.
export async function checkTransitions(
  page,
  { locale = 'en', port = 4173, width = 1366, height = 900 } = {},
) {
  const origin = 'http://127.0.0.1:' + Number(port)
  const registry = JSON.parse(await source('site/registry/index.json'))
  const prefix = locale === 'zh' ? '/zh' : ''
  const paths = [
    '/icons/',
    '/components/',
    ...registry.components.filter((c) => c.module === 'f1glass-ui').map((c) => c.path),
    '/agents/',
    ...registry.components.filter((c) => c.module === 'f1glass-ui/agent').map((c) => c.path),
    '/docs/',
    '/docs/installation/',
    '/docs/design/',
    '/docs/accessibility/',
    '/docs/agent/',
    '/themes/',
    '/skills/',
    '/',
  ]
  await page.cdp('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: false,
  })
  try {
    await page.goto(origin + prefix + '/')
    await page.waitForFunction(() => document.documentElement.dataset.page === '/')
    await page.snapshot({ scope: 'full_page' })
    await page.evaluate(() => {
      const probe = (window.__motionQA = {
        header: document.querySelector('.site-header'),
        started: performance.timeOrigin,
        errors: [],
        motions: [],
        native: Element.prototype.animate,
      })
      window.addEventListener('error', (e) => probe.errors.push(String(e.message)))
      window.addEventListener('unhandledrejection', (e) => probe.errors.push(String(e.reason)))
      document.addEventListener('transitionrun', (event) => {
        if (
          ['clip-path', 'scale', 'background-size'].includes(event.propertyName) &&
          (event.pseudoElement || event.propertyName === 'background-size') &&
          !event.target.matches('.f1-drawer')
        )
          probe.errors.push('Unexpected moving accent on ' + event.target.className)
      })
      Element.prototype.animate = function (frames, timing) {
        if (this.matches('main,.doc-page')) probe.motions.push([this.tagName, timing.duration])
        return probe.native.call(this, frames, timing)
      }
    })
    const report = { count: 0, problems: [], animations: 0, filters: 0 }
    for (const path of paths) {
      const result = await page.evaluate(
        async ({ path, target }) => {
          const app = document.documentElement,
            probe = window.__motionQA
          if (!probe) return { error: 'document reloaded' }
          const next = [...document.links].find(
            (a) => a.getAttribute('href') === target && a.getClientRects().length,
          )
          if (!next) return { error: 'no visible link' }
          const rail = document.querySelector('.docs-rail')
          probe.motions = []
          await new Promise((resolve) => {
            const watcher = new MutationObserver(() => {
              if (app.dataset.page === path && !app.dataset.travel && !app.dataset.pending) {
                watcher.disconnect()
                clearTimeout(limit)
                resolve()
              }
            })
            const limit = setTimeout(() => {
              watcher.disconnect()
              resolve()
            }, 5000)
            watcher.observe(app, { attributes: true })
            next.click()
          })
          const expected = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 2
          const newRail = document.querySelector('.docs-rail')
          const same =
            (!rail || !newRail || rail === newRail) &&
            performance.timeOrigin === probe.started &&
            document.querySelector('.site-header') === probe.header
          const correct =
            app.dataset.page === path &&
            location.pathname === target &&
            !!document.querySelector('main h1')
          return {
            correct,
            same,
            expected,
            animations: probe.motions.length,
            filters: document.querySelectorAll('filter[id^="f1-optics-"]').length,
            errors: probe.errors.splice(0),
          }
        },
        { path, target: prefix + path },
      )
      report.count++
      if (
        result.error ||
        !result.correct ||
        !result.same ||
        result.animations !== result.expected ||
        result.errors.length > 0
      )
        report.problems.push({ path, ...result })
      report.animations += result.animations ?? 0
      report.filters = Math.max(report.filters, result.filters ?? 0)
      if (result.error) break
    }
    return report
  } finally {
    await page.evaluate(() => {
      if (window.__motionQA) Element.prototype.animate = window.__motionQA.native
    })
    await page.cdp('Emulation.clearDeviceMetricsOverride')
  }
}

// Radix uses the computed exit animation to defer unmounting. Verify the
// visible transitions in a real browser, including portal teardown on Escape.
export async function checkOverlayMotion(page, { locale = 'zh', port = 4173 } = {}) {
  const origin = 'http://127.0.0.1:' + Number(port) + (locale === 'zh' ? '/zh' : '')
  const registry = JSON.parse(await source('site/registry/index.json'))
  const overlays = registry.components.filter(
    (c) =>
      c.group === 'overlays' || ['Select', 'Combobox', 'MultiSelect', 'ModelPicker'].includes(c.key),
  )
  const report = { count: 0, problems: [] }
  try {
    // Programmatic focus on a background tab does not dispatch a focus event.
    await page.cdp('Emulation.setFocusEmulationEnabled', { enabled: true })
    for (const mode of ['default', 'off', 'reduced']) {
      const value = mode === 'reduced' ? 'reduce' : 'no-preference'
      await page.cdp('Emulation.setEmulatedMedia', {
        features: [{ name: 'prefers-reduced-motion', value }],
      })
      for (const { key, path } of overlays) {
        await page.goto(origin + path + (mode === 'off' ? '?animated=false' : ''))
        await page.waitForFunction((route) => document.documentElement.dataset.page === route, path)
        await page.snapshot()
        await page.evaluate(() => {
          const events = (window.__overlayQA = [])
          function record(event) {
            const node = event.target
            if (!node.matches('.f1-modal, .f1-menu, .f1-tooltip') || event.pseudoElement) return
            // An accent sweep or portal visibility timer alone is not an entrance or exit.
            const property = node.matches('.f1-drawer') ? 'transform' : 'clip-path'
            if (event.type === 'transitionend' && event.propertyName !== property) return
            if (event.animationName === 'f1-layer-out') return
            events.push(node.dataset.state === 'closed' ? 'exit' : 'enter')
          }
          document.addEventListener('transitionend', record)
          document.addEventListener('animationend', record)
          document.addEventListener('transitionrun', (event) => {
            const node = event.target
            if (
              (node.matches('.f1-dialog') && event.pseudoElement === '::before') ||
              (node.matches('.f1-drawer') && event.pseudoElement === '::after')
            )
              events.push(node.dataset.state === 'closed' ? 'accent-out' : 'accent-in')
          })
        })
        const trigger = '.live-example :is(button, input[role="combobox"])'
        if (key === 'Tooltip') {
          // Radix dismisses the tooltip on scroll. Bring a below-fold trigger
          // into view and settle the scroll before testing keyboard focus.
          await page.evaluate(async (selector) => {
            await document.fonts.ready
            document.querySelector(selector).scrollIntoView({ block: 'center', behavior: 'instant' })
            await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
          }, trigger)
          await page.focus(trigger)
        } else await page.click(trigger, { label: 'Open example overlay' })
        await page.waitForSelector('.f1-modal, .f1-menu, .f1-tooltip')
        const { enabled, overflowing, fieldMismatch, optionMismatch, railMismatch } =
          await page.evaluate(async () => {
            const layer = document.querySelector('.f1-modal, .f1-menu, .f1-tooltip')
            await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
            const overflowing = [
              layer,
              ...layer.querySelectorAll(
                '.f1-modal-body, .f1-command-list, [data-radix-select-viewport]',
              ),
            ].some((el) => el.scrollWidth > el.clientWidth)
            const rail = layer.querySelector('.f1-range-surface')
            const width = rail?.clientWidth
            await Promise.allSettled(layer.getAnimations().map((a) => a.finished))
            const railMismatch =
              rail && (rail.clientWidth !== width || rail.querySelector('input').clientWidth !== width)
            const optionMismatch = [...layer.querySelectorAll('.f1-item')].some(
              (option) => getComputedStyle(option).clipPath.split(',').length !== 6,
            )
            const box = layer.getBoundingClientRect()
            const field = document.querySelector('.live-example .f1-input-frame')
            const fieldMismatch =
              layer.matches('.f1-select-menu, .f1-combo-list') &&
              (!field ||
                Math.abs(field.getBoundingClientRect().width - box.width) > 1 ||
                box.left < 0 ||
                box.right > innerWidth)
            return {
              enabled: layer.dataset.animated === 'true',
              overflowing,
              fieldMismatch,
              optionMismatch,
              railMismatch,
            }
          })
        await page.keyboard.press('Escape')
        await page.waitForFunction(
          () => !document.querySelector('.f1-modal,.f1-backdrop,.f1-menu,.f1-tooltip'),
        )
        const events = await page.evaluate(() => window.__overlayQA)
        const expected = mode === 'default'
        const accent = expected && ['Dialog', 'CommandPalette', 'Drawer'].includes(key)
        if (
          overflowing ||
          fieldMismatch ||
          optionMismatch ||
          railMismatch ||
          enabled !== (mode !== 'off') ||
          events.includes('accent-out') ||
          events.filter((event) => event === 'accent-in').length !== Number(accent) ||
          events.includes('enter') !== expected ||
          events.includes('exit') !== expected
        )
          report.problems.push({
            key,
            mode,
            enabled,
            events,
            overflowing,
            fieldMismatch,
            optionMismatch,
            railMismatch,
          })
        report.count++
      }
    }
  } finally {
    await page.cdp('Emulation.setFocusEmulationEnabled', { enabled: false })
    await page.cdp('Emulation.setEmulatedMedia', { features: [] })
  }
  return report
}

// Sample during the press and the spring return. A settled screenshot misses
// the one-frame scrollbar caused by the last tab extending beyond the strip.
export async function checkTabOverflow(
  page,
  { locale = 'zh', port = 4173, width = 1366, height = 900 } = {},
) {
  const origin = 'http://127.0.0.1:' + Number(port) + (locale === 'zh' ? '/zh' : '')
  const report = { count: 0, problems: [] }
  const frames = (count) =>
    page.evaluate(async (n) => {
      for (let i = 0; i < n; i++) await new Promise(requestAnimationFrame)
    }, count)
  try {
    await page.cdp('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: width < 700,
    })
    for (const path of ['/components/tabs/', '/agents/artifact/', '/components/drawer/']) {
      await page.goto(origin + path)
      await page.waitForFunction((route) => document.documentElement.dataset.page === route, path)
      await page.snapshot()
      if (path === '/components/drawer/') {
        await page.click('.live-example button', { label: 'Open drawer with tabs' })
        await page.waitForSelector('.f1-drawer .f1-tab')
        await page.snapshot()
      }
      const last = '.f1-tab-list > .f1-tab:last-child'
      await page.evaluate(async () => {
        await document.fonts.ready
        await Promise.allSettled(
          document
            .getAnimations()
            .filter((a) => a.effect.getTiming().iterations === 1)
            .map((a) => a.finished),
        )
        const list = document.querySelector('.f1-tab-list')
        const body = list.closest('.f1-modal-body')
        // Narrow strips may have legitimate overflow before interaction.
        const initial = list.scrollWidth - list.clientWidth
        const errors = (window.__tabsQA = new Set())
        function checkMotion(event) {
          if (event.target.matches('.f1-tab') && event.pseudoElement === '::after')
            errors.add('animated tab underline')
        }
        list.addEventListener('transitionrun', checkMotion)
        list.addEventListener('animationstart', checkMotion)
        function sample() {
          if (!window.__tabsQA) return
          if (list.scrollWidth - list.clientWidth > initial) errors.add('horizontal scrollbar')
          if (list.scrollHeight > list.clientHeight) errors.add('vertical scrollbar')
          if (body && body.scrollWidth > body.clientWidth) errors.add('drawer overflow')
          for (const tab of list.querySelectorAll('.f1-tab')) {
            const line = getComputedStyle(tab, '::after')
            const visible =
              line.content !== 'none' && line.clipPath === 'none' && line.backgroundImage !== 'none'
            if (visible !== (tab.getAttribute('aria-selected') === 'true'))
              errors.add('tab underline out of sync')
          }
          requestAnimationFrame(sample)
        }
        sample()
      })
      await page.hover(last, { label: 'Hover over last tab' })
      const { x, y } = await page.evaluate((selector) => {
        const rect = document.querySelector(selector).getBoundingClientRect()
        return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }
      }, last)
      await page.mouse.move(x, y, { label: 'Move to last tab' })
      await page.mouse.down({ label: 'Press and hold tab' })
      try {
        await frames(12)
      } finally {
        await page.mouse.up({ label: 'Release last tab' })
      }
      await frames(16)
      await page.keyboard.press('ArrowLeft')
      await frames(24)
      const problems = await page.evaluate(() => {
        const errors = window.__tabsQA
        delete window.__tabsQA
        const tab = document.activeElement
        const plate = getComputedStyle(tab, '::before')
        const flat = tab.closest('.f1-tabs[data-shape="rect"][data-variant="plate"]')
        const focus = flat ? getComputedStyle(tab) : plate
        if (
          !tab.matches('.f1-tab[aria-selected="true"]') ||
          focus.outlineStyle === 'none' ||
          parseFloat(focus.outlineWidth) < 2 ||
          (flat ? plate.clipPath === 'none' : plate.transform === 'none')
        )
          errors.add('tab focus contour')
        return Array.from(errors)
      })
      if (problems.length) report.problems.push({ path, problems })
      report.count++
      if (path === '/components/drawer/') {
        await page.keyboard.press('Escape')
        await page.waitForFunction(() => !document.querySelector('.f1-drawer'))
      }
    }
  } finally {
    await page.cdp('Emulation.clearDeviceMetricsOverride')
  }
  return report
}

// Verify the outer frame, angled joins and the matching standalone example.
export async function checkRectShapes(
  page,
  { locale = 'en', width = 1366, height = 900, port = 4173 } = {},
) {
  const origin = 'http://127.0.0.1:' + Number(port) + (locale === 'zh' ? '/zh' : '')
  const { components } = JSON.parse(await source('site/registry/index.json'))
  const report = { count: 0, problems: [] }
  try {
    if (width < 700) await page.cdp('Emulation.setTouchEmulationEnabled', { enabled: true })
    await page.cdp('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: width < 700,
    })
    for (const { path, example } of components) {
      const entry = JSON.parse(await source('site' + example))
      if (!entry.props.some((prop) => prop.name === 'shape')) continue
      await page.goto(origin + path + '#preview')
      await page.waitForFunction((route) => document.documentElement.dataset.page === route, path)
      await page.snapshot()
      const issues = await page.evaluate(async () => {
        await document.fonts.ready
        const problems = []
        const demo = document.querySelector('.live-example')
        const controls = demo.querySelectorAll('[data-shape="rect"]')
        const code = document.querySelector('.entry-code code').textContent
        const link = document.querySelector('a[download$="Example.tsx"]')
        if (
          !controls.length ||
          !code.includes('shape="rect"') ||
          decodeURIComponent(link.href.split('utf-8,')[1]) !== code
        )
          problems.push('shape preview or download')
        if (document.documentElement.scrollWidth > innerWidth) problems.push('page overflow')
        const frame = demo.closest('.live-glass').getBoundingClientRect()
        for (const el of controls) {
          const plate = el.matches('.f1-tabs') ? el.querySelector('.f1-tab-list') : el
          const style = getComputedStyle(plate)
          const gap = parseFloat(style.getPropertyValue('--f1-cap-gap'))
          const capWidth = parseFloat(style.getPropertyValue('--f1-cap-width'))
          if (gap !== 4 || capWidth !== 4) problems.push('unexpected trapezoid dimensions')
          if (style.clipPath !== 'none') problems.push('clipped hit area')
          if (plate.matches('.f1-scenes, .f1-tab-list')) {
            const cells = plate.querySelectorAll('.f1-scene, .f1-tab')
            const outline = (node) =>
              getComputedStyle(node, node.matches('.f1-tab') ? '::before' : null).clipPath
            if (
              !outline(cells[0]).startsWith('polygon(0px 0px,') ||
              !outline(cells[cells.length - 1]).includes('100% 100%')
            )
              problems.push('outside edges of the strip are not aligned')
          } else if (plate.matches('.f1-button, .f1-input-frame, .f1-chip, .f1-badge, .f1-preference')) {
            const surface = getComputedStyle(plate, '::before')
            if (
              surface.clipPath !== 'none' ||
              surface.transform !== 'none' ||
              parseFloat(surface.left) ||
              parseFloat(surface.right)
            )
              problems.push('split or inset rectangular surface')
          }
          const bounds = plate.getBoundingClientRect()
          if (bounds.left < frame.left - 1 || bounds.right > frame.right + 1)
            problems.push('plate outside preview')
          if (plate.matches('.f1-scene-index')) {
            const number = plate.querySelector('.f1-scene-number')
            if (number.offsetHeight > parseFloat(style.getPropertyValue('--f1-control-lg')) + 1)
              problems.push('wrapped scene number')
          }
          if (plate.matches('.f1-segment')) {
            const indicator = plate.querySelector('.f1-segment-active')
            const buttons = plate.querySelectorAll('[role="radio"]')
            const inset = parseFloat(style.paddingLeft)
            for (const button of [buttons[buttons.length - 1], buttons[0]]) {
              button.click()
              do {
                await new Promise(requestAnimationFrame)
                const box = indicator.getBoundingClientRect()
                if (Math.min(box.left - bounds.left, bounds.right - box.right) < inset - 0.5) {
                  problems.push('segment crossed the edge of the track')
                  break
                }
              } while (indicator.getAnimations().length)
              const stop = indicator.getBoundingClientRect()
              const cell = button.getBoundingClientRect()
              if (Math.abs(stop.x - cell.x) > 1 || Math.abs(stop.width - cell.width) > 1)
                problems.push('indicator did not settle under its label')
            }
          }
          if (plate.matches('.f1-button')) {
            const mid = bounds.top + bounds.height / 2
            for (const x of [bounds.left + 1, bounds.right - 1]) {
              if (!plate.contains(document.elementFromPoint(x, mid)))
                problems.push('unclickable button edge')
            }
          }
        }
        // Changing only the contour must keep the current input or action
        // mounted. The live shape, link and TSX should always agree.
        const picker = document.querySelector('.preview-shape [role="radiogroup"]')
        const choices = [...picker.querySelectorAll('[role="radio"]')]
        if (choices.length < 2) problems.push('missing shape choices')
        for (const choice of [...choices.slice(1), choices[0]]) {
          choice.click()
          await new Promise(requestAnimationFrame)
          const shape = choice.value
          const source = document.querySelector('.entry-code code').textContent
          if (
            choice.getAttribute('aria-checked') !== 'true' ||
            [...controls].some((el) => !el.isConnected || el.dataset.shape !== shape) ||
            (new URLSearchParams(location.search).get('shape') ?? 'rect') !== shape ||
            !source.includes('shape="' + shape + '"') ||
            decodeURIComponent(link.href.split('utf-8,')[1]) !== source
          )
            problems.push('shape switch out of sync: ' + shape)
        }
        return problems
      })
      if (issues.length) report.problems.push({ path, issues })
      report.count++
    }
  } finally {
    if (width < 700) await page.cdp('Emulation.setTouchEmulationEnabled', { enabled: false })
    await page.cdp('Emulation.clearDeviceMetricsOverride')
  }
  return report
}
