"use strict";
/* ---------- oceans and seas: data, map layer, quiz helpers and direction hints ---------- */
const SEA = new Map();
let SEA_LIST = [],
  SEA_DRAW = [];
let seasP = null;
const SEA_KIND = { ocean: "Ocean", sea: "Sea", gulf: "Gulf", bay: "Bay", strait: "Strait" };
function ensureSeas() {
  if (SEA.size) return Promise.resolve(true);
  if (!seasP)
    seasP = new Promise((res) => {
      const s = document.createElement("script");
      s.src = "data/seas.js";
      s.onload = () => {
        const T = window.SEAS;
        const meta = new Map(T.meta.map((m) => [m.id, m]));
        for (const f of topojson.feature(T.topo, T.topo.objects.seas).features) {
          const m = meta.get(f.id);
          if (!m) continue;
          SEA.set(f.id, Object.assign({}, m, { f, sea: true, ll: [m.lp[1], m.lp[0]] }));
        }
        SEA_LIST = [...SEA.values()].sort((a, b) => a.ar - b.ar);
        SEA_DRAW = SEA_LIST.slice().reverse();
        delete window.SEAS;
        if (M.seaOn) M.build(M.lod || "50");
        res(true);
      };
      s.onerror = () => {
        seasP = null;
        res(false);
      };
      document.head.appendChild(s);
    });
  return seasP;
}
const place = (id) => C.get(id) || SEA.get(id);
function seaPool(region) {
  if (!SEA.size || subOf(region)) return [];
  if (!region || region === "World" || region === "Islands") return SEA_LIST.slice();
  const rs = region.split(",");
  return SEA_LIST.filter((s) => s.r.some((r) => rs.includes(r)));
}
function seaQ(s, P, rng) {
  const q = { mode: "seas", id: s.id, ans: s.id, kind: "map", sea: true };
  if (rng() < 0.5) return q;
  const same = (x) => (s.k === "ocean") === (x.k === "ocean");
  const near = (x) => x.r.some((r) => s.r.includes(r));
  const pool = [
    ...shuffle(P.filter((x) => x.id !== s.id && same(x) && near(x)), rng),
    ...shuffle(P.filter((x) => x.id !== s.id && same(x)), rng),
    ...shuffle(SEA_LIST.filter((x) => x.id !== s.id && same(x)), rng),
    ...shuffle(SEA_LIST.filter((x) => x.id !== s.id), rng),
  ];
  const ds = [];
  for (const x of pool) if (ds.length < 3 && !ds.includes(x)) ds.push(x);
  if (ds.length < 3) return q;
  q.kind = "mc";
  q.title = s.k === "ocean" ? "Which ocean is this?" : "Which body of water is this?";
  q.hint = "target";
  q.opts = shuffle([s, ...ds], rng).map((x) => ({ id: x.id, t: x.n }));
  return q;
}
const SEA_IC =
  '<svg class="i" viewBox="0 0 24 24"><path d="M2 8c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 13c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 18c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/></svg>';
function seaBlock(s, right = "") {
  const nb = s.nb.map((id) => C.get(id)).filter(Boolean);
  const big = Math.max(...s.n.split(" ").map((w) => w.length));
  return `<div class="info">
    <div class="info-h"><span class="seaic" aria-hidden="true">${SEA_IC}</span><div class="nmw"><div class="nm${big > 12 ? " xl" : big > 9 ? " l" : ""}">${esc(s.n)}</div><div class="capn">${SEA_KIND[s.k]}${s.nb.length ? `, ${s.nb.length} coastal ${s.nb.length === 1 ? "country" : "countries"} nearby` : ""}</div></div>${right}</div>
    <div class="facts">
      <div><div class="k">Type</div><div class="v">${SEA_KIND[s.k]}</div></div>
      <div><div class="k">${s.k === "ocean" ? "Touches" : "Region"}</div><div class="v">${s.r.length ? esc(s.r.join(", ")) : "Antarctica"}</div></div>
      ${nb.length ? `<div class="full"><div class="k">${s.k === "ocean" ? "Some coasts" : "Coasts"}</div><div class="v"><span class="pills">${nb
        .slice(0, 8)
        .map((c) => `<button class="pill" data-nb="${c.id}">${flag(c)}${esc(c.n)}</button>`)
        .join("")}</span></div></div>` : ""}
    </div></div>`;
}
const seaRow = (s, sub) =>
  `<li><button class="li" data-id="${s.id}"><span class="fbox seab">${SEA_IC}</span><span class="n">${esc(s.n)}</span><span class="s">${esc(sub)}</span></button></li>`;

