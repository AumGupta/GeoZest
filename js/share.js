"use strict";
/* ---------- share cards: quiz results, achievements, level ups and profile, drawn on canvas ---------- */
const SITE = "https://aumgupta.github.io/GeoZest/";
const SHARE_IC =
  '<svg class="i" viewBox="0 0 24 24"><path d="M12 15V3.5M7.5 8 12 3.5 16.5 8M5 12.5V19a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6.5"/></svg>';

const SH_FMT = {
  story: { w: 1080, h: 1920, t: "Story", hint: "Instagram and WhatsApp Status" },
  square: { w: 1080, h: 1080, t: "Square", hint: "WhatsApp chats and feed posts" },
  wide: { w: 1200, h: 630, t: "Wide", hint: "X, Reddit and LinkedIn" },
};
const SH_TH = [
  {
    k: "grape",
    t: "Grape",
    bg: ["#8B5CF6", "#5B2BD6", "#2A0F78"],
    ink: "#FFFFFF",
    sub: "rgba(255,255,255,.74)",
    chip: "rgba(255,255,255,.15)",
    ocean: "rgba(255,255,255,.08)",
    land: "rgba(255,255,255,.30)",
    grat: "rgba(255,255,255,.10)",
    good: "#C8F56A",
    bad: "#FF7AA8",
    glow: "rgba(200,245,106,.30)",
  },
  {
    k: "lime",
    t: "Lime",
    bg: ["#E4FA8C", "#B6EC5A", "#5FB52F"],
    ink: "#14230B",
    sub: "rgba(20,35,11,.70)",
    chip: "rgba(20,35,11,.10)",
    ocean: "rgba(20,35,11,.06)",
    land: "rgba(20,35,11,.20)",
    grat: "rgba(20,35,11,.08)",
    good: "#1F5E1A",
    bad: "#E23B6E",
    glow: "rgba(255,255,255,.55)",
  },
  {
    k: "ocean",
    t: "Ocean",
    bg: ["#38C5FF", "#1A7BEA", "#0B2E8A"],
    ink: "#FFFFFF",
    sub: "rgba(255,255,255,.76)",
    chip: "rgba(255,255,255,.16)",
    ocean: "rgba(255,255,255,.09)",
    land: "rgba(255,255,255,.32)",
    grat: "rgba(255,255,255,.10)",
    good: "#FFE45C",
    bad: "#FF6F91",
    glow: "rgba(255,228,92,.28)",
  },
  {
    k: "sunset",
    t: "Sunset",
    bg: ["#FFC56B", "#FF7A59", "#D8305F"],
    ink: "#FFFFFF",
    sub: "rgba(255,255,255,.80)",
    chip: "rgba(255,255,255,.18)",
    ocean: "rgba(255,255,255,.10)",
    land: "rgba(255,255,255,.34)",
    grat: "rgba(255,255,255,.12)",
    good: "#FFF5B8",
    bad: "#5A0C2A",
    glow: "rgba(255,245,184,.35)",
  },
  {
    k: "night",
    t: "Night",
    bg: ["#34343C", "#1B1B20", "#0B0B0D"],
    ink: "#F4F4F6",
    sub: "rgba(244,244,246,.66)",
    chip: "rgba(255,255,255,.09)",
    ocean: "rgba(255,255,255,.05)",
    land: "rgba(255,255,255,.20)",
    grat: "rgba(255,255,255,.07)",
    good: "#A6E22E",
    bad: "#F92672",
    glow: "rgba(174,129,255,.32)",
  },
];
const MED_C = {
  1: [["#F2B98A", "#C47A3E", "#7E3F14"], ["#E9A56E", "#A65A22"], "#FFF8F0"],
  2: [["#FFFFFF", "#C3CAD3", "#7D8793"], ["#EEF1F4", "#AAB3BE"], "#3A4450"],
  3: [["#FFF2A8", "#F2BE1D", "#A86E00"], ["#FFE266", "#D99A00"], "#6B4800"],
};
function medalSVG(b, t) {
  const d = SHAPE[b.sh] || SHAPE.circle,
    [o, f, ic] = MED_C[t] || MED_C[1];
  const stops = (a) =>
    a.map((c, i) => `<stop offset="${a.length === 1 ? 0 : i / (a.length - 1)}" stop-color="${c}"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 108 108" width="640" height="640"><defs><linearGradient id="o" x1="0" y1="0" x2="1" y2="1">${stops(o)}</linearGradient><linearGradient id="f" x1="0" y1="0" x2="1" y2="1">${stops(f)}</linearGradient></defs><path d="${d}" fill="url(#o)"/><path d="${d}" fill="url(#f)" stroke="rgba(255,255,255,.55)" stroke-width="1.2" transform="translate(50 50) scale(.84) translate(-50 -50)"/><svg x="27" y="27" width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="${ic}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${icInner(b).replace(/currentColor/g, ic)}</svg></svg>`;
}
const IMGC = new Map();
function svgImg(svg) {
  if (IMGC.has(svg)) return IMGC.get(svg);
  const p = new Promise((res, rej) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = rej;
    im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  });
  IMGC.set(svg, p);
  return p;
}
let shFonts = null;
function loadShareFonts() {
  if (!shFonts)
    shFonts = Promise.all(
      ["400 40px Inter", "600 40px Inter", "800 40px Inter", "600 40px 'Geist Mono'", "700 40px 'Geist Mono'"].map(
        (f) => document.fonts.load(f).catch(() => null),
      ),
    );
  return shFonts;
}
const FONT = (w, px, mono) =>
  `${w} ${Math.round(px)}px ${mono ? "'Geist Mono', ui-monospace, monospace" : "Inter, 'Inter Fallback', system-ui, sans-serif"}`;

