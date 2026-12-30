/**
 * Tries the whole system the way the resort uses it: phone camera, desk scanner, Pusher, activity log.
 *   node live-check.mjs <temp folder>
 * Own database and servers; see SKILL.md. Prints ok or FAIL per check, exit code 1 when one fails.
 */
import { execFileSync, execSync, spawn } from 'node:child_process'
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../..')
const temp = resolve(process.argv[2] ?? '')
if (!process.argv[2]) throw new Error('Give a temp folder')
mkdirSync(temp, { recursive: true })
process.chdir(temp)
if (!existsSync('package.json')) writeFileSync('package.json', '{"private":true}')
if (!existsSync('node_modules/playwright-core')) execSync('npm i playwright-core', { stdio: 'ignore' })
const { chromium } = await import(pathToFileURL(createRequire(join(temp, 'x.js')).resolve('playwright-core')).href).then((m) => m.default ?? m)

const SITE = 'http://localhost:5199'
const sleep = (ms) => new Promise((done) => setTimeout(done, ms))
let failed = 0
const check = (name, good, more = '') => {
  if (!good) failed++
  console.log(good ? 'ok  ' : 'FAIL', name, more)
}

// ---------- servers ----------
const db = join(temp, 'ventasha-qa.sqlite')
rmSync(db, { force: true })
writeFileSync(db, '')
const env = { ...process.env, DB_CONNECTION: 'sqlite', DB_DATABASE: db, SANCTUM_STATEFUL_DOMAINS: 'localhost:5199', LOG_CHANNEL: 'stderr' }
execFileSync('php', ['artisan', 'migrate', '--force'], { cwd: join(root, 'backend'), env, stdio: 'ignore' })
const seeded = execFileSync('php', [join(here, 'seed.php')], { env }).toString()
const { password, codes } = JSON.parse(seeded)
const running = []
process.on('exit', () => running.forEach((p) => p.kill())) // also after a crash
const php = (port, more = {}) => {
  const p = spawn('php', ['-S', `127.0.0.1:${port}`, '../vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php'], { cwd: join(root, 'backend/public'), env: { ...env, ...more }, stdio: ['ignore', 'ignore', 'pipe'] })
  p.log = ''
  p.stderr.on('data', (d) => { p.log += d })
  running.push(p)
  return p
}
const main = php(8124)
php(8125) // a second gate on the same database, for scans at the same moment
php(8126, { PUSHER_APP_CLUSTER: 'nowhere-qa' }) // Pusher can't be reached
const { createServer } = await import(pathToFileURL(createRequire(join(root, 'frontend/package.json')).resolve('vite')).href)
process.chdir(join(root, 'frontend'))
const proxy = { '/api': 'http://127.0.0.1:8124', '/sanctum': 'http://127.0.0.1:8124' }
const vite = await createServer({ root: join(root, 'frontend'), mode: 'tunnel', logLevel: 'error', cacheDir: join(temp, 'vite'), server: { port: 5199, strictPort: true, proxy, fs: { allow: [root, temp] } } })
await vite.listen()
process.chdir(temp)

// ---------- a film of a wristband barcode, for the phone camera ----------
function film(code, file) {
  const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011']
  const PARITY = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL']
  const flip = (s) => s.replace(/./g, (c) => 1 - c)
  const d = [...code].map(Number)
  const left = d.slice(1, 7).map((n, i) => (PARITY[d[0]][i] === 'L' ? L[n] : [...flip(L[n])].reverse().join(''))).join('')
  const bars = `101${left}01010${d.slice(7).map((n) => flip(L[n])).join('')}101`
  const [W, H, M] = [1280, 960, 3]
  const y = Buffer.alloc(W * H, 225)
  const x0 = (W - bars.length * M) / 2
  for (let row = 420; row < 540; row++) for (let i = 0; i < bars.length * M; i++) if (bars[Math.floor(i / M)] === '1') y[row * W + Math.round(x0) + i] = 25
  const frame = Buffer.concat([Buffer.from('FRAME\n'), y, Buffer.alloc((W * H) / 2, 128)])
  writeFileSync(file, Buffer.concat([Buffer.from(`YUV4MPEG2 W${W} H${H} F10:1 Ip A1:1 C420jpeg\n`), frame, frame]))
}
film(codes[0], join(temp, 'camera.y4m'))

