import type {
  AspectRatioId,
  MotionEngineId,
  ScenePalette,
  TemplateCategory,
  VideoTemplate,
} from '../engine/types';

const PALETTES: readonly ScenePalette[] = [
  { bgA: '#090d16', bgB: '#161b30', surface: '#131a2b', accent: '#38bdf8', accentAlt: '#818cf8', text: '#f8fafc', muted: '#94a3b8' },
  { bgA: '#130912', bgB: '#2b0f26', surface: '#1f1022', accent: '#f43f5e', accentAlt: '#fb923c', text: '#fff1f2', muted: '#fda4af' },
  { bgA: '#061412', bgB: '#0d2b24', surface: '#0e221d', accent: '#2dd4bf', accentAlt: '#34d399', text: '#ecfdf5', muted: '#99f6e4' },
  { bgA: '#120f08', bgB: '#2a1f0e', surface: '#1f180c', accent: '#f59e0b', accentAlt: '#fbbf24', text: '#fffbeb', muted: '#fde68a' },
  { bgA: '#0b0a18', bgB: '#1c1842', surface: '#161433', accent: '#a78bfa', accentAlt: '#38bdf8', text: '#f5f3ff', muted: '#c4b5fd' },
  { bgA: '#0b101b', bgB: '#18243a', surface: '#131d30', accent: '#60a5fa', accentAlt: '#22d3ee', text: '#eff6ff', muted: '#93c5fd' },
  { bgA: '#171411', bgB: '#27211c', surface: '#201b16', accent: '#eab308', accentAlt: '#f97316', text: '#fefce8', muted: '#d6d3d1' },
  { bgA: '#0a0f0d', bgB: '#12261e', surface: '#101f19', accent: '#4ade80', accentAlt: '#22d3ee', text: '#f0fdf4', muted: '#86efac' },
  { bgA: '#140c18', bgB: '#2d1438', surface: '#21102a', accent: '#e879f9', accentAlt: '#38bdf8', text: '#fdf4ff', muted: '#f0abfc' },
  { bgA: '#0e1116', bgB: '#1a202c', surface: '#161b26', accent: '#f97316', accentAlt: '#facc15', text: '#f8fafc', muted: '#cbd5e1' },
];

interface SeedEntry {
  readonly slug: string;
  readonly en: string;
  readonly fr: string;
  readonly ar: string;
  readonly badge: string;
  readonly sub: string;
  readonly metric: string;
  readonly metricLabel: string;
  readonly cmd: string;
  readonly items: readonly string[];
  readonly engine: MotionEngineId;
}

