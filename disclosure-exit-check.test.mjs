import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { assertDisclosureExit } from './disclosure-exit-check.mjs';
let browser;
before(async () => { browser = await chromium.launch({ channel: process.env.DISCLOSURE_BROWSER || undefined }); });
after(async () => { await browser?.close(); });

async function fixture(mode, testBody) {
  const page = await browser.newPage({ viewport: {width:390,height:700} });
  try {
    await page.setContent(`<a href="#before" id="before">Previous</a>
      <nav id="nav" hidden><a href="#news" id="news">News</a><a href="#team" id="team">Team</a></nav>
      <a href="#next" id="next">Next</a>
      <button aria-controls="nav" aria-expanded="false" id="toggle">Menu</button>
      <script>
        const mode = ${JSON.stringify(mode)};
        const nav = document.querySelector('#nav'), button = document.querySelector('#toggle');
        function show(visible) {
          nav.hidden = !visible;
          button.setAttribute('aria-expanded', String(visible));
        }
        button.addEventListener('click', () => show(nav.hidden));
        document.addEventListener('keydown', e => { if (e.key === 'Escape') show(false); });
        document.addEventListener('click', e => { if (!button.contains(e.target) && !nav.contains(e.target)) show(false); });
        if (mode !== 'broken') document.addEventListener('focusin', e => {
          if (!nav.contains(e.target) && !button.contains(e.target) && !nav.hidden) {
            show(false);
            if (mode === 'steal') button.focus();
          }
        });
      </script>`);
    await testBody(page, page.locator('#toggle'));
  } finally { await page.close(); }
}
test('outside click and Escape support do not prove Tab closes the menu', () =>
  fixture('broken', (page, toggle) => assert.rejects(
    assertDisclosureExit(page, {toggle, inside:page.locator('#team'), outside:page.locator('#next')}),
    /remains expanded/)));
test('Tab closes without moving focus back to the toggle', () =>
  fixture('fixed', (page, toggle) => assertDisclosureExit(page, {toggle, inside:page.locator('#team'), outside:page.locator('#next')})));
test('Shift+Tab closes and preserves backward focus', () =>
  fixture('fixed', (page, toggle) => assertDisclosureExit(page, {toggle, inside:page.locator('#news'), outside:page.locator('#before'), key:'Shift+Tab'})));
test('closing while stealing focus fails', () =>
  fixture('steal', (page, toggle) => assert.rejects(assertDisclosureExit(page, {toggle, inside:page.locator('#team'), outside:page.locator('#next')}), /expected outside target/)));
test('Tab between links inside the disclosure keeps it open', () =>
  fixture('fixed', async (page, toggle) => {
    await toggle.press('Enter');
    await page.locator('#news').focus();
    await page.keyboard.press('Tab');
    assert.equal(await page.locator('#team').evaluate(node=>node===node.ownerDocument.activeElement), true);
    assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
  }));
