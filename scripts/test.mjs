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
async function checkBrowser(engine, url) {
  const browser = await engine.launch()
  try {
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
      const used = new Set(Object.values(walkthroughs).flat())
      for (const id of used) {
        const img = new Image()
        img.src = 'assets/' + id + '.webp'
        await img.decode()
        if (!screens[id] || img.naturalWidth < 400) throw Error('Invalid screenshot ' + id)
      }
      return [...used]
    })
    assert.equal(captured.length, 26)
    const files = new Set()
    const hashes = new Set(['#start', '#main', '#help', ...steps.map(([hash]) => '#' + hash)])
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
    assert.equal(await page.locator('.issue').count(), 14)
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
    await page.click('.mark')
    assert.equal(await page.getAttribute('.mark', 'aria-pressed'), 'true')
    await page.click('.mark')
    assert.equal(await page.getAttribute('.mark', 'aria-pressed'), 'false')
    await page.click('.actions .primary')
    await page.waitForSelector('#site')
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
      [
        'https://github.com/',
        'https://app.netlify.com/signup',
        'https://supabase.com/dashboard/sign-up',
      ],
    )
    await page.click('article [data-action="next"]')
    await page.click('article .shot-bar [data-action="expand"]')
    assert.equal(await page.innerText('dialog .shot-caption strong'), 'Netlify')
    await page.keyboard.press('ArrowRight')
    assert.equal(await page.innerText('dialog .shot-caption strong'), 'Supabase')
    await page.click('dialog .shot-bar [data-action="zoom"]')
    assert.equal(await page.locator('dialog .zoomed').count(), 1)
    await page.keyboard.press('Escape')
    await page.waitForSelector('dialog', { state: 'hidden' })
    assert.equal(await page.innerText('article .shot-caption strong'), 'Supabase')
    await page.setViewportSize({ width: 1280, height: 844 })
    await page.click('aside a[href="#online/4"]')
    await page.waitForSelector('[data-file="check.sql"]')
    assert.match(await page.innerText('article'), /Run without RLS/)
    assert.equal(await page.locator('[data-file]:visible').count(), 1)
    const copySQL = async (file) => {
      const expected = await readFile(file, 'utf8')
      await page.click('[data-file="' + file + '"]')
      await page.waitForFunction((text) => window.copied === text, expected)
    }
    await copySQL('check.sql')
    const choose = async (stage) => page.click('[data-db="' + stage + '"]')
    const next = page.locator('.actions .primary')
    assert.equal(await next.isVisible(), false)
    await choose('results')
    await choose('new')
    await copySQL('setup.sql')
    await choose('missing')
    await choose('results')
    for (const stage of ['used', 'partial', 'wait', 'error']) {
      await choose(stage)
      assert.equal(await page.locator('[data-file]').count(), 0)
      await choose('results')
    }
    await choose('prepared')
    assert.match(await page.innerText('.db-guide'), /never shows a password/)
    await choose('host')
    await choose('unsure')
    assert.equal(await page.locator('[data-file]').count(), 0)
    await choose('host')
    await choose('connected')
    assert.equal(await page.locator('[data-file]').count(), 0)
    assert.equal(await page.getAttribute('.db-guide a', 'href'), '#online/6')
    for (const width of [320, 390, 1280]) {
      await page.setViewportSize({ width, height: 844 })
      await page.goto(url + '?guide=' + width + '#online/4/connection')
      await page.waitForSelector('[data-stage="host"]')
      for (const stage of ['unused', 'replace', 'saved', 'ready']) {
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
        assert.equal(await next.isVisible(), false)
        if (stage === 'saved') await copySQL('recover.sql')
        else assert.equal(await page.locator('[data-file]').count(), 0)
        await choose(stage)
      }
      assert.equal(await next.isVisible(), true)
    }
    await page.goto(url + '#online/4/prepared')
    await page.waitForSelector('[data-stage="prepared"]')
    await choose('saved')
    await choose('ready')
    await next.click()
    await page.waitForSelector('aside a[href="#online/5"][aria-current]')
    await page.click('aside a[href="#online/6"]')
    await page.waitForSelector('#group-site[open]')
    assert.equal(await page.locator('.setting-row').count(), 12)
    await page.locator('#group-site [data-copy]').first().click()
    await page.waitForFunction(() => window.copied === 'APP_MODE')
    await page.click('#group-db summary')
    await page.waitForSelector('#group-db[open]')
    await page.click('#group-secrets summary')
    await page.click('[data-secret]')
    const key = await page.innerText('#generated code')
    assert.match(key, /^[a-f0-9]{64}$/)
    await page.click('[data-secret]')
    assert.ok((await page.innerText('#generated code')) !== key)
    assert.ok(!(await page.evaluate((key) => JSON.stringify(localStorage).includes(key), key)))
    await page.click('aside a[href="#online/8"]')
    await page.fill('#site', 'https://demo:password@shop.example.test')
    await page.click('#inspect')
    assert.match(await page.innerText('#result'), /Remove paths/)
    const image = await page.evaluate(() => {
      const c = document.createElement('canvas')
      c.width = c.height = 192
      return c.toDataURL().split(',')[1]
    })
    await page.route('https://shop.example.test/**', (r) =>
      r.fulfill({ contentType: 'image/png', body: Buffer.from(image, 'base64') }),
    )
    await page.fill('#site', 'https://shop.example.test')
    await page.press('#site', 'Enter')
    await page.waitForSelector('#dest a')
    assert.equal(await page.locator('#dest a').count(), 3)
    await page.click('article a[href="#help"]')
    await page.waitForSelector('#search')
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
