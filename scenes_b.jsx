// recorder.js — frame-accurate MP4 export of the explainer (no voiceover).
// Seeks the timeline at a fixed fps, rasterises the 1920×1080 content node with
// html-to-image, and encodes H.264/MP4 in-browser via h264-mp4-encoder.

(function () {
  window.__rec = { state: 'loading', progress: 0, total: 0, error: null, done: false, size: 0 };

  function findStageNode() {
    const root = document.querySelector('[data-video-root]');
    if (!root) return null;
    return [...root.querySelectorAll('div')].find(
      (d) => d.style && d.style.width === '1920px' && d.style.height === '1080px'
    ) || null;
  }

  async function rasterFrame(node, W, H, bg) {
    return await htmlToImage.toCanvas(node, {
      width: 1920, height: 1080,
      canvasWidth: W, canvasHeight: H,
      pixelRatio: 1,
      skipFonts: true,
      backgroundColor: bg,
      style: { transform: 'none', boxShadow: 'none' },
      cacheBust: false,
    });
  }

  function setStatus(txt, pct) {
    const el = document.getElementById('rec-status');
    const bar = document.getElementById('rec-bar');
    const sub = document.getElementById('rec-sub');
    if (el && txt != null) el.textContent = txt;
    if (bar && pct != null) bar.style.width = pct + '%';
    if (sub && pct != null) sub.textContent = Math.round(pct) + '%';
  }

  async function waitReady() {
    let tries = 0;
    while ((!window.__seek || !window.__recReady || typeof htmlToImage === 'undefined' || typeof HME === 'undefined') && tries < 400) {
      await new Promise((r) => setTimeout(r, 50));
      tries++;
    }
    if (!window.__seek) throw new Error('timeline not ready');
    if (typeof htmlToImage === 'undefined') throw new Error('html-to-image not loaded');
    if (typeof HME === 'undefined') throw new Error('encoder not loaded');
  }

  async function record(opts) {
    opts = opts || {};
    const fps = opts.fps || 20;
    const W = opts.width || 1280;
    const H = opts.height || 720;
    const dur = opts.dur || 88;
    const kbps = opts.kbps || 2600;
    const settle = opts.settle != null ? opts.settle : 24;

    try {
      await waitReady();
      const node = findStageNode();
      if (!node) throw new Error('stage node not found');
      const bg = getComputedStyle(node).backgroundColor || '#F4F6FC';

      const total = Math.round(dur * fps);
      window.__rec = { state: 'recording', progress: 0, total, error: null, done: false, size: 0 };

      const enc = await HME.createH264MP4Encoder();
      enc.width = W; enc.height = H; enc.frameRate = fps;
      enc.kbps = kbps; enc.groupOfPictures = Math.max(10, fps * 2);
      enc.initialize();

      const tmp = document.createElement('canvas');
      tmp.width = W; tmp.height = H;
      const tctx = tmp.getContext('2d', { willReadFrequently: true });

      for (let i = 0; i < total; i++) {
        const t = Math.min(dur - 0.0001, i / fps);
        window.__seek(t);
        // let React commit + paint
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        if (settle) await new Promise((r) => setTimeout(r, settle));
        const c = await rasterFrame(node, W, H, bg);
        tctx.clearRect(0, 0, W, H);
        tctx.drawImage(c, 0, 0, W, H);
        const img = tctx.getImageData(0, 0, W, H);
        enc.addFrameRgba(img.data);
        window.__rec.progress = i + 1;
        setStatus('Rendering frame ' + (i + 1) + ' / ' + total, ((i + 1) / total) * 100);
      }

      setStatus('Encoding…', 100);
      enc.finalize();
      const u8 = enc.FS.readFile(enc.outputFilename);
      enc.delete();

      const blob = new Blob([u8], { type: 'video/mp4' });
      const url = URL.createObjectURL(blob);
      window.__rec.url = url;
      window.__rec.size = blob.size;
      window.__rec.state = 'done';
      window.__rec.done = true;

      const name = opts.filename || 'NM-Bill-Explainer.mp4';
      triggerDownload(url, name);
      showDone(url, name, blob.size);
      return url;
    } catch (e) {
      window.__rec.error = String(e && e.message || e);
      window.__rec.state = 'error';
      setStatus('Error: ' + window.__rec.error, null);
      throw e;
    }
  }

  function triggerDownload(url, name) {
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => a.remove(), 1000);
  }

  function showDone(url, name, size) {
    const panel = document.getElementById('rec-panel');
    if (!panel) return;
    const mb = (size / (1024 * 1024)).toFixed(1);
    panel.querySelector('#rec-spinner').style.display = 'none';
    document.getElementById('rec-status').textContent = 'MP4 ready — ' + mb + ' MB';
    document.getElementById('rec-sub').textContent = 'Download should have started automatically.';
    const btn = document.getElementById('rec-action');
    btn.style.display = 'inline-flex';
    btn.textContent = 'Save MP4 again';
    btn.onclick = () => triggerDownload(url, name);
  }

  window.__record = record;

  // auto-start once everything is ready (unless #manual)
  window.addEventListener('load', () => {
    if (location.hash.indexOf('manual') !== -1) {
      waitReady().then(() => { window.__rec.state = 'ready'; setStatus('Manual mode — call __record()', 0); });
      return;
    }
    waitReady().then(() => {
      window.__rec.state = 'ready';
      // small delay so first paint settles
      setTimeout(() => record(window.__RECOPTS || {}), 300);
    }).catch((e) => {
      window.__rec.error = String(e.message || e);
      window.__rec.state = 'error';
      setStatus('Error: ' + window.__rec.error, null);
    });
  });
})();