/* ---------- card models ---------- */
function regionText(r) {
  const sb = subOf(r);
  if (sb && SUBS[sb]) return `${SUBS[sb].name} ${SUBS[sb].units}`;
  if (!r || r === "World") return "World";
  return String(r).split(",").join(" + ");
}
function verdict(p) {
  return p === 100 ? "Flawless" : p >= 80 ? "Sharp" : p >= 60 ? "Solid" : p >= 40 ? "Getting there" : "Still exploring";
}
const shortDate = () => new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short" });
function resultCard(R) {
  const pct = Math.round((R.correct / R.total) * 100);
  const grid = R.ok.map((x) => (x ? "🟩" : "🟥")).join("");
  const url = R.daily ? SITE + "?play=daily" : SITE;
  const where = regionText(R.region);
  const text = R.daily
    ? `GeoZest daily challenge, ${shortDate()}\n${grid} ${R.correct}/${R.total}\nCan you beat it?`
    : `I got ${R.correct}/${R.total} on GeoZest ${MODES[R.mode].t} (${where}). ${grid}\nCan you beat it?`;
  const chips = [`+${nf.format(R.gained)} XP`, `Level ${R.lv}`];
  if (R.run >= 3) chips.push(`${R.run} in a row`);
  return {
    kind: "result",
    file: `geozest-${R.daily ? "daily" : R.mode}-${R.correct}of${R.total}`,
    kicker: R.daily ? `Daily challenge, ${shortDate()}` : `${MODES[R.mode].t} quiz, ${where}`,
    big: pct + "%",
    head: `${verdict(pct)}. ${R.correct} of ${R.total} right`,
    chips,
    grid: R.ok,
    visual: { type: "globe", ids: R.ids, ok: R.ok },
    text,
    url,
  };
}
function badgeCard(b, t) {
  return {
    kind: "badge",
    file: `geozest-${b.id}-${TIERS[t - 1].toLowerCase()}`,
    kicker: "Achievement unlocked",
    big: b.t,
    bigSans: true,
    head: `${TIERS[t - 1]} tier`,
    sub: b.d(b.at[t - 1]),
    chips: [`Level ${lvlInfo(S.xp).n}`, `${nf.format(S.xp)} XP`],
    visual: { type: "medal", b, t },
    text: `I unlocked "${b.t}" (${TIERS[t - 1]}) on GeoZest: ${b.d(b.at[t - 1])}.`,
    url: SITE,
  };
}
function levelCard(n) {
  return {
    kind: "level",
    file: `geozest-level-${n}`,
    kicker: "Level up",
    big: "Level " + n,
    bigSans: true,
    head: `${nf.format(S.xp)} XP earned`,
    chips: profileChips(),
    visual: { type: "level", n },
    text: `Just reached level ${n} on GeoZest, the map-first geography quiz.`,
    url: SITE,
  };
}
function profileChips() {
  const acc = S.tot.a ? Math.round((S.tot.c / S.tot.a) * 100) : 0;
  const c = [`${acc}% accuracy`];
  const d = Math.max(dayStreak(), 0);
  if (d) c.push(`${d}-day streak`);
  c.push(`${nf.format(S.viewed.length)} countries explored`);
  return c;
}
function profileCard() {
  const L = lvlInfo(S.xp);
  const got = BADGES.map((b) => [b, badgeTier(b)])
    .filter(([, t]) => t > 0)
    .sort((x, y) => y[1] - x[1]);
  const acc = S.tot.a ? Math.round((S.tot.c / S.tot.a) * 100) : 0;
  return {
    kind: "profile",
    file: "geozest-profile",
    kicker: "My GeoZest",
    big: "Level " + L.n,
    bigSans: true,
    head: `${nf.format(S.xp)} XP, ${got.length}/${BADGES.length} achievements`,
    chips: profileChips(),
    medals: got.slice(0, 6),
    visual: { type: "globe", ids: S.viewed.filter((id) => C.has(id)), ok: null, zoom: false },
    text: `I'm level ${L.n} on GeoZest with ${acc}% accuracy and ${got.length} achievements. Come play.`,
    url: SITE,
  };
}

