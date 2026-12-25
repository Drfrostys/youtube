export type Language = 'en' | 'fr' | 'ar';

export type TemplateCategory =
  | '3d-launch'
  | 'cli-demo'
  | 'shorts'
  | 'data-viz'
  | 'explainer'
  | 'thumbnail';

export type MotionEngineId =
  | 'iso3d'
  | 'terminal'
  | 'shorts'
  | 'charts'
  | 'diagram'
  | 'codeDiff'
  | 'editorial'
  | 'hookCard';

export type AspectRatioId = '16:9' | '9:16';

export interface ScenePalette {
  readonly bgA: string;
  readonly bgB: string;
  readonly surface: string;
  readonly accent: string;
  readonly accentAlt: string;
  readonly text: string;
  readonly muted: string;
}

export interface TemplateProps {
  readonly headline: string;
  readonly subline: string;
  readonly badge: string;
  readonly metricValue: string;
  readonly metricLabel: string;
  readonly command: string;
  readonly items: readonly string[];
  readonly accentColor: string;
  readonly bgColor: string;
  readonly speed: number;
}

export interface VideoTemplate {
  readonly id: string;
  readonly index: number;
  readonly title: string;
  readonly titleFr: string;
  readonly titleAr: string;
  readonly category: TemplateCategory;
  readonly engine: MotionEngineId;
  readonly variant: number;
  readonly styleLabel: string;
  readonly aspect: AspectRatioId;
  readonly durationSec: number;
  readonly palette: ScenePalette;
  readonly defaultProps: TemplateProps;
}
