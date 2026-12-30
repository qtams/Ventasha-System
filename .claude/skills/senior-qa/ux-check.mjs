/**
 * UI/UX check of the built portals in a real Chrome, with a fake API, so no login and no real data.
 *   node ux-check.mjs <dist> <super|partner|admin|teacher|student> <width> [picturesDir]
 * `super` is the admin portal, `partner` the admin portal's pages of one partner, the rest the school
 * portal. Under 1024 wide it acts as a touch phone. Prints what is wrong on each page, or "ok".
 */
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import http from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const [, , dist, kind, wide, pictures] = process.argv
const width = Number(wide)
const phone = width < 1024
const height = phone ? 760 : 800
const sleep = (ms) => new Promise((done) => setTimeout(done, ms))
const CHROME = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'

const PAGES = {
  super: ['', 'partners/', 'grade-levels/', 'little-builders/', 'microbit/', 'digital-signal/', 'digital-signal/#module-01', 'digital-signal/#module-02/32', 'digital-signal/#module-03/14', 'digital-signal/#module-04/54', 'digital-signal/#module-07/31', 'digital-signal/#module-10/26', 'digital-signal/#module-12/48', 'digital-signal/#module-15/45', 'analog-signal/', 'analog-signal/#module-03/6', 'analog-signal/#module-06/24', 'analog-signal/#module-08/30', 'analog-signal/#module-11/20', 'modules/access/'].map((page) => `/admin/${page}`),
  partner: [
    ...['overview', 'admins', 'teachers', 'students', 'modules'].map((page) => `/admin/partners/${page}/?id=1`),
    '/admin/partners/teacher/?id=1&teacher=1',
  ],
  admin: ['/school/', '/school/teachers/', '/school/students/'],
  teacher: ['/school/', '/school/little-builders/', '/school/students/'],
  student: ['/school/', '/school/little-builders/'],
}[kind]

// The fake data: long names, a missing logo, every contract state, people turned off.
const grades = ['Kinder', 'Grade 1', 'Grade 2'].map((name, at) => ({
  id: at + 1, name, stage: at ? 'Elementary' : 'Preschool', position: at + 1, teachers_count: 2,
}))
const LOGO = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 9"><circle cx="4.5" cy="4.5" r="4.5" fill="green"/></svg>')}`
const partners = ['active', 'ending', 'inactive', null, null, 'active', null, null, 'active'].map((status, at) => ({
  id: at + 1, name: at % 2 ? 'Saint Example Academy of the Far North and South' : 'General Example College',
  type: 'School', location: 'Example City', logo_url: at % 3 ? LOGO : null, status,
  contract_starts_on: status ? '2026-01-01' : null, contract_years: status ? 1 : null,
  contract_ends_on: { active: '2099-01-01', ending: new Date(Date.now() + 2e9).toISOString().slice(0, 10), inactive: '2026-02-01' }[status] ?? null,
}))
const people = Array.from({ length: 12 }, (_, at) => ({
  id: at + 1, partner_id: 1, first_name: 'Maria Cristina', middle_name: null, last_name: `Villanueva-Santos ${at}`,
  username: `mvilla${at}`, email: `maria.villanueva${at}@example.test`, position: 'Principal', birthday: '1990-01-01',
  employee_id: `E-00${at}`, student_id: `S-00${at}`, is_active: at !== 3, must_change_password: at % 2 === 0,
  grade_levels: grades, grade_level: grades[0], grade_level_id: 1, created_at: '2026-12-20T00:00:00Z',
}))
const module = { id: 1, slug: 'little-builders', name: 'Little Builders', description: 'Build guides.', grade_levels: grades, partners_count: 3 }
const access = (partner) => ({
  id: partner.id, partner_id: partner.id, module_id: 1, module, partner, grade_levels: grades.slice(0, 2),
  follows_contract: true, starts_on: null, ends_on: null, assigner: { id: 1, name: 'Admin' },
  audience: { grades: Object.fromEntries(grades.map((grade) => [grade.id, { teachers: 1, students: 9 }])), teachers: 2, students: 18, teachers_outside: 1, students_outside: 3 },
})
const count = { total: 12, active: 11 }
const summary = {
  admins: count, teachers: count, students: count, modules: [access(partners[0])],
  grades: grades.map((grade) => ({ ...grade, teachers: 2, students: 10 })),
  recent: people.slice(0, 5).map((person) => ({ ...person, kind: 'teacher' })),
}
const answer = (path) => {
  if (path === '/api/me') return { id: 1, name: 'SPRYtech Admin', role: 'super_admin' }
  if (path === '/api/school/me')
    return { ...people[0], kind, partner: partners[0], must_change_password: false, grade_levels: kind === 'admin' ? [] : grades.slice(0, kind === 'student' ? 1 : 3), modules: kind === 'admin' ? [] : [module] }
  if (path === '/api/school/home')
    return kind === 'admin' ? { summary } : kind === 'student' ? { modules: [module] }
      : { modules: [access(partners[0])], students: 30, grades: summary.grades, recent: people.slice(0, 5).map((person) => ({ ...person, grade_level: 'Kinder' })) }
  if (path === '/api/partners') return partners
  if (path === '/api/build-models/grades') return { 'little-builders': ['Kinder', 'Grade 1'], microbit: ['Grade 10'] }
  if (path === '/api/modules') return [module]
  if (path === '/api/grade-levels') return grades
  if (/modules\/\d+\/partners$/.test(path)) return partners.slice(0, 3).map(access)
  if (/\/modules$/.test(path)) return [access(partners[0])]
  if (/\/summary$/.test(path)) return summary
  if (/\/school\/build-models$/.test(path)) return ['dog', 'rooster', 'cobra'].map((slug, at) => ({ slug, name: null, position: at, grades: grades.slice(0, 1).map((grade) => grade.name), hidden: false }))
  if (/\/(admins|teachers|students)$/.test(path)) return people
  return []
}