/* ---------- drawing ---------- */
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
  else {
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}
function fitFont(ctx, txt, w, px, max, mono) {
  let s = px;
  ctx.font = FONT(w, s, mono);
  while (s > 10 && ctx.measureText(txt).width > max) {
    s *= 0.94;
    ctx.font = FONT(w, s, mono);
  }
  return s;
}
function wrapLines(ctx, txt, max, lines = 2) {
  const words = String(txt).split(" "),
    out = [];
  let cur = "";
  for (const w of words) {
    const t = cur ? cur + " " + w : w;
    if (ctx.measureText(t).width > max && cur) {
      out.push(cur);
      cur = w;
    } else cur = t;
  }
  out.push(cur);
  if (out.length > lines) {
    const rest = out.slice(lines - 1).join(" ");
    out.length = lines - 1;
    let r = rest;
    while (ctx.measureText(r + "…").width > max && r.length > 1) r = r.slice(0, -1);
    out.push(r + "…");
  }
  return out;
}
let NOISE = null;
function noise() {
  if (NOISE) return NOISE;
  const c = document.createElement("canvas");
  c.width = c.height = 160;
  const x = c.getContext("2d"),
    im = x.createImageData(160, 160);
  for (let i = 0; i < im.data.length; i += 4) {
    const v = Math.random() * 255;
    im.data[i] = im.data[i + 1] = im.data[i + 2] = v;
    im.data[i + 3] = 14;
  }
  x.putImageData(im, 0, 0);
  return (NOISE = c);
}
function bg(ctx, W, H, th) {
  const g = ctx.createLinearGradient(0, 0, W * 0.4, H);
  th.bg.forEach((c, i) => g.addColorStop(i / (th.bg.length - 1), c));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  const r = ctx.createRadialGradient(W * 0.85, H * 0.08, 0, W * 0.85, H * 0.08, Math.max(W, H) * 0.7);
  r.addColorStop(0, "rgba(255,255,255,.22)");
  r.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = r;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = ctx.createPattern(noise(), "repeat");
  ctx.fillRect(0, 0, W, H);
}
function centerOf(ids) {
  let x = 0,
    y = 0,
    z = 0,
    n = 0;
  for (const id of ids) {
    const f = (F50.get(id) || F110.get(id) || [])[0];
    let ll = null;
    if (f) ll = d3.geoCentroid(f);
    else if (C.get(id)?.ll) ll = [C.get(id).ll[1], C.get(id).ll[0]];
    if (!ll || !isFinite(ll[0])) continue;
    const l = (ll[0] * Math.PI) / 180,
      p = (ll[1] * Math.PI) / 180;
    x += Math.cos(p) * Math.cos(l);
    y += Math.cos(p) * Math.sin(l);
    z += Math.sin(p);
    n++;
  }
  if (!n || Math.hypot(x, y, z) < 0.15 * n) return [10, 18];
  return [(Math.atan2(y, x) * 180) / Math.PI, (Math.atan2(z, Math.hypot(x, y)) * 180) / Math.PI];
}
let LAND = null;
function drawGlobe(ctx, cx, cy, r, th, v) {
  const ids = v.ids.length ? v.ids : [HOME || "FRA"];
  const [lon, lat0] = centerOf(ids);
  const lat = Math.max(-60, Math.min(60, lat0));
  let far = 0;
  for (const id of ids) {
    const f = (F50.get(id) || F110.get(id) || [])[0];
    if (f) far = Math.max(far, d3.geoDistance(d3.geoCentroid(f), [lon, lat]));
  }
  const k = v.zoom === false ? 1 : Math.max(1, Math.min(2.6, 1.25 / (far + 0.2)));
  const pr = d3
    .geoOrthographic()
    .translate([cx, cy])
    .scale(r * k)
    .clipAngle(90)
    .precision(0.4)
    .rotate([-lon, -lat]);
  const p = d3.geoPath(pr, ctx);
  const halo = ctx.createRadialGradient(cx, cy, r * 0.8, cx, cy, r * 1.45);
  halo.addColorStop(0, th.glow);
  halo.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.45, 0, 7);
  ctx.fill();
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,.28)";
  ctx.shadowBlur = r * 0.18;
  ctx.shadowOffsetY = r * 0.06;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, 7);
  ctx.fillStyle = th.ocean;
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, 7);
  ctx.clip();
  ctx.beginPath();
  p(d3.geoGraticule10());
  ctx.strokeStyle = th.grat;
  ctx.lineWidth = Math.max(1, r / 260);
  ctx.stroke();
  if (!LAND) LAND = [...F110.values()].flat();
  ctx.beginPath();
  for (const f of LAND) p(f);
  ctx.fillStyle = th.land;
  ctx.fill();
  const okOf = (i) => (v.ok ? v.ok[i] : true);
  const dots = [];
  v.ids.forEach((id, i) => {
    const fs = F50.get(id) || F110.get(id);
    const col = okOf(i) ? th.good : th.bad;
    let big = false;
    if (fs) {
      ctx.beginPath();
      for (const f of fs) p(f);
      ctx.fillStyle = col;
      ctx.fill();
      const b = p.bounds({ type: "FeatureCollection", features: fs });
      big = isFinite(b[0][0]) && (b[1][0] - b[0][0]) * (b[1][1] - b[0][1]) > (r / 34) ** 2;
    }
    if (!big) {
      const c = C.get(id);
      const ll = fs ? d3.geoCentroid(fs[0]) : c?.ll ? [c.ll[1], c.ll[0]] : null;
      if (ll && d3.geoDistance(ll, [lon, lat]) < Math.PI / 2 - 0.05) dots.push([pr(ll), col]);
    }
  });
  for (const [[x, y], col] of dots) {
    if (Math.hypot(x - cx, y - cy) > r * 0.97) continue;
    ctx.beginPath();
    ctx.arc(x, y, r / 34, 0, 7);
    ctx.fillStyle = col;
    ctx.fill();
    ctx.lineWidth = r / 110;
    ctx.strokeStyle = "rgba(255,255,255,.85)";
    ctx.stroke();
  }
  const sh = ctx.createRadialGradient(cx - r * 0.42, cy - r * 0.48, r * 0.05, cx, cy, r * 1.05);
  sh.addColorStop(0, "rgba(255,255,255,.26)");
  sh.addColorStop(0.55, "rgba(255,255,255,0)");
  sh.addColorStop(1, "rgba(0,0,0,.30)");
  ctx.fillStyle = sh;
  ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  ctx.restore();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, 7);
  ctx.strokeStyle = "rgba(255,255,255,.35)";
  ctx.lineWidth = Math.max(1.5, r / 180);
  ctx.stroke();
}
async function drawMedal(ctx, cx, cy, s, th, v) {
  const glow = ctx.createRadialGradient(cx, cy, s * 0.1, cx, cy, s * 0.95);
  glow.addColorStop(0, th.glow);
  glow.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, s * 0.95, 0, 7);
  ctx.fill();
  if (ctx.createConicGradient) {
    ctx.save();
    ctx.globalAlpha = 0.18;
    const cg = ctx.createConicGradient(0, cx, cy);
    for (let i = 0; i <= 24; i++) cg.addColorStop(i / 24, i % 2 ? "rgba(255,255,255,0)" : "rgba(255,255,255,1)");
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.9, 0, 7);
    ctx.fill();
    ctx.restore();
  }
  const im = await svgImg(medalSVG(v.b, v.t));
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,.3)";
  ctx.shadowBlur = s * 0.08;
  ctx.shadowOffsetY = s * 0.04;
  ctx.drawImage(im, cx - s / 2, cy - s / 2, s, s);
  ctx.restore();
}
function drawLevel(ctx, cx, cy, s, th, v) {
  const L = lvlInfo(S.xp);
  const glow = ctx.createRadialGradient(cx, cy, s * 0.2, cx, cy, s);
  glow.addColorStop(0, th.glow);
  glow.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, s, 0, 7);
  ctx.fill();
  const w = s * 1.1,
    x = cx - w / 2,
    y = cy - w / 2,
    rad = w * 0.3,
    lw = w * 0.06;
  rr(ctx, x, y, w, w, rad);
  ctx.fillStyle = th.chip;
  ctx.fill();
  ctx.lineWidth = lw;
  ctx.strokeStyle = th.chip;
  ctx.stroke();
  // progress along the rounded square
  const per = 4 * (w - 2 * rad) + 2 * Math.PI * rad;
  ctx.save();
  ctx.setLineDash([(per * Math.max(L.pct, 3)) / 100, per]);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx, y);
  ctx.lineTo(x + w - rad, y);
  ctx.arcTo(x + w, y, x + w, y + rad, rad);
  ctx.lineTo(x + w, y + w - rad);
  ctx.arcTo(x + w, y + w, x + w - rad, y + w, rad);
  ctx.lineTo(x + rad, y + w);
  ctx.arcTo(x, y + w, x, y + w - rad, rad);
  ctx.lineTo(x, y + rad);
  ctx.arcTo(x, y, x + rad, y, rad);
  ctx.lineTo(cx, y);
  ctx.strokeStyle = th.good;
  ctx.lineWidth = lw;
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = th.sub;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.font = FONT(600, w * 0.1, true);
  ctx.fillText("LVL", cx, cy - w * 0.16);
  ctx.fillStyle = th.ink;
  ctx.font = FONT(700, fitFont(ctx, String(v.n), 700, w * 0.42, w * 0.78, true), true);
  ctx.fillText(String(v.n), cx, cy + w * 0.22);
}
function drawLogo(ctx, x, y, s, th, align = "left") {
  ctx.font = FONT(800, s * 0.62);
  const w1 = ctx.measureText("Geo").width;
  ctx.font = FONT(400, s * 0.62);
  const w2 = ctx.measureText("Zest").width;
  const tw = s + s * 0.3 + w1 + w2;
  const x0 = align === "center" ? x - tw / 2 : x;
  ctx.beginPath();
  ctx.arc(x0 + s / 2, y, s / 2, 0, 7);
  ctx.fillStyle = th.k === "grape" || th.k === "night" ? "#FFFFFF" : "#7C4DEB";
  ctx.fill();
  ctx.save();
  ctx.translate(x0, y - s / 2);
  ctx.scale(s / 100, s / 100);
  ctx.fillStyle = th.k === "grape" || th.k === "night" ? "#7C4DEB" : "#FFFFFF";
  ctx.fill(new Path2D("M71.16 13.36 59.25 55.33 28.84 86.64 40.75 44.67Z"));
  ctx.restore();
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillStyle = th.ink;
  ctx.font = FONT(800, s * 0.62);
  ctx.fillText("Geo", x0 + s * 1.3, y + s * 0.03);
  ctx.font = FONT(400, s * 0.62);
  ctx.fillText("Zest", x0 + s * 1.3 + w1, y + s * 0.03);
  ctx.textBaseline = "alphabetic";
}
function drawChips(ctx, chips, x, y, maxW, px, th, align) {
  ctx.font = FONT(600, px);
  const padX = px * 0.75,
    h = px * 2,
    gap = px * 0.45;
  const ws = chips.map((c) => ctx.measureText(c).width + padX * 2);
  const rows = [[]];
  let cw = 0;
  ws.forEach((w, i) => {
    if (cw + w > maxW && rows[rows.length - 1].length) {
      rows.push([]);
      cw = 0;
    }
    rows[rows.length - 1].push(i);
    cw += w + gap;
  });
  rows.forEach((row, ri) => {
    const tw = row.reduce((a, i) => a + ws[i], 0) + gap * (row.length - 1);
    let cx = align === "center" ? x - tw / 2 : x;
    const cy = y + ri * (h + gap);
    for (const i of row) {
      rr(ctx, cx, cy, ws[i], h, h / 2);
      ctx.fillStyle = th.chip;
      ctx.fill();
      ctx.fillStyle = th.ink;
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      ctx.fillText(chips[i], cx + padX, cy + h / 2 + px * 0.04);
      cx += ws[i] + gap;
    }
  });
  ctx.textBaseline = "alphabetic";
  return rows.length * (h + gap) - gap;
}
function drawGrid(ctx, ok, x, y, maxW, cell, th, align) {
  const n = ok.length,
    gap = cell * 0.22;
  const s = Math.min(cell, (maxW - gap * (n - 1)) / n);
  const tw = n * s + (n - 1) * gap;
  let x0 = align === "center" ? x - tw / 2 : x;
  ok.forEach((g, i) => {
    rr(ctx, x0 + i * (s + gap), y, s, s, s * 0.26);
    ctx.fillStyle = g ? th.good : th.bad;
    ctx.fill();
  });
  return s;
}
async function drawMedalRow(ctx, medals, x, y, maxW, size, align) {
  const n = medals.length;
  if (!n) return 0;
  const gap = size * 0.12,
    s = Math.min(size, (maxW - gap * (n - 1)) / n),
    tw = n * s + (n - 1) * gap;
  const x0 = align === "center" ? x - tw / 2 : x;
  const ims = await Promise.all(medals.map(([b, t]) => svgImg(medalSVG(b, t))));
  ims.forEach((im, i) => ctx.drawImage(im, x0 + i * (s + gap), y, s, s));
  return s;
}

