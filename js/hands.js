// FakkUKalendern – 24 händer, en per lucka.
// Varje hand ritas som SVG utifrån inställningarna nedan.
//
// Vill du byta en ritad hand mot ett eget foto: lägg bilden i mappen img/
// och skriv t.ex.  bild: "img/lucka-07.jpg"  på den luckan. Då visas fotot i stället.

const HANDS = [
  { day: 1,  namn: "Bläck och silver", bild: "img/lucka-01.jpg",        hud: "#e8b48f" },
  { day: 2,  namn: "Punkaffischen", bild: "img/lucka-02.jpg",     hud: "#f3cfb3", skala: 0.62 },
  { day: 3,  namn: "Svartmetalljul", bild: "img/lucka-03.jpg",      hud: "#d9a07a", skala: 1.18, har: true },
  { day: 4,  namn: "Skissen", bild: "img/lucka-04.jpg", hud: "#f0c3a4", naglar: "#c4162a", langaNaglar: true, ringar: ["mitten"], smal: true },
  { day: 5,  namn: "Fanzinet", bild: "img/lucka-05.jpg",     hud: "#e2ab86", knogar: "FAKK", arm: "skinnjacka" },
  { day: 6,  namn: "Glamrock", bild: "img/lucka-06.jpg",      hud: "#f1c6a8", arm: "tomte", ringar: ["pek"] },
  { day: 7,  namn: "Snickarboa", bild: "img/lucka-07.jpg",         hud: "#7fb04a", hudMork: "#5d8a31", har: true, naglar: "#3d5e1d" },
  { day: 8,  namn: "Mormor på krogen", bild: "img/lucka-08.jpg",              hud: "#f4ece6", naglar: "#111111", ringar: ["mitten", "ring", "pek"], ringFarg: "#c9c9c9", tatuering: "nat" },
  { day: 9,  namn: "Anarkisten", bild: "img/lucka-09.jpg",        hud: "#c98d63", plaster: true, arm: "luvtroja" },
  { day: 10, namn: "Direktören", bild: "img/lucka-10.jpg",             hud: "#8d5a3b", ringar: ["pek", "mitten", "ring", "lill"], klocka: true },
  { day: 11, namn: "Zombien", bild: "img/lucka-11.jpg",       hud: "#b8733a", hudMork: "#8f5426", glasyr: true, inget_nagel: true },
  { day: 12, namn: "Spindelgrannen", bild: "img/lucka-12.jpg",        hud: "#f2d22e", hudMork: "#c9a915", handske: true, inget_nagel: true },
  { day: 13, namn: "Pälsen och pärlorna", bild: "img/lucka-13.jpg",             hud: "#f6d5bd", naglar: "#ffffff", glitter: true, arm: "lucia" },
  { day: 14, namn: "Tomtens vita handske", bild: "img/lucka-14.jpg",            vante: true, skala: 1.05 },
  { day: 15, namn: "Benraden", bild: "img/lucka-15.jpg",           hud: "#a3b39a", hudMork: "#7d8d74", stygn: true, naglar: "#4b4b3f" },
  { day: 16, namn: "Bonden", bild: "img/lucka-16.jpg",     hud: "#e9b593", naglar: "#ff4fa3", langaNaglar: true, glitter: true, ringar: ["ring"] },
  { day: 17, namn: "Tennisproffset", bild: "img/lucka-17.jpg",             robot: true },
  { day: 18, namn: "Hockeylirarn", bild: "img/lucka-18.jpg",      hud: "#d8a27e", tatuering: "nat", arm: "skinnjacka", har: true },
  { day: 19, namn: "Piraten", bild: "img/lucka-19.jpg",         hud: "#9fc7e6", hudMork: "#6f9cc0", istappar: true, naglar: "#e8f6ff" },
  { day: 20, namn: "Tomtenissen", bild: "img/lucka-20.jpg",            hud: "#f0c09c", arm: "nisse", naglar: "#2f7a3e" },
  { day: 21, namn: "Städaren", bild: "img/lucka-21.jpg",         hud: "#c48a62", arm: "julkofta", ringar: ["mitten"] },
  { day: 22, namn: "Sophämtaren", bild: "img/lucka-22.jpg",           hud: "#5c3a26", hudMork: "#43281a", tatuering: "hjarta", naglar: "#d4d4d4", ringar: ["pek"] },
  { day: 23, namn: "Fröken", bild: "img/lucka-23.jpg",       hud: "#e6b08c", dubbel: true, hud2: "#7a4b30" },
  { day: 24, namn: "God jävla jul", bild: "img/lucka-24.jpg",     guld: true, skala: 1.15, arm: "tomte" }
];

