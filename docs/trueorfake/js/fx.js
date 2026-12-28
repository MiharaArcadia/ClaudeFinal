/* Arcade-Effekte: Pixel-Sprites, Foto-Enthüllung, Funken, Töne, Laufband. Reine Darstellung, keine Spiellogik. */
(function () {
  'use strict';
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const COLORS = {p:'#ff2e97', c:'#05ffe0', y:'#ffd23f', w:'#f4fffd', v:'#6a35c9', k:'#07040f'};
  // Linke Hälfte, wird gespiegelt: 16 × 16 Pixel
  const SPRITES = {
    Prominente:'.......y .......y ......yy ......yy .....yyy yyyyyyyy .yyyyyyy ..yyyyyy ...yykyy ...yykyy ...yyyyy ..yyyyyy ..yyyy.. .yyy.... .y...... ........',
    Eilmeldung:'c...c... .c...... ..c.pppp ....pppp ...ppwpp c..ppwpp cc.ppwpp ...ppppp ...ppppp ...ppppp ..vvvvvv .vvvvvvv .vyvvyvv .vvvvvvv ........ ........',
    Politik:'....wwww ....wwww ....wpww ....wwpw ....wwwp ....wwww .ccckkkk cccccccc cvvvvvvv cvvvvvvv cvvvvyyy cvvvvyyy cvvvvvvv cvvvvvvv cccccccc ........',
    Technik:'.......y .......y .......c ..cccccc .ccccccc .ckkkkkk .ckkppkk .ckkppkk .ckkkkkk .ckkkwww .ccccccc .....ccc ..vvvvvv c.vvvvyy c.vvvvvv ..vvvvvv',
    Sport:'..yyyyyy yyyyyyyy y.yyyyyy y.ywyyyy yyywyyyy ..ywyyyy ...yyyyy ....yyyy .....yyy ......yy ......yy ......yy ....yyyy ...vvvvv ...vvvvv ........',
    Alltag:'.....ccc ....c... ....c... ..pppppp ..pppppp .ppppppp .ppppppp .pppkkpp .pppkkpp .ppppppp .ppppppp .pppkppp .ppppkkk .ppppppp .ppppppp ........',
    Gesundheit:'........ ..ppp... .ppppp.. ppwppppp pwpppppp ppppppww ppppppww .pppwwww .pppwwww ..ppppww ...pppww ....pppp .....ppp ......pp .......p ........',
    Kurioses:'.....yyy ....yyyy ....vvvv ...vvvvv ...vwkvv ...vwwyy ...vwwwy ..vvwwww .vvwwwww .vvwwwww vvvwwwww v.vwwwww ..vwwwww ..vvwwww ...yyy.. ..yyyy..',
    Wissenschaft:'.....www ......w. ......w. ......w. ......w. .....w.. .....w.. ....w... ....w... ...wcccc ...wccwc ..wccccc ..wcwccc .wcccccc .wcccccc ..wwwwww',
    Gesellschaft:'........ ...ccc.. ..ccccc. ..ckckc. ..ccccc. ...ccc.. ........ ..ppppp. .ppppppp .ppppppp .p.ppp.p .p.ppp.p ...ppp.. ...p.p.. ...p.p.. ..pp.pp.',
    Natur:'......cc ....cccc ...ccccc ..cccwcc ..ccwccc .ccccccc .cwccccc .ccccccc ..cccccc ...ccccc ......yy ......yy ......yy .....yyy vvvvvvvv .vvvvvvv',
    '?':'...ppppp ..pppppp ..ppp... ..ppp... ........ ........ ........ .......p ......pp ......pp ......pp ........ ........ ......cc ......cc ........'
  };
  function sprite(name) {
    const c = document.createElement('canvas'); c.width = c.height = 16; c.className = 'sprite';
    const g = c.getContext('2d');
    (SPRITES[name] || SPRITES['?']).split(' ').forEach((row, y) => [...row].forEach((ch, x) => { if (COLORS[ch]) { g.fillStyle = COLORS[ch]; g.fillRect(x, y, 1, 1); g.fillRect(15 - x, y, 1, 1); } }));
    return c;
  }

  // Zu jedem mitgelieferten Foto gibt es eine Neon-Pixelversion in assets/bit/
  const BITS = new Set(['dart-still','eiffel','nils-olav','ritter-sport','shark','tsukuba','venice']);
  function bitFor(src) { const m = /^(?:\.\/)?assets\/images\/([\w-]+)\.jpg$/.exec(src || ''); return m && BITS.has(m[1]) ? `assets/bit/${m[1]}.png` : null; }
  function reveal(frame, src) {
    const bit = bitFor(src); if (!bit || calm.matches) return;
    const cover = document.createElement('div'); cover.className = 'bit-cover'; cover.setAttribute('aria-hidden', 'true');
    const img = new Image(); img.alt = ''; img.src = bit; cover.append(img);
    cover.addEventListener('animationend', e => { if (e.target === cover) cover.remove(); });
    frame.append(cover);
  }

  /* ---- Startbildschirm: Pixelbild und echtes Foto im Wechsel ---- */
  const SLIDES = [
    ['nils-olav','Zu skurril, um wahr zu sein?'],
    ['venice','Was steckt dahinter?'],
    ['shark','Echt oder erfunden?'],
    ['eiffel','Eilmeldung oder Ente?']
  ];
  const monitor = document.getElementById('monitor');
  if (monitor) {
    const photo = monitor.querySelector('.photo'), bit = monitor.querySelector('.bit'), cap = monitor.querySelector('.monitor-caption');
    let i = 0;
    SLIDES.forEach(([n]) => { new Image().src = `assets/images/${n}.jpg`; new Image().src = `assets/bit/${n}.png`; });
    function slide() {
      const [name, text] = SLIDES[i];
      monitor.classList.remove('run'); photo.src = `assets/images/${name}.jpg`; bit.src = `assets/bit/${name}.png`;
      photo.className = `photo is-${name}`; bit.className = `bit is-${name}`; cap.textContent = text;
      void monitor.offsetWidth; monitor.classList.add('run');
    }
    slide();
    if (!calm.matches) setInterval(() => { if (document.hidden || document.getElementById('landing').hidden) return; i = (i + 1) % SLIDES.length; slide(); }, 6000);
  }

  /* ---- Laufband mit echten Fragen aus dem Pool ---- */
  function ticker(pool) {
    const track = document.getElementById('ticker-track'); if (!track) return;
    const items = [...pool].sort(() => Math.random() - .5).slice(0, 7);
    track.replaceChildren();
    for (let copy = 0; copy < 2; copy++) for (const s of items) {
      const q = document.createElement('b'), t = document.createElement('span'); q.textContent = 'WAHR ODER FAKE?'; t.textContent = s.title; track.append(q, t);
    }
  }

  /* ---- Funken vor der Karte ---- */
  const layer = document.getElementById('sparks'), g = layer?.getContext('2d'); let bits = [], running = false;
  function burst(x, y, colors, n) {
    if (!g || calm.matches) return;
    const S = 4; layer.width = Math.ceil(innerWidth / S); layer.height = Math.ceil(innerHeight / S);
    for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = .8 + Math.random() * 3.4; bits.push({x:x/S, y:y/S, vx:Math.cos(a)*v, vy:Math.sin(a)*v - 1.6, life:26 + Math.random()*26, s:Math.random()<.3?2:1, c:colors[i % colors.length]}); }
    if (!running) { running = true; requestAnimationFrame(step); }
  }
  function step() {
    g.clearRect(0, 0, layer.width, layer.height);
    bits = bits.filter(b => b.life-- > 0);
    for (const b of bits) { b.x += b.vx; b.y += b.vy; b.vy += .13; b.vx *= .98; if (b.life > 9 || b.life & 1) { g.fillStyle = b.c; g.fillRect(b.x | 0, b.y | 0, b.s, b.s); } }
    if (bits.length) requestAnimationFrame(step); else running = false;
  }

  /* ---- Töne: standardmäßig aus ---- */
  const btn = document.getElementById('sound'); let audio, on = false;
  try { on = localStorage.getItem('fakenews.sound') === '1'; } catch { /* Speicher gesperrt */ }
  function label() { if (!btn) return; btn.setAttribute('aria-pressed', String(on)); btn.querySelector('span').textContent = on ? 'Ton an' : 'Ton aus'; }
  function play(notes, type = 'square') {
    if (!on) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume();
      let t = audio.currentTime + .01;
      for (const [f, d] of notes) { const o = audio.createOscillator(), v = audio.createGain(); o.type = type; o.frequency.value = f; v.gain.setValueAtTime(.05, t); v.gain.exponentialRampToValueAtTime(.001, t + d * 1.6); o.connect(v).connect(audio.destination); o.start(t); o.stop(t + d * 1.7); t += d; }
    } catch { /* kein Ton verfügbar */ }
  }
  const SOUNDS = {start:[[262,.07],[330,.07],[392,.07],[523,.16]], right:[[988,.08],[1319,.28]], wrong:[[220,.12],[165,.12],[110,.28]], next:[[440,.05]], end:[[523,.1],[659,.1],[784,.1],[1047,.3]]};
  btn?.addEventListener('click', () => { on = !on; try { localStorage.setItem('fakenews.sound', on ? '1' : '0'); } catch { /* nur für diese Sitzung */ } label(); play(SOUNDS.right); });
  label();

  function answer(correct, el) {
    const r = el.getBoundingClientRect(); play(correct ? SOUNDS.right : SOUNDS.wrong, correct ? 'square' : 'sawtooth');
    window.FNScene?.signal(correct ? COLORS.y : COLORS.p);
    if (correct) burst(r.left + r.width / 2, r.top + r.height / 2, [COLORS.y, COLORS.y, '#fff', COLORS.c], 90);
  }
  function finish(score) {
    play(SOUNDS.end); if (score < 6) return;
    [.25, .5, .75].forEach((x, i) => setTimeout(() => burst(innerWidth * x, innerHeight * .3, [COLORS.y, COLORS.p, COLORS.c], 70), 250 + i * 260));
  }
  window.FNFx = {sprite, reveal, ticker, answer, finish, sound: name => play(SOUNDS[name])};
})();