const LAUNCH_3D_SEEDS: readonly SeedEntry[] = [
  { slug: 'monolith-stack', en: '3D Stack Release', fr: 'Lancement Stack 3D', ar: 'إطلاق حزمة ثلاثي الأبعاد', badge: 'v2.0 LAUNCH', sub: 'Zero-config edge runtime built in code', metric: '12.4x', metricLabel: 'Faster cold starts', cmd: 'npx launch-cli deploy', items: ['Edge Layer', 'Core Engine', 'KV Store', 'Telemetry'], engine: 'iso3d' },
  { slug: 'orbit-cluster', en: 'Orbit Microservices', fr: 'Cluster Microservices 3D', ar: 'عنقود خدمات مداري ثلاثي الأبعاد', badge: 'ARCHITECTURE', sub: 'Four distributed nodes syncing deterministically', metric: '99.99%', metricLabel: 'Cluster uptime', cmd: 'cluster up --nodes=4', items: ['Gateway', 'Auth', 'Worker', 'Cache'], engine: 'iso3d' },
  { slug: 'server-pillars', en: 'Benchmark Pillars 3D', fr: 'Piliers Benchmark 3D', ar: 'أعمدة قياس الأداء ثلاثية الأبعاد', badge: 'BENCHMARK', sub: 'Throughput comparison across 6 regions', metric: '148k', metricLabel: 'Requests / sec', cmd: 'bench run --suite=prod', items: ['US-East', 'EU-West', 'AP-South', 'Global'], engine: 'iso3d' },
  { slug: 'cube-reveal', en: 'Product Cube Reveal', fr: 'Révélation Cube Produit', ar: 'كشف المكعب البرمجي', badge: 'NEW RELEASE', sub: 'Isometric core package announcement', metric: '42 KB', metricLabel: 'Gzipped bundle', cmd: 'npm create app@latest', items: ['Core', 'Plugins', 'Typed SDK', 'CLI'], engine: 'iso3d' },
  { slug: 'cloud-prism', en: 'Cloud Mesh Prism', fr: 'Prisme Cloud Mesh', ar: 'منشور الشبكة السحابية', badge: 'CLOUD NATIVE', sub: 'Multi-zone replication with zero lock-in', metric: '8 ms', metricLabel: 'P99 route latency', cmd: 'mesh sync --verify', items: ['Ingress', 'Router', 'Replica', 'Audit'], engine: 'iso3d' },
  { slug: 'sdk-layers', en: 'Layered SDK Core', fr: 'Couches SDK 3D', ar: 'طبقات حزمة التطوير ثلاثية الأبعاد', badge: 'TYPESCRIPT', sub: 'Strict types from schema to UI', metric: '0', metricLabel: 'Runtime dependencies', cmd: 'tsc --strict --noEmit', items: ['Schema', 'Validator', 'Client', 'React/DOM'], engine: 'iso3d' },
  { slug: 'db-sharding', en: 'Sharded Engine 3D', fr: 'Moteur Partitionné 3D', ar: 'محرك قواعد البيانات المجزأ', badge: 'STORAGE v4', sub: 'Automatic partitioning without downtime', metric: '1.2M', metricLabel: 'Rows indexed / s', cmd: 'db migrate --online', items: ['Shard A', 'Shard B', 'WAL Log', 'Snapshot'], engine: 'iso3d' },
  { slug: 'gpu-shader-box', en: 'Compute Box Reveal', fr: 'Boîtier Calcul 3D', ar: 'صندوق المعالجة الرسومية', badge: 'COMPUTE', sub: 'Pure math geometry rendered offline', metric: '60 FPS', metricLabel: 'Deterministic playback', cmd: 'render --fps=60', items: ['Vertex', 'Transform', 'Depth Sort', 'Composite'], engine: 'iso3d' },
];

