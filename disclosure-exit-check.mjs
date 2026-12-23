import assert from 'node:assert/strict';

/** Exercise a real keyboard exit from a non-modal navigation disclosure. */
export async function assertDisclosureExit(page, { toggle, inside, outside, key = 'Tab' }) {
  if (!['Tab', 'Shift+Tab'].includes(key)) throw new RangeError('Use Tab or Shift+Tab');
  await toggle.focus();
  await page.keyboard.press('Enter');
  assert.equal(await toggle.getAttribute('aria-expanded'), 'true', 'Enter must open the disclosure');
  await inside.focus();
  assert.ok(await inside.evaluate(node => node === node.ownerDocument.activeElement), 'Start link must be focused');
  await page.keyboard.press(key);
  assert.ok(await outside.evaluate(node => node === node.ownerDocument.activeElement), 'Focus must move to the expected outside target');
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false', 'Disclosure remains expanded after keyboard exit');
}