// In the page: what can be seen without opening anything.
const LOOK = `(() => {
  const out = [], W = innerWidth
  const seen = (e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !e.closest('[inert],.sr-only') }
  const name = (e) => (e.getAttribute('aria-label') || e.innerText || e.placeholder || e.name || e.tagName).trim().replace(/\\s+/g, ' ').slice(0, 45)
  if (document.documentElement.scrollWidth > W) out.push('page scrolls sideways: ' + document.documentElement.scrollWidth + ' > ' + W)
  for (const e of document.querySelectorAll('button,a[href],input,select,textarea')) {
    if (!seen(e) || e.closest('[aria-hidden=true]')) continue
    const r = (e.matches('[type=checkbox],[type=radio]') ? e.closest('label') ?? e : e).getBoundingClientRect()
    if (!(e.innerText || e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') || e.labels?.length || e.title || e.querySelector('img[alt]:not([alt=""])'))) out.push('no name for screen readers: ' + e.outerHTML.slice(0, 90))
    // A link in text may be as low as 24px; one with a stretched ::after covers its whole card.
    const least = e.matches('a') ? 24 : 36
    if (${phone} && !e.closest('p') && getComputedStyle(e, '::after').position !== 'absolute' && (r.height < least || r.width < least)) out.push('small to tap, ' + Math.round(r.width) + 'x' + Math.round(r.height) + ': ' + name(e))
    if (${phone} && e.matches('input:not([type=checkbox],[type=radio],[type=file]),select,textarea') && parseFloat(getComputedStyle(e).fontSize) < 16) out.push('iPhone zooms in on focus (text under 16px): ' + name(e))
  }
  for (const e of document.querySelectorAll('nav.fixed .truncate')) if (e.scrollWidth > e.clientWidth) out.push('tab name cut off: ' + e.textContent)
  const pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  const rgb = (c) => { pen.clearRect(0, 0, 1, 1); pen.fillStyle = c; pen.fillRect(0, 0, 1, 1); return [...pen.getImageData(0, 0, 1, 1).data] }
  const light = (c) => { const [r, g, b] = c.map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
  for (const e of document.querySelectorAll('body *')) {
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) || !seen(e) || e.closest('svg,script,style,[disabled]')) continue
    let back = null
    for (let p = e; p && !back; p = p.parentElement) { const s = getComputedStyle(p), c = rgb(s.backgroundColor); back = s.backgroundImage !== 'none' || (c[3] > 5 && c[3] < 250) ? 'unknown' : c[3] ? c : null }
    if (!back || back === 'unknown') continue
    const s = getComputedStyle(e), a = light(rgb(s.color)), b = light(back), size = parseFloat(s.fontSize)
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
    if (ratio < (size >= 24 || (size >= 18.6 && s.fontWeight >= 700) ? 3 : 4.5)) out.push('low contrast ' + ratio.toFixed(2) + ': ' + name(e))
  }
  return [...new Set(out)]
})()`