const CLI_SEEDS: readonly SeedEntry[] = [
  { slug: 'npm-create', en: 'CLI Scaffold Demo', fr: 'Démo CLI Scaffold', ar: 'عرض سطر الأوامر للإنشاء', badge: 'CLI DEMO', sub: 'Interactive project bootstrap in seconds', metric: '1.8s', metricLabel: 'Install time', cmd: 'npx create-toolkit@latest my-app', items: ['✔ Resolved 14 packages cleanly', '✔ Generated strict TypeScript config', '✔ Built initial production bundle', '✔ Ready: cd my-app && npm dev'], engine: 'terminal' },
  { slug: 'test-runner', en: 'Zero-Flake Test Suite', fr: 'Suite Tests Déterministe', ar: 'تشغيل اختبارات حتمية في الطرفية', badge: 'VITEST / CI', sub: 'Parallel unit verification in terminal', metric: '132/132', metricLabel: 'Checks passing', cmd: 'npm test -- --reporter=verbose', items: ['PASS core/geometry.test.ts (14ms)', 'PASS engine/determinism.test.ts (9ms)', 'PASS export/png-chunks.test.ts (11ms)', '✔ All suites green in 240ms'], engine: 'terminal' },
  { slug: 'docker-build', en: 'Container Slim Build', fr: 'Build Conteneur Léger', ar: 'بناء حاوية خفيفة عبر الطرفية', badge: 'DOCKER', sub: 'Multi-stage build shrinking image size', metric: '-84%', metricLabel: 'Smaller image', cmd: 'docker build -t app:slim .', items: ['[1/3] FROM node:22-alpine', '[2/3] RUN npm ci && npm run build', '[3/3] COPY dist/ /srv/app', '✔ Image ready: 18.4 MB total'], engine: 'terminal' },
  { slug: 'git-release', en: 'Tag & Checksum CLI', fr: 'Publication Tag & SHA', ar: 'نشر الإصدار والتحقق من البصمة', badge: 'RELEASE CLI', sub: 'Reproducible artifact verification', metric: 'SHA-256', metricLabel: 'Verified checksum', cmd: 'sha256sum -c SHA256SUMS.txt', items: ['dist/offline-bundle.html: OK', '✔ Signature verified locally', '✔ Tag v1.0.0 pushed to origin', '✔ Release notes published'], engine: 'terminal' },
  { slug: 'perf-trace', en: 'Latency Profiler CLI', fr: 'Profilage Latence CLI', ar: 'محلل زمن الاستجابة في الطرفية', badge: 'PERF TRACE', sub: 'Spot bottlenecks directly in stdout', metric: '4.2 ms', metricLabel: 'Median response', cmd: 'trace --endpoint=/api/render', items: ['parse: 0.4ms | layout: 1.1ms', 'draw: 2.1ms  | encode: 0.6ms', 'allocations: 0 external fetches', '✔ Budget respected (target < 16ms)'], engine: 'terminal' },
  { slug: 'code-refactor', en: 'Live Diff Walkthrough', fr: 'Comparatif Code Diff', ar: 'مراجعة تغييرات الشيفرة البرمجية', badge: 'CODE DIFF', sub: 'Replace costly API calls with pure math', metric: '$0.00', metricLabel: 'Per-video cost', cmd: '// scene/frame.ts — deterministic patch', items: ['const video = await fetchAiVideoApi();', 'const ctx = canvas.getContext("2d");', 'renderSceneFrame(ctx, tpl, props, t);', 'return { deterministic: true, cost: 0 };'], engine: 'codeDiff' },
];

const SHORTS_SEEDS: readonly SeedEntry[] = [
  { slug: 'three-rules', en: '3 Rules Short Hook', fr: 'Short 3 Règles Clés', ar: 'فيديو قصير: ٣ قواعد سريعة', badge: 'SHORTS 9:16', sub: 'Rapid vertical developer breakdown', metric: '3 Steps', metricLabel: 'In under 30 seconds', cmd: 'shorts --aspect=9:16', items: ['1. Replace external APIs with pure code', '2. Keep frame(t) strictly deterministic', '3. Export clean local assets offline'], engine: 'shorts' },
  { slug: 'myth-vs-fact', en: 'Myth vs Code Fact', fr: 'Mythe vs Réalité Code', ar: 'خرافة مقابل حقيقة برمجية', badge: 'TECH SHORT', sub: 'Fast vertical contrast reveal', metric: '0 APIs', metricLabel: 'Required to render', cmd: 'verify --offline', items: ['Myth: Motion always needs heavy GPUs', 'Fact: Canvas 2D + 3D projection runs fast', 'Result: Portable offline HTML bundles'], engine: 'shorts' },
  { slug: 'speed-countdown', en: '10x Speed Countdown', fr: 'Compte à rebours 10x', ar: 'عد تنازلي للسرعة ١٠ أضعاف', badge: 'BENCHMARK', sub: 'Vertical stat pop for Shorts', metric: '10.4x', metricLabel: 'Faster build pipeline', cmd: 'bench --compare', items: ['Before: 48s cold pipeline', 'After: 4.6s deterministic build', 'Savings: Zero cloud render bills'], engine: 'shorts' },
  { slug: 'rtl-tip', en: 'Arabic RTL Tip Reel', fr: 'Astuce RTL Arabe', ar: 'معلومة سريعة: دعم العربية RTL', badge: 'UI TIP', sub: 'Logical CSS properties in 15 seconds', metric: 'dir="rtl"', metricLabel: 'Native mirrored layout', cmd: 'css logical-props', items: ['Use border-inline-start instead of left', 'Use text-align: start for clean lists', 'Keep numeric plots direction: ltr'], engine: 'shorts' },
  { slug: 'privacy-check', en: 'Offline Privacy Reel', fr: 'Confidentialité Locale', ar: 'لقطة سريعة: خصوصية بلا خوادم', badge: 'PRIVACY', sub: 'Local browser processing check', metric: '0 B', metricLabel: 'Uploaded over network', cmd: 'csp connect-src none', items: ['All frames stay in tab memory', 'No analytics or remote web fonts', 'Exported files leave your device clean'], engine: 'shorts' },
  { slug: 'keyboard-pro', en: 'Keyboard Workflow Short', fr: 'Raccourcis Clavier', ar: 'اختصارات لوحة المفاتيح للمطورين', badge: 'PRODUCTIVITY', sub: 'Scrub, edit, and export hands-free', metric: '60 FPS', metricLabel: 'Timeline scrubbing', cmd: 'keys --help', items: ['Space: Play or Pause preview loop', 'Arrow keys: Step frame deterministically', 'E: Export crisp PNG frame locally'], engine: 'shorts' },
];

