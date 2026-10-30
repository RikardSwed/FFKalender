(() => {
  "use strict";

  // Luckornas plats i kalendern (blandad ordning, som en riktig julkalender)
  const ORDER = [7, 15, 1, 22, 10, 3, 18, 12, 5, 20, 9, 14, 24, 2, 17, 11, 23, 6, 13, 19, 4, 16, 8, 21];
  const COLORS = ["c-black", "c-grey", "c-white", "c-dark"];

  const KEY_OPENED = "fakku-opened";
  const KEY_TEST = "fakku-test";

  const $ = (id) => document.getElementById(id);
  const grid = $("grid");
  const statusEl = $("status");
  const finale = $("finale");
  const resetBtn = $("resetBtn");
  const letterBack = $("letterBack");
  const readBtn = $("readBtn");
  const readLabel = $("readLabel");
  const toastEl = $("toast");

  // ---------- Sparat läge ----------
  function load(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v === null ? fallback : JSON.parse(v);
    } catch (e) { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ingen lagring, kör ändå */ }
  }

  let opened = new Set(load(KEY_OPENED, []));
  let testMode = load(KEY_TEST, false) || new URLSearchParams(location.search).has("test");

  // ---------- Datum ----------
  // Vilken är den högsta lucka man får öppna idag?
  function allowedUpTo() {
    if (testMode) return 24;
    const now = new Date();
    const m = now.getMonth(); // 0 = jan, 11 = dec
    if (m === 11) return Math.min(now.getDate(), 24);
    if (m === 0) return 24; // i januari får man fortfarande titta på alla brev
    return 0;
  }

  function todayNumber() {
    const now = new Date();
    return now.getMonth() === 11 && now.getDate() <= 24 ? now.getDate() : 0;
  }

  function daysUntilDecember() {
    const now = new Date();
    const start = new Date(now.getFullYear(), 11, 1);
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((start - today) / 86400000);
  }

  // ---------- Bygg luckorna ----------
  const doors = {};

  function build() {
    grid.innerHTML = "";
    ORDER.forEach((day, i) => {
      const hand = HANDS[day - 1];
      const btn = document.createElement("button");
      btn.className = "door " + COLORS[(i + Math.floor(i / 4)) % COLORS.length];
      if (day === 24) btn.classList.add("special");
      btn.dataset.day = day;
      btn.setAttribute("aria-label", "Lucka " + day);
      btn.innerHTML =
        '<span class="inside" aria-hidden="true">' + HandArt.render(hand, "mini") + "</span>" +
        '<span class="panel"><span class="num">' + day + "</span></span>";
      btn.addEventListener("click", () => onDoor(day, btn));
      grid.appendChild(btn);
      doors[day] = btn;
    });
    refresh();
  }

  function refresh() {
    const upTo = allowedUpTo();
    const today = todayNumber();
    for (let d = 1; d <= 24; d++) {
      const el = doors[d];
      el.classList.toggle("opened", opened.has(d));
      el.classList.toggle("locked", d > upTo);
      el.classList.toggle("today", d === today);
    }

    // Statusraden
    let msg;
    if (opened.size === 24) {
      msg = "Slut på fingrar. God jävla jul.";
    } else if (testMode) {
      msg = "Testläge: allt är olåst";
    } else if (upTo === 0) {
      const n = daysUntilDecember();
      msg = n === 1 ? "Imorgon smäller det. Håll ut."
                    : n + " dagar kvar. Håll ut.";
    } else if (today && !opened.has(today)) {
      msg = "Lucka " + today + " väntar på dig.";
    } else if (today && today < 24) {
      msg = "Klart för idag. Kom tillbaka imorgon.";
    } else {
      msg = "Det är jul. Tyvärr.";
    }
    statusEl.textContent = msg;

    finale.hidden = opened.size < 24;
  }

  // ---------- Tryck på en lucka ----------
  function onDoor(day, el) {
    unlockAudio();
    if (day > allowedUpTo()) {
      el.classList.remove("wiggle");
      void el.offsetWidth;
      el.classList.add("wiggle");
      setTimeout(() => el.classList.remove("wiggle"), 500);
      lockedToast(day);
      return;
    }

    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;

    if (opened.has(day)) {
      sky.burst(cx, cy, { confetti: 10, snow: 20 });
      showLetter(day);
      return;
    }

    opened.add(day);
    save(KEY_OPENED, [...opened]);
    el.classList.add("opened");
    jingle();
    setTimeout(() => sky.burst(cx, cy, { confetti: 90, snow: 70 }), 250);
    setTimeout(() => { showLetter(day); refresh(); }, 1150);
  }

  function lockedToast(day) {
    const now = new Date();
    let txt;
    if (now.getMonth() === 11) {
      const n = day - now.getDate();
      txt = n === 1 ? "Lucka " + day + "? Imorgon. Lugna ner dig."
                    : "Lucka " + day + "? Om " + n + " dagar. Ha tålamod, för fan.";
    } else {
      txt = "Lucka " + day + " öppnas den " + day + " december. Inte en dag före.";
    }
    toast(txt);
  }

  let toastTimer;
  function toast(txt) {
    toastEl.textContent = txt;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2800);
  }

  // ---------- Brevet ----------
  let currentLetter = null;

  // Rubriken ser ut som ett utklippt hotbrev, en bokstav i taget
  const STYLES = ["s1", "s2", "s3", "s4", "s5"];
  function ransom(text, seed) {
    let i = 0;
    return text.split(" ").map((word) =>
      '<span class="word">' + word.split("").map((ch) => {
        const k = (i * 7 + seed * 3) % STYLES.length;
        const rot = (((i * 37 + seed * 11) % 13) - 6);
        i++;
        return '<span class="cut ' + STYLES[k] + '" style="transform:rotate(' + rot + 'deg)">' + ch + "</span>";
      }).join("") + "</span>"
    ).join("");
  }

  function showLetter(day) {
    const h = HANDS[day - 1];
    currentLetter = h;
    $("letterDay").textContent = "Lucka " + day;
    $("letterName").textContent = h.namn;
    $("letterTitle").innerHTML = ransom("DAGENS FAKK U", day);
    $("letterHand").innerHTML = HandArt.render(h, "big");
    // Ny animation varje gång
    const card = $("letter");
    card.style.animation = "none";
    void card.offsetWidth;
    card.style.animation = "";
    card.scrollTop = 0;
    letterBack.hidden = false;
  }

  function closeLetter() {
    stopReading();
    letterBack.hidden = true;
    currentLetter = null;
  }

  $("closeBtn").addEventListener("click", closeLetter);
  letterBack.addEventListener("click", (e) => { if (e.target === letterBack) closeLetter(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !letterBack.hidden) closeLetter(); });

  // ---------- Uppläsning ----------
  const synth = window.speechSynthesis;
  let svVoice = null;
  let reading = false;

  function pickVoice() {
    if (!synth) return;
    const voices = synth.getVoices();
    const sv = voices.filter((v) => /^sv/i.test(v.lang));
    // Föredra en kvinnlig/mjuk röst om den finns (Alva på iPhone), annars första svenska.
    svVoice = sv.find((v) => /alva|klara|sofie|astrid/i.test(v.name)) || sv[0] || null;
  }

  if (synth) {
    pickVoice();
    if ("onvoiceschanged" in synth) synth.addEventListener("voiceschanged", pickVoice);
  } else {
    readBtn.hidden = true;
  }

  function setReading(on) {
    reading = on;
    readBtn.classList.toggle("on", on);
    readLabel.textContent = on ? "Stoppa" : "Läs upp";
    readBtn.querySelector(".ico").textContent = on ? "⏹️" : "🔊";
  }

  function stopReading() {
    if (synth) synth.cancel();
    setReading(false);
  }

  function readLetter() {
    if (!synth || !currentLetter) return;
    synth.cancel();
    // Stavat så att den svenska rösten uttalar det rätt
    const text = currentLetter.uppläsning || ("Dagens fack ju. " + currentLetter.namn + ".");
    setReading(true);
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "sv-SE";
    if (svVoice) u.voice = svVoice;
    u.rate = 0.9;
    u.pitch = 0.9;
    u.onend = () => setReading(false);
    u.onerror = () => setReading(false);
    synth.speak(u);
  }

  readBtn.addEventListener("click", () => {
    unlockAudio();
    if (reading) stopReading(); else readLetter();
  });

  // ---------- Ljud (ett distat powerackord) ----------
  let actx = null;
  function unlockAudio() {
    if (actx) { if (actx.state === "suspended") actx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { actx = new AC(); } catch (e) { actx = null; }
  }

  function distCurve(k) {
    const n = 2048, c = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = i * 2 / n - 1; c[i] = (1 + k) * x / (1 + k * Math.abs(x)); }
    return c;
  }

  function jingle() {
    if (!actx) return;
    const t = actx.currentTime + 0.02;
    const shaper = actx.createWaveShaper();
    shaper.curve = distCurve(60);
    const lp = actx.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = 2600;
    const g = actx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.16, t + 0.015);
    g.gain.setValueAtTime(0.16, t + 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
    shaper.connect(lp); lp.connect(g); g.connect(actx.destination);
    [82.4, 123.5, 164.8].forEach((f) => { // E5-ackord
      [-6, 6].forEach((det) => {
        const o = actx.createOscillator();
        o.type = "sawtooth"; o.frequency.value = f; o.detune.value = det;
        o.connect(shaper); o.start(t); o.stop(t + 1.2);
      });
    });
  }

  // ---------- Snö och konfetti ----------
  const sky = (() => {
    const c = $("sky");
    const ctx = c.getContext("2d");
    const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, dpr = 1;
    const flakes = [];
    const parts = [];
    const CONF_COLORS = ["#ffffff", "#111111", "#8a8a8a", "#d0d0d0", "#3a3a3a", "#b3b3b3"];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      c.width = W * dpr; c.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = reduce ? 0 : Math.round(Math.min(90, (W * H) / 9000));
      while (flakes.length < target) flakes.push(newFlake(true));
      flakes.length = target;
    }

    function newFlake(anywhere) {
      return {
        x: Math.random() * W,
        y: anywhere ? Math.random() * H : -10,
        r: 1 + Math.random() * 2.6,
        vy: 0.35 + Math.random() * 0.9,
        sway: Math.random() * Math.PI * 2,
        a: 0.45 + Math.random() * 0.5
      };
    }

    function burst(x, y, opts) {
      const nc = opts.confetti || 0, ns = opts.snow || 0;
      for (let i = 0; i < nc; i++) {
        const ang = Math.random() * Math.PI * 2;
        const sp = 4 + Math.random() * 9;
        parts.push({
          kind: "c", x, y,
          vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 6,
          w: 6 + Math.random() * 6, h: 4 + Math.random() * 5,
          rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
          col: CONF_COLORS[i % CONF_COLORS.length],
          life: 0, max: 140 + Math.random() * 60
        });
      }
      for (let i = 0; i < ns; i++) {
        const ang = Math.random() * Math.PI * 2;
        const sp = 1.5 + Math.random() * 6;
        parts.push({
          kind: "s", x, y,
          vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 3,
          r: 2 + Math.random() * 3.5,
          life: 0, max: 160 + Math.random() * 80
        });
      }
    }

    function frame() {
      ctx.clearRect(0, 0, W, H);

      // Bakgrundssnö
      ctx.fillStyle = "#d9d9d9";
      for (const f of flakes) {
        f.sway += 0.012;
        f.y += f.vy;
        f.x += Math.sin(f.sway) * 0.4;
        if (f.y > H + 10) Object.assign(f, newFlake(false));
        ctx.globalAlpha = f.a;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Utbrott från luckan
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.life++;
        const fade = Math.max(0, 1 - p.life / p.max);
        if (p.kind === "c") {
          p.vx *= 0.97; p.vy = p.vy * 0.97 + 0.28;
          p.x += p.vx; p.y += p.vy; p.rot += p.vr;
          ctx.save();
          ctx.globalAlpha = fade;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(1, Math.cos(p.life * 0.2));
          ctx.fillStyle = p.col;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        } else {
          p.vx *= 0.96; p.vy = p.vy * 0.96 + 0.06;
          p.x += p.vx + Math.sin(p.life * 0.08) * 0.5; p.y += p.vy;
          ctx.globalAlpha = fade;
          ctx.fillStyle = "#d9d9d9";
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        if (p.life >= p.max || p.y > H + 40) parts.splice(i, 1);
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(frame);
    }

    window.addEventListener("resize", resize);
    resize();
    requestAnimationFrame(frame);
    return { burst };
  })();

  // ---------- Inställningar ----------
  const settingsBack = $("settingsBack");
  const anytimeToggle = $("anytimeToggle");
  let resetArmed = false, resetTimer = null;

  function openSettings() {
    anytimeToggle.checked = testMode;
    disarmReset();
    settingsBack.hidden = false;
  }
  function closeSettings() { settingsBack.hidden = true; disarmReset(); }

  // Hemlig öppning: 5 tryck direkt efter varandra uppe till höger
  (function secretTaps() {
    let taps = 0, last = 0;
    $("settingsBtn").addEventListener("click", () => {
      const now = Date.now();
      taps = now - last < 600 ? taps + 1 : 1;
      last = now;
      if (taps >= 5) { taps = 0; openSettings(); }
    });
  })();
  $("settingsDone").addEventListener("click", closeSettings);
  settingsBack.addEventListener("click", (e) => { if (e.target === settingsBack) closeSettings(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !settingsBack.hidden) closeSettings(); });

  anytimeToggle.addEventListener("change", () => {
    testMode = anytimeToggle.checked;
    save(KEY_TEST, testMode);
    refresh();
  });

  function disarmReset() {
    resetArmed = false;
    clearTimeout(resetTimer);
    resetBtn.textContent = "Stäng alla luckor igen";
    resetBtn.classList.remove("armed");
  }

  // Två tryck behövs, så att ingen nollställer av misstag
  resetBtn.addEventListener("click", () => {
    if (!resetArmed) {
      resetArmed = true;
      resetBtn.textContent = "Tryck igen för att stänga alla";
      resetBtn.classList.add("armed");
      resetTimer = setTimeout(disarmReset, 3500);
      return;
    }
    disarmReset();
    opened = new Set();
    save(KEY_OPENED, []);
    refresh();
    toast("Alla luckor är stängda igen");
  });

  // Uppdatera när appen öppnas igen (t.ex. nästa morgon)
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });

  build();

  // ---------- Fungerar offline ----------
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    });
  }
})();
