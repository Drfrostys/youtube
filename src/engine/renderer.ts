import {
  clamp01,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  hexToRgba,
  lerp,
  seededUnit,
  segmentProgress,
} from './math';
import { drawProjectedBox } from './math3d';
import type { TemplateProps, VideoTemplate } from './types';

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawBackdrop(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  bgColor: string,
  bgAlt: string,
  accent: string,
  progress: number,
  seed: number,
): void {
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, bgColor);
  grad.addColorStop(1, bgAlt);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Soft deterministic radial glow
  const glowX = width * (0.25 + 0.5 * Math.sin(progress * Math.PI + seed) * 0.25 + 0.25);
  const glowY = height * 0.35;
  const rad = ctx.createRadialGradient(glowX, glowY, 10, glowX, glowY, Math.max(width, height) * 0.65);
  rad.addColorStop(0, hexToRgba(accent, 0.2));
  rad.addColorStop(1, hexToRgba(accent, 0));
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, width, height);

  // Subtle deterministic particles
  for (let i = 0; i < 24; i += 1) {
    const px = seededUnit(seed * 97 + i * 13) * width;
    const baseY = seededUnit(seed * 53 + i * 29) * height;
    const drift = (progress * 32 * (0.4 + seededUnit(i + 7))) % height;
    const py = (baseY - drift + height) % height;
    const radius = 1 + seededUnit(seed + i * 5) * 1.8;
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, Math.PI * 2);
    ctx.fillStyle = hexToRgba('#ffffff', 0.08 + seededUnit(i) * 0.12);
    ctx.fill();
  }
}

