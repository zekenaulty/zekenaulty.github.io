import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { caseStudyPages, escapeHtml, studyIndex } from '../scripts/case-study-pages.js';
import { studies } from '../src/data/portfolio/studies.js';
import { contact } from '../src/data/resume/contact.js';

test('all five studies have public pages, fallback links, return links and unique sitemap entries', () => {
  const assets = new Map();
  caseStudyPages().generateBundle.call({
    emitFile({ fileName, source }) { assets.set('/' + fileName, source); },
  });
  assert.equal(assets.size, 4);
  assert.ok(!assets.has('/coppermine/index.html'));
  assets.set('/coppermine/index.html', readFileSync('public/coppermine/index.html', 'utf8'));
  assert.equal(new Set(studies.map(s => s.href)).size, 5);
  const sitemap = readFileSync('public/sitemap.xml', 'utf8');
  const index = studyIndex();
  for (const { href, title } of studies) {
    const page = assets.get(href + 'index.html');
    assert.ok(page, href);
    assert.ok(index.includes('href="' + href + '"'));
    assert.ok(page.includes('<h1>' + escapeHtml(title) + '</h1>'));
    assert.ok(page.includes('href="/#case-studies"'));
    const url = new URL(href, contact.portfolio).href;
    assert.ok(page.includes('rel="canonical" href="' + url + '"'));
    assert.equal(sitemap.split('<loc>' + url + '</loc>').length, 2);
    assert.doesNotMatch(page, /docs\.google\.com|chatgpt\.com|private evidence/i);
  }
});

test('the scientific study links to the product and the diagram labels both widths', () => {
  const scientific = studies.find(study => study.slug === 'iadvantage');
  assert.match(scientific.lead, /Oracle/);
  assert.equal(scientific.links.length, 1);
  assert.equal(scientific.links[0][1], 'https://www.iadvantagesoftware.com/');
  const diagram = readFileSync('public/case-studies/field-width.svg', 'utf8');
  assert.match(diagram, /Declared · 1×/);
  assert.match(diagram, /Received · 5×/);
});

test('development resolves the existing Coppermine directory to its public page', () => {
  let handle;
  caseStudyPages().configureServer({ middlewares: { use(fn) { handle = fn; } } });
  const request = { url: '/coppermine/' };
  let delegated = false;
  handle(request, {}, () => { delegated = true; });
  assert.ok(delegated);
  assert.equal(request.url, '/coppermine/index.html');
});
