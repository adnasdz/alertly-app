const { test } = require('node:test');
const assert = require('node:assert/strict');
const { renderWelcome, renderPasswordReset } = require('../src/services/emailTemplates');

test('emails share one layout and show the right values', () => {
  const reset = renderPasswordReset({ name: 'Lejla', code: '012345', minutes: 15 });
  assert.match(reset, /Hi Lejla/);
  assert.match(reset, /012345/);
  assert.match(reset, /15 minutes/);
  for (const html of [reset, renderWelcome({ name: 'Lejla' })]) assert.match(html, /The Alertly Team/);
});

test('a name cannot add HTML to an email', () => {
  const html = renderWelcome({ name: '<script>alert(1)</script>' });
  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /&lt;script&gt;/);
});