/* ---------- map layer ---------- */
function seaFill(p, i, globe, ocean) {
  const base = globe ? p.gocean : p.ocean;
  const key = base + p.target + i + ocean;
  if (!seaFill.c) seaFill.c = new Map();
  let v = seaFill.c.get(key);
  if (!v) {
    const a = ocean ? (p.night ? 0.1 : 0.08) : (p.night ? [0.2, 0.28, 0.24] : [0.16, 0.24, 0.2])[i % 3];
    v = d3.interpolateRgb(base, p.night ? "#7F9CC8" : "#5E84BE")(a * 0.85);
    seaFill.c.set(key, v);
  }
  return v;
}
function seaGeom(s, merc) {
  if (!merc) return s.f;
  if (!s.fm) {
    const c = (a) => (typeof a[0] === "number" ? [a[0], Math.max(-84, Math.min(84, a[1]))] : a.map(c));
    s.fm = { type: "Feature", properties: {}, geometry: { type: s.f.geometry.type, coordinates: c(s.f.geometry.coordinates) } };
  }
  return s.fm;
}
Object.assign(M, {
  seaOn: false,
  buildSeas(gp) {
    const merc = this.t > 0.5;
    for (const s of SEA_LIST) {
      const g = seaGeom(s, merc);
      s.p = new Path2D(gp(g) || "");
      s.b = gp.bounds(g);
    }
  },
  paintSeas(c, k, path, cull) {
    const p = this.pal,
      globe = !!path;
    const pa = 0.55 + 0.45 * Math.cos(performance.now() / 220);
    let pulse = false;
    SEA_DRAW.forEach((s, i) => {
      if (globe) {
        if (cull && s.rad < 1.6 && d3.geoDistance(s.lp, cull[0]) - s.rad > cull[1]) return;
      } else if (!s.p) return;
      const st = this.state.get(s.id);
      c.fillStyle = st ? p[st] || p.ink : seaFill(p, i, globe, s.k === "ocean");
      if (st === "target") {
        pulse = true;
        c.globalAlpha = pa;
      } else if (st) c.globalAlpha = 0.82;
      if (globe) {
        c.beginPath();
        path(s.f);
        c.fill();
      } else c.fill(s.p);
      c.globalAlpha = 1;
    });
    c.strokeStyle = p.night ? "rgba(255,255,255,.22)" : "rgba(255,255,255,.9)";
    c.lineWidth = globe ? 0.8 : 0.8 / k;
    if (globe) {
      c.beginPath();
      for (const s of SEA_LIST) {
        if (cull && s.rad < 1.6 && d3.geoDistance(s.lp, cull[0]) - s.rad > cull[1]) continue;
        path(s.f);
      }
      c.stroke();
    } else for (const s of SEA_LIST) s.p && c.stroke(s.p);
    if (pulse) this.sched();
  },
  seaAt(ll) {
    if (!ll) return null;
    for (const s of SEA_LIST) {
      if (s.rad < 1.6 && d3.geoDistance(ll, s.lp) > s.rad + 0.05) continue;
      if (d3.geoContains(s.f, ll)) return s.id;
    }
    return null;
  },
  seaScreen(s) {
    if (this.mode === "globe") {
      if (d3.geoDistance(s.lp, this.gc) > 1.45) return [];
      const q = this.gproj(s.lp);
      return q ? [q] : [];
    }
    const q = this.proj(s.lp);
    if (!q) return [];
    return this.copies().map((n) => [this.tr.x + n * this.P * this.k + q[0] * this.k, this.tr.y + q[1] * this.k]);
  },
  drawSeaLabels() {
    if (!this.force || !SEA.size) return;
    const p = this.pal;
    for (const id of this.force) {
      const s = SEA.get(id);
      if (!s) continue;
      const st = this.state.get(id);
      for (const [x, y] of this.seaScreen(s)) {
        if (x < -100 || x > this.w + 100 || y < 0 || y > this.h) continue;
        this.text(s.n, x, y, 13, 650, "center", st ? p.ink : p.sea, p.halo, 1, true, 0.4);
      }
    }
  },
  toSeas(ids, fill = 0.8, dur = 900) {
    const ss = ids.map((id) => SEA.get(id)).filter(Boolean);
    if (!ss.length) return;
    const ctr =
      ss.length === 1 ? ss[0].lp : d3.geoCentroid({ type: "MultiPoint", coordinates: ss.map((s) => s.lp) });
    let rad = 0;
    for (const s of ss) rad = Math.max(rad, d3.geoDistance(ctr, s.lp) + Math.min(s.rad, 1.2) * 0.85);
    if (this.mode === "globe") return this.gFlyTo(ctr, this.gScaleFor(rad, fill), dur);
    const a = this.avail();
    const k = Math.max(1, Math.min(this.capK ? this.capK() : 40, ((Math.min(a.w, a.h) / 2) * fill) / (rad * this.s)));
    this.recentre(ctr, k, dur && !reduced() ? dur : 0);
  },
  /* screen-space angle (0 = up, clockwise) from a tap to a target place */
  dirTo(sx, sy, ll) {
    if (this.mode === "globe") {
      if (d3.geoDistance(ll, this.gc) < 1.35) {
        const q = this.gproj(ll);
        if (q) return (Math.atan2(q[0] - sx, -(q[1] - sy)) * 180) / Math.PI;
      }
      const from = this.gproj.invert([sx, sy]) || this.gc;
      const r = Math.PI / 180,
        f1 = from[1] * r,
        f2 = ll[1] * r,
        dl = (ll[0] - from[0]) * r;
      return (
        (Math.atan2(Math.sin(dl) * Math.cos(f2), Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl)) * 180) /
        Math.PI
      );
    }
    const q = this.proj(ll);
    if (!q) return 0;
    let best = null;
    for (const n of [-1, 0, 1]) {
      const x = this.tr.x + n * this.P * this.k + q[0] * this.k,
        y = this.tr.y + q[1] * this.k;
      const d = Math.hypot(x - sx, y - sy);
      if (!best || d < best[2]) best = [x, y, d];
    }
    return (Math.atan2(best[0] - sx, -(best[1] - sy)) * 180) / Math.PI;
  },
});

