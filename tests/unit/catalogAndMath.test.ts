import { describe, expect, it } from 'vitest';
import { clamp01, easeOutCubic, seededUnit } from '../../src/engine/math';
import { rotateAndProject } from '../../src/engine/math3d';
import { TRANSLATIONS } from '../../src/i18n';
import { CATEGORY_COUNTS, TEMPLATE_CATALOG } from '../../src/templates/catalog';

describe('template catalog (132 deterministic templates)', () => {
  it('contains exactly 132 templates with 32 3D developer launches', () => {
    expect(TEMPLATE_CATALOG).toHaveLength(132);
    expect(CATEGORY_COUNTS['3d-launch']).toBe(32);
    expect(CATEGORY_COUNTS['cli-demo']).toBe(24);
    expect(CATEGORY_COUNTS.shorts).toBe(24);
    expect(CATEGORY_COUNTS['data-viz']).toBe(20);
    expect(CATEGORY_COUNTS.explainer).toBe(20);
    expect(CATEGORY_COUNTS.thumbnail).toBe(12);
  });

  it('has unique IDs, contiguous indices 1..132, and complete localized metadata', () => {
    const ids = new Set<string>();
    TEMPLATE_CATALOG.forEach((tpl, idx) => {
      expect(tpl.index).toBe(idx + 1);
      expect(ids.has(tpl.id)).toBe(false);
      ids.add(tpl.id);
      expect(tpl.title.trim().length).toBeGreaterThan(0);
      expect(tpl.titleFr.trim().length).toBeGreaterThan(0);
      expect(tpl.titleAr.trim().length).toBeGreaterThan(0);
      expect(tpl.durationSec).toBeGreaterThan(0);
      expect(tpl.defaultProps.items.length).toBeGreaterThanOrEqual(3);
    });
  });
});

describe('deterministic math, 3D projection, and trilingual i18n', () => {
  it('produces reproducible seeded values and projected 3D points', () => {
    expect(seededUnit(42)).toBe(seededUnit(42));
    expect(seededUnit(42)).toBeGreaterThanOrEqual(0);
    expect(seededUnit(42)).toBeLessThan(1);
    expect(clamp01(-0.4)).toBe(0);
    expect(clamp01(1.8)).toBe(1);
    expect(easeOutCubic(0)).toBe(0);
    expect(easeOutCubic(1)).toBe(1);

    const p1 = rotateAndProject({ x: 40, y: -20, z: 30 }, 0.4, 0.8, 0, 400, 460, 480, 270);
    const p2 = rotateAndProject({ x: 40, y: -20, z: 30 }, 0.4, 0.8, 0, 400, 460, 480, 270);
    expect(p1).toEqual(p2);
    expect(Number.isFinite(p1.x)).toBe(true);
    expect(Number.isFinite(p1.y)).toBe(true);
  });

  it('has matching EN, FR, and AR translation keys with Arabic dir=rtl', () => {
    const enKeys = Object.keys(TRANSLATIONS.en).sort();
    expect(Object.keys(TRANSLATIONS.fr).sort()).toEqual(enKeys);
    expect(Object.keys(TRANSLATIONS.ar).sort()).toEqual(enKeys);

    expect(TRANSLATIONS.en.dir).toBe('ltr');
    expect(TRANSLATIONS.fr.dir).toBe('ltr');
    expect(TRANSLATIONS.ar.dir).toBe('rtl');
    expect(Object.keys(TRANSLATIONS.ar.categories).sort()).toEqual(
      Object.keys(TRANSLATIONS.en.categories).sort(),
    );
  });
});