const DATA_SEEDS: readonly SeedEntry[] = [
  { slug: 'bar-race', en: 'Framework Bar Race', fr: 'Course de Barres', ar: 'سباق الأعمدة البيانية', badge: 'DATA VIZ', sub: 'Animated horizontal benchmark bars', metric: '94 pts', metricLabel: 'Top throughput score', cmd: 'chart --type=bars', items: ['Pure Code', 'Rust WASM', 'Worker JS', 'Legacy'], engine: 'charts' },
  { slug: 'growth-curve', en: 'Adoption Growth Curve', fr: 'Courbe de Croissance', ar: 'منحنى النمو التصاعدي', badge: 'METRICS', sub: 'Draw-on trajectory with live dot', metric: '+312%', metricLabel: 'Quarterly velocity', cmd: 'chart --type=line', items: ['Q1', 'Q2', 'Q3', 'Q4'], engine: 'charts' },
  { slug: 'do-more-donut', en: 'Do More Donut Split', fr: 'Graphique Anneau Ratio', ar: 'مخطط دائري لتوزيع الجهد', badge: 'INFOGRAPHIC', sub: 'High-contrast breakdown inspired by explainers', metric: '52%', metricLabel: 'Time saved automating', cmd: 'chart --type=donut', items: ['Automated', 'Reviewed', 'Manual', 'Overhead'], engine: 'charts' },
  { slug: 'latency-bars', en: 'P99 Latency Comparison', fr: 'Comparatif Latence P99', ar: 'مقارنة زمن الاستجابة P99', badge: 'TELEMETRY', sub: 'Visualizing tail latency drops clearly', metric: '-68%', metricLabel: 'Tail latency reduction', cmd: 'chart --p99', items: ['Edge Cache', 'Pooled DB', 'Cold Start', 'Unindexed'], engine: 'charts' },
  { slug: 'cost-breakdown', en: 'Zero-AI Cost Chart', fr: 'Coût Zéro IA', ar: 'مخطط توفير التكلفة بالبرمجة', badge: 'COST AUDIT', sub: 'Compare deterministic rendering vs per-minute APIs', metric: '$0 / min', metricLabel: 'Local code rendering', cmd: 'audit --cost', items: ['Local Canvas', 'Self-Hosted', 'Cloud GPU', 'Gen-AI API'], engine: 'charts' },
];

