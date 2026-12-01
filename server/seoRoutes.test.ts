import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  CANONICAL_ORIGIN,
  PUBLIC_SEO_ROUTES,
  buildRobotsTxt,
  buildSitemapXml,
  buildStructuredDataJson,
  injectRouteSeoIntoHtml,
} from './seoRoutes.ts';

test('robots.txt allows public crawling, protects private paths, and declares canonical sitemap URL', () => {
  const txt = buildRobotsTxt();
  assert.ok(txt.includes('User-agent: *'));
  assert.ok(txt.includes('Allow: /'));
  assert.ok(txt.includes('Disallow: /api/'));
  assert.ok(txt.includes('Disallow: /app/'));
  assert.ok(txt.includes(`Sitemap: ${CANONICAL_ORIGIN}/sitemap.xml`));

  const staticTxt = fs.readFileSync(path.resolve(process.cwd(), 'public', 'robots.txt'), 'utf-8');
  assert.ok(staticTxt.includes(`Sitemap: ${CANONICAL_ORIGIN}/sitemap.xml`));
});

test('sitemap.xml contains only canonical thecounsellorai.com URLs with zero hash fragments or private routes', () => {
  const xml = buildSitemapXml();
  assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
  assert.ok(xml.includes(`<loc>${CANONICAL_ORIGIN}/</loc>`));
  assert.ok(xml.includes(`<loc>${CANONICAL_ORIGIN}/platform</loc>`));
  assert.ok(xml.includes(`<loc>${CANONICAL_ORIGIN}/solutions</loc>`));
  assert.ok(xml.includes(`<loc>${CANONICAL_ORIGIN}/ai-solutions</loc>`));
  assert.ok(xml.includes(`<loc>${CANONICAL_ORIGIN}/about</loc>`));
  assert.ok(xml.includes(`<loc>${CANONICAL_ORIGIN}/resources</loc>`));
  assert.ok(xml.includes(`<loc>${CANONICAL_ORIGIN}/contact</loc>`));
  assert.equal(xml.includes('raiplus.in'), false, 'Old raiplus.in domain must not appear in sitemap');
  assert.equal(xml.includes('#'), false, 'Sitemap must not contain hash fragments');
  assert.equal(xml.includes('/api/'), false, 'Sitemap must not expose API routes');
  assert.equal(xml.includes('/app/'), false, 'Sitemap must not expose private dashboard routes');
});

test('per-route HTML SEO injection outputs unique titles, descriptions, canonicals, JSON-LD, and noindex for private paths', () => {
  const rawHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
  const seenTitles = new Set<string>();
  const seenDescs = new Set<string>();

  for (const route of PUBLIC_SEO_ROUTES) {
    const rendered = injectRouteSeoIntoHtml(rawHtml, route.path);
    const expectedCanonical = `${CANONICAL_ORIGIN}${route.path === '/' ? '/' : route.path}`;
    assert.ok(
      rendered.includes(`<link rel="canonical" href="${expectedCanonical}" />`),
      `Canonical missing for ${route.path}`,
    );
    assert.ok(rendered.includes('index, follow'), `Public route ${route.path} must be indexable`);
    assert.equal(seenTitles.has(route.title), false, `Duplicate title detected for ${route.path}`);
    assert.equal(seenDescs.has(route.description), false, `Duplicate description detected for ${route.path}`);
    seenTitles.add(route.title);
    seenDescs.add(route.description);

    const ld = JSON.parse(buildStructuredDataJson(route)) as { '@graph': Array<{ '@type': string }> };
    const types = ld['@graph'].map((n) => n['@type']);
    assert.ok(types.includes('Organization'));
    assert.ok(types.includes('WebSite'));
    assert.ok(types.includes('SoftwareApplication'));
    if (route.path !== '/') {
      assert.ok(types.includes('BreadcrumbList'));
    }
  }

  const privateHtml = injectRouteSeoIntoHtml(rawHtml, '/app/overview');
  assert.ok(privateHtml.includes('noindex, nofollow'), 'Private /app routes must emit noindex, nofollow');
});
