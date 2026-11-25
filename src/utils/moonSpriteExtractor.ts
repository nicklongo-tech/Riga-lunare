import { MOON_PHASES, MOON_SPRITE_IMAGE_PATH } from '../data/moonPhases';

let cachedSpritesPromise: Promise<string[]> | null = null;
let cachedSprites: string[] | null = null;

function isGoldRingPixel(r: number, g: number, b: number): boolean {
  return r > 180 && g > 148 && b < 135 && r - b > 65;
}

function extractCircleFromQuadrant(
  img: HTMLImageElement,
  sourceCtx: CanvasRenderingContext2D,
  row: 0 | 1,
  col: 0 | 1 | 2 | 3
): string {
  const w = img.naturalWidth || 1024;
  const h = img.naturalHeight || 1024;

  const x0 = Math.floor(col * (w / 4));
  const x1 = Math.floor((col + 1) * (w / 4));
  // Restrict Y search range to avoid matching white labels below each circle
  const y0 = Math.floor((row === 0 ? 0.11 : 0.48) * h);
  const y1 = Math.floor((row === 0 ? 0.44 : 0.81) * h);

  const regionW = x1 - x0;
  const regionH = y1 - y0;
  const imgData = sourceCtx.getImageData(x0, y0, regionW, regionH).data;

  let minX = regionW;
  let maxX = 0;
  let minY = regionH;
  let maxY = 0;
  let count = 0;

  for (let y = 0; y < regionH; y++) {
    for (let x = 0; x < regionW; x++) {
      const idx = (y * regionW + x) * 4;
      const r = imgData[idx];
      const g = imgData[idx + 1];
      const b = imgData[idx + 2];
      if (isGoldRingPixel(r, g, b)) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        count++;
      }
    }
  }

  let cx = x0 + regionW / 2;
  let cy = y0 + regionH / 2;
  let radius = Math.min(regionW, regionH) * 0.42;

  if (count > 80 && maxX - minX > regionW * 0.5 && maxY - minY > regionH * 0.4) {
    cx = x0 + (minX + maxX) / 2;
    cy = y0 + (minY + maxY) / 2;
    const avgDiam = (maxX - minX + (maxY - minY)) / 2;
    // Clip cleanly just inside the baked gold border so the app's customizable ring frames it
    radius = (avgDiam / 2) * 0.93;
  }

  const outSize = 320;
  const outCanvas = document.createElement('canvas');
  outCanvas.width = outSize;
  outCanvas.height = outSize;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) return '';

  outCtx.save();
  outCtx.beginPath();
  outCtx.arc(outSize / 2, outSize / 2, outSize / 2, 0, Math.PI * 2);
  outCtx.closePath();
  outCtx.clip();

  const srcDiam = radius * 2;
  outCtx.drawImage(
    img,
    cx - radius,
    cy - radius,
    srcDiam,
    srcDiam,
    0,
    0,
    outSize,
    outSize
  );
  outCtx.restore();

  return outCanvas.toDataURL('image/png');
}

export function getCachedMoonSprites(): string[] | null {
  return cachedSprites;
}

export function loadMoonSprites(): Promise<string[]> {
  if (cachedSprites) {
    return Promise.resolve(cachedSprites);
  }
  if (cachedSpritesPromise) {
    return cachedSpritesPromise;
  }

  cachedSpritesPromise = new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth || 1024;
        const h = img.naturalHeight || 1024;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);

        const sprites = MOON_PHASES.map((phase) =>
          extractCircleFromQuadrant(img, ctx, phase.gridRow, phase.gridCol)
        );
        cachedSprites = sprites;
        resolve(sprites);
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error('Impossibile caricare immagine fasi lunari'));
    img.src = MOON_SPRITE_IMAGE_PATH;
  });

  return cachedSpritesPromise;
}
