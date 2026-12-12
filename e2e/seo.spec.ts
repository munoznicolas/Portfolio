import { test, expect } from '@playwright/test';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '..', 'dist');
const BASE_PATH = '/Portfolio';

const mimeTypes: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webm': 'video/webm',
};

function startDistServer(): Promise<{ url: string; close: () => void }> {
  const server = http.createServer((req, res) => {
    const rawPath = (req.url || '/').split('?')[0].split('#')[0];
    const relPath = rawPath.startsWith(BASE_PATH)
      ? rawPath.slice(BASE_PATH.length) || '/'
      : rawPath;

    let candidate = path.join(distDir, relPath);
    if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) {
      candidate = path.join(candidate, 'index.html');
    } else if (!fs.existsSync(candidate) && fs.existsSync(path.join(candidate, 'index.html'))) {
      candidate = path.join(candidate, 'index.html');
    }

    if (!fs.existsSync(candidate) || fs.statSync(candidate).isDirectory()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }

    const ext = path.extname(candidate).toLowerCase();
    res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
    fs.createReadStream(candidate).pipe(res);
  });

  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const port = (server.address() as { port: number }).port;
      resolve({
        url: `http://127.0.0.1:${port}${BASE_PATH}`,
        close: () => server.close(),
      });
    });
  });
}

const ROUTES = [
  '/',
  '/projects/omnilens/',
  '/projects/cartas-politicas/',
  '/projects/bellview-intercom/',
  '/projects/smart-pantry/',
  '/projects/ts2mermaid/',
  '/projects/curriculahub/',
  '/projects/ac-license-center/',
  '/articles/',
  '/articles/onnx-runtime-web-cv-pipeline/',
  '/articles/multi-tenant-dotnet10-aws-lambda-dynamodb/',
  '/articles/authoritative-websocket-multiplayer-redis/',
];

test.describe('Portfolio Technical SEO & Structured Data Audit', () => {
  let server: { url: string; close: () => void };

  test.beforeAll(async () => {
    expect(fs.existsSync(distDir), 'Astro dist/ build output must exist').toBeTruthy();
    server = await startDistServer();
  });

  test.afterAll(() => {
    server?.close();
  });

  test('robots.txt and sitemap-index.xml exist and index all projects & articles', async ({ request }) => {
    expect(fs.existsSync(path.join(distDir, 'robots.txt'))).toBeTruthy();
    expect(fs.existsSync(path.join(distDir, 'sitemap-index.xml'))).toBeTruthy();

    const robotsRes = await request.get(`${server.url}/robots.txt`);
    expect(robotsRes.status()).toBe(200);
    const robotsTxt = await robotsRes.text();
    expect(robotsTxt).toContain('Sitemap: https://munoznicolas.github.io/Portfolio/sitemap-index.xml');

    const indexRes = await request.get(`${server.url}/sitemap-index.xml`);
    expect(indexRes.status()).toBe(200);
    const indexXml = await indexRes.text();
    expect(indexXml).toContain('sitemap-0.xml');

    const mapRes = await request.get(`${server.url}/sitemap-0.xml`);
    expect(mapRes.status()).toBe(200);
    const mapXml = await mapRes.text();

    for (const route of ROUTES) {
      const expectedLoc = `https://munoznicolas.github.io/Portfolio${route}`;
      expect(mapXml, `sitemap should include ${expectedLoc}`).toContain(expectedLoc);
    }
  });

  test('all pages return 200 with unique <title>, valid <meta description>, canonical, OG, and JSON-LD', async ({ page, request }) => {
    const seenTitles = new Set<string>();
    const checkedInternalLinks = new Set<string>();

    for (const route of ROUTES) {
      const response = await page.goto(`${server.url}${route}`, { waitUntil: 'domcontentloaded' });
      expect(response?.status(), `HTTP 200 expected for ${route}`).toBe(200);

      // Title: present, unique, < 70 chars
      const title = (await page.title()).trim();
      expect(title.length, `title too short on ${route}`).toBeGreaterThan(0);
      expect(title.length, `title >= 70 chars on ${route}: "${title}" (${title.length})`).toBeLessThan(70);
      expect(seenTitles.has(title), `duplicate title "${title}" on ${route}`).toBeFalsy();
      seenTitles.add(title);

      // Meta description: 80-160 chars
      const description = (await page.locator('meta[name="description"]').getAttribute('content'))?.trim() || '';
      expect(description.length, `description < 80 chars on ${route}: "${description}" (${description.length})`).toBeGreaterThanOrEqual(80);
      expect(description.length, `description > 160 chars on ${route}: "${description}" (${description.length})`).toBeLessThanOrEqual(160);

      // Canonical URL
      const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
      expect(canonical, `canonical missing on ${route}`).toBeTruthy();
      expect(canonical).toMatch(/^https:\/\/munoznicolas\.github\.io\/Portfolio/);

      // Open Graph & Twitter
      expect(await page.locator('meta[property="og:title"]').getAttribute('content')).toBe(title);
      expect(await page.locator('meta[property="og:description"]').getAttribute('content')).toBe(description);
      expect(await page.locator('meta[name="twitter:card"]').getAttribute('content')).toBe('summary_large_image');

      // JSON-LD Schema.org
      const ldRaw = await page.locator('script[type="application/ld+json"]').first().textContent();
      expect(ldRaw, `JSON-LD missing on ${route}`).toBeTruthy();
      const ld = JSON.parse(ldRaw!);
      expect(ld['@context']).toBe('https://schema.org');

      if (route === '/') {
        expect(ld['@type']).toBe('ProfilePage');
        expect(ld.mainEntity?.['@type']).toBe('Person');
        expect(ld.mainEntity?.name).toBe('Nicolas Muñoz');
        expect(ld.mainEntity?.alternateName).toBe('munoznicolas');
        expect(ld.mainEntity?.sameAs).toContain('https://github.com/munoznicolas');
      } else if (route.startsWith('/articles/') && route !== '/articles/') {
        expect(ld['@type']).toBe('TechArticle');
        expect(ld.author?.['@type']).toBe('Person');
        expect(ld.author?.sameAs).toContain('https://github.com/munoznicolas');
      }

      // Check internal links on this page do not 404
      const hrefs = await page.locator('a[href^="/Portfolio"]').evaluateAll((els) =>
        els.map((el) => el.getAttribute('href')).filter((h): h is string => Boolean(h))
      );
      for (const href of hrefs) {
        const cleanHref = href.split('#')[0];
        if (!cleanHref || checkedInternalLinks.has(cleanHref)) continue;
        checkedInternalLinks.add(cleanHref);
        const linkRes = await request.get(`${server.url}${cleanHref.slice(BASE_PATH.length)}`);
        expect(linkRes.status(), `broken internal link ${cleanHref} found on ${route}`).toBe(200);
      }
    }
  });
});
