# Disclosure Exit Check

A small Playwright assertion for **non-modal** navigation disclosures that are
expected to close when keyboard focus leaves. It checks both the exposed
`aria-expanded` state and the destination of the actual Tab keystroke, so a
handler that closes the menu but steals focus back to the toggle still fails.
Unlike a modal test, focus is expected to leave.

```js
import { assertDisclosureExit } from './disclosure-exit-check.mjs';

await assertDisclosureExit(page, {
  toggle: page.getByRole('button', { name: 'Menu' }),
  inside: page.getByRole('link', { name: 'Team' }),
  outside: page.getByRole('link', { name: 'Next' }),
});
```

Start on a closed disclosure at its mobile viewport. Pick the last or first
focusable link and the expected outside target. Set `key: 'Shift+Tab'` in a
separate run for backward navigation. Call this only for designs that should
close on keyboard exit. It does not check screen-reader output, whether a
closed panel is visually hidden, or general WCAG compliance.

Run fixtures in an environment with Playwright installed:
`node --test disclosure-exit-check.test.mjs`. Optionally set
`DISCLOSURE_BROWSER=msedge` to use installed Edge.

Motivating case: [Mini PyCon Jakarta #8](https://github.com/pyconid/mini-pycon-jkt/issues/8).
Tests exercise original local HTML fixtures in the browser, not the upstream site.
