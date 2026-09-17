// Run with Playwright installed: node tests/smoke.cjs
// Optional: BROWSER_CHANNEL=msedge, SCREENSHOT_DIR=/path/to/review
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const root = path.resolve(__dirname, '..');

(async () => {
  const server = http.createServer((req, res) => {
    const name = req.url.split('?')[0] === '/' ? 'index.html' : req.url.split('?')[0].slice(1);
    if (!['index.html', 'beta.html', 'app.css', 'app.js'].includes(name)) { res.writeHead(404).end(); return; }
    res.setHeader('Content-Type', name.endsWith('.css') ? 'text/css' : name.endsWith('.js') ? 'text/javascript' : 'text/html');
    res.end(fs.readFileSync(path.join(root, name)));
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch({ headless: true, ...(process.env.BROWSER_CHANNEL ? { channel: process.env.BROWSER_CHANNEL } : {}) });
  const url = `http://127.0.0.1:${server.address().port}`;
  let combinations = 0;
  try {
    for (const file of ['index.html', 'beta.html']) {
      const context = await browser.newContext({ viewport: { width: 1440, height: 1100 } });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(`${url}/${file}`);
      assert.equal(await page.locator('h1').textContent(), 'Buat struk, tanpa ribet.');
      const categories = await page.locator('.tab-btn').evaluateAll(buttons => buttons.map(button => button.dataset.category));
      const maxTemplate = file === 'beta.html' ? 13 : 12;
      for (const category of categories) {
        // Click the nested icon to catch the old event.target tab-selection bug.
        await page.locator(`[data-category="${category}"] svg`).click();
        assert.equal(await page.locator('.tab-btn.active').getAttribute('data-category'), category);
        for (let i = 1; i <= maxTemplate; i++) {
          await page.locator('#templateSelect').selectOption(`tpl-${i}`);
          assert.equal(await page.locator('#receipt').getAttribute('class'), `tpl-${i}`);
          assert.ok((await page.locator('#uiGrandTotal').textContent()).startsWith(category === 'singtrade' ? '$ ' : 'Rp '));
          assert.ok(await page.locator('#receipt').isVisible());
          combinations++;
        }
      }
      await page.locator('[data-category="stationary"]').click();
      await page.locator('#templateSelect').selectOption('tpl-1');
      await page.locator('#statName').fill('Toko yang disimpan');
      await page.locator('.item-row .name').first().fill('Barang asli');
      const previousCart = await page.locator('.item-row .name').evaluateAll(inputs => inputs.map(input => input.value));
      const previousDate = await page.locator('#transactionDate').inputValue();
      await page.locator('#megaFeature').click();
      assert.equal(await page.locator('#uiGrandTotal').textContent(), 'Rp 315.000');
      assert.equal(await page.locator('#statName').inputValue(), 'MEGA PLASTIK');
      assert.match(await page.locator('#megaReceipt').textContent(), /01000191\/MM\/MP\/05\/2026/);
      assert.equal(await page.locator('#receipt > .not-tpl12').isVisible(), false);
      assert.equal(await page.locator('#megaReceipt').isVisible(), true);
      assert.match(await page.locator('#megaReceipt').textContent(), /9\.167 =55\.000/);
      if (file === 'beta.html') {
        assert.match(await page.evaluate(() => localStorage.getItem('posnew_cart_stationary')), /Barang asli/);
      }

      // Logo, free text, and editable totals must work in the new layout.
      await page.locator('#logoInput').setInputFiles({ name: 'logo.svg', mimeType: 'image/svg+xml', buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="20"><rect width="40" height="20" fill="black"/></svg>') });
      await page.locator('#megaLogo img').waitFor({state:'visible'});
      await page.locator('.item-row .qty').first().fill('2');
      assert.equal(await page.locator('#uiGrandTotal').textContent(), 'Rp 575.000');
      await page.locator('.item-row .qty').first().fill('1');
      await page.locator('#footerMessage').fill('Catatan <b>teks biasa</b>');
      assert.equal(await page.locator('.mega-footer b').count(), 0);
      assert.equal(await page.locator('.mega-footer').textContent(), 'Catatan <b>teks biasa</b>');
      await page.locator('#footerMessage').fill('NB: Barang yg sudah dibeli tidak dapat\n    ditukar/dikembalikan.\n    Mohon periksa kembali barang anda\n    sebelum meninggalkan counter kami.');
      await page.locator('#logoInput').setInputFiles([]);
      await page.locator('#megaLogo img').waitFor({state:'detached'});

      // Print only the receipt, retaining its physical width and hiding all application chrome.
      await page.emulateMedia({ media: 'print' });
      assert.equal(await page.locator('.editor-panel').isVisible(), false);
      assert.equal(await page.locator('.app-sidebar').isVisible(), false);
      assert.equal(await page.locator('.preview-bottom').isVisible(), false);
      assert.equal(await page.locator('#megaReceipt').isVisible(), true);
      const printWidth = await page.locator('#receipt').evaluate(node => node.getBoundingClientRect().width);
      assert.ok(Math.abs(printWidth - 58 * 96 / 25.4) < 1);
      await page.emulateMedia({ media: 'screen' });
      await page.evaluate(() => { window.print = () => { window.printWasCalled = true; }; });
      await page.locator('.btn-print').click();
      assert.equal(await page.evaluate(() => window.printWasCalled), true);

      for (const width of [1440, 1024, 768, 390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${file} overflow at ${width}`);
        if (process.env.SCREENSHOT_DIR && [1440, 390].includes(width)) {
          fs.mkdirSync(process.env.SCREENSHOT_DIR, { recursive: true });
          await page.screenshot({ path: path.join(process.env.SCREENSHOT_DIR, `${file}-${width}.png`), fullPage: true });
        }
      }
      await page.setViewportSize({ width: 1440, height: 1100 });
      await page.locator('#templateSelect').selectOption('tpl-2');
      assert.equal(await page.locator('#statName').inputValue(), 'Toko yang disimpan');
      assert.deepEqual(await page.locator('.item-row .name').evaluateAll(inputs => inputs.map(input => input.value)), previousCart);
      assert.equal(await page.locator('#transactionDate').inputValue(), previousDate);
      await page.locator('.item-row .name').first().fill('<img src=x onerror="window.injected=true">');
      assert.equal(await page.locator('#prevItems img').count(), 0);
      assert.equal(await page.evaluate(() => window.injected), undefined);

      // Add/delete and live calculation work with the reorganized controls.
      const count = await page.locator('.item-row').count();
      await page.getByRole('button', { name: 'Tambah', exact: true }).click();
      assert.equal(await page.locator('.item-row').count(), count + 1);
      await page.locator('.item-row').last().locator('.name').fill('Uji harga');
      await page.locator('.item-row').last().locator('.qty').fill('3');
      await page.locator('.item-row').last().locator('.price').fill('12000');
      assert.equal(await page.locator('.item-row').last().locator('.item-total').inputValue(), 'Rp 36.000');
      await page.locator('.item-row').last().getByRole('button').click();
      assert.equal(await page.locator('.item-row').count(), count);
      await page.getByText('Pengaturan cetak', { exact: true }).click();
      await page.locator('#inputMarginLeft').fill('2');
      await page.locator('#inputPadding').fill('1');
      await page.locator('#inputFontSize').fill('12');
      assert.equal(await page.locator('#receipt').evaluate(node => node.style.marginLeft), '2mm');
      assert.equal(await page.locator('#receipt').evaluate(node => node.style.fontSize), '12px');

      if (file === 'beta.html') {
        await page.locator('#fontSelect').selectOption('Arial, sans-serif');
        assert.equal(await page.locator('#receipt').evaluate(node => node.style.fontFamily), 'Arial, sans-serif');
        await page.locator('#customReceiptNo').fill('TEST-2026');
        assert.equal(await page.locator('#prevReceiptNoGen').textContent(), 'TEST-2026');
        await page.getByTitle('Acak No. Struk Baru').click();
        assert.notEqual(await page.locator('#customReceiptNo').inputValue(), 'TEST-2026');
        const cashier = await page.locator('.cashierNameField').first().textContent();
        await page.getByTitle('Ganti Nama Kasir Acak').click();
        assert.notEqual(await page.locator('.cashierNameField').first().textContent(), cashier);
        const beforeShuffle = (await page.locator('.item-row .name').evaluateAll(inputs => inputs.map(input => input.value))).sort();
        await page.getByRole('button', { name: 'Acak', exact: true }).click();
        assert.deepEqual((await page.locator('.item-row .name').evaluateAll(inputs => inputs.map(input => input.value))).sort(), beforeShuffle);
        await page.reload();
        await page.locator('[data-category="stationary"]').click();
        assert.deepEqual((await page.locator('.item-row .name').evaluateAll(inputs => inputs.map(input => input.value))).sort(), beforeShuffle);
      }
      // Clearing the cart gives a usable empty state and a zero total.
      while (await page.locator('.item-row').count()) await page.locator('.item-row').last().getByRole('button').click();
      assert.equal(await page.locator('#emptyCart').isVisible(), true);
      assert.equal(await page.locator('#uiGrandTotal').textContent(), 'Rp 0');
      assert.deepEqual(errors, [], `${file} has no JavaScript errors`);
      console.log(`PASS ${file}: templates, Mega Plastik, editing, layout, print${file === 'beta.html' ? ', storage and beta controls' : ''}`);
      await context.close();
    }
    console.log(`PASS ${combinations} existing category/template combinations`);
  } finally {
    await browser.close();
    server.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });

