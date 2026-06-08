// atoms.jsx — light-mode brand atoms + photo-based bill components
const { useTime, useTimeline, Easing, interpolate, animate, clamp } = window;

// ── Brand palette (Meralco Modern, light mode) ───────────────────────────
const C = {
  electric: '#171C8F', electricLight: '#2630C9',
  sky: '#00B7BD', skyLight: '#00D4DB', seafoam: '#1BB39A',
  organic: '#5E9E00', organicLight: '#84BD00',
  solar: '#D9920A', solarLight: '#F4AF23',
  cerise: '#EF426F', orange: '#F26722',
  // light neutrals
  page: '#EEF1F8', surface: '#FFFFFF', panel: '#F7F8FC',
  navy: '#0D1033', body: '#4A5080', muted: '#8B90B0', border: '#D4D7E8',
};
const FONT = "'Inter', system-ui, sans-serif";
const MONO = "'JetBrains Mono', ui-monospace, monospace";

const SHADOW = {
  sm: '0 1px 2px rgba(13,16,51,0.06), 0 2px 6px rgba(13,16,51,0.06)',
  md: '0 4px 10px rgba(13,16,51,0.08), 0 10px 30px rgba(13,16,51,0.10)',
  lg: '0 10px 24px rgba(13,16,51,0.10), 0 30px 70px rgba(13,16,51,0.16)',
};

// ── Bill facts (from the ACTUAL sample bill) ─────────────────────────────
const BILL = {
  period: '16 Dec 2025 – 15 Jan 2026',
  billDate: '15 Jan 2026',
  dueDate: '26 Jan 2026',
  customer: 'Residential',
  importKwh: 551,
  exportKwh: 399,
  importRate: 14.23,       // ₱/kWh full retail (Total Energy Amount ÷ import kWh)
  exportRate: 7.7552,      // ₱/kWh MBGC
  credit: 3094.32,         // 399 × 7.7552
  gross: 7838.85,          // Total Energy Amount
  amountDue: 4744.53,      // Charges for this billing period (gross − credit)
  ercReso: 'ERC Resolution No. 15, Series of 2025',
};

// ── Bill image geometry ──────────────────────────────────────────────────
const IMG_W = 851, IMG_H = 1114;
// regions are per-page, in each page image's own pixel space (p1 851×1114, p2 851×1120)
const R = {
  rateBox:   { page: 'p1', x: 6,   y: 316, w: 392, h: 96 },   // p1 · NM rates + import/export energy
  importVal: { page: 'p1', x: 264, y: 332, w: 92,  h: 26 },   // p1 · "551 kWh" value only
  exportVal: { page: 'p1', x: 264, y: 369, w: 92,  h: 26 },   // p1 · "399 kWh" value only
  importRate:{ page: 'p1', x: 4,   y: 336, w: 190, h: 40 },   // p1 · "Your rate – Import / ₱14.23 per kWh"
  exportRate:{ page: 'p1', x: 4,   y: 372, w: 190, h: 40 },   // p1 · "Your rate – Export / ₱-7.76 per kWh"
  compSum:   { page: 'p1', x: 418, y: 288, w: 414, h: 272 },  // p1 · Bill Computation Summary
  compNM:    { page: 'p1', x: 418, y: 531, w: 414, h: 22 },   // p1 · circled NM export line
  p2nm:      { page: 'p2', x: 446, y: 388, w: 386, h: 42 },   // p2 · Net Metering Export Energy detail (credit)
  p2row:     { page: 'p2', x: 446, y: 410, w: 386, h: 20 },   // p2 · circled NM-export row
  p2charges: { page: 'p2', x: 446, y: 368, w: 386, h: 96 },   // p2 · Total Energy → Charges (amount due)
};

// ── formatting ───────────────────────────────────────────────────────────
function commas(n, dec = 2) {
  return n.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
}
function peso(n, dec = 2) { return '₱' + commas(n, dec); }
function seg(t, start, dur, ease = Easing.easeOutCubic) { return ease(clamp((t - start) / dur, 0, 1)); }

// ── In: reveal wrapper keyed to absolute stage time ──────────────────────
function In({ start = 0, dur = 0.5, y = 22, x = 0, scale = 1, blur = 0,
              ease = Easing.easeOutCubic, style = {}, className, children }) {
  const t = useTime();
  const e = ease(clamp((t - start) / dur, 0, 1));
  const ty = (1 - e) * y, tx = (1 - e) * x, sc = scale + (1 - scale) * e, bl = blur * (1 - e);
  return (
    <div className={className} style={{
      opacity: e, transform: `translate(${tx}px, ${ty}px) scale(${sc})`,
      filter: bl > 0.05 ? `blur(${bl}px)` : 'none', willChange: 'transform, opacity', ...style,
    }}>{children}</div>
  );
}

// ── AnimatedNumber ───────────────────────────────────────────────────────
function AnimatedNumber({ from = 0, to = 100, start = 0, dur = 1, dec = 2,
                          prefix = '', suffix = '', ease = Easing.easeOutCubic, style = {} }) {
  const t = useTime();
  const v = from + (to - from) * seg(t, start, dur, ease);
  return <span style={{ fontVariantNumeric: 'tabular-nums', ...style }}>{prefix}{commas(v, dec)}{suffix}</span>;
}

// ── Eyebrow / Pill ───────────────────────────────────────────────────────
function Eyebrow({ children, color = C.sky, style = {} }) {
  return <div style={{ fontFamily: FONT, fontSize: 22, fontWeight: 800, letterSpacing: '0.2em',
    textTransform: 'uppercase', color, ...style }}>{children}</div>;
}
function Pill({ children, color = C.sky, bg, style = {} }) {
  return <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 16px',
    borderRadius: 999, background: bg || `${color}18`, color, border: `1.5px solid ${color}66`,
    fontFamily: FONT, fontSize: 23, fontWeight: 700, ...style }}>{children}</span>;
}