// ---------- helpers ----------
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-video-capture=${join(temp, 'camera.y4m')}`] })
const errors = []
async function person(username, width = 1280, height = 900) {
  const context = await browser.newContext({ viewport: { width, height }, permissions: ['camera'] })
  const headers = async () => {
    const token = (await context.cookies()).find((c) => c.name === 'XSRF-TOKEN')?.value ?? ''
    return { Accept: 'application/json', Referer: `${SITE}/`, Origin: SITE, 'X-XSRF-TOKEN': decodeURIComponent(token) }
  }
  const call = async (method, path, data) => {
    const r = await context.request.fetch(`${SITE}/api${path}`, { method, data, headers: await headers() })
    return { status: r.status(), body: await r.json().catch(() => null) }
  }
  await context.request.get(`${SITE}/sanctum/csrf-cookie`)
  if (username) {
    const r = await call('POST', '/login', { username, password })
    if (r.status !== 200) throw new Error(`${username} can't sign in: ${r.status}`)
  }
  // Straight to one of the PHP servers, past the proxy.
  const direct = async (port, path, data) => {
    const cookie = (await context.cookies()).map((c) => `${c.name}=${c.value}`).join('; ')
    const r = await fetch(`http://127.0.0.1:${port}/api${path}`, { method: 'POST', headers: { ...(await headers()), Cookie: cookie, 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    await r.arrayBuffer()
    return r.status
  }
  const open = async (path) => {
    const page = await context.newPage()
    page.setDefaultTimeout(12000)
    page.on('pageerror', (e) => errors.push(`${path}: ${e.message}`))
    page.pusher = []
    page.on('websocket', (s) => s.url().includes('pusher') && s.on('framereceived', (f) => page.pusher.push(String(f.payload))))
    await page.goto(SITE + path)
    return page
  }
  return { context, call, direct, open }
}
const until = async (test, ms = 8000) => {
  for (const end = Date.now() + ms; Date.now() < end; await sleep(50)) if (await test()) return true
  return false
}
const scans = (page) => page.locator('section[aria-label="Live scans"] li')
const inside = (page) => page.locator('section[aria-label="Guests today"] p.text-5xl').innerText()

// ---------- checks ----------
async function run() {
  const [admin, gate1, gate2, stranger] = await Promise.all([person('admin'), person('gate1', 390, 844), person('gate2'), person(null)])
  const board = await admin.open('/')
  check('dashboard joins the live channel', await until(() => board.pusher.some((m) => m.includes('subscription_succeeded'))))

  // Phone camera, watched live on another screen.
  const phone = await gate1.open('/check-in')
  await phone.getByText('Let in', { exact: true }).waitFor()
  let start = Date.now()
  await phone.screenshot({ path: 'phone-let-in.png' })
  check('phone camera reads the barcode and lets the guest in', true)
  check('dashboard shows the scan live', await until(async () => (await scans(board).count()) === 1), `${Date.now() - start} ms later`)
  await sleep(4500)
  check('the wristband still in view is not scanned again', (await phone.getByRole('alert').count()) === 0 && (await admin.call('GET', '/audit-logs?group=scans')).body.total === 1)
  await phone.goto('about:blank')

  // Desk scanner: types the code and Enter.
  const desk = await gate2.open('/check-in')
  const scan = async (code) => { await desk.locator('#scan').fill(code); await desk.keyboard.press('Enter') }
  await scan(codes[1])
  await desk.locator('.swal2-popup').getByText('Let in').waitFor()
  await scan(codes[1])
  await desk.locator('.swal2-popup').getByText('Already scanned').waitFor()
  await desk.screenshot({ path: 'desk-already.png' })
  await scan('4006381333931')
  await desk.locator('.swal2-popup').getByText('Does not exist').waitFor()
  check('desk scanner: let in, already scanned, does not exist', true)
  await desk.locator('#scan').press('Enter')
  await desk.getByRole('button', { name: 'Leaving' }).click()
  await scan(codes[1])
  await desk.locator('.swal2-popup').getByText('Checked out').waitFor()
  check('leaving takes one off the live count', await until(async () => (await inside(board)) === '1'))

  // Two gates, one wristband, at the same moment.
  const same = await Promise.all(Array.from({ length: 10 }, (_, i) => (i % 2 ? gate1 : gate2).direct(i % 2 ? 8124 : 8125, '/guests/enter', { code: codes[2] })))
  check('same wristband at two gates at once: one gets in', same.filter((s) => s === 201).length === 1 && same.filter((s) => s === 409).length === 9, same.join(' '))
  const many = await Promise.all(codes.slice(3, 13).map((code, i) => gate1.direct(i % 2 ? 8124 : 8125, '/guests/enter', { code })))
  check('ten guests at two gates at once: all get in', many.every((s) => s === 201), many.join(' '))
  check('dashboard keeps up', await until(async () => (await inside(board)) === '12'), await inside(board))

  // The answer gets lost on the way back, and the guest is scanned again.
  const entering = await gate2.open('/check-in')
  let lost = 0
  await entering.route('**/api/guests/enter', async (route) => {
    if (lost++) return route.continue()
    await route.fetch()
    await route.abort()
  })
  await entering.locator('#scan').fill(codes[13])
  await entering.keyboard.press('Enter')
  await entering.locator('.swal2-popup').getByText('Not checked').waitFor()
  await entering.locator('#scan').fill(codes[13])
  await entering.keyboard.press('Enter')
  await until(async () => /Let in|Already scanned/.test(await entering.locator('.swal2-popup').innerText().catch(() => '')))
  const answer = await entering.locator('.swal2-popup').innerText()
  check('answer lost by bad Wi-Fi: scanning again lets the paid guest in', answer.includes('Let in'), answer.replace(/\s+/g, ' ').slice(0, 80))
  check('and is charged once', (await admin.call('GET', '/tickets?search=' + codes[13])).body.tickets[0].state === 'inside')
  check('another gate still refuses that wristband', (await gate1.call('POST', '/guests/enter', { code: codes[13] })).status === 409)

  // Pusher down.
  start = Date.now()
  const noPusher = await gate1.direct(8126, '/guests/enter', { code: codes[14] })
  check('Pusher unreachable: scanning still works', noPusher === 201 && Date.now() - start < 6000, `${Date.now() - start} ms`)

  // Money and people add up.
  const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila' }).format(new Date())
  const guests = (await admin.call('GET', '/guests/today')).body
  const money = (await admin.call('GET', `/revenue?from=${day}&to=${day}`)).body
  check('revenue = guests × price', guests.entered === 15 && money.total === 15 * 25000 && money.sales === 15, `${guests.entered} guests, ${money.total / 100} pesos`)

  // Live messages and who may listen.
  const sent = board.pusher.filter((m) => m.includes('"changed"'))
  check('live messages carry no data', sent.length > 0 && sent.every((m) => JSON.parse(m).data === '[]'), `${sent.length} messages`)
  const join1 = { channel_name: 'private-resort', socket_id: '1.1' }
  check('a stranger may not listen', (await stranger.call('POST', '/broadcasting/auth', join1)).status === 401)

  // Access.
  const closed = await Promise.all(['/audit-logs', '/users', '/revenue', '/sales', '/tickets', '/products'].map((p) => gate1.call('GET', p)))
  check('staff are kept out of admin data', closed.every((r) => r.status === 403), closed.map((r) => r.status).join(' '))
  const users = (await admin.call('GET', '/users')).body
  const g2 = users.find((u) => u.username === 'gate2')
  await admin.call('PUT', `/users/${g2.id}`, { ...g2, status: 'inactive' })
  check('a deactivated account can not scan or listen', (await gate2.call('POST', '/guests/enter', { code: codes[15] })).status === 401 && (await gate2.call('POST', '/broadcasting/auth', join1)).status === 401)

  // Activity log.
  const logs = (await admin.call('GET', '/audit-logs?group=scans')).body
  const who = (code) => admin.call('GET', '/audit-logs?search=' + code).then((r) => r.body.logs)
  const second = await who(codes[1])
  check('log: who scanned, refused ones too', second.map((l) => l.action).join() === 'scan.leave,scan.enter.refused,scan.enter' && second.every((l) => l.user_name === 'Gate Two'))
  check('log: people in the filter', logs.people.length === 3)
  await admin.call('DELETE', `/users/${g2.id}`)
  check('log: the name stays after the account is deleted', (await who(codes[1]))[0].user_name === 'Gate Two')
  const page = await admin.open('/activity')
  await page.getByText('Gate Two').first().waitFor()
  await sleep(1200)
  await page.screenshot({ path: 'activity.png' })
  await page.getByRole('button', { name: 'Refused', exact: true }).click()
  check('activity page filters', await until(async () => (await page.locator('ul li').getByText('Let in', { exact: true }).count()) === 0 && (await page.getByText('Refused entry').count()) > 0))

  await page.getByRole('button', { name: /^Clear these/ }).click()
  await page.locator('.swal2-confirm').waitFor()
  await sleep(500)
  await page.screenshot({ path: 'clear-log.png' })
  await page.locator('.swal2-confirm').click()
  await page.getByText('Nothing matches this.').waitFor()
  await page.getByRole('button', { name: 'All', exact: true }).click()
  await page.getByText('Cleared the activity log').waitFor()
  await page.getByRole('button', { name: /^Delete the line Gate One/ }).first().click()
  await page.locator('.swal2-confirm').click()
  check('admin clears the refused scans and deletes a line, both are logged', await until(async () => (await page.getByText('Deleted an activity line').count()) === 1) && (await admin.call('GET', '/audit-logs?group=scans')).body.total > 0)

  // An admin takes back a check-in.
  const before = Number(await inside(board))
  await board.getByRole('button', { name: /^Delete the check-in/ }).first().click()
  await board.screenshot({ path: 'delete-check-in.png' })
  await board.getByRole('button', { name: 'Delete check-in', exact: true }).click()
  check('admin deletes a check-in: count and revenue follow', await until(async () => Number(await inside(board)) === before - 1) && (await admin.call('GET', `/revenue?from=${day}&to=${day}`)).body.sales === 14)

  // Every page at every width.
  const wide = []
  await Promise.all([320, 390, 768, 1280].map(async (width) => {
    const tab = await admin.context.newPage()
    tab.on('pageerror', (e) => errors.push(`${width}: ${e.message}`))
    await tab.setViewportSize({ width, height: 844 })
    for (const path of ['/', '/check-in', '/users', '/barcode', '/barcode?tab=printed', '/revenue', '/activity', '/profile', '/profile/edit']) {
      await tab.goto(SITE + path)
      await tab.waitForLoadState('networkidle').catch(() => {})
      await tab.waitForTimeout(300)
      const over = await tab.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      if (over > 0) wide.push(`${path} at ${width}: ${over}px`)
      if (width === 390) await tab.screenshot({ path: `390${path.replace(/\W+/g, '-')}.png` })
    }
  }))
  check('no page scrolls sideways', !wide.length, wide.join(', '))
  check('no errors on the pages', !errors.length, errors.join(' | '))
  const crashes = main.log.match(/\.ERROR: [^\n]{0,200}/g) ?? []
  check('no server errors', !crashes.length, crashes[0])
}

const late = setTimeout(() => { console.log('FAIL took longer than 100 seconds'); process.exit(1) }, 100_000)
try {
  await run()
} catch (e) {
  failed++
  console.log('FAIL stopped early:', e.message.slice(0, 500))
}
clearTimeout(late)
await browser.close()
await vite.close()
console.log(failed ? `${failed} failed` : 'All passed')
process.exit(failed ? 1 : 0)
