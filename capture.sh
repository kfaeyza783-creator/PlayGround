#!/usr/bin/env bash
set -Eeuo pipefail

CAPTURE_URL="${CAPTURE_URL:?Set CAPTURE_URL to the exact preview URL}"
CAPTURE_DIR="${CAPTURE_DIR:?Set CAPTURE_DIR to the evidence directory}"
RUNTIME_DIR="${RUNTIME_DIR:-/home/runner/work/_temp/omgithub-runtime}"
export CAPTURE_URL CAPTURE_DIR RUNTIME_DIR

[[ "$CAPTURE_URL" == http://* || "$CAPTURE_URL" == https://* ]] || { echo 'CAPTURE_URL must be an HTTP(S) URL.' >&2; exit 1; }
[[ -f "$RUNTIME_DIR/scripts/wip-screenshots.cjs" ]] || { echo "Missing capture runtime helper: $RUNTIME_DIR/scripts/wip-screenshots.cjs" >&2; exit 1; }
/usr/bin/time -p mkdir -p -- "$CAPTURE_DIR"

/usr/bin/time -p node --input-type=module <<'NODE'
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const started = Date.now()
const logTime = label => console.log(`${label}: ${(Date.now() - started) / 1000}s`)
const runtime = join(process.env.HOME, '.local/share/omgithub-playwright')
const require = createRequire(join(runtime, 'package.json'))
const { chromium } = require('playwright')
const captureHooks = require(join(process.env.RUNTIME_DIR, 'scripts/wip-screenshots.cjs'))
captureHooks.instrument({ chromium })
const config = JSON.parse(readFileSync(join(runtime, process.platform === 'darwin' ? 'metal.json' : 'linux.json'), 'utf8'))
if (process.platform === 'linux') process.env.DISPLAY ||= ':' + readFileSync(join(runtime, 'display'), 'utf8').trim()
const url = new URL(process.env.CAPTURE_URL)
const output = process.env.CAPTURE_DIR
const transient = error => Object.assign(error, { exitCode: 75 })
let browser
let exitCode = 0

try {
  browser = await chromium.launch({ ...config.browser.launchOptions, timeout: 30000 }).catch(transient)
  logTime('Browser launch')
  for (const [name, width, height] of [['desktop', 1280, 800], ['mobile', 390, 844]]) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 }).catch(transient)
    page.setDefaultTimeout(30000)
    const defects = []
    page.on('pageerror', error => defects.push(`JavaScript error: ${error.message}`))
    page.on('response', response => {
      try {
        if (response.status() >= 400 && new URL(response.url()).origin === url.origin) defects.push(`HTTP ${response.status()}: ${response.url()}`)
      } catch {}
    })
    let response
    try {
      response = await page.goto(url.href, { waitUntil: 'load', timeout: 45000 })
    } catch (error) {
      throw transient(error)
    }
    if (!response) throw transient(new Error(`No response loading ${url.origin}`))
    if (response.status() >= 500 || response.status() === 408 || response.status() === 429) {
      throw transient(new Error(`Temporary preview response HTTP ${response.status()}`))
    }
    if (!response.ok()) throw new Error(`Preview returned HTTP ${response.status()}`)
    logTime(`${name} navigation`)

    const readySelector = process.env.CAPTURE_READY_SELECTOR || 'body'
    try {
      await page.locator(readySelector).waitFor({ state: 'visible', timeout: 30000 })
      await page.waitForFunction(() => document.fonts.status === 'loaded', { timeout: 15000 })
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    } catch (error) {
      if (error.name === 'TimeoutError' || !browser.isConnected()) throw transient(error)
      throw error
    }
    const rendered = await page.evaluate(() => {
      const body = document.body
      const content = (body?.innerText || '').trim()
      const visual = body?.querySelector('canvas, img, svg, video, iframe, [role="application"]')
      return Boolean(body && (content || visual) && body.getBoundingClientRect().width > 0 && body.getBoundingClientRect().height > 0)
    })
    if (!rendered) throw new Error(`No visible rendered content at ${name} viewport`)
    if (defects.length) throw new Error(`${name} page defects: ${defects.join('; ')}`)

    const path = join(output, `final-${name}.png`)
    try {
      await page.screenshot({ path, fullPage: false, animations: 'disabled', timeout: 30000 })
    } catch (error) {
      if (error.name === 'TimeoutError' || !browser.isConnected()) throw transient(error)
      throw error
    }
    logTime(`${name} screenshot`)
    await page.close()
  }
} catch (error) {
  console.error(error)
  exitCode = error.exitCode || 1
} finally {
  try { await browser?.close() } catch (error) {
    console.error(`Browser cleanup failed: ${error.message}`)
    exitCode ||= 75
  }
}
process.exitCode = exitCode
NODE