const EXPLAINER_SEEDS: readonly SeedEntry[] = [
  { slug: 'packet-flow', en: 'Packet Flow Diagram', fr: 'Diagramme Flux Paquets', ar: 'مخطط تدفق البيانات بين العقد', badge: 'SYSTEMS', sub: 'Animated data packets across 4 nodes', metric: '4 Nodes', metricLabel: 'End-to-end pipeline', cmd: 'graph --flow', items: ['Template', 'Math Engine', 'Canvas 2D', 'PNG / WebM'], engine: 'diagram' },
  { slug: 'editorial-highlight', en: 'Editorial Marker Callout', fr: 'Surligneur Éditorial', ar: 'أسلوب المقال الوثائقي المظلل', badge: 'EXPLAINER', sub: 'Documentary paper card with animated marker', metric: '100%', metricLabel: 'Readable at 720p', cmd: 'editorial --highlight', items: ['Highlight key phrases with crisp contrast', 'Reveal thesis points one beat at a time', 'Zero external font downloads needed'], engine: 'editorial' },
  { slug: 'event-loop', en: 'Event Loop Architecture', fr: 'Architecture Boucle JS', ar: 'شرح حلقة الأحداث بالرسوم', badge: 'INTERNALS', sub: 'Visual queue-to-frame execution flow', metric: '16.6 ms', metricLabel: 'Frame budget @ 60Hz', cmd: 'loop --inspect', items: ['Call Stack', 'Frame Tick', 'Microtasks', 'Composite'], engine: 'diagram' },
  { slug: 'timeline-story', en: 'Historical Milestone Card', fr: 'Carte Chronologique', ar: 'بطاقة خط زمني وثائقي', badge: 'STORYTELLING', sub: 'Clean editorial briefing for deep-dives', metric: '4 Beats', metricLabel: 'Structured narrative', cmd: 'story --beats=4', items: ['1995: Static Web Documents', '2011: Interactive Canvas 2D', '2026: Deterministic Code Video'], engine: 'editorial' },
  { slug: 'zero-trust-flow', en: 'Client-Only Privacy Graph', fr: 'Flux Zéro Serveur', ar: 'مخطط الخصوصية داخل المتصفح', badge: 'SECURITY', sub: 'Illustrating why assets never leave memory', metric: 'Local', metricLabel: 'Browser tab boundary', cmd: 'sandbox --check', items: ['User Input', 'In-Memory', 'Blob Export', 'Verified'], engine: 'diagram' },
];

const THUMBNAIL_SEEDS: readonly SeedEntry[] = [
  { slug: 'bold-hook', en: 'Bold 3-Word Hook Card', fr: 'Accroche 3 Mots', ar: 'بطاقة عنوان افتتاحي قوي', badge: 'HOOK SLATE', sub: 'High-contrast diagonal slash opener', metric: 'PURE CODE', metricLabel: 'Zero AI cost', cmd: 'hook --bold', items: ['Fast', 'Clear', 'Code', 'Done'], engine: 'hookCard' },
  { slug: 'chapter-slate', en: 'Chapter Transition Slate', fr: 'Intertitre Chapitre', ar: 'شريحة انتقال بين الفصول', badge: 'CHAPTER 01', sub: 'Clean section divider for long videos', metric: 'PART 01', metricLabel: 'Core Architecture', cmd: 'chapter --part=1', items: ['Part 1', 'Part 2', 'Part 3', 'Outro'], engine: 'hookCard' },
  { slug: 'benchmark-thumb', en: 'Result Metric Reveal', fr: 'Carte Résultat Clé', ar: 'بطاقة إبراز النتيجة الرئيسية', badge: 'OUTCOME', sub: 'Spotlight dramatic benchmark gains', metric: '132x', metricLabel: 'Reusable templates', cmd: 'thumb --metric', items: ['132', '32 3D', 'CLI', 'Shorts'], engine: 'hookCard' },
];

