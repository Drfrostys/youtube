import { renderSceneFrame } from './engine/renderer';
import type { AspectRatioId, Language, TemplateCategory, TemplateProps, VideoTemplate } from './engine/types';
import { TRANSLATIONS } from './i18n';
import { CATEGORY_COUNTS, TEMPLATE_CATALOG } from './templates/catalog';

export interface StudioDebugState {
  getTotalTemplates: () => number;
  getVisibleCount: () => number;
  getActiveTemplateId: () => string;
  getActiveProps: () => TemplateProps;
  getLanguage: () => Language;
  getDir: () => 'ltr' | 'rtl';
}

declare global {
  interface Window {
    __explainerStudioDebug?: StudioDebugState;
  }
}

const FEATURED_INDICES = [0, 32, 82, 56, 101]; // 3D Launch, CLI, Do More Donut, Shorts, Editorial

export class ExplainerStudioApp {
  private readonly root: HTMLElement;
  private lang: Language = 'en';
  private categoryFilter: 'all' | TemplateCategory = 'all';
  private aspectFilter: 'all' | AspectRatioId = 'all';
  private searchQuery = '';

  private activeTemplate: VideoTemplate = TEMPLATE_CATALOG[0]!;
  private activeProps: TemplateProps = { ...TEMPLATE_CATALOG[0]!.defaultProps };
  private activeAspect: AspectRatioId = TEMPLATE_CATALOG[0]!.aspect;

  private heroTemplate: VideoTemplate = TEMPLATE_CATALOG[0]!;
  private heroProgress = 0.45;
  private studioProgress = 0.55;
  private isPlaying = true;
  private isRecording = false;
  private lastTickMs = 0;
  private rafId: number | null = null;
  private readonly cardCanvases = new Map<string, HTMLCanvasElement>();
  private observer: IntersectionObserver | null = null;

  // Elements
  private heroCanvas!: HTMLCanvasElement;
  private studioCanvas!: HTMLCanvasElement;
  private studioTimeInput!: HTMLInputElement;
  private studioTimeReadout!: HTMLElement;
  private studioNotice!: HTMLElement;
  private btnPlayToggle!: HTMLButtonElement;
  private btnExportWebm!: HTMLButtonElement;
  private catalogGrid!: HTMLElement;
  private showingBar!: HTMLElement;
  private emptyFilterMsg!: HTMLElement;
  private searchInput!: HTMLInputElement;
  private aspectSelect!: HTMLSelectElement;

  // Props Inputs
  private propHeadline!: HTMLInputElement;
  private propSubline!: HTMLInputElement;
  private propBadge!: HTMLInputElement;
  private propMetricVal!: HTMLInputElement;
  private propMetricLbl!: HTMLInputElement;
  private propCommand!: HTMLInputElement;
  private propItems!: HTMLInputElement;
  private propAccent!: HTMLInputElement;
  private propBg!: HTMLInputElement;
  private propSpeed!: HTMLInputElement;
  private propAspect!: HTMLSelectElement;

  constructor(root: HTMLElement) {
    this.root = root;
    this.renderShell();
    this.bindEvents();
    this.syncLanguageUI();
    this.syncStudioForm();
    this.renderCatalog();
    this.startLoop();
    this.exposeDebugHooks();
  }

  private t() {
    return TRANSLATIONS[this.lang];
  }

  private q<T extends HTMLElement>(selector: string): T {
    const el = this.root.querySelector<T>(selector);
    if (!el) throw new Error(`Missing element: ${selector}`);
    return el;
  }

  private exposeDebugHooks(): void {
    window.__explainerStudioDebug = {
      getTotalTemplates: () => TEMPLATE_CATALOG.length,
      getVisibleCount: () => this.getFilteredTemplates().length,
      getActiveTemplateId: () => this.activeTemplate.id,
      getActiveProps: () => this.activeProps,
      getLanguage: () => this.lang,
      getDir: () => this.t().dir,
    };
  }

