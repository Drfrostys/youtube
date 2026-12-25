import type { Language, TemplateCategory } from './engine/types';

export interface Translations {
  readonly dir: 'ltr' | 'rtl';
  readonly appName: string;
  readonly offlineBadge: string;
  readonly navTemplates: string;
  readonly navStudio: string;
  readonly heroPill: string;
  readonly heroTitle: string;
  readonly heroSubtitle: string;
  readonly heroExploreBtn: string;
  readonly hero3DBtn: string;
  readonly heroStudioBtn: string;
  readonly statTemplates: string;
  readonly stat3D: string;
  readonly statCost: string;
  readonly statLicense: string;
  readonly heroPlayerTitle: string;
  readonly customizeBtn: string;
  readonly studioHeading: string;
  readonly studioSubheading: string;
  readonly playBtn: string;
  readonly pauseBtn: string;
  readonly stepBackBtn: string;
  readonly stepForwardBtn: string;
  readonly exportPngBtn: string;
  readonly exportWebmBtn: string;
  readonly recordingLabel: string;
  readonly exportJsonBtn: string;
  readonly resetDefaultsBtn: string;
  readonly fieldHeadline: string;
  readonly fieldSubline: string;
  readonly fieldBadge: string;
  readonly fieldMetricValue: string;
  readonly fieldMetricLabel: string;
  readonly fieldCommand: string;
  readonly fieldItems: string;
  readonly fieldAccent: string;
  readonly fieldBg: string;
  readonly fieldSpeed: string;
  readonly fieldAspect: string;
  readonly catalogHeading: string;
  readonly searchPlaceholder: string;
  readonly aspectAll: string;
  readonly noResults: string;
  readonly showingCount: (shown: number, total: number) => string;
  readonly categories: Readonly<Record<'all' | TemplateCategory, string>>;
  readonly webmUnsupported: string;
  readonly exportedNotice: (filename: string) => string;
  readonly footerNote: string;
}

const en: Translations = {
  dir: 'ltr',
  appName: 'Explainer Studio',
  offlineBadge: 'Offline • Zero AI Cost',
  navTemplates: '132 Templates',
  navStudio: 'Live Studio',
  heroPill: 'MIT Open Source • 132 Deterministic Templates • Zero AI Cost',
  heroTitle: 'Replicate iconic YouTube 3D & explainer styles in pure code.',
  heroSubtitle:
    'Explore 132 deterministic templates—including 32 3D developer launches, CLI demos, 9:16 Shorts, animated charts, and diagrams. Edit every parameter live and export crisp frames or offline video with zero AI bills.',
  heroExploreBtn: 'Explore 132 Templates',
  hero3DBtn: 'Browse 32 3D Launches',
  heroStudioBtn: 'Open Live Studio',
  statTemplates: '132 Templates',
  stat3D: '32 3D Launches',
  statCost: '$0 AI Cost',
  statLicense: 'MIT License',
  heroPlayerTitle: 'Live Deterministic Showcase',
  customizeBtn: 'Customize',
  studioHeading: 'Live Deterministic Studio',
  studioSubheading: 'Edit properties in real time, scrub frame-by-frame, and export locally without servers.',
  playBtn: 'Play',
  pauseBtn: 'Pause',
  stepBackBtn: '-1f',
  stepForwardBtn: '+1f',
  exportPngBtn: 'Export PNG Frame',
  exportWebmBtn: 'Record WebM',
  recordingLabel: 'Recording...',
  exportJsonBtn: 'Export Preset JSON',
  resetDefaultsBtn: 'Reset Defaults',
  fieldHeadline: 'Headline',
  fieldSubline: 'Subtitle',
  fieldBadge: 'Badge',
  fieldMetricValue: 'Metric value',
  fieldMetricLabel: 'Metric label',
  fieldCommand: 'CLI / Code line',
  fieldItems: 'Items (comma-separated)',
  fieldAccent: 'Accent color',
  fieldBg: 'Background',
  fieldSpeed: 'Speed',
  fieldAspect: 'Aspect ratio',
  catalogHeading: 'Template Catalog',
  searchPlaceholder: 'Search 132 templates (3D, CLI, Shorts, charts, Arabic)...',
  aspectAll: 'All aspects',
  noResults: 'No templates match your current filter.',
  showingCount: (shown, total) => `Showing ${shown} of ${total} deterministic templates`,
  categories: {
    all: 'All Styles',
    '3d-launch': '3D Launches',
    'cli-demo': 'CLI Demos',
    shorts: 'Shorts (9:16)',
    'data-viz': 'Data & Charts',
    explainer: 'Explainers',
    thumbnail: 'Hooks & Cards',
  },
  webmUnsupported: 'WebM MediaRecorder is unavailable in this browser; PNG and JSON export remain ready.',
  exportedNotice: (name) => `Saved ${name} locally.`,
  footerNote: '100% deterministic pure TypeScript + Canvas rendering • MIT Licensed • Zero tracking or external requests.',
};

