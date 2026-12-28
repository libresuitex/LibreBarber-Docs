import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { readFile } from 'node:fs/promises'
import { chromium, firefox, webkit } from 'playwright'
import { serve } from './server.mjs'

async function checkCLI() {
  let fail = false
  const fixture = createServer((req, res) => {
    if (req.url === '/manifest.webmanifest') return res.end('{"name":"Test shop"}')
    if (req.url === '/app-icon/192') return res.writeHead(200, { 'Content-Type': 'image/png' }).end()
    res.writeHead(fail || !['/health/live', '/health/ready'].includes(req.url) ? 503 : 204).end()
  })
  fixture.listen(0, '127.0.0.1')
  await once(fixture, 'listening')
  const address = 'http://127.0.0.1:' + fixture.address().port
  const run = (url) => promisify(execFile)(process.execPath, ['check.mjs', url])
  try {
    assert.equal((await run(address)).stdout.match(/^PASS/gm).length, 4)
    fail = true
    await assert.rejects(run(address), (e) => e.code === 1 && e.stdout.includes('CHECK Shop database'))
    await assert.rejects(
      run(address + '/?token=private'),
      (e) => e.code === 1 && e.stderr.includes('plain HTTPS'),
    )
  } finally {
    fixture.close()
  }
  console.log('Readiness checker passed success, outage and private link tests')
}
async function walkNewShop(browser, url) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  page.setDefaultTimeout(7000)
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => {} } }),
  )
  await page.route('https://shop.example.test/**', (r) =>
    r.fulfill({
      json: { librebarber: 1, result: 'ready' },
      headers: { 'Access-Control-Allow-Origin': new URL(url).origin },
    }),
  )
  const start = url + '#online/1'
  await page.goto(start)
  const next = async (number) => {
    await page.click('.actions .primary')
    await page.waitForSelector('aside a[aria-current][href="#online/' + number + '"]', {
      state: 'attached',
    })
  }
  assert.match(await page.innerText('article h1'), /Get ready/)
  await next(2)
  assert.equal(
    await page.getAttribute('article ol a', 'href'),
    'https://github.com/libresuitex/librebarber/fork',
  )
  await next(3)
  await page.goto(start)
  await page.getByText(/Resume Step 3/).click()
  await next(4)
  await page.click('[data-db-file="check.sql"]')
  for (const stage of ['results', 'new']) await page.click('[data-db="' + stage + '"]')
  await page.click('[data-db-file="setup.sql"]')
  for (const stage of ['setupResult', 'ready']) await page.click('[data-db="' + stage + '"]')
  await next(5)
  await page.fill('#shop-url', 'https://shop.example.test')
  await next(6)
  assert.doesNotMatch(await page.innerText('article'), /Skip to Step|offline helper|\/install/i)
  for (let i = 0; i < 10; i++) {
    assert.equal(await page.inputValue('#variable-picker'), String(i))
    if (i === 2) {
      await page.fill('#pool-host', 'aws-1-eu-west-2.pooler.supabase.com')
      await page.fill('#pool-user', 'postgres.abcdefghijklmnopqrst')
      await page.click('[data-move="1"]')
    }
    await page.click('[data-move="1"]')
  }
  await page.check('.confirm-step input')
  await next(7)
  await page.click('[data-sign="1"]')
  await page.click('[data-sign="1"]')
  await next(8)
  await page.click('#inspect')
  await page.waitForSelector('#result[data-state="success"]')
  await page.check('.confirm-step input')
  await next(9)
  assert.equal(
    await page.getAttribute('#staff-address', 'href'),
    'https://shop.example.test/staff/login?setup=owner',
  )
  await page.check('.confirm-step input')
  await page.click('.actions .primary')
  assert.match(await page.innerText('article'), /9 of 9 complete/i)
  await page.close()
}