function buildCategoryTemplates(
  category: TemplateCategory,
  seeds: readonly SeedEntry[],
  count: number,
  aspectDefault: AspectRatioId,
  startIndex: number,
): VideoTemplate[] {
  const result: VideoTemplate[] = [];
  for (let i = 0; i < count; i += 1) {
    const seed = seeds[i % seeds.length]!;
    const cycle = Math.floor(i / seeds.length);
    const globalIndex = startIndex + i;
    const palette = PALETTES[(globalIndex + cycle * 3) % PALETTES.length]!;
    const numTag = String(i + 1).padStart(2, '0');
    const suffixEn = cycle === 0 ? '' : ` • Preset ${numTag}`;
    const suffixFr = cycle === 0 ? '' : ` • Variante ${numTag}`;
    const suffixAr = cycle === 0 ? '' : ` • نموذج ${numTag}`;
    const aspect: AspectRatioId =
      category === 'shorts'
        ? '9:16'
        : category === '3d-launch' && i % 8 === 7
          ? '9:16'
          : aspectDefault;

    result.push({
      id: `${category}-${numTag}-${seed.slug}`,
      index: globalIndex,
      title: `${seed.en}${suffixEn}`,
      titleFr: `${seed.fr}${suffixFr}`,
      titleAr: `${seed.ar}${suffixAr}`,
      category,
      engine: seed.engine,
      variant: i % 8,
      styleLabel:
        seed.engine === 'iso3d'
          ? 'Isometric 3D'
          : seed.engine === 'terminal'
            ? 'CLI Motion'
            : seed.engine === 'shorts'
              ? 'Vertical 9:16'
              : seed.engine === 'charts'
                ? 'Data Viz'
                : seed.engine === 'diagram'
                  ? 'Node Graph'
                  : seed.engine === 'codeDiff'
                    ? 'Code Diff'
                    : seed.engine === 'editorial'
                      ? 'Editorial'
                      : 'Hook Card',
      aspect,
      durationSec: category === 'shorts' ? 4 : category === 'thumbnail' ? 3 : 5 + (i % 3),
      palette,
      defaultProps: {
        headline: `${seed.en}${cycle > 0 ? ` #${i + 1}` : ''}`,
        subline: seed.sub,
        badge: cycle === 0 ? seed.badge : `${seed.badge} #${numTag}`,
        metricValue: seed.metric,
        metricLabel: seed.metricLabel,
        command: seed.cmd,
        items: [...seed.items],
        accentColor: palette.accent,
        bgColor: palette.bgA,
        speed: 1,
      },
    });
  }
  return result;
}

/**
 * 132 deterministic video templates:
 * - 32 3D Developer Launches
 * - 24 CLI & Terminal Demos
 * - 24 YouTube Shorts (9:16)
 * - 20 Data & Charts
 * - 20 Explainers & Diagrams
 * - 12 Hooks, Intros & End Cards
 */
export const TEMPLATE_CATALOG: readonly VideoTemplate[] = [
  ...buildCategoryTemplates('3d-launch', LAUNCH_3D_SEEDS, 32, '16:9', 1),
  ...buildCategoryTemplates('cli-demo', CLI_SEEDS, 24, '16:9', 33),
  ...buildCategoryTemplates('shorts', SHORTS_SEEDS, 24, '9:16', 57),
  ...buildCategoryTemplates('data-viz', DATA_SEEDS, 20, '16:9', 81),
  ...buildCategoryTemplates('explainer', EXPLAINER_SEEDS, 20, '16:9', 101),
  ...buildCategoryTemplates('thumbnail', THUMBNAIL_SEEDS, 12, '16:9', 121),
];

export const CATEGORY_COUNTS: Readonly<Record<TemplateCategory, number>> = {
  '3d-launch': TEMPLATE_CATALOG.filter((t) => t.category === '3d-launch').length,
  'cli-demo': TEMPLATE_CATALOG.filter((t) => t.category === 'cli-demo').length,
  shorts: TEMPLATE_CATALOG.filter((t) => t.category === 'shorts').length,
  'data-viz': TEMPLATE_CATALOG.filter((t) => t.category === 'data-viz').length,
  explainer: TEMPLATE_CATALOG.filter((t) => t.category === 'explainer').length,
  thumbnail: TEMPLATE_CATALOG.filter((t) => t.category === 'thumbnail').length,
};