const fr: Translations = {
  dir: 'ltr',
  appName: 'Explainer Studio',
  offlineBadge: 'Hors ligne • Coût IA nul',
  navTemplates: '132 Modèles',
  navStudio: 'Studio en direct',
  heroPill: 'Open Source MIT • 132 Modèles Déterministes • Coût IA nul',
  heroTitle: 'Reproduisez les styles vidéo YouTube 3D et explicatifs en pur code.',
  heroSubtitle:
    'Parcourez 132 modèles déterministes, dont 32 lancements 3D développeurs, démos CLI, Shorts 9:16, graphiques et schémas. Modifiez chaque paramètre en direct et exportez hors ligne sans frais IA.',
  heroExploreBtn: 'Explorer 132 modèles',
  hero3DBtn: '32 Lancements 3D',
  heroStudioBtn: 'Ouvrir le Studio',
  statTemplates: '132 Modèles',
  stat3D: '32 Lancements 3D',
  statCost: '0 $ Coût IA',
  statLicense: 'Licence MIT',
  heroPlayerTitle: 'Aperçu Déterministe en Direct',
  customizeBtn: 'Personnaliser',
  studioHeading: 'Studio Déterministe en Direct',
  studioSubheading: 'Modifiez les paramètres en temps réel, parcourez image par image et exportez localement.',
  playBtn: 'Lire',
  pauseBtn: 'Pause',
  stepBackBtn: '-1i',
  stepForwardBtn: '+1i',
  exportPngBtn: 'Exporter PNG',
  exportWebmBtn: 'Enregistrer WebM',
  recordingLabel: 'Enregistrement...',
  exportJsonBtn: 'Exporter JSON',
  resetDefaultsBtn: 'Réinitialiser',
  fieldHeadline: 'Titre principal',
  fieldSubline: 'Sous-titre',
  fieldBadge: 'Badge',
  fieldMetricValue: 'Valeur clé',
  fieldMetricLabel: 'Libellé métrique',
  fieldCommand: 'Ligne CLI / Code',
  fieldItems: 'Éléments (séparés par virgule)',
  fieldAccent: 'Couleur d’accent',
  fieldBg: 'Arrière-plan',
  fieldSpeed: 'Vitesse',
  fieldAspect: 'Format',
  catalogHeading: 'Catalogue de Modèles',
  searchPlaceholder: 'Rechercher parmi 132 modèles (3D, CLI, Shorts, graphiques)...',
  aspectAll: 'Tous formats',
  noResults: 'Aucun modèle ne correspond à ce filtre.',
  showingCount: (shown, total) => `Affichage de ${shown} sur ${total} modèles déterministes`,
  categories: {
    all: 'Tous les styles',
    '3d-launch': 'Lancements 3D',
    'cli-demo': 'Démos CLI',
    shorts: 'Shorts (9:16)',
    'data-viz': 'Données & Graphiques',
    explainer: 'Schémas & Récits',
    thumbnail: 'Accroches & Cartes',
  },
  webmUnsupported: 'MediaRecorder WebM indisponible dans ce navigateur ; l’export PNG et JSON reste actif.',
  exportedNotice: (name) => `${name} enregistré localement.`,
  footerNote: 'Rendu 100 % déterministe TypeScript + Canvas • Licence MIT • Zéro suivi ni requête externe.',
};