// In the page: helpers for what opens over the page.
const TOOLS = `(() => {
  window.qa = {
    triggers() {
      const kinds = new Set()
      return (this.list = [...document.querySelectorAll('[aria-haspopup],[popovertarget],[role=combobox],[aria-expanded]')].filter((e) => {
        const r = e.getBoundingClientRect(), key = e.className + e.getAttribute('aria-haspopup')
        if (r.width < 2 || !e.checkVisibility() || e.closest('aside,[inert]') || kinds.has(key)) return false
        return kinds.add(key)
      })).map((e) => (e.getAttribute('aria-label') || e.innerText || e.tagName).trim().replace(/\\s+/g, ' ').slice(0, 45))
    },
    find(at) { this.list[at].scrollIntoView({ block: 'center', behavior: 'instant' }) },
    open(at) {
      const e = this.list[at]
      this.before = new Set(document.querySelectorAll('*'))
      e.click()
    },
    panel() {
      const big = (e) => { const r = e.getBoundingClientRect(); return r.width > 80 && r.height > 40 && e.checkVisibility() }
      const p = [...document.querySelectorAll('dialog[open] > div:last-child, :popover-open, [role=menu], [role=listbox], section.fixed')].find(big)
        ?? [...document.querySelectorAll('body *')].find((e) => !this.before.has(e) && /absolute|fixed/.test(getComputedStyle(e).position) && big(e))
      return (this.shown = p ?? null) !== null
    },
    /** Points beside the panel, on things of the page that it lies over: hovering them may raise them. */
    beside() {
      const p = this.shown.getBoundingClientRect(), out = []
      for (const e of document.querySelectorAll('main li, main a, main button')) {
        const r = e.getBoundingClientRect()
        if (r.right < p.left || r.left > p.right || r.bottom < p.top || r.top > p.bottom || this.shown.contains(e)) continue
        for (const [x, y] of [[r.left + 8, r.top + r.height / 2], [r.right - 8, r.top + r.height / 2], [r.left + r.width / 2, r.bottom - 8]])
          if ((x < p.left - 2 || x > p.right + 2 || y > p.bottom + 2) && x > 0 && x < innerWidth && y > 0 && y < innerHeight && e.contains(document.elementFromPoint(x, y))) { out.push([x, y]); break }
      }
      return out.slice(0, 4)
    },
    covered(box = this.shown) {
      const r = box.getBoundingClientRect(), by = new Set()
      for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6; j++) {
        const x = r.left + 10 + ((r.width - 20) * i) / 6, y = r.top + 10 + ((r.height - 20) * j) / 6
        if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue
        const top = document.elementFromPoint(x, y)
        // The phone tab bar stays over the account page on purpose.
        if (top && !box.contains(top) && !top.closest('nav.fixed')) by.add((top.innerText || top.tagName).trim().replace(/\\s+/g, ' ').slice(0, 40))
      }
      return [...by]
    },
    outside() { const r = this.shown.getBoundingClientRect(); return r.left < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 },
    /** Scrolls so a card lies half under the header; gives a point on the part still in sight. */
    under() {
      const bar = document.querySelector('header.sticky'), card = document.querySelector('main ul > li')
      if (!bar?.checkVisibility() || !card) return null
      const edge = bar.getBoundingClientRect().bottom
      scrollTo({ top: scrollY + card.getBoundingClientRect().top - edge + 45, behavior: 'instant' })
      const r = card.getBoundingClientRect()
      return r.top < edge ? [r.left + 60, edge + 12] : null
    },
  }
})()`

const server = http.createServer((ask, reply) => {
  let file = join(dist, new URL(ask.url, 'http://x').pathname)
  if (/[\\/]$/.test(file)) file += 'index.html'
  if (!existsSync(file)) return reply.writeHead(404).end()
  const type = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png' }
  reply.writeHead(200, { 'Content-Type': type[file.split('.').pop()] ?? 'application/octet-stream' })
  reply.end(readFileSync(file))
}).listen(0)
const profile = mkdtempSync(join(tmpdir(), 'ux-check-'))
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' })
// Windows lets go of the files of Chrome a little later, so try a few times.
const stop = (code) => {
  chrome.kill()
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }) } catch { /* left in the temp folder */ }
  server.close()
  process.exit(code)
}
setTimeout(() => { console.log('STOPPED: took over 100 seconds'); stop(1) }, 100_000)

