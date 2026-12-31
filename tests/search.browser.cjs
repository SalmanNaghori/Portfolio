const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/homebrew/lib/node_modules/rea-agents/node_modules/playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const http = require('node:http');

function startStaticServer(dir, port) {
  const mimeTypes = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
  const server = http.createServer((req, res) => {
    let reqPath = req.url.split('?')[0];
    if (reqPath === '/') reqPath = '/index.html';
    const filePath = path.join(dir, reqPath);
    fs.readFile(filePath, (err, data) => {
      if (err) { res.writeHead(404); res.end('Not found'); return; }
      res.writeHead(200, { 'Content-Type': mimeTypes[path.extname(filePath).toLowerCase()] || 'application/octet-stream' });
      res.end(data);
    });
  });
  return new Promise((resolve) => server.listen(port, '127.0.0.1', () => resolve(server)));
}

(async () => {
  const port = 4199;
  const external = process.env.PORTFOLIO_URL;
  const server = external ? null : await startStaticServer(path.resolve(__dirname, '..'), port);
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const url = external || `http://127.0.0.1:${port}`;
  const screenshots = path.resolve(__dirname, '../docs/evidence');
  fs.mkdirSync(screenshots, { recursive: true });
  try {
    await page.goto(url);
    const dialog = page.locator('#site-menu');
    const input = page.locator('#menu-search-input');
    const resultTitles = () => page.locator('.search-result-title').allTextContents();
    const open = () => page.getByRole('button', { name: 'Open menu' }).click();
    await open();
    assert.equal(await input.evaluate(el => el === document.activeElement), true);
    await input.fill('trex');
    assert.equal((await resultTitles())[0], 'TREX');
    await page.getByRole('button', { name: 'Projects', exact: true }).click();
    await input.fill('previously fetched');
    assert.deepEqual(await resultTitles(), ['HajiNaji']);
    await input.fill('Flutter offline');
    assert.ok((await resultTitles()).includes('HajiNaji'));
    await input.fill('ObjectBox');
    assert.ok((await resultTitles()).includes('HajiNaji'));
    await page.getByRole('button', { name: 'All', exact: true }).click();
    await page.screenshot({ path: path.join(screenshots, 'search-results-desktop.png') });
    await page.getByRole('button', { name: 'Skills', exact: true }).click();
    assert.ok((await resultTitles()).some(title => /stack|Data/i.test(title)));
    await input.fill('healthcare');
    await page.getByRole('button', { name: 'Projects', exact: true }).click();
    assert.deepEqual(await resultTitles(), ['Hexia']);
    await input.fill('<img src=x onerror=alert(1)>');
    assert.equal(await page.locator('#search-empty').isVisible(), true);
    await page.locator('#search-reset').click();
    await input.fill('hajinaji');
    await Promise.all([
      page.waitForURL('**/projects/hajinaji.html'),
      input.press('Enter')
    ]);
    assert.ok(page.url().endsWith('/projects/hajinaji.html'));
    await page.goto(url);
    await open();
    await page.keyboard.press('Escape');
    assert.equal(await dialog.evaluate(el => el.open), false);
    assert.equal(await page.getByText('Educational eReader').count(), 0);
    assert.equal(await page.getByText('ICE2HOT').count(), 0);
    assert.equal(await page.getByText('Shareclub').count(), 0);
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(url);
      await open();
      await input.fill('flutter');
      const dimensions = await dialog.evaluate(el => ({ scroll: el.scrollWidth, client: el.clientWidth }));
      assert.ok(dimensions.scroll <= dimensions.client + 1, `No horizontal overflow at ${width}px`);
      if (width === 390) await page.screenshot({ path: path.join(screenshots, 'search-results-mobile.png') });
    }
    assert.deepEqual(errors, []);
    console.log('PASS: menu search ranking, remaining projects, empty states, navigation, and mobile overflow.');
  } finally {
    await browser.close();
    server?.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
