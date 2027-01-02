import { useEffect, useMemo, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

// The volume's hundred, standing in the sky as one body.
//
// Not a decorative globe of stock faces: the sphere is drawn from the portraits the volume
// actually holds, taken from the published reading, so every face on the cover belongs to
// somebody in the book. They are laid on the near hemisphere the way a body is lit — largest
// and brightest at the centre, shrinking and falling into shade toward the limb — which is
// what makes a flat mosaic read as something round.
//
// It is painted once into a canvas rather than moved around in CSS: a hundred transforms
// composited by the browser is a hundred layers to re-lay on every repaint, and the picture
// is a still. The canvas is never read back, so a portrait served from another host needs no
// CORS arrangement; it is drawn and left alone.

const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const RENDER = 1000;
const MIN_FACES = 12;

function loadPortrait(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function paint(canvas, images) {
  const size = canvas.width;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, size, size);

  const cx = size / 2;
  const cy = size / 2;
  const R = size * 0.44;

  // The body throws its own light into the sky around it.
  const glow = ctx.createRadialGradient(cx, cy, R * 0.3, cx, cy, R * 1.24);
  glow.addColorStop(0, 'rgba(150,180,215,0.26)');
  glow.addColorStop(0.52, 'rgba(74,110,152,0.14)');
  glow.addColorStop(1, 'rgba(6,14,26,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, R * 1.24, 0, Math.PI * 2);
  ctx.fill();

  // Where each face sits on the near hemisphere: z is depth toward the reader, and the
  // projected distance from the centre is sqrt(1 - z²).
  const tiles = images.map((img, i) => {
    const z = 1 - (i + 0.5) / images.length;
    const r = Math.sqrt(Math.max(0, 1 - z * z));
    const phi = i * GOLDEN;
    return { img, z, x: Math.cos(phi) * r, y: Math.sin(phi) * r };
  });
  // Far first, so the faces nearest the reader are laid last and stay whole.
  tiles.sort((a, b) => a.z - b.z);

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.clip();

  // A face is sized to the number of them: a volume with fewer portraits prints larger ones, so
  // the body is always closed rather than left with sky showing through it.
  const base = R * Math.sqrt(Math.PI / images.length) * 1.38;

  tiles.forEach((tile) => {
    const side = base * (0.42 + 0.58 * tile.z);
    const px = cx + tile.x * R - side / 2;
    const py = cy + tile.y * R - side / 2;
    const img = tile.img;

    ctx.save();
    roundRect(ctx, px, py, side, side, side * 0.14);
    ctx.clip();

    // Portraits are cropped square from their own centre, so a face is never sliced.
    const s = Math.min(img.width, img.height) || 1;
    ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, px, py, side, side);

    // Depth: the further a face turns from the reader, the less light reaches it.
    ctx.fillStyle = `rgba(6,14,26,${0.68 * (1 - tile.z)})`;
    ctx.fillRect(px, py, side, side);

    // And the sun beyond the upper right, catching the faces that turn toward it.
    const lit = Math.max(0, tile.x * 0.55 - tile.y * 0.5 + tile.z * 0.66);
    if (lit > 0) {
      ctx.fillStyle = `rgba(201,168,124,${0.26 * lit})`;
      ctx.fillRect(px, py, side, side);
    }

    ctx.restore();
  });

  ctx.restore();

  // The limb, in shade — the one thing that makes the disc read as a sphere rather than a badge.
  const ring = ctx.createRadialGradient(cx, cy, R * 0.48, cx, cy, R);
  ring.addColorStop(0, 'rgba(4,10,18,0)');
  ring.addColorStop(0.76, 'rgba(4,10,18,0.20)');
  ring.addColorStop(1, 'rgba(4,10,18,0.66)');
  ctx.fillStyle = ring;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fill();

  // The lit edge.
  const rim = ctx.createLinearGradient(cx - R, cy + R, cx + R, cy - R);
  rim.addColorStop(0, 'rgba(201,168,124,0)');
  rim.addColorStop(0.55, 'rgba(201,168,124,0.30)');
  rim.addColorStop(1, 'rgba(232,207,158,0.72)');
  ctx.strokeStyle = rim;
  ctx.lineWidth = Math.max(1, size * 0.0022);
  ctx.beginPath();
  ctx.arc(cx, cy, R - ctx.lineWidth / 2, 0, Math.PI * 2);
  ctx.stroke();
}

export default function PortraitSphere({ portraits, className = '', style }) {
  const canvasRef = useRef(null);
  // The body arrives into the sky rather than being switched on with it.
  const [ready, setReady] = useState(false);
  const urls = useMemo(
    () => (Array.isArray(portraits) ? portraits.filter(Boolean).slice(0, 100) : []),
    [portraits]
  );
  const key = urls.join('|');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || urls.length < MIN_FACES) return undefined;

    let alive = true;
    Promise.all(urls.map(loadPortrait)).then((loaded) => {
      if (!alive || !canvasRef.current) return;
      const images = loaded.filter(Boolean);
      // A cover that could only find a handful of faces is a cover with a hole in it: the
      // plate is left to the sky rather than printed with a broken body.
      if (images.length < MIN_FACES) return;
      paint(canvasRef.current, images);
      setReady(true);
    });

    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return (
    <canvas
      ref={canvasRef}
      width={RENDER}
      height={RENDER}
      aria-hidden="true"
      className={cn('pointer-events-none absolute aspect-square', className)}
      style={{
        ...style,
        opacity: ready ? 1 : 0,
        transition: 'opacity 700ms ease',
      }}
    />
  );
}