// ---------- Ritverktyget ----------
const HandArt = (() => {
  const INK = "#141414";
  let uid = 0;

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) + amt, g = ((n >> 8) & 255) + amt, b = (n & 255) + amt;
    r = Math.max(0, Math.min(255, r)); g = Math.max(0, Math.min(255, g)); b = Math.max(0, Math.min(255, b));
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  // En hand i koordinatsystemet 0 0 240 340 (handryggen mot betraktaren)
  function oneHand(c, id) {
    let skin = c.hud || "#e8b48f";
    let dark = c.hudMork || shade(skin, -38);
    let fill = skin;
    let defs = "";

    if (c.guld) {
      defs += `<linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#fff2a8"/><stop offset=".45" stop-color="#e2b23a"/><stop offset="1" stop-color="#a87412"/></linearGradient>`;
      fill = `url(#g${id})`; skin = "#e2b23a"; dark = "#a87412";
    }
    if (c.vante) {
      defs += `<pattern id="k${id}" width="20" height="20" patternUnits="userSpaceOnUse">
        <rect width="20" height="20" fill="#f4f1ea"/>
        <rect y="10" width="20" height="10" fill="#b5222a"/>
        <path d="M0 10 L5 5 L10 10 L15 5 L20 10" fill="#f4f1ea"/></pattern>`;
      fill = `url(#k${id})`; skin = "#f4f1ea"; dark = "#cfc8b8";
    }
    if (c.robot) {
      defs += `<linearGradient id="r${id}" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#8f979e"/><stop offset=".5" stop-color="#d6dbdf"/><stop offset="1" stop-color="#7d858c"/></linearGradient>`;
      fill = `url(#r${id})`; skin = "#c3c9ce"; dark = "#6f777e";
    }

    const nailCol = c.naglar || shade(skin, 26);
    const narrow = c.smal ? 4 : 0;
    let s = "";

    // Handled och arm
    s += `<path d="M${90 + narrow} 262 L86 342 L184 342 L${178 - narrow} 262 Z" fill="${fill}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;

    // Handrygg
    s += `<path d="M${54 + narrow} 186 Q${54 + narrow} 166 76 164 L194 164 Q${214 - narrow} 166 ${214 - narrow} 188 L${210 - narrow} 238 Q206 274 168 280 L100 280 Q60 274 ${56 + narrow} 238 Z" fill="${fill}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;

    // Hikade fingrar (knogar): pek, ring, lill
    const bump = (x, y, w, h) =>
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w / 2.2}" fill="${fill}" stroke="${INK}" stroke-width="5"/>` +
      `<path d="M${x + 10} ${y + h * 0.42} Q${x + w / 2} ${y + h * 0.52} ${x + w - 10} ${y + h * 0.42}" fill="none" stroke="${dark}" stroke-width="3" stroke-linecap="round"/>`;
    s += bump(58 + narrow, 140, 44, 60);
    s += bump(138, 140, 42, 60);
    s += bump(176 - narrow, 152, 36 - narrow, 52);

    // Tummen
    s += `<path d="M${50 + narrow} 204 Q38 244 80 250 L128 246 Q150 242 146 226 Q142 212 120 214 L90 214 Q76 200 ${50 + narrow} 204 Z" fill="${fill}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
    if (!c.inget_nagel && !c.vante && !c.robot && !c.handske) {
      s += `<rect x="124" y="218" width="18" height="22" rx="8" fill="${nailCol}" stroke="${INK}" stroke-width="3"/>`;
    }

    // Långfingret
    const top = 28;
    s += `<rect x="${100 + narrow / 2}" y="${top}" width="${40 - narrow}" height="178" rx="${20 - narrow / 2}" fill="${fill}" stroke="${INK}" stroke-width="5"/>`;
    // Leder
    s += `<path d="M110 96 Q120 102 130 96 M110 102 Q120 107 130 102 M110 146 Q120 152 130 146" fill="none" stroke="${dark}" stroke-width="3" stroke-linecap="round"/>`;

    // Nagel
    if (!c.inget_nagel && !c.vante && !c.handske) {
      if (c.robot) {
        s += `<rect x="108" y="40" width="24" height="14" rx="4" fill="#ff3b3b" stroke="${INK}" stroke-width="3"/>`;
      } else if (c.langaNaglar) {
        s += `<path d="M107 66 L107 30 Q120 -6 133 30 L133 66 Q120 72 107 66 Z" fill="${nailCol}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`;
      } else {
        s += `<rect x="107" y="36" width="26" height="32" rx="11" fill="${nailCol}" stroke="${INK}" stroke-width="3.5"/>`;
        s += `<path d="M112 42 Q114 39 118 39" stroke="#fff" stroke-opacity=".6" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      }
      if (c.glitter) {
        const gy = c.langaNaglar ? 22 : 42;
        s += `<g fill="#fff">` +
          [[113, gy + 6], [124, gy + 12], [118, gy + 22], [128, gy + 28], [112, gy + 34]]
            .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8"/>`).join("") + `</g>`;
      }
    }

    // Glans på fingret
    if (!c.vante) s += `<path d="M106 84 L106 128" stroke="#fff" stroke-opacity=".28" stroke-width="5" stroke-linecap="round"/>`;

    // ---- Extra detaljer ----
    if (c.har) {
      s += `<g stroke="${INK}" stroke-width="2.2" stroke-linecap="round" opacity=".75">
        <path d="M112 166 l-3 -6 M120 168 l0 -7 M128 166 l3 -6"/>
        <path d="M82 226 l-4 -6 M92 230 l-2 -7 M168 226 l3 -7 M178 232 l5 -5 M160 236 l0 -7"/>
        <path d="M70 170 l-2 -6 M190 174 l3 -6"/></g>`;
    }
    if (c.knogar) {
      const L = c.knogar.split("");
      const pos = [[80, 186], [120, 194], [159, 186], [194, 192]];
      s += `<g font-family="Impact, 'Arial Black', sans-serif" font-size="22" fill="${INK}" text-anchor="middle" opacity=".9">` +
        L.map((ch, i) => `<text x="${pos[i][0]}" y="${pos[i][1]}">${ch}</text>`).join("") + `</g>`;
    }
    if (c.tatuering === "nat") {
      s += `<g stroke="${INK}" stroke-width="1.8" fill="none" opacity=".8">
        <path d="M176 270 L150 216 M176 270 L176 206 M176 270 L200 222 M176 270 L124 244"/>
        <path d="M160 238 Q170 234 176 240 Q186 236 192 240 M150 254 Q164 248 176 254 Q188 250 196 252 M140 246 Q150 226 162 228"/></g>`;
    }
    if (c.tatuering === "hjarta") {
      s += `<path d="M168 214 C168 204 154 202 154 214 C154 224 168 230 168 236 C168 230 182 224 182 214 C182 202 168 204 168 214 Z" fill="#c4162a" stroke="${INK}" stroke-width="2.5"/>
        <path d="M144 246 Q168 238 192 246" stroke="${INK}" stroke-width="2" fill="#f4f4f4"/>
        <text x="168" y="262" font-family="Impact, sans-serif" font-size="12" text-anchor="middle" fill="${INK}">MAMMA</text>`;
    }
    if (c.ringar) {
      const rc = c.ringFarg || "#f2c230";
      const ringPos = { mitten: [98, 178, 44], pek: [56, 188, 48], ring: [136, 188, 46], lill: [174, 192, 40] };
      c.ringar.forEach((r) => {
        const [x, y, w] = ringPos[r];
        s += `<rect x="${x}" y="${y}" width="${w}" height="10" rx="4" fill="${rc}" stroke="${INK}" stroke-width="3"/>`;
        if (r === "mitten" && !c.ringFarg) s += `<circle cx="120" cy="183" r="6" fill="#9be7ff" stroke="${INK}" stroke-width="2.5"/>`;
      });
    }
    if (c.plaster) {
      s += `<g transform="rotate(-22 120 120)"><rect x="92" y="108" width="56" height="20" rx="8" fill="#e9c39c" stroke="${INK}" stroke-width="3"/>
        <rect x="110" y="110" width="20" height="16" fill="#d9ab7e"/>
        <g fill="#b88a5c"><circle cx="99" cy="114" r="1.5"/><circle cx="99" cy="122" r="1.5"/><circle cx="141" cy="114" r="1.5"/><circle cx="141" cy="122" r="1.5"/></g></g>
        <path d="M70 216 l14 4 M76 210 l4 14" stroke="#7a2f8a" stroke-width="5" stroke-linecap="round" opacity=".55"/>`;
    }
    if (c.glasyr) {
      s += `<g stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round">
        <path d="M106 56 Q113 48 120 56 Q127 64 134 56"/>
        <path d="M106 80 Q113 72 120 80 Q127 88 134 80"/>
        <circle cx="120" cy="120" r="5" fill="#d6312b" stroke="none"/>
        <circle cx="120" cy="140" r="5" fill="#2f9a4e" stroke="none"/>
        <path d="M96 300 Q108 290 120 300 Q132 310 144 300 Q156 290 168 300"/></g>`;
    }
    if (c.handske) {
      s += `<path d="M86 312 L184 312" stroke="${dark}" stroke-width="10"/><path d="M84 300 Q134 316 186 300" stroke="${INK}" stroke-width="3" fill="none"/>
        <g fill="#fff" opacity=".85"><circle cx="164" cy="150" r="7"/><circle cx="176" cy="132" r="4"/><circle cx="160" cy="128" r="3"/><circle cx="72" cy="128" r="5"/><circle cx="84" cy="114" r="3"/></g>`;
    }
    if (c.stygn) {
      s += `<g stroke="${INK}" stroke-width="2.5" stroke-linecap="round">
        <path d="M100 126 L140 118"/><path d="M108 116 l2 12 M118 114 l2 12 M128 112 l2 12"/>
        <path d="M150 196 L196 236"/><path d="M160 196 l-6 8 M170 206 l-6 8 M180 214 l-6 8 M190 224 l-6 8"/></g>
        <rect x="88" y="290" width="92" height="22" fill="#e6e1d3" stroke="${INK}" stroke-width="3"/>
        <path d="M90 296 L178 300 M92 306 L176 304" stroke="#b8b0a0" stroke-width="2"/>`;
    }
    if (c.robot) {
      s += `<g stroke="${INK}" stroke-width="3" fill="none"><path d="M100 80 L140 80 M100 136 L140 136 M60 176 L102 176 M138 176 L180 176"/></g>
        <g fill="#5b636a" stroke="${INK}" stroke-width="2">
        <circle cx="74" cy="250" r="4"/><circle cx="194" cy="250" r="4"/><circle cx="74" cy="200" r="4"/><circle cx="194" cy="200" r="4"/>
        <circle cx="96" cy="320" r="4"/><circle cx="174" cy="320" r="4"/></g>
        <path d="M110 300 L160 300" stroke="#3ad1ff" stroke-width="6" stroke-linecap="round"/>`;
    }
    if (c.istappar) {
      s += `<g fill="#e8f6ff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round">
        <path d="M74 248 L80 276 L86 250 Z"/><path d="M96 252 L100 290 L106 252 Z"/><path d="M118 250 L122 270 L126 250 Z"/>
        <path d="M104 204 L108 230 L112 204 Z"/></g>
        <g fill="#fff"><circle cx="112" cy="60" r="3"/><circle cx="134" cy="110" r="2.5"/><circle cx="70" cy="160" r="3"/><circle cx="196" cy="210" r="2.5"/></g>`;
    }
    if (c.guld) {
      s += `<g fill="#fff">
        <path d="M60 60 l4 12 l12 4 l-12 4 l-4 12 l-4 -12 l-12 -4 l12 -4 Z"/>
        <path d="M184 90 l3 9 l9 3 l-9 3 l-3 9 l-3 -9 l-9 -3 l9 -3 Z"/>
        <path d="M168 30 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 l6 -2 Z"/></g>`;
    }
    if (c.klocka) {
      s += `<rect x="84" y="286" width="100" height="22" rx="6" fill="#d9b13a" stroke="${INK}" stroke-width="3"/>
        <circle cx="134" cy="297" r="16" fill="#f7f1d8" stroke="${INK}" stroke-width="4"/>
        <path d="M134 297 L134 287 M134 297 L142 300" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>`;
    }

    // ---- Ärmar ----
    s += sleeve(c.arm, id);
    return { defs, body: s };
  }

  function sleeve(type, id) {
    if (!type) return "";
    const base = (col) => `<path d="M78 300 L74 342 L196 342 L192 300 Z" fill="${col}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
    switch (type) {
      case "tomte":
        return base("#c8231d") +
          `<rect x="70" y="282" width="130" height="34" rx="17" fill="#fff" stroke="${INK}" stroke-width="5"/>
           <g fill="#e7e7e7"><circle cx="90" cy="298" r="5"/><circle cx="114" cy="292" r="4"/><circle cx="148" cy="302" r="5"/><circle cx="178" cy="294" r="4"/></g>`;
      case "skinnjacka":
        return base("#1d1d1d") +
          `<rect x="72" y="292" width="126" height="18" rx="4" fill="#2b2b2b" stroke="${INK}" stroke-width="5"/>
           <g fill="#d0d0d0" stroke="${INK}" stroke-width="1.5">${[86, 104, 122, 140, 158, 176].map((x) => `<path d="M${x} 296 l5 5 l-5 5 l-5 -5 Z"/>`).join("")}</g>
           <path d="M100 318 L104 340 M150 316 L170 336" stroke="#444" stroke-width="3"/>`;
      case "luvtroja":
        return base("#5a5f66") +
          `<rect x="72" y="290" width="126" height="20" rx="6" fill="#4a4e54" stroke="${INK}" stroke-width="5"/>
           <path d="M84 292 L84 308 M94 292 L94 308 M104 292 L104 308 M114 292 L114 308 M124 292 L124 308 M134 292 L134 308 M144 292 L144 308 M154 292 L154 308 M164 292 L164 308 M174 292 L174 308 M184 292 L184 308" stroke="#3b3e43" stroke-width="2"/>`;
      case "kostym":
        return base("#22252b") +
          `<rect x="80" y="282" width="110" height="20" fill="#fafafa" stroke="${INK}" stroke-width="4"/>
           <circle cx="168" cy="292" r="5" fill="#d4af37" stroke="${INK}" stroke-width="2"/>
           <path d="M76 304 L194 304" stroke="#3a3e46" stroke-width="3"/>`;
      case "nisse":
        return base("#2f7a3e") +
          `<path d="M70 296 L90 284 L110 298 L130 284 L150 298 L170 284 L200 296 L196 312 L74 312 Z" fill="#c8231d" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
           <g fill="#f2c230" stroke="${INK}" stroke-width="2.5"><circle cx="90" cy="312" r="6"/><circle cx="130" cy="312" r="6"/><circle cx="170" cy="312" r="6"/></g>`;
      case "julkofta":
        return base("#b5222a") +
          `<rect x="72" y="288" width="126" height="22" rx="6" fill="#f4f1ea" stroke="${INK}" stroke-width="4"/>
           <path d="M76 300 L86 292 L96 300 L106 292 L116 300 L126 292 L136 300 L146 292 L156 300 L166 292 L176 300 L186 292 L194 300" stroke="#1f6b3a" stroke-width="3.5" fill="none"/>
           <g fill="#fff"><path d="M110 322 l3 6 l6 2 l-6 2 l-3 6 l-3 -6 l-6 -2 l6 -2 Z"/><path d="M160 320 l3 6 l6 2 l-6 2 l-3 6 l-3 -6 l-6 -2 l6 -2 Z"/></g>`;
      case "lucia":
        return base("#fbfbfb") +
          `<rect x="72" y="290" width="126" height="16" fill="#fff" stroke="${INK}" stroke-width="4"/>
           <path d="M72 300 L198 300" stroke="#c8231d" stroke-width="6"/>`;
      default:
        return "";
    }
  }

  // Returnerar SVG-kod för en hand (eller en bild om "bild" är satt)
  function render(h, cls) {
    if (h.bild) return `<img class="${cls || ""}" src="${h.bild}" alt="">`;
    const id = "h" + (uid++);
    const sc = h.skala || 1;
    let defs = "", body = "";

    if (h.dubbel) {
      const a = oneHand(h, id + "a");
      const b = oneHand(Object.assign({}, h, { hud: h.hud2 || h.hud, ringar: ["pek", "ring"], dubbel: false }), id + "b");
      defs = a.defs + b.defs;
      body = `<g transform="translate(-30 96) scale(.72) rotate(-8 120 340)">${a.body}</g>
              <g transform="translate(270 96) scale(-.72 .72) rotate(-8 120 340)">${b.body}</g>`;
    } else {
      const a = oneHand(h, id);
      defs = a.defs;
      body = `<g transform="translate(120 342) scale(${sc}) translate(-120 -342)">${a.body}</g>`;
    }
    const vTop = h.dubbel ? 40 : -34;
    return `<svg class="${cls || ""}" viewBox="-40 ${vTop} 320 ${342 - vTop}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${h.namn}"><defs>${defs}</defs>${body}</svg>`;
  }

  return { render };
})();
