// recorder_app.jsx — headless mount of the explainer for frame capture.
// No Narrator (voiceover excluded), no Tweaks panel. Exposes window.__seek.
const { Stage: RSt, Sprite: RSp, useTimeline: rTL, C: RKC } = window;

const RDUR = 88;

// Match the on-screen tweak defaults so the recording looks identical.
RKC.solar = '#D9920A';   // import (grid)
RKC.organic = '#5E9E00'; // export (RE)
RKC.sky = '#00B7BD';     // brand accent

const RSCENES = [
  { C: window.Scene1, a: 0,    b: 5.0 },
  { C: window.Scene2, a: 4.7,  b: 15.0 },
  { C: window.Scene3, a: 14.7, b: 31.0 },
  { C: window.Scene4, a: 30.7, b: 48.1 },
  { C: window.Scene5, a: 47.6, b: 63.2 },
  { C: window.Scene6, a: 62.7, b: 75.2 },
  { C: window.Scene7, a: 74.7, b: 86.9 },
];

function Seeker() {
  const tl = rTL();
  React.useEffect(() => {
    window.__seek = (v) => { tl.setTime(v); tl.setPlaying(false); };
    window.__recReady = true;
  }, [tl]);
  return null;
}

function RecApp() {
  return (
    <div data-video-root style={{ position: 'absolute', inset: 0 }}>
      <RSt width={1920} height={1080} duration={RDUR} background={RKC.page}
        persistKey="nmbill_rec" fps={60} autoplay={false}>
        <Seeker />
        {RSCENES.map((s, i) => (
          <RSp key={i} start={s.a} end={s.b}><s.C /></RSp>
        ))}
      </RSt>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<RecApp />);