/* ---------- direction hints ---------- */
const HINT_F = [1, 0.6, 0.35];
const DIRS = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"];
function targetLL(id) {
  const s = SEA.get(id);
  if (s) return s.lp;
  const r = RBY.get(id);
  if (r && r.gc && typeof mainParts === "function") return mainParts(r).c;
  const c = C.get(id);
  return c && c.ll ? [c.ll[1], c.ll[0]] : null;
}
function hintArrow(picked, q, e) {
  const ll = targetLL(q.ans);
  if (!ll) return;
  const r = M.cv.getBoundingClientRect();
  const sx = e ? e.clientX - r.left : r.width / 2,
    sy = e ? e.clientY - r.top : r.height / 2;
  let a = M.dirTo(sx, sy, ll);
  const i = ((Math.round(a / 45) % 8) + 8) % 8;
  a = i * 45;
  if (picked && picked !== q.ans) {
    M.cls(picked, "bad");
    setTimeout(() => Q && !Q.answered && M.cls(picked, "bad", false), 900);
  }
  $$(".harrow").forEach((x) => x.remove());
  const el = document.createElement("div");
  el.className = "harrow";
  el.style.left = r.left + sx + "px";
  el.style.top = r.top + sy + "px";
  el.style.setProperty("--a", a + "deg");
  el.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 6 39 24H29v18H19V24H9z"/></svg>`;
  document.body.appendChild(el);
  setTimeout(() => el.classList.add("out"), 1500);
  setTimeout(() => el.remove(), 1900);
  const P = place(picked);
  const at = $(".ask-top");
  if (at) {
    let h = at.querySelector(".ahint");
    if (!h) {
      h = document.createElement("span");
      h.className = "ahint";
      at.appendChild(h);
    }
    h.innerHTML = `${P ? `Not ${esc(P.n)}. ` : ""}Head <b>${DIRS[i]}</b> <span class="mono">${Q.tries}/2</span>`;
    h.animate([{ transform: "translateY(-3px)", opacity: 0.4 }, { transform: "none", opacity: 1 }], {
      duration: 260,
      easing: "ease-out",
    });
  }
}