  private getTemplateTitle(tpl: VideoTemplate): string {
    if (this.lang === 'ar') return tpl.titleAr;
    if (this.lang === 'fr') return tpl.titleFr;
    return tpl.title;
  }

  private getFilteredTemplates(): readonly VideoTemplate[] {
    const q = this.searchQuery.trim().toLowerCase();
    return TEMPLATE_CATALOG.filter((tpl) => {
      if (this.categoryFilter !== 'all' && tpl.category !== this.categoryFilter) return false;
      if (this.aspectFilter !== 'all' && tpl.aspect !== this.aspectFilter) return false;
      if (!q) return true;
      return (
        tpl.id.toLowerCase().includes(q) ||
        tpl.title.toLowerCase().includes(q) ||
        tpl.titleFr.toLowerCase().includes(q) ||
        tpl.titleAr.toLowerCase().includes(q) ||
        tpl.styleLabel.toLowerCase().includes(q) ||
        tpl.category.toLowerCase().includes(q)
      );
    });
  }

  private renderShell(): void {
    const t = this.t();
    document.documentElement.lang = this.lang;
    document.documentElement.dir = t.dir;

    const categoryOrder: readonly ('all' | TemplateCategory)[] = [
      'all',
      '3d-launch',
      'cli-demo',
      'shorts',
      'data-viz',
      'explainer',
      'thumbnail',
    ];

    const categoryCounts: Record<'all' | TemplateCategory, number> = {
      all: TEMPLATE_CATALOG.length,
      ...CATEGORY_COUNTS,
    };

    this.root.innerHTML = `
      <div class="shell">
        <header class="topbar">
          <div class="topbar-inner">
            <div class="brand-group">
              <span class="brand-mark" aria-hidden="true">YT</span>
              <span class="brand-name" data-i18n="appName">${t.appName}</span>
              <span class="offline-pill" data-i18n="offlineBadge">${t.offlineBadge}</span>
            </div>

            <nav class="nav-actions" aria-label="Primary navigation">
              <a href="#catalog" class="btn" data-i18n="navTemplates">${t.navTemplates}</a>
              <a href="#studio" class="btn btn-primary" data-i18n="navStudio">${t.navStudio}</a>
              <div class="segmented" role="group" aria-label="Language">
                <button id="yt-lang-en" class="segmented-btn" type="button" aria-pressed="true" aria-label="English">EN</button>
                <button id="yt-lang-fr" class="segmented-btn" type="button" aria-pressed="false" aria-label="Français">FR</button>
                <button id="yt-lang-ar" class="segmented-btn" type="button" aria-pressed="false" aria-label="العربية">عربي</button>
              </div>
            </nav>
          </div>
        </header>

        <section class="hero">
          <div class="container hero-grid">
            <div>
              <span class="hero-pill" data-i18n="heroPill">${t.heroPill}</span>
              <h1 class="hero-title" data-i18n="heroTitle">${t.heroTitle}</h1>
              <p class="hero-sub" data-i18n="heroSubtitle">${t.heroSubtitle}</p>

              <div class="hero-actions">
                <a href="#catalog" id="yt-hero-explore" class="btn btn-primary" data-i18n="heroExploreBtn">${t.heroExploreBtn}</a>
                <button id="yt-hero-3d" class="btn" type="button" data-i18n="hero3DBtn">${t.hero3DBtn}</button>
                <a href="#studio" class="btn" data-i18n="heroStudioBtn">${t.heroStudioBtn}</a>
              </div>

              <div class="stats-row">
                <span class="stat-chip" data-i18n="statTemplates">${t.statTemplates}</span>
                <span class="stat-chip" data-i18n="stat3D">${t.stat3D}</span>
                <span class="stat-chip" data-i18n="statCost">${t.statCost}</span>
                <span class="stat-chip" data-i18n="statLicense">${t.statLicense}</span>
              </div>
            </div>

            <div class="showcase-frame">
              <div class="showcase-chrome">
                <span class="traffic-dots" aria-hidden="true">
                  <span class="dot dot-r"></span>
                  <span class="dot dot-y"></span>
                  <span class="dot dot-g"></span>
                </span>
                <span id="yt-hero-player-title" class="showcase-label" data-i18n="heroPlayerTitle">${t.heroPlayerTitle}</span>
                <span class="aspect-tag">16:9</span>
              </div>
              <div class="hero-canvas-wrap">
                <canvas id="yt-hero-canvas" class="hero-canvas" width="640" height="360"></canvas>
              </div>
              <div class="showcase-footer">
                <div id="yt-hero-picks" class="showcase-picks">
                  ${FEATURED_INDICES.map((idx, pos) => {
                    const tpl = TEMPLATE_CATALOG[idx]!;
                    return `<button class="segmented-btn yt-hero-pick" data-tpl-index="${idx}" type="button" aria-pressed="${pos === 0}">${tpl.styleLabel}</button>`;
                  }).join('')}
                </div>
                <button id="yt-hero-customize" class="btn btn-primary" type="button" data-i18n="customizeBtn">${t.customizeBtn}</button>
              </div>
            </div>
          </div>
        </section>

        <section id="studio" class="studio-section">
          <div class="container">
            <div class="section-header">
              <div>
                <h2 data-i18n="studioHeading">${t.studioHeading}</h2>
                <p data-i18n="studioSubheading">${t.studioSubheading}</p>
              </div>
              <span id="yt-active-title" class="aspect-tag"></span>
            </div>

            <div class="studio-grid">
              <div class="studio-stage-card">
                <div class="studio-stage-viewport">
                  <canvas id="yt-studio-canvas" class="studio-canvas" width="960" height="540"></canvas>
                </div>

                <div class="transport-bar">
                  <button id="yt-play-toggle" class="btn" type="button">${t.pauseBtn}</button>
                  <button id="yt-step-back" class="btn" type="button" data-i18n="stepBackBtn">${t.stepBackBtn}</button>
                  <button id="yt-step-fwd" class="btn" type="button" data-i18n="stepForwardBtn">${t.stepForwardBtn}</button>
                  <input id="yt-timeline" class="timeline-range" type="range" min="0" max="1000" value="550" aria-label="Timeline scrubber" />
                  <span id="yt-time-readout" class="time-readout">0.00s</span>
                </div>

                <div class="export-bar">
                  <button id="yt-export-png" class="btn btn-primary" type="button" data-i18n="exportPngBtn">${t.exportPngBtn}</button>
                  <button id="yt-export-webm" class="btn" type="button" data-i18n="exportWebmBtn">${t.exportWebmBtn}</button>
                  <button id="yt-export-json" class="btn" type="button" data-i18n="exportJsonBtn">${t.exportJsonBtn}</button>
                  <span id="yt-studio-notice" class="studio-notice" role="status" aria-live="polite"></span>
                </div>
              </div>

              <form id="yt-props-form" class="studio-form-card">
                <div class="form-grid">
                  <div class="field is-full">
                    <label for="yt-prop-headline" data-i18n="fieldHeadline">${t.fieldHeadline}</label>
                    <input id="yt-prop-headline" type="text" maxlength="80" />
                  </div>
                  <div class="field is-full">
                    <label for="yt-prop-subline" data-i18n="fieldSubline">${t.fieldSubline}</label>
                    <input id="yt-prop-subline" type="text" maxlength="120" />
                  </div>
                  <div class="field">
                    <label for="yt-prop-badge" data-i18n="fieldBadge">${t.fieldBadge}</label>
                    <input id="yt-prop-badge" type="text" maxlength="32" />
                  </div>
                  <div class="field">
                    <label for="yt-prop-aspect" data-i18n="fieldAspect">${t.fieldAspect}</label>
                    <select id="yt-prop-aspect">
                      <option value="16:9">16:9 (1280×720)</option>
                      <option value="9:16">9:16 (720×1280)</option>
                    </select>
                  </div>
                  <div class="field">
                    <label for="yt-prop-metric-val" data-i18n="fieldMetricValue">${t.fieldMetricValue}</label>
                    <input id="yt-prop-metric-val" type="text" maxlength="24" />
                  </div>
                  <div class="field">
                    <label for="yt-prop-metric-lbl" data-i18n="fieldMetricLabel">${t.fieldMetricLabel}</label>
                    <input id="yt-prop-metric-lbl" type="text" maxlength="40" />
                  </div>
                  <div class="field is-full">
                    <label for="yt-prop-command" data-i18n="fieldCommand">${t.fieldCommand}</label>
                    <input id="yt-prop-command" type="text" maxlength="90" />
                  </div>
                  <div class="field is-full">
                    <label for="yt-prop-items" data-i18n="fieldItems">${t.fieldItems}</label>
                    <input id="yt-prop-items" type="text" maxlength="200" />
                  </div>
                  <div class="field">
                    <label for="yt-prop-accent" data-i18n="fieldAccent">${t.fieldAccent}</label>
                    <input id="yt-prop-accent" type="color" />
                  </div>
                  <div class="field">
                    <label for="yt-prop-bg" data-i18n="fieldBg">${t.fieldBg}</label>
                    <input id="yt-prop-bg" type="color" />
                  </div>
                  <div class="field is-full">
                    <label for="yt-prop-speed" data-i18n="fieldSpeed">${t.fieldSpeed}</label>
                    <input id="yt-prop-speed" type="range" min="0.5" max="2" step="0.1" value="1" />
                  </div>
                </div>
                <button id="yt-reset-props" class="btn" type="button" data-i18n="resetDefaultsBtn">${t.resetDefaultsBtn}</button>
              </form>
            </div>
          </div>
        </section>

        <section id="catalog" class="catalog-section">
          <div class="container">
            <div class="section-header">
              <h2 data-i18n="catalogHeading">${t.catalogHeading}</h2>
            </div>

            <div class="filter-toolbar">
              <input id="yt-search" class="search-input" type="search" placeholder="${t.searchPlaceholder}" aria-label="${t.catalogHeading}" />
              <select id="yt-aspect-filter" class="btn" aria-label="Aspect filter">
                <option value="all">${t.aspectAll}</option>
                <option value="16:9">16:9</option>
                <option value="9:16">9:16</option>
              </select>
            </div>

            <div id="yt-category-pills" class="category-pills" role="group" aria-label="Template categories">
              ${categoryOrder
                .map(
                  (cat) => `
                  <button class="cat-pill" data-cat="${cat}" type="button" aria-pressed="${cat === this.categoryFilter}">
                    <span data-cat-label="${cat}">${t.categories[cat]}</span>
                    <span class="count-badge">(${categoryCounts[cat]})</span>
                  </button>`,
                )
                .join('')}
            </div>

            <p id="yt-showing-bar" class="showing-bar"></p>
            <div id="yt-catalog-grid" class="catalog-grid"></div>
            <p id="yt-no-results" class="showing-bar" hidden data-i18n="noResults">${t.noResults}</p>
          </div>
        </section>

        <footer class="footer">
          <div class="container" data-i18n="footerNote">${t.footerNote}</div>
        </footer>
      </div>
    `;

    this.heroCanvas = this.q('#yt-hero-canvas');
    this.studioCanvas = this.q('#yt-studio-canvas');
    this.studioTimeInput = this.q('#yt-timeline');
    this.studioTimeReadout = this.q('#yt-time-readout');
    this.studioNotice = this.q('#yt-studio-notice');
    this.btnPlayToggle = this.q('#yt-play-toggle');
    this.btnExportWebm = this.q('#yt-export-webm');
    this.catalogGrid = this.q('#yt-catalog-grid');
    this.showingBar = this.q('#yt-showing-bar');
    this.emptyFilterMsg = this.q('#yt-no-results');
    this.searchInput = this.q('#yt-search');
    this.aspectSelect = this.q('#yt-aspect-filter');

    this.propHeadline = this.q('#yt-prop-headline');
    this.propSubline = this.q('#yt-prop-subline');
    this.propBadge = this.q('#yt-prop-badge');
    this.propMetricVal = this.q('#yt-prop-metric-val');
    this.propMetricLbl = this.q('#yt-prop-metric-lbl');
    this.propCommand = this.q('#yt-prop-command');
    this.propItems = this.q('#yt-prop-items');
    this.propAccent = this.q('#yt-prop-accent');
    this.propBg = this.q('#yt-prop-bg');
    this.propSpeed = this.q('#yt-prop-speed');
    this.propAspect = this.q('#yt-prop-aspect');
  }

