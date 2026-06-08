<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Net Metering Bill Explainer — Meralco</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
  :root {
    --m-electric:       #171C8F;
    --m-electric-light: #2630C9;
    --m-sky:            #00B7BD;
    --m-sky-light:      #00D4DB;
    --m-seafoam:        #3CDBC0;
    --m-organic:        #84BD00;
    --m-organic-light:  #A6E020;
    --m-solar:          #F4AF23;
    --m-solar-light:    #FFC94D;
    --m-cerise:         #EF426F;
    --m-logo-orange:    #F26722;

    --dk-bg:         #080C1A;
    --dk-surface:    #0E1428;
    --dk-card:       rgba(255,255,255,0.045);
    --dk-border:     rgba(255,255,255,0.10);
    --dk-text:       #FFFFFF;
    --dk-muted:      rgba(255,255,255,0.52);
    --dk-sub:        rgba(255,255,255,0.32);

    /* paper / bill */
    --paper:         #FDFDFB;
    --paper-line:    #E2E4EE;
    --paper-line-2:  #EEF0F6;
    --ink:           #1A1E33;
    --ink-2:         #4A5080;
    --ink-3:         #8B90B0;

    --font: 'Inter', system-ui, sans-serif;
    --mono: 'JetBrains Mono', ui-monospace, monospace;
  }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #E7EAF4; height: 100%; overflow: hidden; }
  #root { position: fixed; inset: 0; }
</style>
</head>
<body>
<div id="root"></div>

<script src="https://unpkg.com/react@18.3.1/umd/react.development.js" integrity="sha384-hD6/rw4ppMLGNu3tX5cjIb+uRZ7UkRJ6BPkLpg4hAu/6onKUg4lLsHAs9EBPT82L" crossorigin="anonymous"></script>
<script src="https://unpkg.com/react-dom@18.3.1/umd/react-dom.development.js" integrity="sha384-u6aeetuaXnQ38mYT8rp6sbXaQe3NL9t+IBXmnYxwkUI2Hw4bsp2Wvmx4yRQF1uAm" crossorigin="anonymous"></script>
<script src="https://unpkg.com/@babel/standalone@7.29.0/babel.min.js" integrity="sha384-m08KidiNqLdpJqLq95G/LEi8Qvjl/xUYll3QILypMoQ65QorJ9Lvtp2RXYGBFj1y" crossorigin="anonymous"></script>

<script type="text/babel" src="animations.jsx"></script>
<script type="text/babel" src="explainer/tweaks-panel.jsx"></script>
<script type="text/babel" src="explainer/atoms.jsx"></script>
<script type="text/babel" src="explainer/billview.jsx"></script>
<script type="text/babel" src="explainer/narrator.jsx"></script>
<script type="text/babel" src="explainer/scenes_a.jsx"></script>
<script type="text/babel" src="explainer/scenes_b.jsx"></script>
<script type="text/babel" src="explainer/app.jsx"></script>
</body>
</html>