async function checkBrowser(engine, url) {
  const browser = await engine.launch()
  try {
    await walkNewShop(browser, url)
    const page = await browser.newPage()
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('response', (r) => {
      if (r.url().startsWith(url) && r.status() >= 400) errors.push(r.url())
    })
    page.setDefaultTimeout(12000)
    await page.addInitScript(() =>
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: async (s) => {
            window.copied = s
          },
        },
      }),
    )
    await page.goto(url)
    await page.waitForSelector('.path')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.reload()
    await page.waitForSelector('.launch')
    assert.equal(await page.evaluate(() => document.getAnimations().length), 0)
    await page.click('.advanced summary')
    assert.equal(await page.locator('.advanced .path:visible').count(), 3)
    await page.click('.before summary >> nth=0')
    assert.ok(await page.locator('.before details[open] p').isVisible())
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    const steps = await page.evaluate(() =>
      Object.entries(paths).flatMap(([id, p]) => p.steps.map((s, i) => [id + '/' + (i + 1), s.title])),
    )
    assert.equal(steps.length, 33)
    const captured = await page.evaluate(async () => {
      const used = new Set([...Object.values(walkthroughs).flat(), ...Object.keys(screens)])
      for (const id of used) {
        const img = new Image()
        img.src = 'assets/' + id + '.webp'
        await img.decode()
        if (!screens[id] || img.naturalWidth < 400) throw Error('Invalid screenshot ' + id)
      }
      return [...used]
    })
    assert.equal(captured.length, 29)
    const files = new Set()
    const hashes = new Set([
      '#online/4/prepared',
      '#start',
      '#main',
      '#help',
      ...steps.map(([hash]) => '#' + hash),
    ])
    for (const width of [320, 390, 1280]) {
      await page.setViewportSize({ width, height: 844 })
      await page.goto(url + '?screen=' + width)
      for (const [hash, title] of [['start'], ...steps, ['help']]) {
        const info = await page.evaluate(async (hash) => {
          history.replaceState(null, '', '#' + hash)
          render()
          for (const item of document.querySelectorAll('aside nav a')) {
            if (!item.getAttribute('aria-label')?.includes(item.textContent.trim())) {
              throw Error('Step label does not include the visible number and title on ' + hash)
            }
          }
          await Promise.all(Array.from(document.images, (img) => img.decode()))
          await document.fonts.ready
          return {
            width: document.documentElement.scrollWidth,
            title: document.querySelector('article h1')?.textContent,
            hrefs: [...document.links].map((a) => a.getAttribute('href')),
            active: document.querySelector('aside [aria-current]')?.hash,
          }
        }, hash)
        assert.ok(
          info.width <= width + 1,
          engine.name() + ' #' + hash + ' needs ' + info.width + ' at ' + width,
        )
        if (title) {
          assert.equal(info.title, title)
          assert.equal(info.active, '#' + hash)
        }
        if (/^online\/[1-4]$/.test(hash))
          assert.ok(!info.hrefs.some((href) => href.includes('netlify.com')), 'Netlify starts at Step 5')
        for (const href of info.hrefs) {
          if (href.startsWith('#')) assert.ok(hashes.has(href), href)
          else if (!/^https?:/.test(href)) files.add(href)
        }
      }
    }
    for (const path of files) {
      const res = await fetch(url + path)
      assert.ok(res.ok, path)
      assert.deepEqual(Buffer.from(await res.arrayBuffer()), await readFile(path))
    }
    assert.ok(files.has('LibreBarber-Manual.pdf'))
    assert.equal(await page.locator('.issue').count(), 15)
    await page.fill('#search', 'P0001')
    assert.equal(await page.locator('.issue').count(), 1)
    await page.fill('#search', 'RLS')
    assert.match(await page.textContent('#matches'), /Run without RLS/)
    await page.fill('#search', '503')
    assert.ok((await page.locator('.issue').count()) > 0)
    await page.fill('#search', 'zzzunknown')
    assert.match(await page.innerText('#matches'), /No match/)
    await page.click('.brand')
    page.once('dialog', (d) => d.accept())
    await page.click('#reset')
    await page.click('.path[href="#local/1"]')
    for (const [i, label] of [/Windows Installer/, /macOS Installer/, /Linux/].entries()) {
      await page.selectOption('#platform', String(i))
      assert.equal(await page.locator('[data-os]:visible').count(), 1)
      assert.match(await page.innerText('[data-os]:visible'), label)
    }
    await page.click('.mark')
    assert.equal(await page.getAttribute('.mark', 'aria-pressed'), 'true')
    await page.click('.mark')
    assert.equal(await page.getAttribute('.mark', 'aria-pressed'), 'false')
    await page.click('.actions .primary')
    await page.waitForSelector('.demo-test summary')
    await page.locator('[data-copy]').first().click()
    await page.waitForFunction(() => window.copied === 'npm ci')
    await page.reload()
    await page.waitForSelector('progress[value="1"]')
    await page.click('aside .back')
    await page.click('.resume a[href="#local/2"]')
    for (let i = 2; i <= 4; i++) {
      await page.waitForSelector('aside [aria-current][href="#local/' + i + '"]')
      await page.click('.actions .primary')
    }
    await page.waitForSelector('.resume')
    assert.match(await page.innerText('.resume'), /4\/4/)
    await page.setViewportSize({ width: 390, height: 844 })
    await page.click('.launch[href="#online/1"]')
    await page.waitForSelector('article ol a')
    assert.deepEqual(
      await page.locator('article ol a').evaluateAll((links) => links.map((link) => link.href)),
      ['https://github.com/'],
    )
    await page.selectOption('.jump select', '#online/3')
    await page.waitForSelector('aside [href="#online/3"][aria-current]', { state: 'attached' })
    await page.click('article .examples > summary')
    await page.click('article .shot-bar [data-action="expand"]')
    assert.equal(await page.innerText('dialog .shot-caption strong'), 'Supabase')
    await page.keyboard.press('ArrowRight')
    assert.equal(await page.innerText('dialog .shot-caption strong'), 'New Supabase project')
    await page.click('dialog .shot-bar [data-action="zoom"]')
    assert.equal(await page.locator('dialog .zoomed').count(), 1)
    const aligned = async () =>
      page.locator('dialog .annotated').evaluate(async (el) => {
        const image = el.querySelector('img')
        await image.decode()
        const a = image.getBoundingClientRect(),
          b = el.querySelector('.highlight').getBoundingClientRect()
        return ['width', 'height', 'top', 'left'].every((key) => Math.abs(a[key] - b[key]) < 1)
      })
    assert.ok(await aligned())
    await page.click('dialog .shot-bar [data-action="zoom"]')
    assert.ok(await aligned())
    await page.keyboard.press('Escape')
    await page.waitForSelector('dialog', { state: 'hidden' })
    assert.equal(await page.innerText('article .shot-caption strong'), 'New Supabase project')
    await page.setViewportSize({ width: 1280, height: 844 })
    await page.click('aside a[href="#online/4"]')
    const db = page.locator('.db-guide')
    const next = page.locator('.actions .primary')
    const choose = async (stage) => db.locator('[data-db="' + stage + '"]').click()
    const back = async () => db.locator('[data-db-back]').click()
    const safe = async () => {
      assert.equal(await db.locator('[data-db-file]').count(), 0)
      assert.equal(await next.isVisible(), false)
      assert.equal(await page.locator('article a[href*="netlify.com"]').count(), 0)
    }
    const copySQL = async (file) => {
      const expected = await readFile(file, 'utf8')
      await db.locator('[data-db-file="' + file + '"]').click()
      await page.waitForFunction((text) => window.copied === text, expected)
      await db.locator('h2:focus').waitFor()
      assert.match(await db.innerText('h2'), /copied/)
      const editor = db.locator('ol a')
      assert.equal(
        await editor.getAttribute('href'),
        'https://supabase.com/dashboard/project/_/sql/new?skip=true',
      )
      assert.equal(await editor.getAttribute('target'), '_blank')
      await db.locator('summary').first().click()
      assert.match(await db.innerText('.db-tabs'), /Untitled query/)
      await db.getByText('Did a warning appear?', { exact: true }).click()
      assert.match(await db.innerText('ol'), /Run without RLS/)
      await db.getByText('Where is Run?', { exact: true }).click()
      assert.equal(await db.locator('.highlight').count(), 1)
      await safe()
    }
    await copySQL('check.sql')
    await choose('results')
    await choose('new')
    await copySQL('setup.sql')
    await choose('setupResult')
    assert.equal(await db.locator('th').count(), 2)
    await choose('missing')
    await choose('results')
    for (const stage of ['used', 'partial', 'wait']) {
      await choose(stage)
      await safe()
      await back()
    }
    await choose('other')
    await choose('error')
    await safe()
    await choose('prepared')
    assert.match(await db.innerText('p >> nth=0'), /never shows a password/)
    assert.equal(await db.locator('th').count(), 1)
    await choose('host')
    await choose('unsure')
    await safe()
    await back()
    await choose('connected')
    await safe()
    assert.equal(await db.locator('a').getAttribute('href'), '#online/6')
    for (const width of [320, 390, 1280]) {
      await page.setViewportSize({ width, height: 844 })
      await page.goto(url + '?guide=' + width + '#online/4/connection')
      await page.waitForSelector('[data-stage="host"]')
      assert.match(await db.innerText(), /Netlify starts in Step 5/)
      await safe()
      await choose('unused')
      await safe()
      await choose('unsure')
      await safe()
      await back()
      await choose('replace')
      await copySQL('recover.sql')
      await choose('replaceResult')
      assert.match(await db.innerText('td >> nth=0'), /PASSWORD REPLACED/)
      await safe()
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
      await choose('ready')
      assert.equal(await next.isVisible(), true)
      assert.match(await next.innerText(), /Step 5 · Connect Netlify/)
    }
    await page.goto(url + '#other/3/connection')
    await page.waitForSelector('[data-stage="host"]')
    assert.doesNotMatch(await db.innerText(), /Netlify/)
    await choose('connected')
    assert.equal(await db.locator('a').getAttribute('href'), '#other/4')
    await page.goto(url + '#online/4')
    await page.route('**/check.sql', (route) => route.abort(), { times: 1 })
    await db.locator('[data-db-file]').click()
    await db.getByText(/Could not load/).waitFor()
    await page.evaluate(() => {
      navigator.clipboard.writeText = async () => {
        throw Error('Blocked')
      }
    })
    await db.locator('[data-db-file]').click()
    assert.equal(await db.locator('textarea').inputValue(), await readFile('check.sql', 'utf8'))
    await choose('checkRun')
    await choose('results')
    await choose('prepared')
    await back()
    await back()
    await choose('prepared')
    await page.goto(url + '?direct#online/4/prepared')
    await page.waitForSelector('[data-stage="prepared"]')
    await safe()
    await choose('ready')
    await next.click()
    await page.waitForSelector('aside a[href="#online/5"][aria-current]')
    assert.equal(await page.locator('article a[href="https://app.netlify.com/start"]').count(), 1)
    assert.equal(await page.locator('article a[href="https://app.netlify.com/signup"]').count(), 1)
    const homepage = 'https://shop.example.test'
    await page.fill('#shop-url', 'https://deploy-preview-1--shop.netlify.app')
    assert.equal(await page.getAttribute('#shop-url', 'aria-invalid'), 'true')
    await page.fill('#shop-url', 'https://shop.netlify.app/')
    await next.click()
    await page.waitForSelector('[data-netlify="configuration/env"]')
    assert.equal(
      await page.getAttribute('[data-netlify="configuration/env"]', 'href'),
      'https://app.netlify.com/projects/shop/configuration/env',
    )
    await page.selectOption('#variable-picker', '1')
    await page.fill('#shop-url', homepage + '/')
    assert.ok(await page.isHidden('[data-netlify="configuration/env"]'))
    await page.selectOption('#variable-picker', '0')
    const setting = page.locator('.variable:visible')
    const advance = () => page.click('[data-move="1"]')
    const pick = (index) => page.selectOption('#variable-picker', String(index))
    const copied = async (control, value) => {
      await control.click()
      await page.waitForFunction((s) => window.copied === s, value)
    }
    await page.waitForSelector('#variable-picker')
    assert.equal(await page.locator('.setting-row').count(), 10)
    assert.equal(await setting.count(), 1)
    assert.equal(await next.isVisible(), false)
    await copied(setting.locator('[data-copy]').first(), 'APP_MODE')
    await copied(setting.locator('[data-copy]').last(), 'production')
    await advance()
    await copied(setting.locator('[data-copy]').first(), 'APP_ORIGIN')
    await copied(setting.locator('[data-copy]').last(), homepage)
    await advance()
    const host = 'aws-1-eu-west-2.pooler.supabase.com'
    const ref = 'abcdefghijklmnopqrst'
    assert.match(await setting.innerText(), /Transaction pooler/)
    const pool = page.locator('#pool-output')
    await page.fill('#pool-host', host)
    assert.equal(await pool.isVisible(), false)
    await page.fill('#pool-user', 'postgres.' + ref)
    assert.ok(await pool.isHidden())
    await advance()
    assert.ok(await page.isHidden('#pool-input'))
    assert.equal(await pool.isVisible(), true)
    assert.match(await pool.innerText(), /Add a single variable/)
    const instructions = await pool.innerText()
    assert.match(instructions, /Different value for each deploy context/)
    assert.match(instructions, /Contains secret values|Production/)
    assert.doesNotMatch(instructions, /:PASSWORD@|postgresql:|Copy template/)
    await copied(pool.locator('button').first(), 'SUPABASE_POOLER_HOST')
    await copied(page.locator('.pool-value button'), host)
    await advance()
    await copied(page.locator('#project-address button'), 'https://' + ref + '.supabase.co')
    await page.click('[data-move="-1"]')
    await page.click('[data-edit-host]')
    await page.fill('#pool-host', host + '.example.org')
    assert.equal(await pool.isVisible(), false)
    assert.equal(await page.textContent('#pool-url'), '')
    assert.equal(await page.textContent('#project-address'), '')
    await page.fill('#pool-host', host)
    await page.fill('#pool-user', 'postgresql://postgres.invalid')
    assert.equal(await pool.isVisible(), false)
    await page.evaluate(() => (location.hash = 'online/6/connection'))
    await page.waitForSelector('#pool-host')
    await page.waitForFunction(() => document.querySelector('#pool-host').value === '')
    for (const width of [320, 390, 1280]) {
      await page.setViewportSize({ width, height: 844 })
      await page.fill('#pool-host', host)
      await page.fill('#pool-user', 'postgres.' + ref)
      await advance()
      assert.equal(await pool.isVisible(), true)
      await page.click('[data-edit-host]')
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
    }
    await pick(4)
    await copied(setting.locator('[data-copy]').first(), 'APP_DATABASE_PASSWORD')
    assert.match(await setting.innerText(), /app_password/)
    assert.equal(await setting.locator('input').count(), 0)
    await page.evaluate(() => (location.hash = 'online/6/supabase'))
    await page.waitForSelector('[data-current="5"]')
    const names = [
      'SUPABASE_ANON_KEY',
      'SUPABASE_SERVICE_ROLE_KEY',
      'SESSION_SECRET',
      'MAINTENANCE_JOB_SECRET',
      'OWNER_SETUP_CODE',
    ]
    const generated = []
    for (const [i, name] of names.entries()) {
      assert.equal(await setting.count(), 1)
      await copied(setting.locator('button[data-copy]').first(), name)
      if (i < 2) assert.match(await setting.innerText(), [/sb_publishable_/, /sb_secret_/][i])
      else {
        if (i === 4) assert.match(await setting.innerText(), /password manager/)
        const button = setting.locator('[data-secret]')
        await button.click()
        await page.waitForFunction(() => /^[a-f0-9]{64}$/.test(window.copied))
        const key = await page.evaluate(() => window.copied)
        generated.push(key)
        assert.ok(!(await page.evaluate((key) => document.body.innerText.includes(key), key)))
        await copied(button, key)
      }
      await advance()
    }
    assert.equal(new Set(generated).size, 3)
    const storage = await page.evaluate(() => JSON.stringify(localStorage))
    for (const value of [...generated, ref, homepage]) assert.ok(!storage.includes(value))
    assert.equal(await next.isVisible(), false)
    assert.equal(await page.isVisible('#missing-vars'), true)
    await page.click('[data-resume]')
    assert.equal(await page.inputValue('#variable-picker'), '3')
    await advance()
    await advance()
    await pick(10)
    assert.equal(await page.isVisible('#missing-vars'), false)
    await page.check('.confirm-step input')
    assert.equal(await next.isVisible(), true)
    await next.click()
    await page.waitForSelector('.sign-tasks .variable:visible')
    assert.ok(await next.isHidden())
    assert.equal(
      await page.getAttribute('.sign-tasks a', 'href'),
      'https://supabase.com/dashboard/project/' + ref + '/auth/url-configuration',
    )
    assert.equal(await page.inputValue('#shop-url'), homepage)
    const addresses = page.locator('[data-needs-address] [data-copy]')
    const forward = () => page.click('[data-sign="1"]')
    await copied(addresses.first(), homepage)
    await forward()
    assert.equal(await page.locator('.sign-tasks .variable:visible').count(), 1)
    await copied(addresses.nth(1), homepage + '/account')
    await copied(addresses.nth(2), homepage + '/staff/login')
    await page.fill('#shop-url', 'https://password@site.example/')
    assert.equal(await addresses.first().isVisible(), false)
    await page.fill('#shop-url', homepage + '/')
    await forward()
    await forward()
    assert.ok(await next.isVisible())
    await page.click('[data-sign="-1"]')
    assert.ok(await next.isHidden())
    await forward()
    assert.match(await page.innerText('.sign-tasks'), /Leave the email templates unchanged/)
    assert.equal(await page.locator('[data-file]:visible').count(), 0)
    await page.click('#customer-mail > summary')
    for (const file of ['templates/confirm.txt', 'templates/reset.txt']) {
      await copied(page.locator('[data-file="' + file + '"]'), await readFile(file, 'utf8'))
    }
    await page.click('aside a[href="#online/9"]')
    assert.equal(
      await page.getAttribute('#staff-address', 'href'),
      homepage + '/staff/login?setup=owner',
    )
    assert.doesNotMatch(await page.innerText('article'), /SQL|UID/)
    assert.ok(await next.isHidden())
    await page.check('.confirm-step input')
    assert.ok(await next.isVisible())
    assert.match(await page.innerText('article'), /Owner setup code/)
    await page.fill('#shop-url', 'https://app.netlify.com')
    assert.ok(await next.isHidden())
    assert.equal(await page.getAttribute('#staff-address', 'href'), null)
    await page.fill('#shop-url', homepage)
    await page.click('aside a[href="#online/8"]')
    await page.waitForSelector('#site')
    assert.equal(await page.inputValue('#site'), homepage)
    assert.ok(await next.isHidden())
    assert.ok(await page.isHidden('.check'))
    assert.ok(await page.isHidden('#test-steps'))
    await page.fill('#site', 'https://demo:password@shop.example.test')
    await page.click('#inspect')
    assert.match(await page.innerText('#result'), /Remove paths/)
    let result = 'ready'
    await page.route('https://shop.example.test/**', (r) => {
      const request = r.request()
      assert.equal(request.method(), 'GET')
      assert.equal(request.url(), homepage + '/health/setup?site=' + encodeURIComponent(homepage))
      assert.ok(!request.headers().cookie)
      return r.fulfill({
        json: { librebarber: 1, result },
        headers: { 'Access-Control-Allow-Origin': new URL(url).origin },
      })
    })
    await page.route('https://offline.example.test/**', (r) => r.abort())
    await page.fill('#site', 'https://offline.example.test')
    await page.click('#inspect')
    await page.click('#dest button')
    assert.match(await page.innerText('#test-steps'), /Confirm email address/)
    await page.fill('#site', homepage)
    for (const [state, repair] of [
      ['mode', 'site'],
      ['database', 'connection'],
      ['settings', 'supabase'],
      ['origin', 'address'],
    ]) {
      result = state
      await page.click('#inspect')
      await page.waitForSelector('#dest a')
      assert.equal(await page.getAttribute('#dest a', 'href'), '#online/6/' + repair)
      assert.ok(await page.isHidden('#test-steps'))
      assert.equal(await page.getAttribute('#result', 'data-state'), 'warning')
    }
    assert.equal(await page.innerText('#origin-value code'), homepage)
    await page.click('#origin-value button')
    await page.waitForFunction(() => window.copied === 'https://shop.example.test')
    result = 'ready'
    await page.press('#site', 'Enter')
    await page.waitForSelector('#test-steps')
    assert.equal(await page.getAttribute('#dest a', 'href'), homepage + '/account')
    assert.equal(await page.getAttribute('#result', 'data-state'), 'success')
    assert.ok(await next.isHidden())
    await page.check('.confirm-step input')
    assert.ok(await next.isVisible())
    await page.fill('#site', 'https://shop.example.test/account')
    assert.equal(await page.isVisible('#origin-value'), false)
    assert.ok(await next.isHidden())
    assert.ok(await page.isHidden('.check'))
    await page.click('article a[href="#help"]')
    await page.waitForSelector('#search')
    await page.goto(url + '?fresh#online/6/secrets')
    await page.waitForSelector('[data-current="7"]')
    await pick(1)
    assert.equal(await page.inputValue('#shop-url'), '')
    await pick(2)
    assert.ok(await page.isDisabled('[data-move="1"]'))
    await page.click('.connection summary')
    await page.click('[data-keep-connection]')
    await advance()
    assert.equal(await page.inputValue('#variable-picker'), '5')
    await pick(8)
    await page.reload()
    await page.waitForSelector('[data-current="8"]')
    await page.setViewportSize({ width: 390, height: 844 })
    await page.selectOption('.jump select', '#online/3')
    await page.waitForSelector('article a[href="https://supabase.com/dashboard/sign-up"]')
    assert.ok(await page.locator('aside nav').isHidden())
    await page.setViewportSize({ width: 1280, height: 844 })
    await page.addInitScript(() =>
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw Error('Blocked')
        },
      }),
    )
    await page.goto(url + '?blocked#online/9')
    await page.waitForSelector('.progress')
    assert.match(await page.innerText('.progress'), /Session only/)
    assert.equal(await page.getAttribute('.actions .primary', 'href'), '#online/1')
    assert.deepEqual(errors, [])
    console.log(
      engine.name(),
      steps.length,
      'steps at 3 widths, downloads, progress, privacy, help and site check passed',
    )
  } finally {
    await browser.close()
  }
}
await checkCLI()
const server = await serve()
try {
  for (const engine of (process.env.BROWSERS || 'chromium').split(',')) {
    await checkBrowser({ chromium, firefox, webkit }[engine], server.url)
  }
} finally {
  server.close()
}
