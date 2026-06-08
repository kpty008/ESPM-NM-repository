// app.jsx — Stage, scene sequencing, tweaks (light mode)
const { Stage: St, Sprite: Sp, useTime: uA, useTimeline: uTL, C: KC } = window;
const { useTweaks: uTw, TweaksPanel: TwP, TweakSection: TwSec, TweakColor: TwCol } = window;

const DUR = 88;

const SCENES = [
  { C: window.Scene1, a: 0,  b: 5.0 },
  { C: window.Scene2, a: 4.7,  b: 15.0 },
  { C: window.Scene3, a: 14.7, b: 31.0 },
  { C: window.Scene4, a: 30.7, b: 48.1 },
  { C: window.Scene5, a: 47.6, b: 63.2 },
  { C: window.Scene6, a: 62.7, b: 75.2 },
  { C: window.Scene7, a: 74.7, b: 86.9 },
];

function LabelTicker() {
  const t = uA();
  const tl = uTL();
  React.useEffect(() => { window.__seek = (v) => { tl.setTime(v); tl.setPlaying(false); }; }, [tl]);
  React.useEffect(() => {
    const sec = Math.floor(t);
    const root = document.querySelector('[data-video-root]');
    if (root) {
      const m = Math.floor(sec / 60), s = sec % 60;
      root.dataset.screenLabel = `${m}:${String(s).padStart(2, '0')}`;
    }
  }, [Math.floor(t)]);
  return null;
}

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "importColor": "#D9920A",
  "exportColor": "#5E9E00",
  "brandColor": "#00B7BD"
}/*EDITMODE-END*/;

function App() {
  const [tw, setTweak] = uTw(TWEAK_DEFAULTS);

  KC.solar = tw.importColor;
  KC.organic = tw.exportColor;
  KC.sky = tw.brandColor;

  return (
    <div data-video-root data-screen-label="0:00" style={{ position: 'absolute', inset: 0 }}>
      <St width={1920} height={1080} duration={DUR} background={KC.page} persistKey="nmbill" fps={60}>
        <LabelTicker />
        <window.Narrator />
        {SCENES.map((s, i) => (
          <Sp key={i} start={s.a} end={s.b}>
            <s.C />
          </Sp>
        ))}
      </St>

      <TwP title="Tweaks">
        <TwSec label="Energy colors" />
        <TwCol label="Import (grid)" value={tw.importColor}
          options={['#D9920A', '#F26722', '#EF426F', '#00B7BD']}
          onChange={(v) => setTweak('importColor', v)} />
        <TwCol label="Export (RE)" value={tw.exportColor}
          options={['#5E9E00', '#1BB39A', '#00B7BD', '#84BD00']}
          onChange={(v) => setTweak('exportColor', v)} />
        <TwSec label="Brand accent" />
        <TwCol label="Primary" value={tw.brandColor}
          options={['#00B7BD', '#171C8F', '#1BB39A', '#2630C9']}
          onChange={(v) => setTweak('brandColor', v)} />
      </TwP>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
