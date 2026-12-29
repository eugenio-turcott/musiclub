import {clippedText, loadCardImage} from './socialCards';
import {PAPER, fitCover} from './coverDrawing.mjs';

export const STORY_WIDTH = 1080;
export const STORY_HEIGHT = 1920;

function text(ctx, label, x, y, {size, color, width = 920, align = 'left', weight = 750, font}) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(clippedText(ctx, label, width), x, y);
}

function rounded(ctx, x, y, width, height, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fill();
}

function releaseTitle(ctx, title, options) {
  ctx.font = `${options.weight} ${options.size}px ${options.font}`;
  const words = title.trim().split(/\s+/);
  let first = words.shift() || '';
  while (words.length && ctx.measureText(`${first} ${words[0]}`).width < 920) first += ` ${words.shift()}`;
  text(ctx, first, 81, words.length ? 481 : 516, options);
  if (words.length) text(ctx, words.join(' '), 81, 544, options);
  return words.length ? 603 : 574;
}

function artwork(ctx, source, frame, x, y, size) {
  const fit = fitCover(frame.width, frame.height, size);
  rounded(ctx, x + 8, y + 13, size, size, 24, '#07041265');
  rounded(ctx, x, y, size, size, 24, PAPER);
  ctx.drawImage(source, frame.x, frame.y, frame.width, frame.height,
    x + fit.x, y + fit.y, fit.width, fit.height);
}

export async function renderPintudiscoStory({release, reference, result, mode, brand = 'Pintadisco'}) {
  const drawing = new Image();
  drawing.src = result.image;
  const [logo] = await Promise.all([loadCardImage('/musiclub_logo_corchea.png'), drawing.decode(), document.fonts.ready]);
  const font = getComputedStyle(document.documentElement).getPropertyValue('--font-gabarito').trim() || 'sans-serif';
  const canvas = document.createElement('canvas');
  canvas.width = STORY_WIDTH;
  canvas.height = STORY_HEIGHT;
  const ctx = canvas.getContext('2d');
  const accent = mode === 'Difícil' ? '#ffc0db' : '#d9f8a6';
  const secondary = mode === 'Difícil' ? '#c1b4ff' : '#91e7d8';
  const ink = '#ffefff';
  const cx = STORY_WIDTH / 2;
  const label = options => ({font, color: ink, ...options});

  const bg = ctx.createLinearGradient(80, 0, 950, 1920);
  bg.addColorStop(0, '#120d23');
  bg.addColorStop(.65, '#24203b');
  bg.addColorStop(1, '#181125');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, STORY_WIDTH, STORY_HEIGHT);
  const glow = ctx.createRadialGradient(870, 660, 60, 830, 620, 780);
  glow.addColorStop(0, reference.palette[0] + '73');
  glow.addColorStop(1, '#22132f00');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, STORY_WIDTH, STORY_HEIGHT);

  ctx.save();
  ctx.translate(899, 535);
  ctx.rotate(-.18);
  ctx.strokeStyle = secondary + '35';
  ctx.lineWidth = 3;
  for (let ring = 0; ring < 15; ring++) {
    ctx.beginPath();
    ctx.ellipse(0, 0, 235 + ring * 15, 196 + ring * 13, 0, 0, 2 * Math.PI);
    ctx.stroke();
  }
  ctx.restore();

  if (logo) ctx.drawImage(logo, 79, 156, 66, 66);
  text(ctx, 'MUSICLUB', 166, 204, label({size: 35, weight: 900}));
  const modeLabel = `Modo ${mode}`;
  ctx.font = `750 32px ${font}`;
  const badgeWidth = Math.max(230, ctx.measureText(modeLabel).width + 48);
  rounded(ctx, 1004 - badgeWidth, 151, badgeWidth, 70, 35, accent);
  text(ctx, modeLabel, 1004 - badgeWidth / 2, 197, label({size: 32, color: '#20172b', align: 'center'}));
  ctx.font = `950 158px ${font}`;
  const brandSize = Math.min(158, 158 * 920 / ctx.measureText(`${brand}.`).width);
  text(ctx, `${brand}.`, 74, 401, label({size: brandSize, weight: 950}));
  const artistY = releaseTitle(ctx, release.title, label({size: 64, weight: 900}));
  text(ctx, release.artist, 83, artistY, label({size: 39, color: '#dac9e5'}));

  const size = 446;
  const {frame} = reference;
  artwork(ctx, drawing, frame, 80, 677, size);
  artwork(ctx, reference.reference, frame, 554, 677, size);
  text(ctx, 'Mi dibujo', 80 + size / 2, 1185, label({size: 38, color: accent, align: 'center'}));
  text(ctx, 'Portada original', 554 + size / 2, 1185, label({size: 38, color: secondary, align: 'center'}));

  rounded(ctx, 80, 1270, 920, 386, 42, '#171126d9');
  text(ctx, 'PARECIDO VISUAL', cx, 1372, label({size: 34, align: 'center', color: '#dac9e5'}));
  text(ctx, `${result.total}/100`, cx, 1558, label({size: 168, weight: 950, align: 'center', color: accent}));
  const colors = reference.palette.slice(0, 8);
  colors.forEach((hue, index) => rounded(ctx, cx - colors.length * 20 + 40 * index, 1601, 33, 12, 6, hue));
  text(ctx, 'musiclub.org/pintadisco', cx, 1750, label({size: 32, align: 'center', color: '#e8dbef'}));

  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('No se pudo crear la historia.');
  return blob;
}
