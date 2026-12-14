(function () {
  const $ = (id) => document.getElementById(id);
  const audio = $("music"), musicBtn = $("musicBtn");
  let wantMusic = true;

  /* ---------- confetti ---------- */
  const cv = $("confetti"), cx = cv.getContext("2d");
  const colors = ["#2f6fe0", "#5bb4f5", "#ffffff", "#12326b", "#bcd8ff", "#e8c24a"];
  let pieces = [], running = false;
  const size = () => { cv.width = innerWidth; cv.height = innerHeight; };
  addEventListener("resize", size); size();
  function heartPath(c, x, y, s) {
    c.beginPath(); c.moveTo(x, y + s / 4);
    c.quadraticCurveTo(x, y, x + s / 4, y); c.quadraticCurveTo(x + s / 2, y, x + s / 2, y + s / 4);
    c.quadraticCurveTo(x + s / 2, y + s / 2, x, y + s * 0.75); c.quadraticCurveTo(x - s / 2, y + s / 2, x - s / 2, y + s / 4);
    c.quadraticCurveTo(x - s / 2, y, x - s / 4, y); c.quadraticCurveTo(x, y, x, y + s / 4); c.closePath();
  }
  const loveCols = ["#2f6fe0", "#5bb4f5", "#8cc8ff", "#ffffff", "#1f56c9"];
  function loveBurst(x, y, n) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = Math.random() * 4 + 1.5;
      pieces.push({ heart: true, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2.5, s: Math.random() * 12 + 10,
        c: loveCols[(Math.random() * loveCols.length) | 0], life: 0 });
    }
    if (!running) { running = true; requestAnimationFrame(tick); }
  }
  function burst(n) {
    for (let i = 0; i < n; i++) {
      pieces.push({
        x: innerWidth / 2, y: innerHeight * 0.4,
        vx: (Math.random() - 0.5) * 16, vy: Math.random() * -14 - 3,
        s: Math.random() * 8 + 4, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
        c: colors[(Math.random() * colors.length) | 0], life: 0,
      });
    }
    if (!running) { running = true; requestAnimationFrame(tick); }
  }
  function tick() {
    cx.clearRect(0, 0, cv.width, cv.height);
    pieces.forEach((p) => {
      if (p.heart) {
        p.vy -= 0.03; p.vx *= 0.98; p.x += p.vx; p.y += p.vy; p.life++;
        cx.save(); cx.globalAlpha = Math.max(0, 1 - p.life / 80); cx.fillStyle = p.c;
        heartPath(cx, p.x, p.y, p.s); cx.fill(); cx.restore();
        return;
      }
      p.vy += 0.35; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life++;
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r);
      cx.fillStyle = p.c; cx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6); cx.restore();
    });
    pieces = pieces.filter((p) => (p.heart ? p.life < 80 : p.y < cv.height + 20 && p.life < 300));
    if (pieces.length) requestAnimationFrame(tick);
    else { running = false; cx.clearRect(0, 0, cv.width, cv.height); }
  }

  /* ---------- music ---------- */
  function setMusicUI(on) {
    musicBtn.classList.toggle("off", !on);
    musicBtn.setAttribute("aria-label", on ? "Pause music" : "Play music");
  }
  function play() {
    audio.volume = 0;
    const p = audio.play();
    let v = 0; const fade = setInterval(() => { v = Math.min(0.7, v + 0.05); audio.volume = v; if (v >= 0.7) clearInterval(fade); }, 120);
    if (p && p.catch) p.catch(() => setMusicUI(false));
    setMusicUI(true);
  }
  musicBtn.addEventListener("click", () => {
    if (audio.paused) { wantMusic = true; play(); }
    else { wantMusic = false; audio.pause(); setMusicUI(false); }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) audio.pause();
    else if (wantMusic) play();
  });

  /* ---------- gate ---------- */
  $("openBtn").addEventListener("click", () => {
    play();                              // the tap lets the browser start audio
    $("gate").classList.add("leave");
    setTimeout(() => { $("gate").hidden = true; }, 600);
    $("site").hidden = false;
    document.body.classList.remove("locked");
    scrollTo(0, 0);
    burst(160);
    setTimeout(typeQuote, 700);
  });

  /* ---------- candle ---------- */
  const cake = $("cake");
  function blow() {
    const flame = $("flame");
    if (flame.classList.contains("out")) { flame.classList.remove("out"); $("cakeText").textContent = ""; return; }
    flame.classList.add("out");
    $("cakeText").textContent = $("cakeText").dataset.msg;
    burst(200);
  }
  cake.addEventListener("click", blow);
  cake.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); blow(); } });

  $("partyBtn").addEventListener("click", () => burst(220));

  /* ---------- love: tap bursts + the big heart ---------- */
  document.addEventListener("pointerdown", (e) => {
    if (!$("site").hidden && !e.target.closest("#love")) loveBurst(e.clientX, e.clientY, 6);
  });
  $("love").addEventListener("click", () => {
    const r = $("love").getBoundingClientRect();
    loveBurst(r.left + r.width / 2, r.top + r.height / 2, 34);
    if (navigator.vibrate) navigator.vibrate([12, 60, 12]);
  });

  /* ---------- typing effect ---------- */
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function typeInto(box, text, speed, done) {
    if (reduce) { box.textContent = text; done && done(); return { skip() {} }; }
    let i = 0, stop = false, timer;
    function finish() { clearTimeout(timer); box.textContent = text; done && done(); }
    (function step() {
      if (stop) return;
      box.textContent = text.slice(0, ++i);
      if (i >= text.length) return done && done();
      const ch = text[i - 1];
      timer = setTimeout(step, ch === "." ? 420 : ch === "," ? 260 : ch === "\n" ? 340 : speed);
    })();
    return { skip() { stop = true; finish(); } };
  }
  function typeQuote() {
    const box = $("quoteText"), data = $("quoteData");
    if (!box || !data) return;
    typeInto(box, JSON.parse(data.textContent), 55, () => {
      const c = document.querySelector("#quote .caret"); if (c) c.classList.add("done");
    });
  }
  window.typeQuote = typeQuote;

  /* special message: typed when she scrolls to it, tap to finish */
  (function () {
    const box = $("specialText"), data = $("specialData"), card = $("special");
    if (!box || !data) return;
    const text = JSON.parse(data.textContent);
    const sig = $("specialSig");
    const caret = document.createElement("i"); caret.className = "caret";
    let typer = null, started = false;
    const end = () => { caret.classList.add("done"); if (sig) sig.classList.add("show"); burst(60); };
    function start() {
      if (started) return; started = true;
      const span = document.createElement("span");
      box.textContent = ""; box.append(span, caret);
      typer = typeInto(span, text, 34, end);
    }
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting && !$("site").hidden) { start(); o.disconnect(); } }, { threshold: 0.5 }).observe(card);
    card.addEventListener("click", () => { if (!started) start(); if (typer) typer.skip(); });
  })();

  /* ---------- scroll reveal ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.15 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  /* ---------- day counter (optional) ---------- */
  document.querySelectorAll(".days").forEach((d) => {
    const n = Math.floor((Date.now() - new Date(d.dataset.since)) / 864e5);
    if (n > 0) d.querySelector("b").textContent = n.toLocaleString();
  });

  /* ---------- butterflies ---------- */
  const bfBox = $("butterflies");
  const bfCols = [["#8cc8ff", "#2f6fe0"], ["#cfe8ff", "#4f9fd6"], ["#a9b8ff", "#5b6fe0"], ["#e6f3ff", "#6fb7ee"]];
  bfCols.forEach(([a, b], i) => {
    const d = document.createElement("div");
    d.className = "bf";
    d.style.top = 12 + i * 18 + "%";
    d.style.animationDuration = 26 + i * 7 + "s";
    d.style.animationDelay = -i * 9 + "s";
    d.innerHTML = '<svg viewBox="0 0 40 34"><g class="wing"><ellipse cx="12" cy="11" rx="11" ry="9" fill="' + a + '"/><ellipse cx="13" cy="24" rx="8" ry="7" fill="' + b + '"/></g><g class="wing r"><ellipse cx="28" cy="11" rx="11" ry="9" fill="' + a + '"/><ellipse cx="27" cy="24" rx="8" ry="7" fill="' + b + '"/></g><rect x="19" y="8" width="2.4" height="20" rx="1.2" fill="#3a2a2a"/></svg>';
    bfBox.appendChild(d);
  });

  /* ---------- meadow of swaying flowers ---------- */
  const meadow = $("meadow");
  const fl = [["#5b8def", "#fff3a8"], ["#8cc8ff", "#f2b705"], ["#ffffff", "#5b8def"], ["#a9b8ff", "#fff3a8"], ["#3a6fd8", "#ffffff"]];
  const cnt = Math.round(innerWidth / 26);
  for (let i = 0; i < cnt * 2; i++) {
    const g = document.createElement("div");
    g.className = "grass";
    g.style.left = Math.random() * 100 + "%";
    g.style.height = 30 + Math.random() * 40 + "px";
    g.style.animationDuration = 2 + Math.random() * 2 + "s";
    g.style.animationDelay = -Math.random() * 3 + "s";
    meadow.appendChild(g);
  }
  for (let i = 0; i < cnt; i++) {
    const [c, c2] = fl[(Math.random() * fl.length) | 0];
    const st = document.createElement("div");
    st.className = "stem";
    st.style.left = (i / cnt) * 100 + Math.random() * 3 + "%";
    st.style.height = 50 + Math.random() * 70 + "px";
    st.style.animationDuration = 2.4 + Math.random() * 2 + "s";
    st.style.animationDelay = -Math.random() * 3 + "s";
    st.style.setProperty("--c", c); st.style.setProperty("--c2", c2);
    st.innerHTML = '<span class="leaf"></span><span class="head"></span>';
    meadow.appendChild(st);
  }

  /* ---------- soft falling petals ---------- */
  const pc = $("petals"), px = pc.getContext("2d");
  const psz = () => { pc.width = innerWidth; pc.height = innerHeight; };
  addEventListener("resize", psz); psz();
  const pcols = ["rgba(79,160,240,.45)", "rgba(190,222,255,.8)", "rgba(255,255,255,.85)"];
  const petals = Array.from({ length: innerWidth < 600 ? 14 : 26 }, () => ({
    x: Math.random() * innerWidth, y: Math.random() * innerHeight,
    s: Math.random() * 6 + 5, vy: Math.random() * 0.6 + 0.3, vx: Math.random() * 0.6 - 0.3,
    r: Math.random() * 6, vr: Math.random() * 0.02 - 0.01, c: pcols[(Math.random() * 3) | 0], p: Math.random() * 6,
  }));
  const flies = Array.from({ length: innerWidth < 600 ? 10 : 18 }, () => ({
    x: Math.random() * innerWidth, y: Math.random() * innerHeight, a: Math.random() * 6, t: Math.random() * 6,
  }));
  const loves = Array.from({ length: innerWidth < 600 ? 7 : 12 }, () => ({
    x: Math.random() * innerWidth, y: Math.random() * innerHeight, s: Math.random() * 14 + 10,
    vy: Math.random() * 0.5 + 0.35, p: Math.random() * 6, a: Math.random() * 0.25 + 0.22,
    c: ["79,160,240", "47,111,224", "255,255,255"][(Math.random() * 3) | 0],
  }));
  (function drift() {
    px.clearRect(0, 0, pc.width, pc.height);
    loves.forEach((h) => {
      h.y -= h.vy; h.p += 0.02;
      if (h.y < -30) { h.y = pc.height + 20; h.x = Math.random() * pc.width; }
      px.fillStyle = "rgba(" + h.c + "," + h.a + ")";
      heartPath(px, h.x + Math.sin(h.p) * 14, h.y, h.s); px.fill();
    });
    flies.forEach((f) => {
      f.t += 0.02; f.a += 0.01; f.x += Math.cos(f.a) * 0.4; f.y += Math.sin(f.a * 1.3) * 0.4;
      if (f.x < 0) f.x = pc.width; if (f.x > pc.width) f.x = 0; if (f.y < 0) f.y = pc.height; if (f.y > pc.height) f.y = 0;
      const o = 0.25 + 0.55 * Math.abs(Math.sin(f.t));
      const g = px.createRadialGradient(f.x, f.y, 0, f.x, f.y, 9);
      g.addColorStop(0, "rgba(200,230,255," + o + ")"); g.addColorStop(1, "rgba(200,230,255,0)");
      px.fillStyle = g; px.beginPath(); px.arc(f.x, f.y, 9, 0, 6.3); px.fill();
    });
    petals.forEach((p) => {
      p.y += p.vy; p.p += 0.015; p.x += p.vx + Math.sin(p.p) * 0.5; p.r += p.vr;
      if (p.y > pc.height + 20) { p.y = -20; p.x = Math.random() * pc.width; }
      px.save(); px.translate(p.x, p.y); px.rotate(p.r); px.fillStyle = p.c;
      px.beginPath(); px.ellipse(0, 0, p.s, p.s * 0.55, 0, 0, Math.PI * 2); px.fill(); px.restore();
    });
    requestAnimationFrame(drift);
  })();
})();
