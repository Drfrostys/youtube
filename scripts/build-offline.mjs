import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build as viteBuild } from 'vite';

const here = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(here, '..');
const distDir = resolve(rootDir, 'dist');
const assetsDir = resolve(distDir, 'assets');
const outHtmlPath = resolve(distDir, 'explainer-studio-offline.html');

mkdirSync(distDir, { recursive: true });

const assetFiles = readdirSync(assetsDir);
const cssFile = assetFiles.find((f) => f.endsWith('.css'));
if (!cssFile) {
  throw new Error('Expected Vite CSS asset in dist/assets before building offline bundle');
}
const bundledCss = readFileSync(resolve(assetsDir, cssFile), 'utf8');

const iifeResult = await viteBuild({
  root: rootDir,
  logLevel: 'silent',
  configFile: false,
  build: {
    write: false,
    emptyOutDir: false,
    minify: true,
    sourcemap: false,
    cssCodeSplit: false,
    lib: {
      entry: resolve(rootDir, 'src/main.ts'),
      name: 'ExplainerStudioOffline',
      formats: ['iife'],
      fileName: () => 'explainer-studio.iife.js',
    },
  },
});

const outputs = Array.isArray(iifeResult) ? iifeResult : [iifeResult];
let bundledJs = '';
for (const out of outputs) {
  if ('output' in out) {
    for (const chunk of out.output) {
      if (chunk.type === 'chunk') {
        bundledJs += chunk.code;
      }
    }
  }
}
if (!bundledJs) {
  throw new Error('Failed to generate IIFE bundle for offline HTML');
}

const sourceHtml = readFileSync(resolve(rootDir, 'index.html'), 'utf8');
const safeJs = bundledJs.replace(/<\/script>/gi, '<\\/script>');
const safeCss = bundledCss.replace(/<\/style>/gi, '<\\/style>');

const offlineHtml = sourceHtml
  .replace('</head>', () => `  <style>\n${safeCss}\n  </style>\n  </head>`)
  .replace(
    '<script type="module" src="/src/main.ts"></script>',
    () => `<script defer>\n${safeJs}\n</script>`,
  );

writeFileSync(outHtmlPath, offlineHtml, 'utf8');
console.log(`Built standalone offline bundle: ${outHtmlPath} (${offlineHtml.length} bytes)`);