const portFile = join(profile, 'DevToolsActivePort')
while (!existsSync(portFile) || !readFileSync(portFile, 'utf8').includes('\n')) await sleep(100)
const [port] = readFileSync(portFile, 'utf8').split('\n')
const tab = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((one) => one.type === 'page')
const socket = new WebSocket(tab.webSocketDebuggerUrl)
await new Promise((done) => (socket.onopen = done))
let last = 0
let errors = []
const waiting = new Map()
const send = (method, params = {}) => new Promise((done) => { waiting.set(++last, done); socket.send(JSON.stringify({ id: last, method, params })) })
socket.onmessage = ({ data }) => {
  const { id, method, params, result } = JSON.parse(data)
  if (id) return waiting.get(id)?.(result)
  if (method === 'Runtime.exceptionThrown') errors.push(`page error: ${params.exceptionDetails.exception?.description?.split('\n')[0]}`)
  if (method !== 'Fetch.requestPaused') return
  const { pathname } = new URL(params.request.url)
  // Reads only: a write would mean the check pressed something it should not.
  if (params.request.method !== 'GET') errors.push(`the page tried to write: ${params.request.method} ${pathname}`)
  send('Fetch.fulfillRequest', { requestId: params.requestId, responseCode: 200, responseHeaders: [{ name: 'Content-Type', value: 'application/json' }], body: Buffer.from(JSON.stringify(answer(pathname))).toString('base64') })
}
const run = async (expression) => {
  const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, returnByValue: true })
  if (exceptionDetails) throw new Error(exceptionDetails.exception?.description)
  return result.value
}
/** Waits up to a second for the page to say yes. */
const until = async (expression) => {
  for (let tries = 0; tries < 10; tries++) {
    if (await run(expression)) return true
    await sleep(100)
  }
  return false
}
const mouse = async ([x, y]) => { await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); await sleep(60) }
const picture = async (name) => pictures && writeFileSync(join(pictures, `${kind}-${width}-${name}.png`), Buffer.from((await send('Page.captureScreenshot')).data, 'base64'))

await send('Page.enable')
await send('Runtime.enable')
await send('Fetch.enable', { patterns: [{ urlPattern: '*/api/*' }] })
await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: phone })
if (phone) await send('Emulation.setTouchEmulationEnabled', { enabled: true })
// The loader plays once per visit: skip it, so the pages open at once.
await send('Page.addScriptToEvaluateOnNewDocument', { source: "sessionStorage.setItem('portalOpened', '1')" })

let wrong = 0
console.log(`== ${kind}, ${width} wide`)
for (const page of PAGES) {
  errors = []
  const found = []
  await mouse([1, 1])
  await send('Page.navigate', { url: `http://localhost:${server.address().port}${page}` })
  await sleep(700)
  for (let tries = 0; tries < 40 && (await run("!document.querySelector('main') || !!document.querySelector('main [role=status]')")); tries++) await sleep(150)
  await sleep(700)
  const slug = page.replace(/\W+/g, '-').replace(/^-|-$/g, '')
  await picture(slug)
  found.push(...(await run(LOOK)))
  await run(TOOLS)
  const names = await run('qa.triggers()')
  for (const [at, name] of names.entries()) {
    // Some menus close on scroll, so the scroll comes first.
    await run(`qa.find(${at})`)
    await sleep(150)
    // Twice at most: on a busy page a late scroll event may close a menu that has just opened.
    let opened = false
    for (let tries = 0; tries < 2 && !opened; tries++) {
      await run(`qa.open(${at})`)
      await sleep(420)
      opened = await until('qa.panel()')
    }
    if (!opened) { found.push(`nothing opened: ${name}`); continue }
    if (await run('qa.outside()')) found.push(`opens past the edge of the screen: ${name}`)
    const spots = phone ? [] : await run('qa.beside()')
    const by = new Set(await run('qa.covered()'))
    for (const spot of spots) { await mouse(spot); for (const one of await run('qa.covered()')) by.add(one) }
    if (by.size) { found.push(`"${name}" is covered by: ${[...by].join(' / ')}`); await picture(`${slug}-covered-${at}`) }
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
    if (!(await until('!(qa.shown.isConnected && qa.shown.checkVisibility())'))) { found.push(`Escape does not close: ${name}`); await run(`qa.list[${at}].click()`); await sleep(300) }
    await mouse([1, 1])
  }
  const spot = phone ? null : await run('qa.under()')
  if (spot) {
    await mouse(spot)
    const by = await run("qa.covered(document.querySelector('header.sticky'))")
    if (by.length) { found.push(`the header is covered while scrolling by: ${by.join(' / ')}`); await picture(`${slug}-header`) }
  }
  found.push(...errors)
  wrong += found.length
  // The first three of a kind; the rest as a number.
  const kinds = {}
  for (const one of found) (kinds[one.split(/[:,]/)[0]] ??= []).push(one)
  const lines = Object.values(kinds).flatMap((all) => (all.length > 4 ? [...all.slice(0, 3), `... and ${all.length - 3} more like it`] : all))
  console.log(`${page}  (${names.length} menus opened)${found.length ? '' : '  ok'}${lines.map((one) => `\n    ${one}`).join('')}`)
}
stop(wrong ? 1 : 0)
