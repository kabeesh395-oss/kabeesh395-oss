const { test } = require('node:test');
const assert = require('node:assert/strict');
const html = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'index.html'), 'utf8');

test('identity and canonical URL match structured metadata', () => {
  const profile = JSON.parse(html.match(/application\/ld\+json">([^<]+)/)[1]);
  assert.equal(profile['@type'], 'ProfilePage');
  const person = profile.mainEntity;
  assert.equal(person['@type'], 'Person');
  assert.equal(person.name, 'Kabeesh N');
  assert.ok(html.includes('rel="canonical" href="' + person.url + '"'));
  assert.ok(html.includes('<h1>Kabeesh<br><span>N.</span></h1>'));
});

test('all six project links have accessible names', () => {
  const links = html.match(/<a class="project-link"[^>]+>/g);
  assert.equal(links.length, 6);
  for (const project of ['career', 'STUDY-MATE', 'BENXAUTOMATION', 'AutoClip', 'Brandflow', 'AI-COMPETITION-SCOUT']) {
    assert.ok(links.some(link => link.includes('aria-label=') && link.includes('/kabeesh395-oss/' + project + '"')));
  }
});

test('sections stay visible without the observer', () => {
  assert.doesNotMatch(html, /\.reveal\s*\{[^}]*opacity:\s*0[;}]/);
  assert.ok(html.includes('prefers-reduced-motion:reduce'));
});

test('social card and favicon point to the checked-in assets', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  assert.ok(html.includes('rel="icon" type="image/png" sizes="512x512" href="favicon.png"'));
  assert.ok(html.includes('property="og:image" content="https://kabeesh395-oss.github.io/kabeesh395-oss/share-card.png"'));
  for (const [name, width, height] of [['favicon.png',512,512], ['share-card.png',1200,630]]) {
    const png = fs.readFileSync(path.join(__dirname, '..', name));
    assert.equal(png.subarray(0,8).toString('hex'), '89504e470d0a1a0a');
    assert.equal(png.readUInt32BE(16), width);
    assert.equal(png.readUInt32BE(20), height);
  }
});