  private bindEvents(): void {
    this.q('#yt-lang-en').addEventListener('click', () => this.setLanguage('en'));
    this.q('#yt-lang-fr').addEventListener('click', () => this.setLanguage('fr'));
    this.q('#yt-lang-ar').addEventListener('click', () => this.setLanguage('ar'));

    this.q('#yt-hero-3d').addEventListener('click', () => {
      this.setCategoryFilter('3d-launch');
      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
    });

    this.q('#yt-hero-customize').addEventListener('click', () => {
      this.selectTemplate(this.heroTemplate, true);
    });

    this.root.querySelectorAll<HTMLButtonElement>('.yt-hero-pick').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.tplIndex);
        const tpl = TEMPLATE_CATALOG[idx];
        if (tpl) {
          this.heroTemplate = tpl;
          this.heroProgress = 0.25;
          this.root.querySelectorAll('.yt-hero-pick').forEach((b) => {
            b.setAttribute('aria-pressed', String(b === btn));
          });
        }
      });
    });

    // Studio transport & export
    this.btnPlayToggle.addEventListener('click', () => {
      this.isPlaying = !this.isPlaying;
      this.syncPlayButton();
    });

    this.q('#yt-step-back').addEventListener('click', () => {
      this.isPlaying = false;
      this.syncPlayButton();
      const step = 1 / (this.activeTemplate.durationSec * 30);
      this.studioProgress = (this.studioProgress - step + 1) % 1;
      this.drawStudioFrame();
    });

    this.q('#yt-step-fwd').addEventListener('click', () => {
      this.isPlaying = false;
      this.syncPlayButton();
      const step = 1 / (this.activeTemplate.durationSec * 30);
      this.studioProgress = (this.studioProgress + step) % 1;
      this.drawStudioFrame();
    });

    this.studioTimeInput.addEventListener('input', () => {
      this.isPlaying = false;
      this.syncPlayButton();
      this.studioProgress = Number(this.studioTimeInput.value) / 1000;
      this.drawStudioFrame();
    });

    this.q('#yt-export-png').addEventListener('click', () => this.exportCurrentFramePng());
    this.btnExportWebm.addEventListener('click', () => void this.recordAndExportWebm());
    this.q('#yt-export-json').addEventListener('click', () => this.exportPresetJson());
    this.q('#yt-reset-props').addEventListener('click', () => {
      this.activeProps = { ...this.activeTemplate.defaultProps };
      this.activeAspect = this.activeTemplate.aspect;
      this.syncStudioForm();
      this.drawStudioFrame();
    });

    // Live property editing
    const bindPropInput = () => {
      this.activeProps = {
        headline: this.propHeadline.value,
        subline: this.propSubline.value,
        badge: this.propBadge.value,
        metricValue: this.propMetricVal.value,
        metricLabel: this.propMetricLbl.value,
        command: this.propCommand.value,
        items: this.propItems.value
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        accentColor: this.propAccent.value,
        bgColor: this.propBg.value,
        speed: Number(this.propSpeed.value) || 1,
      };
      this.activeAspect = this.propAspect.value === '9:16' ? '9:16' : '16:9';
      this.updateStudioCanvasDimensions();
      this.drawStudioFrame();
    };

    [
      this.propHeadline,
      this.propSubline,
      this.propBadge,
      this.propMetricVal,
      this.propMetricLbl,
      this.propCommand,
      this.propItems,
      this.propAccent,
      this.propBg,
      this.propSpeed,
      this.propAspect,
    ].forEach((el) => el.addEventListener('input', bindPropInput));

    // Catalog filters
    this.searchInput.addEventListener('input', () => {
      this.searchQuery = this.searchInput.value;
      this.renderCatalog();
    });
    this.aspectSelect.addEventListener('change', () => {
      const val = this.aspectSelect.value;
      this.aspectFilter = val === '16:9' || val === '9:16' ? val : 'all';
      this.renderCatalog();
    });
    this.root.querySelectorAll<HTMLButtonElement>('.cat-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = (btn.dataset.cat as 'all' | TemplateCategory) || 'all';
        this.setCategoryFilter(cat);
      });
    });
  }

  private setCategoryFilter(cat: 'all' | TemplateCategory): void {
    this.categoryFilter = cat;
    this.root.querySelectorAll<HTMLButtonElement>('.cat-pill').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.cat === cat));
    });
    this.renderCatalog();
  }

  private setLanguage(lang: Language): void {
    if (this.lang === lang) return;
    this.lang = lang;
    this.syncLanguageUI();
    this.renderCatalog();
  }

  private syncLanguageUI(): void {
    const t = this.t();
    document.documentElement.lang = this.lang;
    document.documentElement.dir = t.dir;

    this.q('#yt-lang-en').setAttribute('aria-pressed', String(this.lang === 'en'));
    this.q('#yt-lang-fr').setAttribute('aria-pressed', String(this.lang === 'fr'));
    this.q('#yt-lang-ar').setAttribute('aria-pressed', String(this.lang === 'ar'));

    this.root.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n as keyof typeof t;
      const val = t[key];
      if (typeof val === 'string') el.textContent = val;
    });

    this.root.querySelectorAll<HTMLElement>('[data-cat-label]').forEach((el) => {
      const cat = el.dataset.catLabel as 'all' | TemplateCategory;
      el.textContent = t.categories[cat];
    });

    this.searchInput.placeholder = t.searchPlaceholder;
    this.aspectSelect.options[0]!.textContent = t.aspectAll;
    this.syncPlayButton();
    this.q('#yt-active-title').textContent = `#${String(this.activeTemplate.index).padStart(3, '0')} • ${this.getTemplateTitle(this.activeTemplate)}`;
  }

  private syncPlayButton(): void {
    const t = this.t();
    this.btnPlayToggle.textContent = this.isPlaying ? t.pauseBtn : t.playBtn;
  }

  public selectTemplate(tpl: VideoTemplate, scrollToStudio = false): void {
    this.activeTemplate = tpl;
    this.activeProps = { ...tpl.defaultProps };
    this.activeAspect = tpl.aspect;
    this.studioProgress = 0.45;
    this.syncStudioForm();
    this.drawStudioFrame();
    this.q('#yt-active-title').textContent = `#${String(tpl.index).padStart(3, '0')} • ${this.getTemplateTitle(tpl)}`;

    this.root.querySelectorAll<HTMLElement>('.tpl-card').forEach((card) => {
      card.classList.toggle('is-active', card.dataset.tplId === tpl.id);
    });

    if (scrollToStudio) {
      document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth' });
    }
  }

  private syncStudioForm(): void {
    this.propHeadline.value = this.activeProps.headline;
    this.propSubline.value = this.activeProps.subline;
    this.propBadge.value = this.activeProps.badge;
    this.propMetricVal.value = this.activeProps.metricValue;
    this.propMetricLbl.value = this.activeProps.metricLabel;
    this.propCommand.value = this.activeProps.command;
    this.propItems.value = this.activeProps.items.join(', ');
    this.propAccent.value = this.activeProps.accentColor;
    this.propBg.value = this.activeProps.bgColor;
    this.propSpeed.value = String(this.activeProps.speed);
    this.propAspect.value = this.activeAspect;
    this.updateStudioCanvasDimensions();
  }

  private updateStudioCanvasDimensions(): void {
    const targetW = this.activeAspect === '9:16' ? 540 : 960;
    const targetH = this.activeAspect === '9:16' ? 960 : 540;
    if (this.studioCanvas.width !== targetW || this.studioCanvas.height !== targetH) {
      this.studioCanvas.width = targetW;
      this.studioCanvas.height = targetH;
    }
  }

  private drawHeroFrame(): void {
    const ctx = this.heroCanvas.getContext('2d');
    if (!ctx) return;
    renderSceneFrame(
      ctx,
      this.heroCanvas.width,
      this.heroCanvas.height,
      this.heroTemplate,
      this.heroTemplate.defaultProps,
      this.heroProgress,
    );
  }

  private drawStudioFrame(): void {
    const ctx = this.studioCanvas.getContext('2d');
    if (!ctx) return;
    renderSceneFrame(
      ctx,
      this.studioCanvas.width,
      this.studioCanvas.height,
      this.activeTemplate,
      this.activeProps,
      this.studioProgress,
    );
    this.studioTimeInput.value = String(Math.round(this.studioProgress * 1000));
    const sec = (this.studioProgress * this.activeTemplate.durationSec).toFixed(2);
    const total = this.activeTemplate.durationSec.toFixed(2);
    this.studioTimeReadout.textContent = `${sec}s / ${total}s`;
  }

  private startLoop(): void {
    const tick = (nowMs: number) => {
      if (this.lastTickMs === 0) this.lastTickMs = nowMs;
      const dt = Math.min(0.08, (nowMs - this.lastTickMs) / 1000);
      this.lastTickMs = nowMs;

      this.heroProgress = (this.heroProgress + dt / this.heroTemplate.durationSec) % 1;
      this.drawHeroFrame();

      if (this.isPlaying && !this.isRecording) {
        const speed = Math.max(0.25, this.activeProps.speed);
        this.studioProgress =
          (this.studioProgress + (dt * speed) / this.activeTemplate.durationSec) % 1;
        this.drawStudioFrame();
      }

      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private renderCatalog(): void {
    const t = this.t();
    const list = this.getFilteredTemplates();
    this.showingBar.textContent = t.showingCount(list.length, TEMPLATE_CATALOG.length);
    this.emptyFilterMsg.hidden = list.length > 0;

    this.observer?.disconnect();
    this.cardCanvases.clear();
    this.catalogGrid.innerHTML = '';

    const frag = document.createDocumentFragment();
    list.forEach((tpl, idx) => {
      const card = document.createElement('article');
      card.className = `tpl-card ${tpl.id === this.activeTemplate.id ? 'is-active' : ''}`;
      card.dataset.tplId = tpl.id;

      const thumbW = tpl.aspect === '9:16' ? 180 : 320;
      const thumbH = tpl.aspect === '9:16' ? 320 : 180;

      const thumbWrap = document.createElement('div');
      thumbWrap.className = 'tpl-thumb-wrap';
      const canvas = document.createElement('canvas');
      canvas.className = 'tpl-thumb-canvas';
      canvas.width = thumbW;
      canvas.height = thumbH;
      canvas.setAttribute('aria-label', this.getTemplateTitle(tpl));
      thumbWrap.appendChild(canvas);

      const body = document.createElement('div');
      body.className = 'tpl-body';

      const meta = document.createElement('div');
      meta.className = 'tpl-meta';
      meta.innerHTML = `<span>#${String(tpl.index).padStart(3, '0')} • ${tpl.styleLabel}</span><span class="aspect-tag">${tpl.aspect}</span>`;

      const titleEl = document.createElement('h3');
      titleEl.className = 'tpl-title';
      titleEl.textContent = this.getTemplateTitle(tpl);

      const actions = document.createElement('div');
      actions.className = 'tpl-actions';
      const catSpan = document.createElement('span');
      catSpan.className = 'aspect-tag';
      catSpan.textContent = t.categories[tpl.category];

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn';
      editBtn.textContent = t.customizeBtn;
      editBtn.addEventListener('click', () => this.selectTemplate(tpl, true));
      thumbWrap.addEventListener('click', () => this.selectTemplate(tpl, true));

      actions.append(catSpan, editBtn);
      body.append(meta, titleEl, actions);
      card.append(thumbWrap, body);
      frag.appendChild(card);

      this.cardCanvases.set(tpl.id, canvas);
      // Render top 12 immediately so initial viewport is crisp right away
      if (idx < 12) {
        this.renderThumbnailCanvas(tpl, canvas);
      }
    });

    this.catalogGrid.appendChild(frag);

    if (typeof IntersectionObserver !== 'undefined') {
      this.observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const card = entry.target as HTMLElement;
            const id = card.dataset.tplId;
            if (!id) continue;
            const tpl = TEMPLATE_CATALOG.find((item) => item.id === id);
            const canvas = this.cardCanvases.get(id);
            if (tpl && canvas && !canvas.dataset.rendered) {
              this.renderThumbnailCanvas(tpl, canvas);
            }
            this.observer?.unobserve(card);
          }
        },
        { rootMargin: '250px' },
      );

      this.catalogGrid.querySelectorAll('.tpl-card').forEach((card) => {
        this.observer?.observe(card);
      });
    } else {
      list.forEach((tpl) => {
        const canvas = this.cardCanvases.get(tpl.id);
        if (canvas) this.renderThumbnailCanvas(tpl, canvas);
      });
    }
  }

  private renderThumbnailCanvas(tpl: VideoTemplate, canvas: HTMLCanvasElement): void {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderSceneFrame(ctx, canvas.width, canvas.height, tpl, tpl.defaultProps, 0.65);
    canvas.dataset.rendered = '1';
  }

  private triggerBlobDownload(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    try {
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      this.studioNotice.textContent = this.t().exportedNotice(filename);
    } finally {
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  }

  private exportCurrentFramePng(): void {
    this.drawStudioFrame();
    const filename = `explainer-${this.activeTemplate.id}.png`;
    this.studioCanvas.toBlob((blob) => {
      if (blob) this.triggerBlobDownload(blob, filename);
    }, 'image/png');
  }

  private exportPresetJson(): void {
    const payload = {
      templateId: this.activeTemplate.id,
      engine: this.activeTemplate.engine,
      aspect: this.activeAspect,
      durationSec: this.activeTemplate.durationSec,
      props: this.activeProps,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    this.triggerBlobDownload(blob, `explainer-${this.activeTemplate.id}.json`);
  }

  private async recordAndExportWebm(): Promise<void> {
    if (
      typeof MediaRecorder === 'undefined' ||
      typeof this.studioCanvas.captureStream !== 'function'
    ) {
      this.studioNotice.textContent = this.t().webmUnsupported;
      return;
    }
    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9'
      : MediaRecorder.isTypeSupported('video/webm')
        ? 'video/webm'
        : '';
    if (!mimeType) {
      this.studioNotice.textContent = this.t().webmUnsupported;
      return;
    }

    this.isRecording = true;
    this.btnExportWebm.disabled = true;
    this.btnExportWebm.textContent = this.t().recordingLabel;

    const stream = this.studioCanvas.captureStream(30);
    const recorder = new MediaRecorder(stream, { mimeType });
    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    const donePromise = new Promise<void>((resolve) => {
      recorder.onstop = () => resolve();
    });

    const totalMs = Math.min(2500, Math.round((this.activeTemplate.durationSec / this.activeProps.speed) * 1000));
    const start = performance.now();
    recorder.start();

    await new Promise<void>((resolve) => {
      const step = (now: number) => {
        const p = Math.min(1, (now - start) / totalMs);
        this.studioProgress = p;
        this.drawStudioFrame();
        if (p < 1) {
          requestAnimationFrame(step);
        } else {
          resolve();
        }
      };
      requestAnimationFrame(step);
    });

    recorder.stop();
    await donePromise;
    stream.getTracks().forEach((track) => track.stop());

    const blob = new Blob(chunks, { type: 'video/webm' });
    this.triggerBlobDownload(blob, `explainer-${this.activeTemplate.id}.webm`);

    this.isRecording = false;
    this.btnExportWebm.disabled = false;
    this.btnExportWebm.textContent = this.t().exportWebmBtn;
  }

  public dispose(): void {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.observer?.disconnect();
  }
}