function drawPerspectiveGrid(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  accent: string,
  progress: number,
): void {
  const horizonY = height * 0.62;
  ctx.save();
  ctx.strokeStyle = hexToRgba(accent, 0.22);
  ctx.lineWidth = 1;

  // Radial lines from vanishing point
  const vx = width * 0.5;
  for (let i = -8; i <= 8; i += 1) {
    ctx.beginPath();
    ctx.moveTo(vx + i * (width * 0.03), horizonY);
    ctx.lineTo(vx + i * (width * 0.18), height);
    ctx.stroke();
  }

  // Scrolling horizontal perspective lines
  const offset = (progress * 3) % 1;
  for (let j = 0; j < 7; j += 1) {
    const t = (j + offset) / 7;
    const y = horizonY + Math.pow(t, 1.8) * (height - horizonY);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBadge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  label: string,
  accent: string,
  scale: number,
  alpha = 1,
): void {
  if (!label.trim()) return;
  ctx.save();
  ctx.globalAlpha = clamp01(alpha);
  ctx.font = `700 ${Math.round(13 * scale)}px system-ui, -apple-system, sans-serif`;
  const textW = ctx.measureText(label).width;
  const padX = 14 * scale;
  const h = 28 * scale;
  const w = textW + padX * 2;
  roundRectPath(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = hexToRgba(accent, 0.18);
  ctx.fill();
  ctx.strokeStyle = hexToRgba(accent, 0.65);
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#f8fafc';
  ctx.fillText(label, x + padX, y + 18.5 * scale);
  ctx.restore();
}

function drawHeaderCopy(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  maxWidth: number,
  props: TemplateProps,
  textColor: string,
  mutedColor: string,
  accent: string,
  scale: number,
  progress: number,
  centerAlign = false,
): void {
  const enterBadge = easeOutCubic(segmentProgress(progress, 0.02, 0.25));
  const enterTitle = easeOutCubic(segmentProgress(progress, 0.08, 0.36));
  const enterSub = easeOutCubic(segmentProgress(progress, 0.18, 0.48));

  ctx.save();
  ctx.textAlign = centerAlign ? 'center' : 'left';

  if (props.badge) {
    if (centerAlign) {
      ctx.font = `700 ${Math.round(13 * scale)}px system-ui, -apple-system, sans-serif`;
      const bw = ctx.measureText(props.badge).width + 28 * scale;
      ctx.save();
      ctx.textAlign = 'left';
      drawBadge(ctx, x - bw / 2, y + (1 - enterBadge) * 14, props.badge, accent, scale, enterBadge);
      ctx.restore();
    } else {
      drawBadge(ctx, x, y + (1 - enterBadge) * 14, props.badge, accent, scale, enterBadge);
    }
  }

  ctx.globalAlpha = enterTitle;
  ctx.font = `800 ${Math.round(40 * scale)}px system-ui, -apple-system, sans-serif`;
  ctx.fillStyle = textColor;
  const titleY = y + 78 * scale + (1 - enterTitle) * 20 * scale;
  ctx.fillText(props.headline, x, titleY, maxWidth);

  ctx.globalAlpha = enterSub;
  ctx.font = `500 ${Math.round(19 * scale)}px system-ui, -apple-system, sans-serif`;
  ctx.fillStyle = mutedColor;
  const subY = titleY + 34 * scale + (1 - enterSub) * 14 * scale;
  ctx.fillText(props.subline, x, subY, maxWidth);

  ctx.restore();
}

function renderIso3D(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tpl: VideoTemplate,
  props: TemplateProps,
  progress: number,
): void {
  const isPortrait = h > w;
  const scale = Math.min(w, h) / 720;
  drawPerspectiveGrid(ctx, w, h, props.accentColor, progress);

  const stageCx = isPortrait ? w * 0.5 : w * 0.68;
  const stageCy = isPortrait ? h * 0.63 : h * 0.55;
  const fov = 420 * scale;
  const dist = 460;
  const variant = tpl.variant % 4;
  const rise = easeOutBack(segmentProgress(progress, 0.05, 0.52));
  const spin = progress * Math.PI * 0.85 + tpl.index * 0.25;

  if (variant === 0) {
    // 3 stacked glowing product monolith slabs
    const colors = [tpl.palette.surface, props.accentColor, tpl.palette.accentAlt];
    for (let i = 0; i < 3; i += 1) {
      const layerEnter = easeOutBack(segmentProgress(progress, 0.08 + i * 0.1, 0.45 + i * 0.1));
      const yOffset = (1 - i) * 62 - (1 - layerEnter) * 90;
      drawProjectedBox(
        ctx,
        {
          cx: 0,
          cy: yOffset,
          cz: 0,
          w: 190 - i * 24,
          h: 36,
          d: 140 - i * 16,
          color: colors[i]!,
          strokeColor: hexToRgba('#ffffff', 0.25),
        },
        0.48,
        spin * 0.6,
        0,
        fov,
        dist,
        stageCx,
        stageCy,
      );
    }
  } else if (variant === 1) {
    // Orbiting microservice cluster around glowing central core
    drawProjectedBox(
      ctx,
      {
        cx: 0,
        cy: 0,
        cz: 0,
        w: 110 * rise,
        h: 110 * rise,
        d: 110 * rise,
        color: props.accentColor,
        strokeColor: hexToRgba('#ffffff', 0.35),
      },
      0.42,
      spin,
      0.1,
      fov,
      dist,
      stageCx,
      stageCy,
    );
    for (let i = 0; i < 4; i += 1) {
      const angle = spin + (i * Math.PI) / 2;
      const orbitR = 135 * easeOutCubic(segmentProgress(progress, 0.15, 0.6));
      drawProjectedBox(
        ctx,
        {
          cx: Math.cos(angle) * orbitR,
          cy: Math.sin(angle * 2) * 28,
          cz: Math.sin(angle) * orbitR,
          w: 44,
          h: 44,
          d: 44,
          color: i % 2 === 0 ? tpl.palette.accentAlt : tpl.palette.surface,
          strokeColor: hexToRgba('#ffffff', 0.3),
        },
        0.4,
        -spin,
        0,
        fov,
        dist,
        stageCx,
        stageCy,
      );
    }
  } else if (variant === 2) {
    // 3x2 Server / Benchmark 3D pillars rising in staggered wave
    for (let gx = -1; gx <= 1; gx += 1) {
      for (let gz = 0; gz <= 1; gz += 1) {
        const idx = (gx + 1) * 2 + gz;
        const barRise = easeOutBack(segmentProgress(progress, 0.08 + idx * 0.06, 0.55 + idx * 0.06));
        const hBar = (75 + ((idx * 37) % 90)) * barRise;
        drawProjectedBox(
          ctx,
          {
            cx: gx * 82,
            cy: 75 - hBar / 2,
            cz: (gz - 0.5) * 82,
            w: 46,
            h: Math.max(8, hBar),
            d: 46,
            color: idx === 4 ? props.accentColor : tpl.palette.accentAlt,
            strokeColor: hexToRgba('#ffffff', 0.25),
          },
          0.46,
          0.65 + progress * 0.45,
          0,
          fov,
          dist,
          stageCx,
          stageCy,
        );
      }
    }
  } else {
    // Hero launch cube + floating platform + metric monolith
    drawProjectedBox(
      ctx,
      {
        cx: 0,
        cy: 84,
        cz: 0,
        w: 240,
        h: 18,
        d: 180,
        color: tpl.palette.surface,
        strokeColor: hexToRgba(props.accentColor, 0.5),
      },
      0.45,
      0.55,
      0,
      fov,
      dist,
      stageCx,
      stageCy,
    );
    drawProjectedBox(
      ctx,
      {
        cx: 0,
        cy: -10 - Math.sin(progress * Math.PI * 2) * 10,
        cz: 0,
        w: 118 * rise,
        h: 118 * rise,
        d: 118 * rise,
        color: props.accentColor,
        strokeColor: '#ffffff',
      },
      0.42,
      spin * 0.9,
      0,
      fov,
      dist,
      stageCx,
      stageCy,
    );
  }

  // Copy & floating KPI metric chip
  if (isPortrait) {
    drawHeaderCopy(
      ctx,
      w * 0.5,
      h * 0.08,
      w * 0.86,
      props,
      tpl.palette.text,
      tpl.palette.muted,
      props.accentColor,
      scale * 0.9,
      progress,
      true,
    );
  } else {
    drawHeaderCopy(
      ctx,
      w * 0.06,
      h * 0.22,
      w * 0.42,
      props,
      tpl.palette.text,
      tpl.palette.muted,
      props.accentColor,
      scale,
      progress,
      false,
    );
  }

  // Metric card
  const metricEnter = easeOutCubic(segmentProgress(progress, 0.35, 0.7));
  if (metricEnter > 0.01) {
    const mw = 230 * scale;
    const mh = 76 * scale;
    const mx = isPortrait ? w * 0.5 - mw / 2 : w * 0.06;
    const my = isPortrait ? h * 0.83 : h * 0.68 + (1 - metricEnter) * 18;
    ctx.save();
    ctx.globalAlpha = metricEnter;
    roundRectPath(ctx, mx, my, mw, mh, 12 * scale);
    ctx.fillStyle = hexToRgba(tpl.palette.surface, 0.9);
    ctx.fill();
    ctx.strokeStyle = hexToRgba(props.accentColor, 0.6);
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.font = `800 ${Math.round(28 * scale)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.fillStyle = props.accentColor;
    ctx.fillText(props.metricValue, mx + 16 * scale, my + 38 * scale, mw - 32 * scale);

    ctx.font = `600 ${Math.round(12 * scale)}px system-ui, -apple-system, sans-serif`;
    ctx.fillStyle = tpl.palette.muted;
    ctx.fillText(props.metricLabel, mx + 16 * scale, my + 60 * scale, mw - 32 * scale);
    ctx.restore();
  }
}

function renderTerminal(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tpl: VideoTemplate,
  props: TemplateProps,
  progress: number,
): void {
  const isPortrait = h > w;
  const scale = Math.min(w, h) / 720;

  drawHeaderCopy(
    ctx,
    isPortrait ? w * 0.5 : w * 0.06,
    isPortrait ? h * 0.06 : h * 0.08,
    isPortrait ? w * 0.88 : w * 0.86,
    props,
    tpl.palette.text,
    tpl.palette.muted,
    props.accentColor,
    scale * 0.86,
    progress,
    isPortrait,
  );

  const termW = w * 0.88;
  const termH = isPortrait ? h * 0.54 : h * 0.56;
  const termX = (w - termW) / 2;
  const termY = isPortrait ? h * 0.34 : h * 0.35;

  const winScale = easeOutCubic(segmentProgress(progress, 0.05, 0.32));
  ctx.save();
  ctx.globalAlpha = winScale;
  roundRectPath(ctx, termX, termY + (1 - winScale) * 20, termW, termH, 14 * scale);
  ctx.fillStyle = '#070b14';
  ctx.fill();
  ctx.strokeStyle = hexToRgba(props.accentColor, 0.45);
  ctx.lineWidth = 2;
  ctx.stroke();

  // Window header bar
  const headerH = 40 * scale;
  roundRectPath(ctx, termX, termY, termW, headerH, 14 * scale);
  ctx.fillStyle = '#111827';
  ctx.fill();
  ctx.fillRect(termX, termY + headerH * 0.5, termW, headerH * 0.5);

  const dots = ['#ef4444', '#f59e0b', '#22c55e'];
  dots.forEach((c, idx) => {
    ctx.beginPath();
    ctx.arc(termX + (22 + idx * 20) * scale, termY + headerH * 0.5, 5.5 * scale, 0, Math.PI * 2);
    ctx.fillStyle = c;
    ctx.fill();
  });

  // Typed command line
  const cmdProgress = segmentProgress(progress, 0.14, 0.45);
  const visibleChars = Math.floor(props.command.length * cmdProgress);
  const typedCmd = props.command.slice(0, visibleChars);
  const showCursor = Math.floor(progress * 12) % 2 === 0;

  ctx.font = `600 ${Math.round(17 * scale)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.fillStyle = props.accentColor;
  ctx.fillText('$', termX + 24 * scale, termY + headerH + 38 * scale);
  ctx.fillStyle = '#f8fafc';
  ctx.fillText(
    typedCmd + (cmdProgress < 1 && showCursor ? '▋' : ''),
    termX + 46 * scale,
    termY + headerH + 38 * scale,
    termW - 70 * scale,
  );

  // Sequential deterministic output lines
  props.items.slice(0, 5).forEach((line, idx) => {
    const lineEnter = easeOutCubic(segmentProgress(progress, 0.46 + idx * 0.08, 0.62 + idx * 0.08));
    if (lineEnter <= 0.01) return;
    const ly = termY + headerH + (78 + idx * 36) * scale;
    ctx.globalAlpha = lineEnter;
    ctx.fillStyle = idx === props.items.length - 1 ? '#4ade80' : '#cbd5e1';
    ctx.font = `500 ${Math.round(15 * scale)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.fillText(line, termX + 28 * scale, ly, termW - 56 * scale);
  });

  // Progress bar at bottom of terminal
  const barW = termW - 48 * scale;
  const barY = termY + termH - 26 * scale;
  roundRectPath(ctx, termX + 24 * scale, barY, barW, 8 * scale, 4 * scale);
  ctx.fillStyle = '#1e293b';
  ctx.fill();
  roundRectPath(ctx, termX + 24 * scale, barY, barW * easeInOutCubic(segmentProgress(progress, 0.35, 0.92)), 8 * scale, 4 * scale);
  ctx.fillStyle = props.accentColor;
  ctx.fill();

  ctx.restore();
}

function renderShorts(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tpl: VideoTemplate,
  props: TemplateProps,
  progress: number,
): void {
  const scale = Math.min(w, h) / 720;

  // Top timeline progress pill
  roundRectPath(ctx, w * 0.08, h * 0.04, w * 0.84, 6 * scale, 3 * scale);
  ctx.fillStyle = hexToRgba('#ffffff', 0.14);
  ctx.fill();
  roundRectPath(ctx, w * 0.08, h * 0.04, w * 0.84 * progress, 6 * scale, 3 * scale);
  ctx.fillStyle = props.accentColor;
  ctx.fill();

  drawHeaderCopy(
    ctx,
    w * 0.5,
    h * 0.1,
    w * 0.86,
    props,
    tpl.palette.text,
    tpl.palette.muted,
    props.accentColor,
    scale * 0.92,
    progress,
    true,
  );

  // Big kinetic metric callout
  const statPop = easeOutBack(segmentProgress(progress, 0.18, 0.48));
  ctx.save();
  ctx.textAlign = 'center';
  ctx.globalAlpha = clamp01(statPop);
  ctx.font = `900 ${Math.round(64 * scale * (0.85 + 0.15 * statPop))}px system-ui, -apple-system, sans-serif`;
  ctx.fillStyle = props.accentColor;
  ctx.fillText(props.metricValue, w * 0.5, h * 0.44, w * 0.86);
  ctx.font = `600 ${Math.round(16 * scale)}px system-ui, -apple-system, sans-serif`;
  ctx.fillStyle = tpl.palette.muted;
  ctx.fillText(props.metricLabel, w * 0.5, h * 0.48, w * 0.84);
  ctx.restore();

  // Stacked animated Shorts callout cards
  const cards = props.items.slice(0, 3);
  const cardW = w * 0.82;
  const cardH = Math.min(72 * scale, h * 0.11);
  const startY = h * 0.54;
  cards.forEach((item, idx) => {
    const enter = easeOutBack(segmentProgress(progress, 0.3 + idx * 0.14, 0.58 + idx * 0.14));
    const cy = startY + idx * (cardH + 14 * scale);
    const offsetX = (1 - enter) * (idx % 2 === 0 ? -90 : 90);
    ctx.save();
    ctx.globalAlpha = clamp01(enter);
    roundRectPath(ctx, (w - cardW) / 2 + offsetX, cy, cardW, cardH, 12 * scale);
    ctx.fillStyle = hexToRgba(tpl.palette.surface, 0.92);
    ctx.fill();
    ctx.strokeStyle = hexToRgba(idx === 0 ? props.accentColor : tpl.palette.accentAlt, 0.55);
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.font = `700 ${Math.round(18 * scale)}px system-ui, -apple-system, sans-serif`;
    ctx.fillStyle = tpl.palette.text;
    ctx.fillText(item, (w - cardW) / 2 + offsetX + 20 * scale, cy + cardH * 0.58, cardW - 40 * scale);
    ctx.restore();
  });
}

function renderCharts(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tpl: VideoTemplate,
  props: TemplateProps,
  progress: number,
): void {
  const isPortrait = h > w;
  const scale = Math.min(w, h) / 720;

  drawHeaderCopy(
    ctx,
    isPortrait ? w * 0.5 : w * 0.06,
    h * 0.08,
    w * 0.86,
    props,
    tpl.palette.text,
    tpl.palette.muted,
    props.accentColor,
    scale * 0.88,
    progress,
    isPortrait,
  );

  const panelX = w * 0.07;
  const panelY = h * 0.34;
  const panelW = w * 0.86;
  const panelH = h * 0.56;
  roundRectPath(ctx, panelX, panelY, panelW, panelH, 16 * scale);
  ctx.fillStyle = hexToRgba(tpl.palette.surface, 0.86);
  ctx.fill();
  ctx.strokeStyle = hexToRgba(props.accentColor, 0.35);
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const variant = tpl.variant % 3;
  const labels = props.items.slice(0, 4);

  if (variant === 0) {
    // Animated Horizontal Bar Race
    const ratios = [0.94, 0.72, 0.53, 0.34];
    const barGap = panelH / (labels.length + 1);
    labels.forEach((label, idx) => {
      const grow = easeOutCubic(segmentProgress(progress, 0.16 + idx * 0.09, 0.72 + idx * 0.06));
      const y = panelY + barGap * (idx + 0.7);
      const maxBarW = panelW * 0.62;
      const bw = maxBarW * (ratios[idx] ?? 0.5) * grow;

      ctx.font = `600 ${Math.round(15 * scale)}px system-ui, -apple-system, sans-serif`;
      ctx.fillStyle = tpl.palette.text;
      ctx.fillText(label, panelX + 24 * scale, y + 18 * scale, panelW * 0.25);

      roundRectPath(ctx, panelX + panelW * 0.31, y, Math.max(8, bw), 24 * scale, 6 * scale);
      ctx.fillStyle = idx === 0 ? props.accentColor : tpl.palette.accentAlt;
      ctx.fill();
    });
  } else if (variant === 1) {
    // Smooth Draw-On Growth Line Chart
    const pts = [0.18, 0.31, 0.27, 0.54, 0.68, 0.92];
    const drawT = easeInOutCubic(segmentProgress(progress, 0.18, 0.84));
    const plotX = panelX + 44 * scale;
    const plotY = panelY + 42 * scale;
    const plotW = panelW - 88 * scale;
    const plotH = panelH - 96 * scale;

    ctx.save();
    ctx.strokeStyle = props.accentColor;
    ctx.lineWidth = 4 * scale;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    const totalSegs = pts.length - 1;
    const activeSegs = drawT * totalSegs;
    pts.forEach((val, idx) => {
      if (idx > Math.ceil(activeSegs)) return;
      let px = plotX + (idx / totalSegs) * plotW;
      let py = plotY + plotH * (1 - val);
      if (idx > activeSegs && idx > 0) {
        const prevVal = pts[idx - 1]!;
        const frac = activeSegs - (idx - 1);
        px = plotX + ((idx - 1 + frac) / totalSegs) * plotW;
        py = plotY + plotH * (1 - lerp(prevVal, val, frac));
      }
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    // Active endpoint dot
    const lastIdx = Math.min(totalSegs, Math.floor(activeSegs));
    const frac = activeSegs - lastIdx;
    const curVal =
      lastIdx < totalSegs ? lerp(pts[lastIdx]!, pts[lastIdx + 1]!, frac) : pts[totalSegs]!;
    const dotX = plotX + (activeSegs / totalSegs) * plotW;
    const dotY = plotY + plotH * (1 - curVal);
    ctx.beginPath();
    ctx.arc(dotX, dotY, 7 * scale, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();
  } else {
    // Animated Donut + Big Metric
    const cx = isPortrait ? panelX + panelW * 0.5 : panelX + panelW * 0.3;
    const cy = panelY + panelH * 0.5;
    const radius = Math.min(panelW, panelH) * 0.3;
    const sweep = easeOutCubic(segmentProgress(progress, 0.16, 0.78)) * Math.PI * 2;
    const segs = [
      { frac: 0.52, color: props.accentColor },
      { frac: 0.3, color: tpl.palette.accentAlt },
      { frac: 0.18, color: '#64748b' },
    ];
    let angle = -Math.PI / 2;
    segs.forEach((seg) => {
      const span = seg.frac * sweep;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, angle, angle + span);
      ctx.strokeStyle = seg.color;
      ctx.lineWidth = 26 * scale;
      ctx.stroke();
      angle += span;
    });

    ctx.save();
    ctx.textAlign = isPortrait ? 'center' : 'left';
    const textX = isPortrait ? panelX + panelW * 0.5 : panelX + panelW * 0.56;
    const textY = isPortrait ? panelY + panelH * 0.88 : panelY + panelH * 0.48;
    ctx.font = `900 ${Math.round(38 * scale)}px ui-monospace, monospace`;
    ctx.fillStyle = tpl.palette.text;
    ctx.fillText(props.metricValue, textX, textY);
    ctx.font = `600 ${Math.round(15 * scale)}px system-ui, sans-serif`;
    ctx.fillStyle = tpl.palette.muted;
    ctx.fillText(props.metricLabel, textX, textY + 26 * scale);
    ctx.restore();
  }
}

function renderDiagram(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tpl: VideoTemplate,
  props: TemplateProps,
  progress: number,
): void {
  const isPortrait = h > w;
  const scale = Math.min(w, h) / 720;

  drawHeaderCopy(
    ctx,
    isPortrait ? w * 0.5 : w * 0.06,
    h * 0.08,
    w * 0.86,
    props,
    tpl.palette.text,
    tpl.palette.muted,
    props.accentColor,
    scale * 0.88,
    progress,
    isPortrait,
  );

  const nodes = [
    { x: w * 0.22, y: h * 0.62, label: props.items[0] ?? 'Input' },
    { x: w * 0.5, y: h * 0.48, label: props.items[1] ?? 'Engine' },
    { x: w * 0.78, y: h * 0.62, label: props.items[2] ?? 'Export' },
    { x: w * 0.5, y: h * 0.8, label: props.items[3] ?? 'Verify' },
  ];

  const edges: readonly [number, number][] = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 0],
  ];

  edges.forEach(([a, b], idx) => {
    const na = nodes[a]!;
    const nb = nodes[b]!;
    const lineT = easeInOutCubic(segmentProgress(progress, 0.15 + idx * 0.1, 0.55 + idx * 0.1));
    const endX = lerp(na.x, nb.x, lineT);
    const endY = lerp(na.y, nb.y, lineT);

    ctx.beginPath();
    ctx.moveTo(na.x, na.y);
    ctx.lineTo(endX, endY);
    ctx.strokeStyle = hexToRgba(props.accentColor, 0.55);
    ctx.lineWidth = 3 * scale;
    ctx.stroke();

    // Moving signal packet
    const pktT = (progress * 2 + idx * 0.25) % 1;
    const px = lerp(na.x, nb.x, pktT);
    const py = lerp(na.y, nb.y, pktT);
    ctx.beginPath();
    ctx.arc(px, py, 5 * scale, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  });

  nodes.forEach((node, idx) => {
    const pop = easeOutBack(segmentProgress(progress, 0.08 + idx * 0.08, 0.38 + idx * 0.08));
    const nw = 156 * scale * pop;
    const nh = 54 * scale * pop;
    ctx.save();
    ctx.globalAlpha = clamp01(pop);
    roundRectPath(ctx, node.x - nw / 2, node.y - nh / 2, nw, nh, 12 * scale);
    ctx.fillStyle = idx === 1 ? props.accentColor : tpl.palette.surface;
    ctx.fill();
    ctx.strokeStyle = idx === 1 ? '#ffffff' : hexToRgba(props.accentColor, 0.65);
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.font = `700 ${Math.round(15 * scale)}px system-ui, sans-serif`;
    ctx.fillStyle = idx === 1 ? '#04131f' : tpl.palette.text;
    ctx.fillText(node.label, node.x, node.y + 5 * scale, Math.max(20, nw - 16));
    ctx.restore();
  });
}

function renderCodeDiff(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tpl: VideoTemplate,
  props: TemplateProps,
  progress: number,
): void {
  const isPortrait = h > w;
  const scale = Math.min(w, h) / 720;

  drawHeaderCopy(
    ctx,
    isPortrait ? w * 0.5 : w * 0.06,
    h * 0.07,
    w * 0.86,
    props,
    tpl.palette.text,
    tpl.palette.muted,
    props.accentColor,
    scale * 0.86,
    progress,
    isPortrait,
  );

  const boxX = w * 0.07;
  const boxY = h * 0.34;
  const boxW = w * 0.86;
  const boxH = h * 0.56;
  roundRectPath(ctx, boxX, boxY, boxW, boxH, 14 * scale);
  ctx.fillStyle = '#090e1a';
  ctx.fill();
  ctx.strokeStyle = hexToRgba(props.accentColor, 0.45);
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const lines = [
    { prefix: ' ', text: props.command, bg: 'transparent', fg: '#94a3b8' },
    { prefix: '-', text: props.items[0] ?? 'const legacy = await callRemoteAI();', bg: 'rgba(239, 68, 68, 0.16)', fg: '#fca5a5' },
    { prefix: '+', text: props.items[1] ?? 'const frame = renderDeterministic(t);', bg: 'rgba(34, 197, 94, 0.16)', fg: '#86efac' },
    { prefix: '+', text: props.items[2] ?? 'exportFrameAsPng(frame); // $0 cost', bg: 'rgba(34, 197, 94, 0.16)', fg: '#86efac' },
    { prefix: ' ', text: props.items[3] ?? 'return { deterministic: true, cost: 0 };', bg: 'transparent', fg: '#e2e8f0' },
  ];

  const rowH = Math.min(48 * scale, (boxH - 40 * scale) / lines.length);
  lines.forEach((line, idx) => {
    const enter = easeOutCubic(segmentProgress(progress, 0.12 + idx * 0.1, 0.42 + idx * 0.1));
    if (enter <= 0.01) return;
    const ly = boxY + 26 * scale + idx * rowH;
    ctx.save();
    ctx.globalAlpha = enter;
    if (line.bg !== 'transparent') {
      ctx.fillStyle = line.bg;
      ctx.fillRect(boxX + 12 * scale, ly, boxW - 24 * scale, rowH - 6 * scale);
    }
    ctx.font = `600 ${Math.round(15 * scale)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.fillStyle = line.fg;
    ctx.fillText(`${line.prefix}  ${line.text}`, boxX + 24 * scale, ly + rowH * 0.58, boxW - 48 * scale);
    ctx.restore();
  });
}

function renderEditorial(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tpl: VideoTemplate,
  props: TemplateProps,
  progress: number,
): void {
  const scale = Math.min(w, h) / 720;

  // Editorial warm paper card overlay + marker highlight
  const cardX = w * 0.08;
  const cardY = h * 0.12;
  const cardW = w * 0.84;
  const cardH = h * 0.76;

  const cardEnter = easeOutCubic(segmentProgress(progress, 0.04, 0.34));
  ctx.save();
  ctx.globalAlpha = cardEnter;
  roundRectPath(ctx, cardX, cardY, cardW, cardH, 16 * scale);
  ctx.fillStyle = tpl.palette.surface;
  ctx.fill();
  ctx.strokeStyle = hexToRgba(props.accentColor, 0.55);
  ctx.lineWidth = 2;
  ctx.stroke();

  // Animated highlighter swipe behind headline
  const swipe = easeOutCubic(segmentProgress(progress, 0.22, 0.62));
  const hlW = Math.min(cardW - 80 * scale, 480 * scale) * swipe;
  ctx.fillStyle = hexToRgba(props.accentColor, 0.28);
  ctx.fillRect(cardX + 40 * scale, cardY + 124 * scale, hlW, 38 * scale);

  drawBadge(ctx, cardX + 40 * scale, cardY + 34 * scale, props.badge, props.accentColor, scale, 1);

  ctx.font = `800 ${Math.round(38 * scale)}px Georgia, "Times New Roman", serif`;
  ctx.fillStyle = tpl.palette.text;
  ctx.fillText(props.headline, cardX + 40 * scale, cardY + 150 * scale, cardW - 80 * scale);

  ctx.font = `500 ${Math.round(18 * scale)}px system-ui, -apple-system, sans-serif`;
  ctx.fillStyle = tpl.palette.muted;
  ctx.fillText(props.subline, cardX + 40 * scale, cardY + 196 * scale, cardW - 80 * scale);

  // Key bullet callouts
  props.items.slice(0, 3).forEach((item, idx) => {
    const enter = easeOutCubic(segmentProgress(progress, 0.36 + idx * 0.12, 0.62 + idx * 0.12));
    ctx.globalAlpha = enter;
    ctx.font = `600 ${Math.round(17 * scale)}px system-ui, sans-serif`;
    ctx.fillStyle = props.accentColor;
    ctx.fillText('▸', cardX + 42 * scale, cardY + (264 + idx * 46) * scale);
    ctx.fillStyle = tpl.palette.text;
    ctx.fillText(item, cardX + 66 * scale, cardY + (264 + idx * 46) * scale, cardW - 110 * scale);
  });

  ctx.restore();
}

function renderHookCard(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tpl: VideoTemplate,
  props: TemplateProps,
  progress: number,
): void {
  const scale = Math.min(w, h) / 720;

  // Bold diagonal accent slash
  const slashProgress = easeOutCubic(segmentProgress(progress, 0.05, 0.42));
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(w * 0.58, 0);
  ctx.lineTo(w, 0);
  ctx.lineTo(w, h * slashProgress);
  ctx.lineTo(w * 0.42, h * slashProgress);
  ctx.closePath();
  ctx.fillStyle = hexToRgba(props.accentColor, 0.22);
  ctx.fill();
  ctx.restore();

  // Giant centered hook
  const pop = easeOutBack(segmentProgress(progress, 0.1, 0.48));
  ctx.save();
  ctx.textAlign = 'center';
  ctx.globalAlpha = clamp01(pop);
  ctx.font = `900 ${Math.round(56 * scale)}px system-ui, -apple-system, sans-serif`;
  ctx.fillStyle = tpl.palette.text;
  ctx.fillText(props.headline, w * 0.5, h * 0.4, w * 0.88);

  // Highlighted metric pill
  const pw = 290 * scale;
  const ph = 72 * scale;
  roundRectPath(ctx, w * 0.5 - pw / 2, h * 0.48, pw, ph, 14 * scale);
  ctx.fillStyle = props.accentColor;
  ctx.fill();

  ctx.font = `900 ${Math.round(32 * scale)}px ui-monospace, monospace`;
  ctx.fillStyle = '#04131f';
  ctx.fillText(props.metricValue, w * 0.5, h * 0.48 + 46 * scale, pw - 24 * scale);

  ctx.font = `600 ${Math.round(18 * scale)}px system-ui, sans-serif`;
  ctx.fillStyle = tpl.palette.muted;
  ctx.fillText(props.subline, w * 0.5, h * 0.68, w * 0.84);
  ctx.restore();
}

/**
 * Pure deterministic renderer for any template + edited props at normalized time t in [0, 1].
 */
export function renderSceneFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  template: VideoTemplate,
  props: TemplateProps,
  rawProgress: number,
): void {
  const progress = clamp01(rawProgress);
  ctx.save();
  ctx.direction = 'ltr';
  ctx.clearRect(0, 0, width, height);

  drawBackdrop(
    ctx,
    width,
    height,
    props.bgColor,
    template.palette.bgB,
    props.accentColor,
    progress,
    template.index,
  );

  switch (template.engine) {
    case 'iso3d':
      renderIso3D(ctx, width, height, template, props, progress);
      break;
    case 'terminal':
      renderTerminal(ctx, width, height, template, props, progress);
      break;
    case 'shorts':
      renderShorts(ctx, width, height, template, props, progress);
      break;
    case 'charts':
      renderCharts(ctx, width, height, template, props, progress);
      break;
    case 'diagram':
      renderDiagram(ctx, width, height, template, props, progress);
      break;
    case 'codeDiff':
      renderCodeDiff(ctx, width, height, template, props, progress);
      break;
    case 'editorial':
      renderEditorial(ctx, width, height, template, props, progress);
      break;
    case 'hookCard':
      renderHookCard(ctx, width, height, template, props, progress);
      break;
  }

  ctx.restore();
}