const ar: Translations = {
  dir: 'rtl',
  appName: 'Explainer Studio',
  offlineBadge: 'دون اتصال • بدون تكلفة ذكاء اصطناعي',
  navTemplates: '132 قالبًا',
  navStudio: 'الاستوديو المباشر',
  heroPill: 'مفتوح المصدر MIT • 132 قالبًا حتميًا • بدون تكلفة ذكاء اصطناعي',
  heroTitle: 'قوالب فيديو يوتيوب 3D والرسوم التوضيحية بالكود فقط.',
  heroSubtitle:
    'مكتبة شاملة تضم 132 قالبًا حتميًا تشمل 32 قالبًا لإطلاقات 3D للمطورين وعروض CLI وShorts 9:16 والرسوم البيانية. عدّل النصوص والألوان مباشرة وصدّر محليًا دون أي تكلفة للذكاء الاصطناعي.',
  heroExploreBtn: 'استكشف 132 قالبًا',
  hero3DBtn: 'تصفّح 32 قالب 3D',
  heroStudioBtn: 'افتح الاستوديو المباشر',
  statTemplates: '132 قالبًا',
  stat3D: '32 إطلاق 3D',
  statCost: '0$ تكلفة ذكاء',
  statLicense: 'ترخيص MIT',
  heroPlayerTitle: 'معاينة حتمية مباشرة بالكود',
  customizeBtn: 'تعديل في الاستوديو',
  studioHeading: 'الاستوديو التفاعلي الحتمي',
  studioSubheading: 'عدّل خصائص القالب لحظيًا وتحكّم بالجدول الزمني وصدّر إطارات PNG أو فيديو WebM أو إعدادات JSON محليًا.',
  playBtn: 'تشغيل',
  pauseBtn: 'إيقاف مؤقت',
  stepBackBtn: 'إطار -1',
  stepForwardBtn: 'إطار +1',
  exportPngBtn: 'تصدير إطار PNG',
  exportWebmBtn: 'تسجيل فيديو WebM',
  recordingLabel: 'جارٍ التسجيل...',
  exportJsonBtn: 'تصدير إعدادات JSON',
  resetDefaultsBtn: 'استعادة الافتراضي',
  fieldHeadline: 'العنوان الرئيسي',
  fieldSubline: 'النص الفرعي',
  fieldBadge: 'الشارة',
  fieldMetricValue: 'القيمة الرقمية',
  fieldMetricLabel: 'وصف القيمة',
  fieldCommand: 'سطر الأوامر / الكود',
  fieldItems: 'العناصر (مفصولة بفاصلة)',
  fieldAccent: 'لون التمييز',
  fieldBg: 'لون الخلفية',
  fieldSpeed: 'السرعة',
  fieldAspect: 'نسبة العرض',
  catalogHeading: 'مكتبة القوالب الحتمية',
  searchPlaceholder: 'ابحث في 132 قالبًا (3D، طرفية، Shorts، رسوم بيانية)...',
  aspectAll: 'جميع المقاسات',
  noResults: 'لا توجد قوالب مطابقة لخيارات البحث الحالية.',
  showingCount: (shown, total) => `عرض ${shown} من أصل ${total} قالبًا حتميًا`,
  categories: {
    all: 'كل الأنماط',
    '3d-launch': 'إطلاقات 3D',
    'cli-demo': 'عروض CLI',
    shorts: 'فيديوهات Shorts',
    'data-viz': 'رسوم بيانية',
    explainer: 'شروحات ومخططات',
    thumbnail: 'عناوين وبطاقات',
  },
  webmUnsupported: 'تسجيل WebM غير مدعوم في هذا المتصفح؛ تصدير PNG وJSON يعملان بالكامل.',
  exportedNotice: (name) => `تم حفظ ${name} محليًا.`,
  footerNote: 'توليد حتمي 100% بلغة TypeScript وCanvas • ترخيص MIT • دون تتبع أو طلبات خارجية.',
};

export const TRANSLATIONS: Record<Language, Translations> = { en, fr, ar };
