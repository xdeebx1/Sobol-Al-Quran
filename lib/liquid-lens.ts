/**
 * Procedural liquid-glass refraction (Chromium: SVG filter used as backdrop-filter).
 * Follows the approach described at https://kube.io/blog/liquid-glass-css-svg/ :
 * a convex squircle bezel height profile, Snell's law (air n=1 -> glass n=1.5) per pixel,
 * displacement pointing along the surface normal, encoded in R/G of a displacement map,
 * plus a gentle centre magnification and 3 channel scales for chromatic dispersion.
 */
const NS = 'http://www.w3.org/2000/svg';
const cache = new Map<string, { filter: string; rim: string }>();
let defs: SVGDefsElement | null = null;

const squircle = (x: number) => Math.pow(1 - Math.pow(1 - x, 4), 0.25);

/** Per-distance refraction strength from the bezel profile (0..1 along the bezel). */
function bezelProfile(samples: number, n2 = 1.5, thickness = 1.2) {
  const out: number[] = [];
  const d = 0.001;
  for (let i = 0; i < samples; i++) {
    const x = (i + 0.5) / samples;
    const slope = (squircle(Math.min(1, x + d)) - squircle(Math.max(0, x - d))) / (2 * d);
    const th1 = Math.atan(Math.abs(slope));              // incidence angle vs. surface normal
    const th2 = Math.asin(Math.sin(th1) / n2);           // Snell: sin(th1) = n2 sin(th2)
    out.push(squircle(x) * thickness * Math.tan(th1 - th2) * Math.sign(slope || 1));
  }
  return out;
}

function buildMap(w: number, h: number, bezel: number, zoom: number) {
  const rimCanvas = document.createElement('canvas');
  rimCanvas.width = w;
  rimCanvas.height = h;
  const rimCtx = rimCanvas.getContext('2d');
  const rimImg = rimCtx ? rimCtx.createImageData(w, h) : null;
  // light from the top-left; Apple-style rim is bright where the surface normal faces the light and, weaker, the opposite side
  const L = { x: -0.62, y: -0.78 };
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const img = ctx.createImageData(w, h);
  const radius = Math.min(w, h) / 2;
  const prof = bezelProfile(128);
  const maxProf = Math.max(...prof.map(Math.abs)) || 1;
  const maxPx = Math.min(120, Math.max(8, bezel * 1.1));
  const cx = w / 2;
  const cy = h / 2;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // signed distance to the inside of a pill (rounded rect with full radius)
      const px = Math.abs(x + 0.5 - cx) - (w / 2 - radius);
      const py = Math.abs(y + 0.5 - cy) - (h / 2 - radius);
      const qx = Math.max(px, 0);
      const qy = Math.max(py, 0);
      const outside = Math.hypot(qx, qy);
      const dist = radius - (outside + Math.min(Math.max(px, py), 0)) ; // distance from edge, inwards
      let dx = 0;
      let dy = 0;
      if (dist >= 0) {
        // inward unit normal
        let nx: number;
        let ny: number;
        if (outside > 0) {
          nx = -(qx / outside) * Math.sign(x + 0.5 - cx);
          ny = -(qy / outside) * Math.sign(y + 0.5 - cy);
        } else if (px > py) {
          nx = -Math.sign(x + 0.5 - cx);
          ny = 0;
        } else {
          nx = 0;
          ny = -Math.sign(y + 0.5 - cy);
        }
        const t = Math.min(1, dist / bezel);
        const mag = t < 1 ? prof[Math.min(127, Math.floor(t * 128))] / maxProf : 0;
        dx = nx * mag;
        dy = ny * mag;
        if (rimImg) {
          // outward normal = -inward; specular = |n . L|^p, strongest right at the edge
          const facing = -(nx * L.x + ny * L.y);
          const spec = Math.pow(Math.abs(facing), 2.2) * (facing > 0 ? 1 : 0.55);
          const edge = Math.max(0, 1 - dist / Math.max(2.5, bezel * 0.35));
          const a = Math.min(1, spec * edge * edge * 1.15);
          const ri = (y * w + x) * 4;
          rimImg.data[ri] = 255; rimImg.data[ri + 1] = 255; rimImg.data[ri + 2] = 255; rimImg.data[ri + 3] = Math.round(a * 255);
        }
        // centre magnification: sample slightly towards the middle
        dx += ((cx - (x + 0.5)) / w) * zoom * 2;
        dy += ((cy - (y + 0.5)) / h) * zoom * 2;
      }
      const i = (y * w + x) * 4;
      img.data[i] = Math.max(0, Math.min(255, 128 + 127 * dx));
      img.data[i + 1] = Math.max(0, Math.min(255, 128 + 127 * dy));
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  if (rimCtx && rimImg) rimCtx.putImageData(rimImg, 0, 0);
  return { url: canvas.toDataURL('image/png'), rim: rimCanvas.toDataURL('image/png'), scale: maxPx * 2 };
}

/** Returns a `url(#id)` for a lens filter sized exactly w x h (CSS px), or null if unsupported. */
export function lensFilter(w: number, h: number, strength = 1): { filter: string; rim: string } | null {
  w = Math.round(w);
  h = Math.round(h);
  if (w < 8 || h < 8) return null;
  const key = `${w}x${h}@${strength}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const bezel = Math.min(h / 2, 26);
  const map = buildMap(w, h, bezel, 0.4 * strength);
  if (!map) return null;
  if (!defs) {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.position = 'absolute';
    defs = document.createElementNS(NS, 'defs');
    svg.appendChild(defs);
    document.body.appendChild(svg);
  }
  const id = `lg-lens-${key.replace('@', 's').replace('.', '_')}`;
  const f = (s: number) =>
    `<feDisplacementMap in="SourceGraphic" in2="map" scale="${(map.scale * s * strength).toFixed(1)}" xChannelSelector="R" yChannelSelector="G" result="d${s}"/>`;
  const iso = (v: string, s: number) =>
    `<feColorMatrix in="d${s}" type="matrix" values="${v}" result="c${s}"/>`;
  const filter = document.createElementNS(NS, 'filter');
  filter.setAttribute('id', id);
  filter.setAttribute('filterUnits', 'userSpaceOnUse');
  filter.setAttribute('primitiveUnits', 'userSpaceOnUse');
  filter.setAttribute('x', '0');
  filter.setAttribute('y', '0');
  filter.setAttribute('width', String(w));
  filter.setAttribute('height', String(h));
  filter.setAttribute('color-interpolation-filters', 'sRGB');
  filter.innerHTML =
    `<feImage href="${map.url}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="map"/>` +
    f(1.0) + iso('1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0', 1.0) +
    f(0.93) + iso('0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0', 0.93) +
    f(0.86) + iso('0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0', 0.86) +
    `<feBlend in="c1" in2="c0.93" mode="screen" result="rg"/><feBlend in="rg" in2="c0.86" mode="screen" result="lens"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="lens"/></feMerge>`;
  defs.appendChild(filter);
  const out = { filter: `url(#${id})`, rim: `url(${map.rim})` };
  cache.set(key, out);
  return out;
}