async function renderCard(cv, card, fk, tk) {
  const F = SH_FMT[fk],
    th = SH_TH.find((t) => t.k === tk) || SH_TH[0];
  const W = F.w,
    H = F.h;
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext("2d");
  await loadShareFonts();
  bg(ctx, W, H, th);
  const story = fk === "story",
    wide = fk === "wide";
  const L = story
    ? { pad: 90, logo: 54, ly: 150, al: "center", tx: W / 2, tw: W - 180, ky: 330, kp: 36, bp: 220, hp: 52, sp: 36, cp: 32, vx: W / 2, vy: 1110, vr: 370, after: 1540 }
    : wide
      ? { pad: 64, logo: 40, ly: 74, al: "left", tx: 64, tw: 560, ky: 172, kp: 22, bp: 108, hp: 32, sp: 22, cp: 19, vx: 935, vy: 330, vr: 262 }
      : { pad: 80, logo: 50, ly: 112, al: "left", tx: 80, tw: 560, ky: 268, kp: 30, bp: 168, hp: 42, sp: 30, cp: 26, vx: 820, vy: 600, vr: 380 };

  // visual first, so text sits on top
  const v = card.visual;
  if (v.type === "globe") drawGlobe(ctx, L.vx, L.vy, L.vr, th, v);
  else if (v.type === "medal")
    await drawMedal(ctx, story ? L.vx : wide ? L.vx - 10 : 820, story ? L.vy : wide ? L.vy : 700, story ? L.vr * 1.45 : wide ? L.vr * 1.25 : 400, th, v);
  else drawLevel(ctx, story ? L.vx : wide ? L.vx - 30 : 830, story ? L.vy : wide ? L.vy : 700, story ? L.vr * 0.95 : wide ? L.vr * 0.95 : 300, th, v);
  if (!story && v.type !== "globe") L.tw = wide ? 520 : 500;
  if (!story && v.type === "globe") {
    const hx = (h, a) => {
      const n = parseInt(h.slice(1), 16);
      return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
    };
    const sc = ctx.createLinearGradient(0, 0, wide ? 760 : 700, 0);
    sc.addColorStop(0, hx(th.bg[1], 0.9));
    sc.addColorStop(0.62, hx(th.bg[1], 0.72));
    sc.addColorStop(1, hx(th.bg[1], 0));
    ctx.fillStyle = sc;
    ctx.fillRect(0, 0, wide ? 760 : 700, H);
  }

  // header
  drawLogo(ctx, story ? W / 2 : L.pad, L.ly, L.logo, th, story ? "center" : "left");

  ctx.textAlign = L.al;
  let y = L.ky;
  ctx.fillStyle = th.sub;
  ctx.save();
  ctx.font = FONT(600, fitFont(ctx, card.kicker.toUpperCase(), 600, L.kp, L.tw * 0.9, true), true);
  ctx.letterSpacing && (ctx.letterSpacing = "0.08em");
  ctx.fillText(card.kicker.toUpperCase(), L.tx, y);
  ctx.restore();
  ctx.textAlign = L.al;
  y += L.bp * (card.bigSans ? 0.92 : 0.98);
  ctx.fillStyle = th.ink;
  const bs = fitFont(ctx, card.big, card.bigSans ? 800 : 700, card.bigSans ? L.bp * 0.72 : L.bp, L.tw, !card.bigSans);
  ctx.font = FONT(card.bigSans ? 800 : 700, bs, !card.bigSans);
  if (card.bigSans) y -= (L.bp * 0.72 - bs) * 0.5;
  ctx.fillText(card.big, L.tx, y);
  y += L.hp * 1.5;
  ctx.font = FONT(700, L.hp);
  for (const ln of wrapLines(ctx, card.head, L.tw, 2)) {
    ctx.fillText(ln, L.tx, y);
    y += L.hp * 1.2;
  }
  if (card.sub) {
    ctx.fillStyle = th.sub;
    ctx.font = FONT(400, L.sp);
    y += L.sp * 0.1;
    for (const ln of wrapLines(ctx, card.sub, L.tw, 2)) {
      ctx.fillText(ln, L.tx, y);
      y += L.sp * 1.3;
    }
  }

  // grid, medals and chips
  let y2 = story ? L.after : y + L.hp * 0.4;
  const ax = story ? W / 2 : L.tx;
  if (card.grid) {
    const s = drawGrid(ctx, card.grid, ax, y2, story ? W - 2 * L.pad : L.tw, story ? 64 : wide ? 30 : 46, th, L.al);
    y2 += s + L.cp * 1.2;
  }
  if (card.medals && card.medals.length) {
    const s = await drawMedalRow(ctx, card.medals, ax, y2, story ? W - 2 * L.pad : L.tw, story ? 120 : wide ? 54 : 84, L.al);
    y2 += s + L.cp * 1.0;
  }
  if (card.chips && card.chips.length) drawChips(ctx, card.chips, ax, y2, story ? W - 2 * L.pad : L.tw, L.cp, th, L.al);

  // footer
  ctx.fillStyle = th.sub;
  ctx.font = FONT(600, L.cp * 0.95, true);
  ctx.textAlign = story ? "center" : "left";
  const fy = H - (story ? 110 : wide ? 44 : 72);
  ctx.fillText("Play free at aumgupta.github.io/GeoZest", story ? W / 2 : L.pad, fy);
  return cv;
}

