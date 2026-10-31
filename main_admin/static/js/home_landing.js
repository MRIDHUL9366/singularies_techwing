/**
 * ============================================================================
 * SINGULARIS SOFTWARE - INTERACTIVE SCROLL STORY ANIMATION SCRIPT
 * ============================================================================
 * 
 * What this script does:
 * 1. Creates an interactive HTML5 canvas animation with a glowing central logo
 *    and 5 orbiting solution chips (Web apps, Android, ERP, LMS, AI).
 * 2. Emits glowing laser lines and pulsing energy particles toward the center.
 * 3. Lets the user hover or click on any solution chip to preview its details
 *    in the floating bottom preview pill.
 * 4. As the user scrolls down, smoothly converges the orbits into the center logo.
 * 5. Expands the logo at the bottom of the scroll into 5 full solution cards.
 * 6. Uses IntersectionObserver to pause the animation when off-screen for battery
 *    and CPU optimization.
 * ============================================================================
 */

(function () {
  'use strict';

  /* ==========================================================================
     1. DOM SELECTOR HELPERS & ELEMENT CACHING
     ========================================================================== */

  // Quick shorthand for document.querySelector
  const $ = function (selector) {
    return document.querySelector(selector);
  };

  // Main scroll story section & pinned viewport wrapper
  const story = $('#story');
  const pin = $('#pin');

  // HTML5 Canvas and 2D Rendering Context
  const cv = $('#cv');
  const ctx = cv.getContext('2d');

  // Visual anchor element and logo image
  const vis = $('#visual');
  const logo = $('#navLogo');

  // Floating bottom solution preview pill elements
  const capEl = $('#cap');
  const capThumb = $('#capThumb');
  const capT = $('#capT');
  const capD = $('#capD');
  const capDot = $('#capDot');

  // Left-column Hero text elements and scroll hint
  const titleEl = $('#title');
  const restEl = $('#rest');
  const hintEl = $('#hint');

  // End-of-scroll reveal header and card container
  const rvHead = $('#rvHead');
  const reveal = $('#reveal');

  // Check if user has requested reduced motion in their OS settings
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


  /* ==========================================================================
     2. SOLUTION SCREENSHOTS & FALLBACK VECTOR GRAPHICS (SVGs)
     ========================================================================== */

  /**
   * If you have actual screenshots of your products, put their file paths here.
   * Example: web: '/static/images/web-preview.png'
   * If left empty (''), the clean vector illustrated mockups below are used automatically.
   */
  const SHOTS = {
    web: '',
    android: '',
    erp: '',
    lms: '',
    ai: ''
  };

  // SVG header tag helper
  const SV = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 150" preserveAspectRatio="xMidYMid meet">';

  // Handcrafted lightweight SVG mockup representations for each product
  const SVGS = {
    // 1. Web Applications Mockup (Browser window with navigation & cards)
    web: SV +
      '<rect width="240" height="150" fill="#F4F7FD"/>' +
      '<rect x="10" y="10" width="220" height="130" rx="8" fill="#fff" stroke="#D5DDEE"/>' +
      '<rect x="10" y="10" width="220" height="16" rx="8" fill="#E8EEFA"/>' +
      '<circle cx="22" cy="18" r="2.6" fill="#F59E0B"/>' +
      '<circle cx="30" cy="18" r="2.6" fill="#22B365"/>' +
      '<circle cx="38" cy="18" r="2.6" fill="#1F5FE0"/>' +
      '<rect x="24" y="40" width="96" height="9" rx="4" fill="#0B1F4B"/>' +
      '<rect x="24" y="54" width="70" height="9" rx="4" fill="#0B1F4B"/>' +
      '<rect x="24" y="70" width="100" height="4" rx="2" fill="#B9C4DD"/>' +
      '<rect x="24" y="78" width="84" height="4" rx="2" fill="#B9C4DD"/>' +
      '<rect x="24" y="92" width="44" height="14" rx="7" fill="#1F5FE0"/>' +
      '<rect x="138" y="38" width="80" height="64" rx="8" fill="#DCE7FF"/>' +
      '<circle cx="178" cy="64" r="15" fill="#1F5FE0" opacity=".85"/>' +
      '<rect x="24" y="116" width="58" height="16" rx="4" fill="#F4F7FD" stroke="#D5DDEE"/>' +
      '<rect x="91" y="116" width="58" height="16" rx="4" fill="#F4F7FD" stroke="#D5DDEE"/>' +
      '<rect x="158" y="116" width="60" height="16" rx="4" fill="#F4F7FD" stroke="#D5DDEE"/>' +
      '</svg>',

    // 2. Android App Mockup (Mobile phone screen with cards & controls)
    android: SV +
      '<rect width="240" height="150" fill="#F4F7FD"/>' +
      '<rect x="84" y="6" width="72" height="140" rx="12" fill="#fff" stroke="#0B1F4B" stroke-width="3"/>' +
      '<rect x="94" y="20" width="30" height="6" rx="3" fill="#0B1F4B"/>' +
      '<circle cx="143" cy="23" r="6" fill="#F59E0B"/>' +
      '<rect x="94" y="36" width="52" height="30" rx="6" fill="#1F5FE0"/>' +
      '<rect x="100" y="43" width="26" height="4" rx="2" fill="#fff" opacity=".75"/>' +
      '<rect x="100" y="52" width="20" height="7" rx="2" fill="#fff"/>' +
      '<rect x="94" y="72" width="52" height="16" rx="5" fill="#F4F7FD" stroke="#D5DDEE"/>' +
      '<rect x="94" y="92" width="52" height="16" rx="5" fill="#F4F7FD" stroke="#D5DDEE"/>' +
      '<rect x="88" y="124" width="64" height="16" rx="6" fill="#fff" stroke="#D5DDEE"/>' +
      '<circle cx="102" cy="132" r="3" fill="#1F5FE0"/>' +
      '<circle cx="120" cy="132" r="3" fill="#D5DDEE"/>' +
      '<circle cx="138" cy="132" r="3" fill="#D5DDEE"/>' +
      '<rect x="14" y="56" width="58" height="28" rx="9" fill="#fff" stroke="#D5DDEE"/>' +
      '<circle cx="29" cy="70" r="6" fill="#22B365"/>' +
      '<rect x="40" y="64" width="26" height="4" rx="2" fill="#B9C4DD"/>' +
      '<rect x="40" y="72" width="18" height="4" rx="2" fill="#B9C4DD"/>' +
      '<rect x="168" y="40" width="60" height="30" rx="9" fill="#F59E0B"/>' +
      '<rect x="176" y="48" width="40" height="5" rx="2" fill="#0B1F4B"/>' +
      '<rect x="176" y="57" width="28" height="4" rx="2" fill="#0B1F4B" opacity=".6"/>' +
      '</svg>',

    // 3. ERP System Mockup (Sidebar dashboard with metric cards & bar chart)
    erp: SV +
      '<rect width="240" height="150" fill="#F4F7FD"/>' +
      '<rect x="8" y="8" width="224" height="134" rx="8" fill="#fff" stroke="#D5DDEE"/>' +
      '<rect x="8" y="8" width="30" height="134" rx="8" fill="#F4F7FD"/>' +
      '<rect x="16" y="20" width="14" height="14" rx="4" fill="#1F5FE0"/>' +
      '<rect x="16" y="42" width="14" height="14" rx="4" fill="#D5DDEE"/>' +
      '<rect x="16" y="64" width="14" height="14" rx="4" fill="#D5DDEE"/>' +
      '<rect x="16" y="86" width="14" height="14" rx="4" fill="#D5DDEE"/>' +
      '<rect x="48" y="18" width="52" height="30" rx="6" fill="#fff" stroke="#D5DDEE"/>' +
      '<rect x="54" y="25" width="22" height="4" rx="2" fill="#B9C4DD"/>' +
      '<rect x="54" y="34" width="30" height="8" rx="2" fill="#0B1F4B"/>' +
      '<rect x="106" y="18" width="52" height="30" rx="6" fill="#fff" stroke="#D5DDEE"/>' +
      '<rect x="112" y="25" width="22" height="4" rx="2" fill="#B9C4DD"/>' +
      '<rect x="112" y="34" width="24" height="8" rx="2" fill="#0B1F4B"/>' +
      '<rect x="164" y="18" width="60" height="30" rx="6" fill="#fff" stroke="#D5DDEE"/>' +
      '<rect x="170" y="25" width="22" height="4" rx="2" fill="#B9C4DD"/>' +
      '<rect x="170" y="34" width="34" height="8" rx="2" fill="#22B365"/>' +
      '<line x1="48" y1="120" x2="226" y2="120" stroke="#D5DDEE"/>' +
      '<rect x="54" y="98" width="14" height="22" rx="3" fill="#1F5FE0" opacity=".85"/>' +
      '<rect x="78" y="90" width="14" height="30" rx="3" fill="#1F5FE0" opacity=".85"/>' +
      '<rect x="102" y="94" width="14" height="26" rx="3" fill="#1F5FE0" opacity=".85"/>' +
      '<rect x="126" y="80" width="14" height="40" rx="3" fill="#1F5FE0" opacity=".85"/>' +
      '<rect x="150" y="84" width="14" height="36" rx="3" fill="#1F5FE0" opacity=".85"/>' +
      '<rect x="174" y="72" width="14" height="48" rx="3" fill="#1F5FE0" opacity=".85"/>' +
      '<rect x="198" y="60" width="14" height="60" rx="3" fill="#F59E0B"/>' +
      '<rect x="48" y="128" width="70" height="4" rx="2" fill="#D5DDEE"/>' +
      '<rect x="160" y="128" width="60" height="4" rx="2" fill="#D5DDEE"/>' +
      '</svg>',

    // 4. LMS Learning Management Mockup (Video player & course modules checklist)
    lms: SV +
      '<rect width="240" height="150" fill="#F4F7FD"/>' +
      '<rect x="8" y="8" width="224" height="134" rx="8" fill="#fff" stroke="#D5DDEE"/>' +
      '<rect x="18" y="18" width="136" height="80" rx="8" fill="#0B1F4B"/>' +
      '<circle cx="86" cy="58" r="16" fill="#fff" opacity=".95"/>' +
      '<polygon points="81,49 81,67 96,58" fill="#1F5FE0"/>' +
      '<rect x="18" y="106" width="136" height="6" rx="3" fill="#D5DDEE"/>' +
      '<rect x="18" y="106" width="88" height="6" rx="3" fill="#1F5FE0"/>' +
      '<rect x="18" y="120" width="70" height="5" rx="2" fill="#B9C4DD"/>' +
      '<circle cx="170" cy="28" r="6" fill="#22B365"/>' +
      '<rect x="182" y="24" width="40" height="5" rx="2" fill="#B9C4DD"/>' +
      '<circle cx="170" cy="52" r="6" fill="#22B365"/>' +
      '<rect x="182" y="48" width="34" height="5" rx="2" fill="#B9C4DD"/>' +
      '<circle cx="170" cy="76" r="6" fill="#fff" stroke="#1F5FE0" stroke-width="2.5"/>' +
      '<rect x="182" y="72" width="40" height="5" rx="2" fill="#0B1F4B"/>' +
      '<circle cx="170" cy="100" r="6" fill="#fff" stroke="#D5DDEE" stroke-width="2.5"/>' +
      '<rect x="182" y="96" width="30" height="5" rx="2" fill="#B9C4DD"/>' +
      '<rect x="164" y="118" width="58" height="14" rx="7" fill="#1F5FE0"/>' +
      '</svg>',

    // 5. AI & Data Intelligence Mockup (Trend line chart with predictive forecast)
    ai: SV +
      '<rect width="240" height="150" fill="#F4F7FD"/>' +
      '<rect x="8" y="8" width="224" height="134" rx="8" fill="#fff" stroke="#D5DDEE"/>' +
      '<rect x="20" y="18" width="70" height="7" rx="3" fill="#0B1F4B"/>' +
      '<line x1="20" y1="100" x2="222" y2="100" stroke="#D5DDEE"/>' +
      '<line x1="20" y1="70" x2="222" y2="70" stroke="#EEF2FA"/>' +
      '<line x1="20" y1="42" x2="222" y2="42" stroke="#EEF2FA"/>' +
      '<polyline fill="none" stroke="#1F5FE0" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" points="20,88 48,78 76,82 104,62 132,68 156,50"/>' +
      '<polyline fill="none" stroke="#F59E0B" stroke-width="3" stroke-dasharray="6 5" stroke-linecap="round" points="156,50 184,38 222,26"/>' +
      '<circle cx="156" cy="50" r="5" fill="#fff" stroke="#1F5FE0" stroke-width="3"/>' +
      '<rect x="20" y="110" width="202" height="24" rx="8" fill="#F4F7FD" stroke="#D5DDEE"/>' +
      '<rect x="28" y="116" width="12" height="12" rx="4" fill="#F59E0B"/>' +
      '<rect x="48" y="118" width="110" height="4" rx="2" fill="#0B1F4B"/>' +
      '<rect x="48" y="125" width="76" height="3" rx="1.5" fill="#B9C4DD"/>' +
      '</svg>'
  };

  /**
   * Helper function: returns an <img> tag if a real screenshot is provided,
   * otherwise returns the handcrafted SVG string.
   */
  function shot(k) {
    return SHOTS[k] ? '<img src="' + SHOTS[k] + '" alt="">' : SVGS[k];
  }


  /* ==========================================================================
     3. SOLUTION CHIPS DATA DEFINITION
     ========================================================================== */

  /**
   * Defines each solution chip:
   * k:    unique key matching the mockups above
   * t:    title shown on the chip pill
   * c:    accent color (used for dots, borders, and laser beams)
   * d:    brief description displayed in the caption pill and card
   * o:    orbital radius multiplier relative to base radius
   * s:    orbital rotation speed
   * p:    starting angle phase offset (in radians)
   * tilt: tilt angle of the elliptical orbit path
   */
  const chips = [
    { k: 'web',     t: 'Web apps',    c: '#1F5FE0', d: 'Websites, customer portals and online stores.',        o: 0.60, s: 0.15, p: 0.00, tilt: -0.45 },
    { k: 'android', t: 'Android',     c: '#22B365', d: 'Customer and staff apps, built for the Play Store.',  o: 0.82, s: 0.15, p: 1.26, tilt:  0.35 },
    { k: 'erp',     t: 'ERP',         c: '#F59E0B', d: 'Billing, stock, HR and reports in one system.',        o: 0.48, s: 0.15, p: 2.51, tilt:  0.90 },
    { k: 'lms',     t: 'LMS',         c: '#8B5CF6', d: 'Courses, exams and certificates, online.',             o: 0.84, s: 0.15, p: 3.77, tilt: -0.10 },
    { k: 'ai',      t: 'AI and data', c: '#0EA5E9', d: 'Dashboards, forecasts and AI features.',               o: 0.70, s: 0.15, p: 5.03, tilt:  1.35 }
  ];


  /* ==========================================================================
     4. DYNAMIC CARD CREATION (FOR END-OF-SCROLL REVEAL)
     ========================================================================== */

  /**
   * Creates the 5 HTML <article class="card"> DOM elements and inserts them
   * into the #reveal container. At the end of scroll, these cards emerge
   * from the central logo and expand into a full showcase grid.
   */
  const cards = chips.map(function (c) {
    const el = document.createElement('article');
    el.className = 'card';
    el.innerHTML =
      '<div class="scr">' + shot(c.k) + '</div>' +
      '<div class="tx"><b><i style="background:' + c.c + '"></i>' + c.t + '</b><p>' + c.d + '</p></div>';
    reveal.appendChild(el);
    return el;
  });


  /* ==========================================================================
     5. MATHEMATICAL & ANIMATION HELPERS
     ========================================================================== */

  /**
   * Smoothstep easing function: smoothly clamps and eases a value 'x'
   * between lower bound 'a' and upper bound 'b'.
   */
  function sm(x, a, b) {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  /**
   * Linear interpolation: blends between 'a' and 'b' by progress 't' (0 to 1).
   */
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  /**
   * Generates a random floating point number between min 'a' and max 'b'.
   */
  function rand(a, b) {
    return a + Math.random() * (b - a);
  }


  /* ==========================================================================
     6. GEOMETRY, LAYOUT & STATE VARIABLES
     ========================================================================== */

  // Canvas dimensions and device pixel ratio for sharp retina rendering
  let W, H, dpr;

  // Base orbit radius and center coordinates of the orbital system
  let R, hx, hy;

  // Small screen flag, final card grid position, and center coordinate
  let chipSmall, fin, Lf, mid;

  // Card target rectangles on screen
  let rect = [];

  // Scroll progress values: target (raw scroll) and smoothed prog (0.0 to 1.0)
  let target = 0, prog = 0, prevProg = 0;

  // Mouse tilt offsets (ox/oy smoothed towards tx/ty)
  let ox = 0, oy = 0, tx = 0, ty = 0;

  // Energy flash value, particle starfield, and pulsing rings array
  let energy = 0, parts = [], rings = [];

  // Currently selected chip (index 0-4), hover state, and auto-rotation timer
  let sel = 2, manual = false, manualUntil = 0, hover = -1, rects = [];
  let scale = 1, T = 3, lastSel = -1, since = 0;


  /* ==========================================================================
     7. PARTICLE INITIALIZATION (INWARD DRIFTING STARS)
     ========================================================================== */

  /**
   * Initializes a single particle drifting toward the central logo.
   * Particles spiral inward, gain speed, and burst energy upon reaching the center.
   */
  function spawn(p, inner) {
    p.r = R * (inner ? rand(0.15, 1.05) : rand(0.95, 1.1));
    p.a = rand(0, 6.283);
    p.dir = Math.random() < 0.5 ? 1 : -1;
    p.k = rand(0.8, 1.2);
    p.size = rand(1, 2.1);
    p.col = ['31,95,224', '11,31,75', '138,151,173'][Math.floor(rand(0, 3))];
    p.px = null;
    p.py = null;
  }


  /* ==========================================================================
     8. RESPONSIVE LAYOUT & SIZING ENGINE
     ========================================================================== */

  /**
   * Recalculates canvas dimensions, orbit centers, and final card grid positions
   * whenever the browser window is resized or initially loaded.
   */
  function layout() {
    const pr = pin.getBoundingClientRect();
    const vr = vis.getBoundingClientRect();
    const capH = capEl.offsetHeight;

    // Retina display resolution support
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = pr.width;
    H = pr.height;

    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Calculate center coordinates of the visual orbital system
    const availH = vr.height - capH - 10;
    hx = vr.left - pr.left + vr.width / 2;
    hy = vr.top - pr.top + availH / 2;
    R = Math.max(90, Math.min(vr.width, availH) * 0.5 * 0.94);
    chipSmall = vr.width < 520;
    mid = { x: W / 2, y: H * 0.46 };

    const desk = W >= 900;
    const n = cards.length;
    let y0, w, h, gap;

    rect = [];

    if (desk) {
      // Desktop: arrange 5 cards in a single horizontal row
      gap = 16;
      const cw = Math.min(1180, W - 48);
      w = (cw - gap * 4) / 5;
      h = Math.min(w * 0.85 + 112, H - 230);
      const blk = 60 + 12 + 70 + 28 + h;
      const off = Math.max(8, (H - blk) / 2);

      fin = { x: W / 2, y: off + 30 };
      Lf = 30;
      rvHead.style.top = (off + 72) + 'px';
      y0 = off + 170;

      for (let i = 0; i < n; i++) {
        rect.push({ x: (W - cw) / 2 + i * (w + gap), y: y0, w: w, h: h });
      }
    } else {
      // Mobile / Tablet: arrange cards in a 2-column grid with 5th card centered
      gap = 10;
      w = (W - 48 - gap) / 2;
      h = Math.min(w * 0.7 + 46, (H - 150 - gap * 2) / 3);
      const blk2 = 44 + 8 + 30 + 16 + h * 3 + gap * 2;
      const off2 = Math.max(6, (H - blk2) / 2);

      fin = { x: W / 2, y: off2 + 22 };
      Lf = 21;
      rvHead.style.top = (off2 + 50) + 'px';
      y0 = off2 + 96;

      for (let j = 0; j < n; j++) {
        if (j < 4) {
          rect.push({ x: 24 + (j % 2) * (w + gap), y: y0 + Math.floor(j / 2) * (h + gap), w: w, h: h });
        } else {
          rect.push({ x: (W - w) / 2, y: y0 + 2 * (h + gap), w: w, h: h });
        }
      }
    }

    // Set card pixel sizes matching calculated grid
    cards.forEach(function (c, i) {
      c.style.width = rect[i].w + 'px';
      c.style.height = rect[i].h + 'px';
    });

    // Spawn initial particle field
    const np = Math.min(90, Math.round(vr.width / 7));
    parts = [];
    for (let q = 0; q < np; q++) {
      const p = {};
      spawn(p, true);
      parts.push(p);
    }

    readScroll();
    prog = target;
    if (reduce) draw(3, 0.016);
  }


  /* ==========================================================================
     9. SCROLL PROGRESS TRACKER
     ========================================================================== */

  /**
   * Reads current scroll position and normalizes it to a 0.0 - 1.0 progress value.
   * 0.0 = Top of page (Hero view)
   * 1.0 = Bottom of 300vh story (Cards fully expanded)
   */
  function readScroll() {
    const r = story.getBoundingClientRect();
    const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav')) || 72;
    const scrollable = story.offsetHeight - pin.offsetHeight;
    target = Math.max(0, Math.min(1, (navH - r.top) / scrollable));
  }


  /* ==========================================================================
     10. CANVAS GEOMETRY PRIMITIVES
     ========================================================================== */

  /**
   * Draws a rounded rectangle path on canvas.
   */
  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /**
   * Computes the (x, y) coordinates of an orbiting chip at time 't'
   * along its tilted elliptical trajectory.
   */
  function chipPos(c, t, X, Y, m) {
    const a = R * c.o * (chipSmall ? 0.92 : 1) * m;
    const b = a * 0.62;
    const th = c.p + t * c.s;
    const ex = a * Math.cos(th);
    const ey = b * Math.sin(th);

    return {
      x: X + ex * Math.cos(c.tilt) - ey * Math.sin(c.tilt),
      y: Y + ex * Math.sin(c.tilt) + ey * Math.cos(c.tilt)
    };
  }


  /* ==========================================================================
     11. LIVE CAPTION PILL UPDATER
     ========================================================================== */

  /**
   * Updates the floating bottom pill with the active chip's name, description,
   * accent color, and illustration.
   */
  function setCaption(i) {
    if (i === lastSel || i < 0) return;
    lastSel = i;
    capT.textContent = chips[i].t;
    capD.textContent = chips[i].d;
    capDot.style.background = chips[i].c;
    capThumb.innerHTML = shot(chips[i].k);
  }


  /* ==========================================================================
     12. SYNCHRONOUS DOM TRANSFORMATIONS (FADE & FLIGHT)
     ========================================================================== */

  /**
   * Synchronizes DOM elements with scroll progress:
   * - Hero title & subtitle smoothly fade out as scrolling starts
   * - Reveal section heading fades in near the end of scroll
   * - Solution cards fly outward from the central logo into their grid slots
   */
  function applyDOM() {
    // Fade out hero headline, subtitle, buttons, and caption pill
    const f = 1 - sm(prog, 0.05, 0.26);
    const tr = 'translateY(' + (-34 * (1 - f)) + 'px)';

    titleEl.style.opacity = f;
    titleEl.style.transform = tr;
    restEl.style.opacity = f;
    restEl.style.transform = tr;
    capEl.style.opacity = f;
    hintEl.style.opacity = f;
    restEl.style.visibility = f < 0.02 ? 'hidden' : 'visible';

    // Fade in reveal section title ("Five focused solutions, one seamless system")
    const hq = sm(prog, 0.8, 0.94);
    rvHead.style.opacity = hq;
    rvHead.style.transform = 'translateY(' + ((1 - hq) * 12) + 'px)';

    // Position each card: lerps from center logo position to grid slot
    for (let i = 0; i < cards.length; i++) {
      const s0 = 0.64 + i * 0.035;
      const e = sm(prog, s0, s0 + 0.2);
      const r = rect[i];
      const x = lerp(mid.x - r.w / 2, r.x, e);
      const y = lerp(mid.y - r.h / 2, r.y, e);
      const sc = lerp(0.2, 1, e);

      cards[i].style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + sc + ')';
      cards[i].style.opacity = Math.min(1, e * 2.4);
    }
  }


  /* ==========================================================================
     13. MAIN CANVAS RENDER PASS
     ========================================================================== */

  /**
   * Main rendering routine executed on every animation frame:
   * 1. Interpolates scroll progress smoothly
   * 2. Clears canvas
   * 3. Calculates moving focal center coordinates
   * 4. Draws elliptical orbital tracks
   * 5. Draws connecting laser lines & energy pulses from chips to center
   * 6. Draws drifting inward particle field
   * 7. Draws radial glow & expanding shockwave ripple rings
   * 8. Draws the central Singularis logo
   * 9. Draws the 5 interactive chip pills with drop shadows
   * 10. Updates DOM transformations and auto-cycles chips
   */
  function draw(t, dt) {
    // Smooth scroll interpolation
    prog += (target - prog) * Math.min(1, dt * 9);
    if (reduce) prog = target;

    // Clear previous frame
    ctx.clearRect(0, 0, W, H);

    // Calculate focal center path (moves from hero right column to screen center)
    const e1 = sm(prog, 0.04, 0.42);
    const e2 = sm(prog, 0.62, 0.9);
    let px = lerp(hx, mid.x, e1);
    let py = lerp(hy, mid.y, e1);
    px = lerp(px, fin.x, e2);
    py = lerp(py, fin.y, e2);

    // Apply interactive pointer parallax offset
    ox += (tx - ox) * 0.05;
    oy += (ty - oy) * 0.05;

    const X = px + ox * 14 * (1 - e1);
    const Y = py + oy * 14 * (1 - e1);

    // Decay energy bursts over time
    energy *= Math.exp(-2.2 * dt);

    // Fade and scale factors based on scroll progress
    const m = 1 - sm(prog, 0.16, 0.6) * 0.93;
    const ca = 1 - sm(prog, 0.2, 0.42);
    const pf = 1 - sm(prog, 0.66, 0.88);

    // Midpoint shockwave trigger
    if (prevProg < 0.5 && prog >= 0.5) {
      energy += 1.6;
      rings.push({ t: t }, { t: t + 0.18 }, { t: t + 0.36 });
    }
    prevProg = prog;

    // Active chip determination
    const act = prog < 0.2 ? (hover >= 0 ? hover : sel) : -1;
    scale += ((hover >= 0 || manual ? 0.25 : 1) - scale) * Math.min(1, dt * 4);
    T += dt * scale;

    setCaption(hover >= 0 ? hover : sel);

    // --- A. Draw Elliptical Orbit Rings ---
    if (ca > 0.01) {
      ctx.lineWidth = 1;
      chips.forEach(function (c, i) {
        const a = R * c.o * (chipSmall ? 0.92 : 1) * m;
        const b = a * 0.62;
        ctx.beginPath();
        ctx.ellipse(X, Y, a, b, c.tilt, 0, 6.283);
        ctx.strokeStyle = i === act ? c.c : 'rgba(11,31,75,.11)';
        ctx.globalAlpha = (i === act ? 0.55 : 1) * ca;
        ctx.stroke();
        ctx.globalAlpha = 1;
      });
    }

    // Compute current position of each chip
    const pos = chips.map(function (c) {
      return chipPos(c, T, X, Y, m);
    });

    // --- B. Draw Connecting Laser Beams & Energy Pulses ---
    if (ca > 0.01) {
      chips.forEach(function (c, i) {
        const q = pos[i];
        const on = i === act;
        ctx.globalAlpha = ca;

        // Gradient laser beam
        const g = ctx.createLinearGradient(q.x, q.y, X, Y);
        g.addColorStop(0, on ? c.c : 'rgba(11,31,75,.20)');
        g.addColorStop(1, 'rgba(31,95,224,.06)');

        ctx.strokeStyle = g;
        ctx.lineWidth = on ? 1.6 : 1;
        ctx.beginPath();
        ctx.moveTo(q.x, q.y);
        ctx.lineTo(X, Y);
        ctx.stroke();

        // Traveling light pulse packet along the beam
        const u = (t * 0.22 + i * 0.37) % 1;
        const e = u * u;
        ctx.fillStyle = on ? c.c : 'rgba(31,95,224,' + (0.9 * (1 - u * 0.4)) + ')';
        ctx.beginPath();
        ctx.arc(q.x + (X - q.x) * e, q.y + (Y - q.y) * e, on ? 3 : 2.2, 0, 6.283);
        ctx.fill();
        ctx.globalAlpha = 1;

        // Pulse burst upon reaching center
        if (u > 0.985 && !reduce && prog < 0.3) {
          energy += 0.5;
          rings.push({ t: t });
        }
      });
    }

    // --- C. Draw Drifting Inward Starfield Particles ---
    if (pf > 0.02) {
      const spd = 1 + 2 * e1;
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        let f = 1 - p.r / R;
        if (f < 0) f = 0;

        p.r -= (10 + 46 * f * f + 16 * f) * p.k * dt * spd;
        p.a += p.dir * (0.18 + 1.5 * f * f * f) * dt;

        // Respawn particle once it reaches center
        if (p.r < 30) {
          energy += 0.05;
          spawn(p, false);
          continue;
        }

        const x = X + Math.cos(p.a) * p.r;
        const y = Y + Math.sin(p.a) * p.r * 0.78;
        const al = Math.min(1, (p.r - 30) / (R * 0.2)) * 0.85 * pf;

        // Particle motion trail
        if (p.px !== null) {
          ctx.strokeStyle = 'rgba(' + p.col + ',' + (al * 0.45) + ')';
          ctx.lineWidth = p.size * 0.8;
          ctx.beginPath();
          ctx.moveTo(p.px, p.py);
          ctx.lineTo(x, y);
          ctx.stroke();
        }

        ctx.fillStyle = 'rgba(' + p.col + ',' + al + ')';
        ctx.beginPath();
        ctx.arc(x, y, p.size, 0, 6.283);
        ctx.fill();
        p.px = x;
        p.py = y;
      }
    }

    // --- D. Draw Central Radial Glow & Expanding Shockwaves ---
    const en = Math.min(energy, 1.6);
    const Lb = chipSmall ? 56 : 86;
    const L = lerp(lerp(Lb, Lb * 1.22, e1), Lf, e2) * (1 + 0.03 * en + 0.012 * Math.sin(t * 1.6));
    const gR = L * 2.6 * (1 - 0.45 * e2);

    const g2 = ctx.createRadialGradient(X, Y, L * 0.6, X, Y, gR);
    g2.addColorStop(0, 'rgba(31,95,224,' + ((0.20 + 0.14 * en) * (1 - 0.6 * e2)) + ')');
    g2.addColorStop(0.5, 'rgba(31,95,224,' + (0.06 * (1 - 0.6 * e2)) + ')');
    g2.addColorStop(1, 'rgba(31,95,224,0)');

    ctx.fillStyle = g2;
    ctx.beginPath();
    ctx.arc(X, Y, gR, 0, 6.283);
    ctx.fill();

    // Remove expired ripple rings
    rings = rings.filter(function (rg) {
      return t - rg.t < 2.2;
    });

    // Render active expanding ripple rings
    rings.forEach(function (rg) {
      const k = (t - rg.t) / 2.2;
      if (k < 0) return;
      ctx.strokeStyle = 'rgba(31,95,224,' + (0.35 * (1 - k) * (1 - k)) + ')';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(X, Y, L * (1.05 + k * (prog > 0.45 ? 2.6 : 1.5)), 0, 6.283);
      ctx.stroke();
    });

    // --- E. Draw Central Singularis Logo ---
    if (logo.complete && logo.naturalWidth) {
      ctx.save();
      ctx.shadowColor = 'rgba(31,95,224,.35)';
      ctx.shadowBlur = 30 * (1 - 0.5 * e2);
      ctx.shadowOffsetY = 10 * (1 - 0.5 * e2);
      ctx.drawImage(logo, X - L, Y - L, L * 2, L * 2);
      ctx.restore();
    } else {
      ctx.fillStyle = '#1F5FE0';
      ctx.beginPath();
      ctx.arc(X, Y, L * 0.5, 0, 6.283);
      ctx.fill();
    }

    // --- F. Draw Orbiting Solution Chip Pills ---
    rects = [];
    if (ca > 0.01) {
      ctx.font = '500 ' + (chipSmall ? 12 : 14) + 'px ' + getComputedStyle(document.body).fontFamily;
      ctx.textBaseline = 'middle';
      ctx.globalAlpha = ca;

      chips.forEach(function (c, i) {
        const q = pos[i];
        const on = i === act;
        const h = (chipSmall ? 26 : 32) * (on ? 1.1 : 1);
        const tw = ctx.measureText(c.t).width;
        const w = (tw + (chipSmall ? 30 : 38)) * (on ? 1.1 : 1);
        const x = q.x - w / 2;
        const y = q.y - h / 2;

        // Store bounding box for interactive pointer hit-testing
        rects[i] = { x: x - 6, y: y - 6, w: w + 12, h: h + 12 };

        // White pill shape with soft shadow
        rr(x, y, w, h, h / 2);
        ctx.save();
        ctx.shadowColor = on ? c.c : 'rgba(11,31,75,.14)';
        ctx.shadowBlur = on ? 16 : 10;
        ctx.shadowOffsetY = on ? 0 : 3;
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.restore();

        // Accent colored border
        ctx.strokeStyle = on ? c.c : 'rgba(11,31,75,.16)';
        ctx.lineWidth = on ? 1.8 : 1;
        ctx.stroke();

        // Left accent dot inside the pill
        ctx.fillStyle = c.c;
        ctx.beginPath();
        ctx.arc(x + (chipSmall ? 13 : 16), q.y, 3.6, 0, 6.283);
        ctx.fill();

        // Chip title text
        ctx.fillStyle = '#0B1F4B';
        ctx.fillText(c.t, x + (chipSmall ? 22 : 28), q.y + 0.5);
      });

      ctx.globalAlpha = 1;
    }

    // Update synced DOM components
    applyDOM();

    // Auto-cycle through chips when idle
    since += dt;
    if (manual && performance.now() > manualUntil) manual = false;
    if (!manual && hover < 0 && prog < 0.12 && since > 3.6) {
      since = 0;
      sel = (sel + 1) % chips.length;
    }
  }


  /* ==========================================================================
     14. INTERACTIVE POINTER EVENTS & HIT TESTING
     ========================================================================== */

  /**
   * Tests if mouse pointer is hovering over any orbiting chip.
   * Returns chip index (0-4) or -1 if none.
   */
  function hit(e) {
    if (prog > 0.2) return -1;
    const r = cv.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;

    for (let i = rects.length - 1; i >= 0; i--) {
      const q = rects[i];
      if (q && x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h) return i;
    }
    return -1;
  }

  // Pointer move: detect chip hover and calculate perspective parallax tilt
  pin.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    hover = hit(e);
    pin.classList.toggle('pick', hover >= 0);
    const r = cv.getBoundingClientRect();
    tx = Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width - 0.5)) * 2;
    ty = Math.max(-1, Math.min(1, (e.clientY - r.top) / r.height - 0.5)) * 2;
  });

  // Pointer leave: reset hover and cursor
  pin.addEventListener('pointerleave', function () {
    hover = -1;
    pin.classList.remove('pick');
  });

  // Pointer click: select clicked chip and lock preview for 7 seconds
  pin.addEventListener('pointerdown', function (e) {
    const i = hit(e);
    if (i >= 0) {
      sel = i;
      manual = true;
      manualUntil = performance.now() + 7000;
      since = 0;
      if (reduce) draw(3, 0.016);
    }
  });


  /* ==========================================================================
     15. ANIMATION LOOP & POWER-SAVING OBSERVER
     ========================================================================== */

  let running = false;
  let last = 0;
  const start = performance.now();

  /**
   * RAF Animation loop
   */
  function loop(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    draw((now - start) / 1000 + 3, dt);
    requestAnimationFrame(loop);
  }

  /**
   * Starts the animation loop
   */
  function go() {
    if (reduce || running) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(loop);
  }

  /**
   * Halts the animation loop to save power/CPU when out of view
   */
  function halt() {
    running = false;
  }

  // Window scroll listener: passive for buttery-smooth performance
  window.addEventListener('scroll', function () {
    readScroll();
    if (reduce) draw(3, 0.016);
  }, { passive: true });

  // Window resize listener
  window.addEventListener('resize', layout);

  // IntersectionObserver: pauses the canvas animation when scrolled out of view
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) go();
      else halt();
    }, { rootMargin: '100px' }).observe(story);
  } else {
    go();
  }

  // Re-layout when logo loads or fonts finish downloading
  if (logo.complete) layout();
  else logo.addEventListener('load', layout);

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(layout);
  }

  // Initial layout & start
  layout();
  go();
})();
