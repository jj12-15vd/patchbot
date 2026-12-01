// Static checks for site/: run with `make site-test`. No dependencies; regex parsing is enough for our own page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const site = join(dirname(fileURLToPath(import.meta.url)), '..', 'site');
const page = join(site, 'index.html');
const html = () => readFileSync(page, 'utf8');
const attrs = (h, name) => [...h.matchAll(new RegExp(`\\s${name}="([^"]*)"`, 'g'))].map((m) => m[1]);

test('page exists with language, title, description and viewport', () => {
  assert.ok(existsSync(page), 'site/index.html missing');
  const h = html();
  assert.match(h, /<html lang="en">/);
  assert.match(h, /<title>[^<]+<\/title>/);
  assert.match(h, /<meta name="description" content="[^"]+"/);
  assert.match(h, /<meta name="viewport"/);
});

test('local links and assets exist, anchors resolve', () => {
  const h = html();
  const ids = new Set(attrs(h, 'id'));
  for (const ref of [...attrs(h, 'href'), ...attrs(h, 'src')]) {
    if (/^(https?:|mailto:)/.test(ref)) continue;
    if (ref.startsWith('#')) { assert.ok(ids.has(ref.slice(1)), `missing anchor ${ref}`); continue; }
    assert.ok(existsSync(join(site, ref.split(/[?#]/)[0])), `missing file ${ref}`);
  }
});

test('every image has non-empty alt text', () => {
  const imgs = html().match(/<img\b[^>]*>/g) ?? [];
  assert.ok(imgs.length >= 3, 'expected the three screenshots');
  for (const img of imgs) assert.match(img, /\salt="[^"]+"/, img);
});

test('viewer links share one origin and include the sample link', () => {
  assert.ok(!html().includes('VIEWER_URL'), 'viewer URL placeholder still in the page');
  const viewer = attrs(html(), 'href').filter((u) => u.includes('?sample'));
  const all = [...html().matchAll(/<a\b[^>]*data-viewer[^>]*href="([^"]+)"|<a\b[^>]*href="([^"]+)"[^>]*data-viewer/g)].map((m) => m[1] ?? m[2]);
  assert.ok(viewer.some((u) => u.endsWith('/?sample')), 'missing <viewer>/?sample link');
  assert.ok(all.length >= 2, 'mark viewer links with data-viewer');
  assert.equal(new Set(all.map((u) => new URL(u).origin)).size, 1, `viewer links differ: ${all}`);
});

test('contact form posts to Formspree with labelled required fields and a honeypot', () => {
  const h = html();
  const form = h.match(/<form\b[^>]*>[\s\S]*?<\/form>/)?.[0];
  assert.ok(form, 'no form');
  assert.match(form, /action="https:\/\/formspree\.io\/f\/xoedgaov"/);
  assert.match(form, /method="POST"/);
  for (const [name, type] of [['name', 'input'], ['email', 'input'], ['message', 'textarea']]) {
    const field = form.match(new RegExp(`<${type}\\b[^>]*name="${name}"[^>]*>`))?.[0];
    assert.ok(field, `missing ${name}`);
    assert.match(field, /\srequired/, `${name} not required`);
    const id = field.match(/\sid="([^"]+)"/)?.[1];
    assert.ok(id && form.includes(`for="${id}"`), `${name} has no label`);
  }
  assert.match(form, /<input\b[^>]*name="email"[^>]*type="email"|<input\b[^>]*type="email"[^>]*name="email"/);
  assert.match(form, /<input\b[^>]*name="_gotcha"[^>]*>/);
});

test('scripts are local files only', () => {
  for (const src of attrs(html().match(/<script\b[^>]*>/g)?.join(' ') ?? '', 'src')) {
    assert.ok(!/^https?:/.test(src), `external script ${src}`);
  }
});