/* ---------- share sheet ---------- */
const SHP = { fmt: "story", th: "grape" };
try {
  Object.assign(SHP, JSON.parse(localStorage.getItem("geozest.share") || "{}"));
} catch (e) {}
const canShareFiles = () => {
  try {
    return !!(navigator.canShare && navigator.canShare({ files: [new File(["x"], "x.png", { type: "image/png" })] }));
  } catch (e) {
    return false;
  }
};
function dl(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name + ".png";
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 1500);
}
async function copyText(t) {
  try {
    await navigator.clipboard.writeText(t);
    return true;
  } catch (e) {
    return false;
  }
}
function openShare(card) {
  let fin;
  const done = new Promise((r) => (fin = r));
  if ($(".shr")) $(".shr").remove();
  const o = document.createElement("div");
  o.className = "lvup shr";
  o.setAttribute("role", "dialog");
  o.setAttribute("aria-modal", "true");
  o.setAttribute("aria-label", "Share");
  const files = canShareFiles();
  const lk = (k, t, svg) => `<button class="shl" data-l="${k}" aria-label="${t}"><span>${svg}</span>${t}</button>`;
  o.innerHTML = `<div class="lvcard shcard">
    <div class="row-x"><b class="cpt">Share</b><button class="x" data-ok aria-label="Close">${I.x}</button></div>
    <div class="shprev" data-f="${SHP.fmt}"><canvas aria-label="Share card preview" role="img"></canvas></div>
    <div class="shseg" role="tablist" aria-label="Format">${Object.entries(SH_FMT)
      .map(([k, f]) => `<button role="tab" data-fmt="${k}" aria-selected="${k === SHP.fmt}"><i class="shr-${k}"></i>${f.t}</button>`)
      .join("")}</div>
    <p class="shhint">${SH_FMT[SHP.fmt].hint}</p>
    <div class="shsw" role="radiogroup" aria-label="Colour">${SH_TH.map(
      (t) =>
        `<button role="radio" data-th="${t.k}" aria-checked="${t.k === SHP.th}" aria-label="${t.t}" style="--a:${t.bg[0]};--b:${t.bg[2]}"></button>`,
    ).join("")}</div>
    <div class="shact"><button class="btn" data-go>${SHARE_IC}${files ? "Share image" : "Save image"}</button>${files ? `<button class="btn ghost" data-save aria-label="Save image"><svg class="i" viewBox="0 0 24 24"><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19h14"/></svg></button>` : ""}</div>
    <div class="shlinks">${lk("wa", "WhatsApp", '<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2-1-1 1c-1.2-.5-2.4-1.7-2.9-2.9l1-1-1-2z" fill="currentColor" stroke="none"/></svg>')}${lk("x", "X", '<svg viewBox="0 0 24 24"><path d="M4 4l16 16M20 4 4 20"/></svg>')}${lk("rd", "Reddit", '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="14" rx="8" ry="5.5"/><circle cx="18.5" cy="6" r="1.5"/><path d="M12 8.5 13.3 4l5.2 2"/><circle cx="9" cy="13.5" r=".9" fill="currentColor"/><circle cx="15" cy="13.5" r=".9" fill="currentColor"/></svg>')}${lk("cp", "Copy", '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>')}</div>
  </div>`;
  document.body.appendChild(o);
  const cv = o.querySelector("canvas"),
    pv = o.querySelector(".shprev");
  let seq = 0,
    blob = null;
  const draw = async () => {
    const my = ++seq;
    blob = null;
    pv.dataset.f = SHP.fmt;
    pv.classList.add("busy");
    const off = document.createElement("canvas");
    await renderCard(off, card, SHP.fmt, SHP.th);
    if (my !== seq) return;
    cv.width = off.width;
    cv.height = off.height;
    cv.getContext("2d").drawImage(off, 0, 0);
    pv.classList.remove("busy");
    off.toBlob((b) => my === seq && (blob = b), "image/png");
  };
  const getBlob = async () => {
    for (let i = 0; i < 60 && !blob; i++) await new Promise((r) => setTimeout(r, 50));
    return blob;
  };
  const persist = () => {
    try {
      localStorage.setItem("geozest.share", JSON.stringify(SHP));
    } catch (e) {}
  };
  draw();
  requestAnimationFrame(() => o.classList.add("on"));
  const close = () => {
    o.classList.remove("on");
    setTimeout(() => {
      o.remove();
      fin();
    }, 300);
    document.removeEventListener("keydown", kd, true);
  };
  const kd = (e) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      close();
    }
  };
  document.addEventListener("keydown", kd, true);
  const full = card.text + "\n" + card.url;
  o.onclick = async (e) => {
    if (e.target === o || e.target.closest("[data-ok]")) return close();
    const f = e.target.closest("[data-fmt]");
    if (f) {
      SHP.fmt = f.dataset.fmt;
      persist();
      o.querySelectorAll("[data-fmt]").forEach((b) => b.setAttribute("aria-selected", b === f));
      o.querySelector(".shhint").textContent = SH_FMT[SHP.fmt].hint;
      SND.play("tap");
      return draw();
    }
    const t = e.target.closest("[data-th]");
    if (t) {
      SHP.th = t.dataset.th;
      persist();
      o.querySelectorAll("[data-th]").forEach((b) => b.setAttribute("aria-checked", b === t));
      SND.play("tap");
      return draw();
    }
    const name = `${card.file}-${SHP.fmt}`;
    if (e.target.closest("[data-go]")) {
      const b = await getBlob();
      if (!b) return toast("Card is still drawing");
      if (files) {
        const file = new File([b], name + ".png", { type: "image/png" });
        try {
          await navigator.share({ files: [file], text: full });
        } catch (err) {
          if (err && err.name === "AbortError") return;
          try {
            await navigator.share({ files: [file] });
          } catch (e2) {}
        }
      } else {
        dl(b, name);
        toast((await copyText(full)) ? "Image saved, caption copied" : "Image saved");
      }
      return;
    }
    if (e.target.closest("[data-save]")) {
      const b = await getBlob();
      if (b) {
        dl(b, name);
        toast("Image saved");
      }
      return;
    }
    const l = e.target.closest("[data-l]");
    if (l) {
      const k = l.dataset.l,
        enc = encodeURIComponent;
      if (k === "cp") return toast((await copyText(full)) ? "Copied to clipboard" : "Couldn't copy");
      const u =
        k === "wa"
          ? `https://wa.me/?text=${enc(full)}`
          : k === "x"
            ? `https://x.com/intent/post?text=${enc(card.text)}&url=${enc(card.url)}`
            : `https://www.reddit.com/submit?url=${enc(card.url)}&title=${enc(card.text.split("\n")[0])}`;
      window.open(u, "_blank", "noopener");
    }
  };
  setTimeout(() => o.querySelector("[data-go]").focus({ preventScroll: true }), 60);
  return done;
}
