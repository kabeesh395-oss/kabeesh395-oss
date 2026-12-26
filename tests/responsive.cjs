const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    for (const width of [320, 390, 768, 1440]) {
      const page = await browser.newPage({
        viewport: { width, height: 820 },
        javaScriptEnabled: width !== 320,
        reducedMotion: width === 390 ? 'reduce' : 'no-preference',
      });
      await page.route('https://**', route => route.abort());
      await page.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href);
      assert.equal(await page.locator('.project').count(), 6);
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      assert.ok(scrollWidth <= width, 'Overflow at ' + width + 'px: ' + scrollWidth);
      for (const link of await page.locator('.project-link').all()) {
        await link.scrollIntoViewIfNeeded();
        assert.ok(await link.isVisible());
        const href = await link.getAttribute('href');
        assert.ok(await link.getAttribute('aria-label'));
        await page.waitForFunction(target => {
          const anchor = Array.from(document.querySelectorAll('.project-link')).find(el => el.getAttribute('href') === target);
          return anchor && Number(getComputedStyle(anchor.closest('article')).opacity) > 0;
        }, href, { timeout: 3000 });
      }
      console.log('Portfolio verified at ' + width + 'px');
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