// ── Background: light lilac page + faint blooms + grid ────────────────────
function Bg({ blooms = [] }) {
  return (
    <div style={{ position: 'absolute', inset: 0, background: C.page, overflow: 'hidden' }}>
      {blooms.map((b, i) => (
        <div key={i} style={{ position: 'absolute', left: b.x, top: b.y, width: b.r, height: b.r,
          marginLeft: -b.r / 2, marginTop: -b.r / 2,
          background: `radial-gradient(circle, ${b.c}${b.a || '20'} 0%, transparent 68%)`, pointerEvents: 'none' }} />
      ))}
      <div style={{ position: 'absolute', inset: 0, opacity: 0.6,
        backgroundImage: `linear-gradient(${C.electric}08 1px, transparent 1px), linear-gradient(90deg, ${C.electric}08 1px, transparent 1px)`,
        backgroundSize: '60px 60px' }} />
    </div>
  );
}

// ── Icons (Tabler outline) ───────────────────────────────────────────────
function Icon({ d, size = 24, color = 'currentColor', sw = 2, fill = 'none', children, vb = 24 }) {
  return (
    <svg width={size} height={size} viewBox={`0 0 ${vb} ${vb}`} fill={fill} stroke={color}
      strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" style={{ display: 'block' }}>
      {d ? <path d={d} /> : children}
    </svg>
  );
}
const PylonIcon = (p) => <Icon {...p}><path d="M5 21l3-18M19 21l-3-18M8 3h8M6.5 9h11M5.7 15h12.6M12 3v18" /></Icon>;
const BuildingIcon = (p) => <Icon {...p}><path d="M3 21h18M5 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16M15 9h3a1 1 0 0 1 1 1v11M8 8h.01M11 8h.01M8 12h.01M11 12h.01M8 16h.01M11 16h.01" /></Icon>;
const SolarIcon = (p) => <Icon {...p}><path d="M4 13h16l1.5 6h-19zM6.5 13l.4-3h10.2l.4 3M5.6 16h12.8M12 4v3M6 6l1.5 1.5M18 6l-1.5 1.5" /></Icon>;
const BoltIcon = (p) => <Icon {...p}><path d="M13 3 4 14h7l-1 7 9-11h-7l1-7z" /></Icon>;
const LeafIcon = (p) => <Icon {...p}><path d="M5 21c.5-4.5 2.5-8 7-10M5 21c8 0 14-3 14-12 0-1-.2-2-.5-3-6 .5-12 2.5-12 9 0 2 .5 4 1 6z" /></Icon>;
const CheckIcon = (p) => <Icon {...p}><path d="M5 12l5 5L20 7" /></Icon>;
const ArrowDownIcon = (p) => <Icon {...p}><path d="M12 5v14M6 13l6 6 6-6" /></Icon>;
const ArrowRightIcon = (p) => <Icon {...p}><path d="M5 12h14M13 6l6 6-6 6" /></Icon>;
const ReceiptIcon = (p) => <Icon {...p}><path d="M5 21V5a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v16l-3-2-2 2-2-2-2 2-2-2-3 2zM9 7h6M9 11h6M9 15h4" /></Icon>;
const CalcIcon = (p) => <Icon {...p}><path d="M5 3h14a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM8 7h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15v4" /></Icon>;
const PhoneIcon = (p) => <Icon {...p}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L17 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 4 6a2 2 0 0 1 1-2z" /></Icon>;
const GlobeIcon = (p) => <Icon {...p}><path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3.5 9h17M3.5 15h17M12 3c2.5 2.5 3.5 6 3.5 9s-1 6.5-3.5 9M12 3c-2.5 2.5-3.5 6-3.5 9s1 6.5 3.5 9" /></Icon>;
const MailIcon = (p) => <Icon {...p}><path d="M3 6h18v12H3zM3 7l9 6 9-6" /></Icon>;
// government / institution (classical building with columns + pediment)
const GovIcon = (p) => <Icon {...p}><path d="M3 21h18M5 21V10M9.5 21V10M14.5 21V10M19 21V10M4 10h16M12 3 3.5 7.5h17z" /></Icon>;

// brand social glyphs (simple, recognizable)
const FacebookIcon = (p) => <Icon {...p} fill={p.color} sw={0}><path d="M14 8.5h2.2V5.6h-2.2c-2 0-3.3 1.3-3.3 3.3v1.6H8.5v2.9h2.2V21h2.9v-7.6h2.3l.4-2.9h-2.7V9.2c0-.5.3-.7.9-.7z" /></Icon>;
const InstagramIcon = (p) => <Icon {...p}><path d="M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM17.2 6.8h.01" /></Icon>;
const XIcon = (p) => <Icon {...p}><path d="M4 4l16 16M20 4L4 20" /></Icon>;
const YoutubeIcon = (p) => <Icon {...p}><path d="M3 8a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zM10 9.5l5 2.5-5 2.5z" /></Icon>;

Object.assign(window, {
  C, FONT, MONO, BILL, IMG_W, IMG_H, R, SHADOW, commas, peso, seg,
  In, AnimatedNumber, Eyebrow, Pill, Bg,
  Icon, PylonIcon, BuildingIcon, SolarIcon, BoltIcon, LeafIcon, CheckIcon,
  ArrowDownIcon, ArrowRightIcon, ReceiptIcon, CalcIcon, PhoneIcon, GlobeIcon, MailIcon, GovIcon,
  FacebookIcon, InstagramIcon, XIcon, YoutubeIcon,
});
