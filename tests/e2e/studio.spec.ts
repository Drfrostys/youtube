import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { expect, test, type Download } from '@playwright/test';
import { PNG } from 'pngjs';

async function readDownloadBuffer(download: Download): Promise<Buffer> {
  const path = await download.path();
  if (!path) throw new Error('Missing download path');
  return readFileSync(path);
}

test.describe('Explainer Studio desktop verification', () => {
  test.skip(({ isMobile }) => isMobile === true, 'Desktop suite runs on non-mobile project');

  test('renders 132 deterministic templates, filters 32 3D launches, edits live, exports PNG/JSON with zero network calls', async ({
    page,
  }) => {
    const externalRequests: string[] = [];
    page.on('request', (req) => {
      const url = req.url();
      if (!url.startsWith('http://127.0.0.1:4174/') && !url.startsWith('blob:') && !url.startsWith('data:')) {
        externalRequests.push(url);
      }
    });

    await page.goto('/');
    await expect(page.locator('#yt-hero-canvas')).toBeVisible();
    await expect(page.locator('#yt-studio-canvas')).toBeVisible();
    await expect(page.locator('#yt-showing-bar')).toContainText('132 of 132');
    await expect(page.locator('#yt-catalog-grid .tpl-card')).toHaveCount(132);

    // Filter 32 3D Developer Launches
    await page.click('.cat-pill[data-cat="3d-launch"]');
    await expect(page.locator('#yt-showing-bar')).toContainText('32 of 132');
    await expect(page.locator('#yt-catalog-grid .tpl-card')).toHaveCount(32);

    // Filter CLI Demos (24) & search
    await page.click('.cat-pill[data-cat="cli-demo"]');
    await expect(page.locator('#yt-catalog-grid .tpl-card')).toHaveCount(24);
    await page.fill('#yt-search', 'Docker');
    const dockerCount = await page.locator('#yt-catalog-grid .tpl-card').count();
    expect(dockerCount).toBeGreaterThanOrEqual(1);
    await page.fill('#yt-search', '');

    // Select a 9:16 Shorts template and verify studio updates to 540x960
    await page.click('.cat-pill[data-cat="shorts"]');
    await expect(page.locator('#yt-catalog-grid .tpl-card')).toHaveCount(24);
    await page.locator('#yt-catalog-grid .tpl-card').first().locator('button').click();

    const shortsDims = await page.evaluate(() => {
      const c = document.getElementById('yt-studio-canvas') as HTMLCanvasElement;
      return { w: c.width, h: c.height };
    });
    expect(shortsDims).toEqual({ w: 540, h: 960 });

    // Pause, scrub to exact deterministic frame, verify reproducibility, edit headline, verify change
    await page.click('#yt-play-toggle'); // pause
    await page.locator('#yt-timeline').fill('600');
    await page.locator('#yt-timeline').dispatchEvent('input');

    const frameA = await page.evaluate(() =>
      (document.getElementById('yt-studio-canvas') as HTMLCanvasElement).toDataURL('image/png'),
    );
    await page.locator('#yt-timeline').fill('200');
    await page.locator('#yt-timeline').dispatchEvent('input');
    await page.locator('#yt-timeline').fill('600');
    await page.locator('#yt-timeline').dispatchEvent('input');
    const frameB = await page.evaluate(() =>
      (document.getElementById('yt-studio-canvas') as HTMLCanvasElement).toDataURL('image/png'),
    );
    expect(frameA).toBe(frameB);

    await page.fill('#yt-prop-headline', 'Pure Code Launch');
    const frameEdited = await page.evaluate(() =>
      (document.getElementById('yt-studio-canvas') as HTMLCanvasElement).toDataURL('image/png'),
    );
    expect(frameEdited).not.toBe(frameA);

    // Export PNG frame & verify via independent pngjs decoder
    const [pngDl] = await Promise.all([
      page.waitForEvent('download'),
      page.click('#yt-export-png'),
    ]);
    expect(pngDl.suggestedFilename()).toMatch(/^explainer-.*\.png$/);
    const pngDecoded = PNG.sync.read(await readDownloadBuffer(pngDl));
    expect(pngDecoded.width).toBe(540);
    expect(pngDecoded.height).toBe(960);

    // Export JSON preset and verify edited headline is saved
    const [jsonDl] = await Promise.all([
      page.waitForEvent('download'),
      page.click('#yt-export-json'),
    ]);
    const preset = JSON.parse((await readDownloadBuffer(jsonDl)).toString('utf8'));
    expect(preset.props.headline).toBe('Pure Code Launch');
    expect(preset.aspect).toBe('9:16');

    expect(externalRequests).toEqual([]);
  });

  test('supports Arabic RTL layout and French localization without overflow', async ({ page }) => {
    await page.goto('/');

    // French
    await page.click('#yt-lang-fr');
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
    await expect(page.locator('.hero-title')).toContainText('Reproduisez');

    // Arabic RTL
    await page.click('#yt-lang-ar');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.locator('.hero-title')).toContainText('قوالب فيديو يوتيوب');
    await expect(page.locator('#yt-showing-bar')).toContainText('132');

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflow).toBe(false);
  });

  test('standalone offline HTML works via file:// protocol with zero requests', async ({ browser }) => {
    const offlinePath = resolve(process.cwd(), 'dist/explainer-studio-offline.html');
    expect(existsSync(offlinePath)).toBe(true);

    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      acceptDownloads: true,
    });
    const page = await context.newPage();
    const externalReqs: string[] = [];
    page.on('request', (req) => {
      const u = req.url();
      if (!u.startsWith('file://') && !u.startsWith('blob:') && !u.startsWith('data:')) {
        externalReqs.push(u);
      }
    });

    await page.goto(pathToFileURL(offlinePath).href);
    await expect(page.locator('#yt-catalog-grid .tpl-card')).toHaveCount(132);
    await page.click('#yt-lang-ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

    const [pngDl] = await Promise.all([
      page.waitForEvent('download'),
      page.click('#yt-export-png'),
    ]);
    const decoded = PNG.sync.read(await readDownloadBuffer(pngDl));
    expect(decoded.width).toBe(960);
    expect(decoded.height).toBe(540);
    expect(externalReqs).toEqual([]);
    await context.close();
  });
});

test.describe('Explainer Studio mobile verification', () => {
  test.skip(({ isMobile }) => isMobile !== true, 'Mobile suite runs only on mobile project');

  test('mobile responsive layout in English and Arabic RTL with PNG export', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#yt-hero-canvas')).toBeVisible();
    await expect(page.locator('#yt-studio-canvas')).toBeVisible();

    const enOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(enOverflow).toBe(false);

    await page.click('#yt-lang-ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    const arOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(arOverflow).toBe(false);

    const [pngDl] = await Promise.all([
      page.waitForEvent('download'),
      page.click('#yt-export-png'),
    ]);
    const decoded = PNG.sync.read(await readDownloadBuffer(pngDl));
    expect(decoded.width).toBe(960);
    expect(decoded.height).toBe(540);
  });
});
