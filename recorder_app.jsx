// billview.jsx — HD two-sheet bill viewer: independent page images, rings, loupe
const { C: VC, FONT: VF, SHADOW: VS } = window;

// Each page is its own HD image in its own native pixel space.
const PAGES = {
  p1: { w: 851, h: 1114, src: 'assets/bill-p1-hd.png' },
  p2: { w: 851, h: 1120, src: 'assets/bill-p2-hd.png' }
};
// A region carries `page` and coordinates in that page's pixel space.

// Highlight ring from a precomputed display box
function RingBox({ box, color = VC.sky, dash = false, radius = 9, op = 1, sw = 3, glow = true }) {
  if (!box) return null;
  return (
    <div style={{
      position: 'absolute', left: box.left, top: box.top, width: box.w, height: box.h,
      border: `${sw}px ${dash ? 'dashed' : 'solid'} ${color}`, borderRadius: radius,
      boxShadow: glow ? `0 0 0 4px ${color}22, 0 6px 18px ${color}44` : 'none',
      opacity: op, pointerEvents: 'none', boxSizing: 'border-box'
    }} />);
}

// Render the requested page sheets side by side, scaled to width `w`.
// Provides a `place(region)` mapper to overlay rings/tags on the shown pages.
function BillDoc({ w = 820, gap = 24, pages = ['p1', 'p2'], children, style = {} }) {
  const show = pages.filter((k) => PAGES[k]);
  const sumW = show.reduce((a, k) => a + PAGES[k].w, 0);
  const ds = show.length > 1 ? (w - gap * (show.length - 1)) / sumW : w / PAGES[show[0]].w;

  let cursor = 0; const off = {};
  show.forEach((k) => { off[k] = cursor; cursor += PAGES[k].w * ds + gap; });
  const totalW = cursor - gap;
  const totalH = Math.max(...show.map((k) => PAGES[k].h)) * ds;

  const place = (r) => {
    if (!r || off[r.page] == null) return null;
    const pg = PAGES[r.page];
    return { left: off[r.page] + r.x * ds, top: r.y * ds, w: r.w * ds, h: r.h * ds };
  };
  const sheet = (k) => (
    <div key={k} style={{
      position: 'absolute', left: off[k], top: 0, width: PAGES[k].w * ds, height: PAGES[k].h * ds,
      borderRadius: 10, overflow: 'hidden', background: '#fff',
      boxShadow: VS.lg, border: `1px solid ${VC.border}`
    }}>
      <img src={PAGES[k].src} alt="Meralco electric bill" draggable={false}
        style={{ width: '100%', height: '100%', display: 'block', userSelect: 'none' }} />
    </div>);

  return (
    <div style={{ position: 'relative', width: totalW, height: totalH, ...style }}>
      {show.map(sheet)}
      <div style={{ position: 'absolute', inset: 0 }}>
        {typeof children === 'function' ? children(place) : children}
      </div>
    </div>);
}

// Magnifier loupe — reads from the HD page image, aspect-exact, fully readable.
// Optional `highlights` = [{ x, y, w, h, color, op }] draws accent boxes over
// sub-regions (given in the page's pixel space) inside the loupe.
function Loupe({ region, boxW, pad = 12, title, color = VC.sky, highlights = [] }) {
  const pg = PAGES[region.page];
  const s = (boxW - pad * 2) / region.w; // page px → screen px
  const H = Math.round(region.h * s + pad * 2);
  const ox = pad - region.x * s;
  const oy = pad - region.y * s;
  return (
    <div style={{ width: boxW }}>
      {title &&
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <div style={{ width: 8, height: 8, borderRadius: 2, background: color }} />
          <div style={{ fontFamily: VF, fontSize: 17, fontWeight: 800, letterSpacing: '0.14em',
          textTransform: 'uppercase', color: VC.muted }}>{title}</div>
        </div>
      }
      <div style={{
        position: 'relative', width: boxW, height: H, borderRadius: 12, overflow: 'hidden',
        background: '#fff', border: `2px solid ${color}`, boxShadow: VS.md
      }}>
        <img src={pg.src} alt="" draggable={false} style={{
          position: 'absolute', left: ox, top: oy, width: pg.w * s, height: pg.h * s, userSelect: 'none'
        }} />
        {highlights.map((h, i) =>
        <div key={i} style={{
          position: 'absolute',
          left: pad + (h.x - region.x) * s, top: pad + (h.y - region.y) * s,
          width: h.w * s, height: h.h * s,
          border: `3px solid ${h.color || VC.sky}`, borderRadius: 8,
          background: `${h.color || VC.sky}1f`,
          boxShadow: `0 0 0 4px ${h.color || VC.sky}22`,
          opacity: h.op != null ? h.op : 1, pointerEvents: 'none'
        }} />
        )}
      </div>
    </div>);
}

Object.assign(window, { PAGES, RingBox, BillDoc, Loupe });
