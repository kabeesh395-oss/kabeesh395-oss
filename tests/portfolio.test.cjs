const { test } = require('node:test');
const assert = require('node:assert/strict');
const html = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'index.html'), 'utf8');

test('identity and canonical URL match structured metadata', () => {
  const person = JSON.parse(html.match(/application\/ld\+json">([^<]+)/)[1]);
  assert.equal(person.name, 'Kabeesh.N');
  assert.ok(html.includes('rel="canonical" href="' + person.url + '"'));
  assert.ok(html.includes('<strong>Kabeesh.N</strong>'));
});

test('all six project links have accessible names', () => {
  const links = html.match(/<a class="project-link"[^>]+>/g);
  assert.equal(links.length, 6);
  for (const project of ['career', 'STUDY-MATE', 'BENXAUTOMATION', 'AutoClip', 'Personal-ai-', 'AI-COMPETITION-SCOUT']) {
    assert.ok(links.some(link => link.includes('aria-label=') && link.includes('/kabeesh395-oss/' + project + '"')));
  }
});

test('sections stay visible without the observer', () => {
  assert.doesNotMatch(html, /\.reveal\s*\{[^}]*opacity:\s*0[;}]/);
  assert.ok(html.includes('prefers-reduced-motion:reduce'));
});
