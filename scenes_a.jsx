// narrator.jsx — timeline-synced voiceover via the Web Speech API.
// Picks a male, British-accented English voice when one is available and
// speaks each scripted line as the playhead crosses its start time.
const { useTimeline: uVOtl } = window;

// ── Voiceover script — absolute stage seconds (matches the 88s timeline) ────
// Each line is timed so it FINISHES before the next one begins (the speech
// engine cancels any in-progress line when a new one fires), so lines are kept
// short enough to read fully inside their window while staying on-beat.
const VO_LINES = [
  { t: 0.5,  s: "Let's read a Meralco Net-Metering bill and watch the savings grow." },
  { t: 5.6,  s: "Every bill tracks two numbers, moving in two directions." },
  { t: 9.1,  s: "Import: 551 kilowatt-hours drawn from the grid." },
  { t: 12.6, s: "Export: 399 kilowatt-hours of solar, sent back." },
  { t: 16.1, s: "Each direction has its own rate." },
  { t: 19.2, s: "You buy at full retail — about 14 pesos a kilowatt-hour." },
  { t: 23.1, s: "Exports earn only the generation charge — under 8 pesos." },
  { t: 27.4, s: "And that export rate is mandated by regulators, under ERC Resolution 15." },
  { t: 32.1, s: "So where does your credit come from?" },
  { t: 35.6, s: "Multiply your export energy by the export rate," },
  { t: 39.1, s: "and you earn about 3,094 pesos in credit." },
  { t: 43.0, s: "And under Section 18, unused credits roll over — they never expire." },
  { t: 48.1, s: "That credit goes straight to work." },
  { t: 51.2, s: "Start with the total energy amount, 7,838 pesos." },
  { t: 55.1, s: "Subtract your Net-Metering credit," },
  { t: 57.3, s: "and your charges fall to 4,744 pesos." },
  { t: 60.8, s: "Every kilowatt-hour you export shortens your solar payback." },
  { t: 64.7, s: "And those credits really add up." },
  { t: 67.8, s: "Averaged across a year, over a 20-year system life," },
  { t: 72.1, s: "that's over 740,000 pesos in lifetime savings." },
  { t: 76.0, s: "Questions about Net-Metering?" },
  { t: 77.8, s: "Reach Meralco online, or call hotline 1 6 2 1 1. We're here to help." },
];

// Prefer a British male voice; fall back gracefully to any English voice.
function pickVoice(voices) {
  const male = ['daniel', 'arthur', 'george', 'oliver', 'ryan', 'thomas', 'james', 'brian', 'male'];
  const female = ['female', 'kate', 'serena', 'stephanie', 'hazel', 'sonia', 'libby', 'martha',
    'samantha', 'karen', 'tessa', 'moira', 'fiona', 'amelie', 'victoria'];
  let best = null, bestScore = -Infinity;
  for (const v of voices) {
    const n = (v.name || '').toLowerCase();
    const l = (v.lang || '').toLowerCase();
    let sc = 0;
    if (l.startsWith('en-gb')) sc += 6;
    else if (l.startsWith('en-au') || l.startsWith('en-ie')) sc += 3;
    else if (l.startsWith('en')) sc += 1;
    if (n.includes('google uk english male')) sc += 6;
    if (n.includes('daniel')) sc += 4;          // macOS en-GB male
    if (male.some((m) => n.includes(m))) sc += 4;
    if (female.some((f) => n.includes(f))) sc -= 6;
    if (n.includes('google uk english female')) sc -= 6;
    if (sc > bestScore) { bestScore = sc; best = v; }
  }
  return best;
}

function activeIndexFor(time) {
  let idx = -1;
  for (let i = 0; i < VO_LINES.length; i++) {
    if (time + 0.02 >= VO_LINES[i].t) idx = i; else break;
  }
  return idx;
}

function Narrator() {
  const { time, playing } = uVOtl();
  const [enabled, setEnabled] = React.useState(() => {
    try { return localStorage.getItem('nmbill:vo') !== 'off'; } catch { return true; }
  });
  const [ready, setReady] = React.useState(false);
  const voiceRef = React.useRef(null);
  const spokenRef = React.useRef(-1);

  const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;

  // Load + choose a voice (voices arrive asynchronously in most browsers).
  React.useEffect(() => {
    if (!synth) return;
    const load = () => {
      const vs = synth.getVoices();
      if (vs && vs.length) { voiceRef.current = pickVoice(vs); setReady(true); }
    };
    load();
    synth.addEventListener && synth.addEventListener('voiceschanged', load);
    return () => { synth.removeEventListener && synth.removeEventListener('voiceschanged', load); };
  }, [synth]);

  const speak = React.useCallback((text) => {
    if (!synth) return;
    try {
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const v = voiceRef.current;
      if (v) u.voice = v;
      u.lang = (v && v.lang) || 'en-GB';
      u.rate = 1.0; u.pitch = 1.0; u.volume = 1;
      synth.speak(u);
    } catch (e) {}
  }, [synth]);

  // Core sync: speak the active line; reset on pause/disable so resume replays it.
  React.useEffect(() => {
    if (!synth) return;
    if (!enabled || !playing) {
      try { synth.cancel(); } catch (e) {}
      spokenRef.current = -1;
      return;
    }
    const idx = activeIndexFor(time);
    if (idx >= 0 && idx !== spokenRef.current) {
      spokenRef.current = idx;
      speak(VO_LINES[idx].s);
    }
  }, [time, playing, enabled, ready, synth, speak]);

  React.useEffect(() => () => { try { synth && synth.cancel(); } catch (e) {} }, [synth]);

  const toggle = () => {
    setEnabled((on) => {
      const next = !on;
      try { localStorage.setItem('nmbill:vo', next ? 'on' : 'off'); } catch {}
      if (!next && synth) { try { synth.cancel(); } catch (e) {} }
      return next;
    });
  };

  const pill = (
    <button onClick={toggle} title="Toggle voiceover"
      style={{
        position: 'fixed', top: 16, left: 16, zIndex: 9999,
        display: 'inline-flex', alignItems: 'center', gap: 9,
        padding: '9px 15px 9px 13px', borderRadius: 999,
        background: enabled ? 'rgba(13,16,51,0.92)' : 'rgba(13,16,51,0.55)',
        color: '#fff', border: '1px solid rgba(255,255,255,0.16)',
        boxShadow: '0 6px 18px rgba(13,16,51,0.28)', cursor: 'pointer',
        fontFamily: "'Inter', system-ui, sans-serif", fontSize: 13, fontWeight: 700,
        letterSpacing: '0.04em', backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)', transition: 'background 0.15s',
      }}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'block', opacity: enabled ? 1 : 0.6 }}>
        <path d="M5 9v6h4l5 4V5L9 9H5z" />
        {enabled
          ? <path d="M17 8.5a5 5 0 0 1 0 7M19.5 6a8.5 8.5 0 0 1 0 12" />
          : <path d="M17 9l5 6M22 9l-5 6" />}
      </svg>
      <span>Voiceover {enabled ? 'on' : 'off'}</span>
    </button>
  );

  return ReactDOM.createPortal(pill, document.body);
}

window.Narrator = Narrator;
