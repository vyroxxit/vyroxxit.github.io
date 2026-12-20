/* VYROXX IT - Certificate Studio renderer (staff tool).
   Paints ANY certificate from a plain "spec" object: free text, 4 looks (dark / navy / light / ivory), 2 layouts (modern / centered),
   4 badges (radar / medal / seal / none), custom accent colour, logo, up to 2 signatures with images, tags, metrics, expiry and a verification QR.
   Needs vx-cert.js (shared primitives, PDF writer, codes) and vx-qr.js. Runs only in the browser. */
(function (root) {
"use strict";
var C = root.VXCert, X = C._p, W = C.W, H = C.H, CX = W / 2, M = X.M;
var F = '"IBM Plex Sans Arabic","Segoe UI",Tahoma,Arial,sans-serif';

var STYLES = {
  dark:  { bg: ["#0C1519", "#10202A", "#0B1317"], surface: "#142228", ink: "#E6EFEF", muted: "#9BB1B5", line: "#24383E", hot: "#FF7A59", warn: "#FFC24B", ok: "#3DDC97", shieldLine: "#E6EFEF", qrBg: "#F2F7F7", qrFg: "#06141B", hud: 1, glow: .20, dark: true, wm: "rgba(255,255,255," },
  navy:  { bg: ["#0A1430", "#0F1F44", "#091129"], surface: "#12224A", ink: "#EAF0FF", muted: "#9FB0D6", line: "#25376B", hot: "#FF7A59", warn: "#FFC24B", ok: "#3DDC97", shieldLine: "#EAF0FF", qrBg: "#F4F7FF", qrFg: "#08122B", hud: 1, glow: .22, dark: true, wm: "rgba(255,255,255," },
  light: { bg: ["#FFFFFF", "#F4F7F6", "#EAF0EF"], surface: "#FFFFFF", ink: "#12263A", muted: "#52667A", line: "#D3DDDD", hot: "#D9482B", warn: "#D98E04", ok: "#1C9B63", shieldLine: "#12263A", qrBg: "#FFFFFF", qrFg: "#0B1B28", hud: 1.3, glow: .10, wm: "rgba(18,38,58," },
  ivory: { bg: ["#FFFDF7", "#F7F1E3", "#EFE7D3"], surface: "#FFFFFF", ink: "#2A2418", muted: "#6E6450", line: "#DDD3BC", hot: "#C0452B", warn: "#B7791F", ok: "#2F8F5B", shieldLine: "#2A2418", qrBg: "#FFFFFF", qrFg: "#1B1608", hud: 1.3, glow: .10, wm: "rgba(42,36,24," }
};
var LBL = {
  en: { date: "DATE OF ISSUE", id: "CERTIFICATE NO.", by: "ISSUED BY", exp: "VALID UNTIL", scan: "SCAN TO VERIFY", prev: "PREVIEW", loc: "en-GB" },
  ar: { date: "تاريخ الإصدار", id: "رقم الشهادة", by: "صادرة عن", exp: "صالحة حتى", scan: "امسح للتحقق", prev: "معاينة", loc: "ar-u-nu-latn" },
  fr: { date: "DATE D’ÉMISSION", id: "N° DE CERTIFICAT", by: "DÉLIVRÉ PAR", exp: "VALIDE JUSQU’AU", scan: "SCANNER POUR VÉRIFIER", prev: "APERÇU", loc: "fr-FR" },
  es: { date: "FECHA DE EMISIÓN", id: "N.º DE CERTIFICADO", by: "EMITIDO POR", exp: "VÁLIDO HASTA", scan: "ESCANEA PARA VERIFICAR", prev: "VISTA PREVIA", loc: "es-ES" }
};
var DEF = { lang: "en", style: "dark", layout: "modern", badge: "radar", accent: "#3CC4C4", accent2: "#FF7A59", stars: 0, starsOf: 5, badgeLabel: "", title: "", certify: "", name: "", body: "", program: "", hours: "",
  chips: [], rainbow: false, metrics: [], issuer: "VYROXX IT", issuerSub: "", logo: "vyroxx", place: "", id: "", date: 0, expires: 0, sigs: [], qr: true, foot: "" };

function fmtDate(ms, lang) {
  try { return new Date(ms).toLocaleDateString((LBL[lang] || LBL.en).loc, { day: "numeric", month: "long", year: "numeric" }); } catch (e) { return new Date(ms).toISOString().slice(0, 10); }
}
function norm(spec) {
  var s = Object.assign({}, DEF, spec || {});
  if (!LBL[s.lang]) s.lang = "en"; if (!STYLES[s.style]) s.style = "dark";
  s.chips = (s.chips || []).filter(Boolean).slice(0, 12); s.metrics = (s.metrics || []).filter(function (m) { return m && (m.k || m.v); }).slice(0, 3);
  s.sigs = (s.sigs || []).filter(function (x) { return x && (x.name || x.title || x.img); }).slice(0, 2);
  s.date = +s.date || Date.now(); s.expires = +s.expires || 0; s.stars = Math.max(0, Math.min(5, +s.stars || 0)); s.starsOf = Math.max(s.stars, Math.min(5, +s.starsOf || 5));
  return s;
}
function palette(s) {
  var P = Object.assign({}, STYLES[s.style]); P.accent = /^#[0-9a-f]{6}$/i.test(s.accent) ? s.accent : "#3CC4C4"; P.accent2 = /^#[0-9a-f]{6}$/i.test(s.accent2) ? s.accent2 : P.hot;
  P.rgb = X.rgbOf(P.accent); return P;
}
function sub(t, s) {
  return String(t || "").replace(/\{program\}/g, s.program || "").replace(/\{hours\}/g, s.hours || "").replace(/\{date\}/g, fmtDate(s.date, s.lang)).replace(/\{issuer\}/g, s.issuer || "").replace(/\{place\}/g, s.place || "").replace(/\(\s*\)/g, "").replace(/«\s*»/g, "").replace(/ {2,}/g, " ").replace(/\s+([.,;:،])/g, "$1").trim();
}

/* ---------- badges ---------- */
function stars(g, P, cx, cy, n, of, size) {
  var gap = size * 2.8, x0 = cx - gap * (of - 1) / 2;
  for (var i = 0; i < of; i++) {
    X.star(g, x0 + i * gap, cy, size, size * .42);
    if (i < n) { g.fillStyle = P.warn; g.fill(); } else { g.strokeStyle = P.muted; g.globalAlpha = .6; g.lineWidth = 3; g.stroke(); g.globalAlpha = 1; }
  }
}
function medal(g, P, cx, cy, R) {
  var gr = g.createLinearGradient(cx - R, cy - R, cx + R, cy + R); gr.addColorStop(0, P.accent); gr.addColorStop(1, P.accent2);
  /* ribbon tails */
  [-1, 1].forEach(function (d) {
    g.fillStyle = d < 0 ? P.accent : P.accent2; g.globalAlpha = .9; g.beginPath();
    g.moveTo(cx + d * R * .18, cy + R * .55); g.lineTo(cx + d * R * .62, cy + R * .55); g.lineTo(cx + d * R * .74, cy + R * 1.38); g.lineTo(cx + d * R * .40, cy + R * 1.2); g.lineTo(cx + d * R * .08, cy + R * 1.38); g.closePath(); g.fill(); g.globalAlpha = 1;
  });
  var gl = g.createRadialGradient(cx, cy, R * .2, cx, cy, R * 1.25); gl.addColorStop(0, "rgba(" + P.rgb + ",.28)"); gl.addColorStop(1, "rgba(" + P.rgb + ",0)"); g.fillStyle = gl; g.beginPath(); g.arc(cx, cy, R * 1.25, 0, Math.PI * 2); g.fill();
  g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill();
  g.fillStyle = P.surface; g.beginPath(); g.arc(cx, cy, R * .82, 0, Math.PI * 2); g.fill();
  g.strokeStyle = gr; g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, R * .70, 0, Math.PI * 2); g.stroke();
  X.star(g, cx, cy + R * .02, R * .46, R * .19); g.fillStyle = P.accent; g.fill();
}
function seal(g, P, cx, cy, R, label) {
  var n = 40, gr = g.createLinearGradient(cx - R, cy - R, cx + R, cy + R); gr.addColorStop(0, P.accent); gr.addColorStop(1, P.accent2);
  var gl = g.createRadialGradient(cx, cy, R * .3, cx, cy, R * 1.3); gl.addColorStop(0, "rgba(" + P.rgb + ",.25)"); gl.addColorStop(1, "rgba(" + P.rgb + ",0)"); g.fillStyle = gl; g.beginPath(); g.arc(cx, cy, R * 1.3, 0, Math.PI * 2); g.fill();
  g.fillStyle = gr; g.beginPath();
  for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; g.moveTo(cx + Math.cos(a) * R * .95 + R * .06, cy + Math.sin(a) * R * .95); g.arc(cx + Math.cos(a) * R * .95, cy + Math.sin(a) * R * .95, R * .06, 0, Math.PI * 2); }
  g.fill(); g.beginPath(); g.arc(cx, cy, R * .95, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R * .78, 0, Math.PI * 2); g.stroke();
  g.fillStyle = P.surface; g.beginPath(); g.arc(cx, cy, R * .60, 0, Math.PI * 2); g.fill();
  g.strokeStyle = gr; g.lineWidth = R * .075; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(cx - R * .25, cy + R * .02); g.lineTo(cx - R * .06, cy + R * .22); g.lineTo(cx + R * .28, cy - R * .20); g.stroke();
  if (label) {
    var chars = Array.from(label.toUpperCase() + "  ★  "), rep = chars.length < 16 ? 2 : 1, all = []; for (var r = 0; r < rep; r++) all = all.concat(chars);
    g.save(); g.translate(cx, cy); g.font = "700 " + Math.round(R * .095) + "px " + F; g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.direction = "ltr";
    var step = Math.PI * 2 / all.length; all.forEach(function (c, i) { g.save(); g.rotate(-Math.PI / 2 + step * i + step / 2); g.translate(0, -R * .865); g.fillText(c, 0, 0); g.restore(); }); g.restore();
  }
}
function badge(g, P, kind, cx, cy, R, s) {
  if (kind === "radar") X.radar(g, P, cx, cy, R);
  else if (kind === "medal") medal(g, P, cx, cy - R * .12, R * .70);
  else if (kind === "seal") seal(g, P, cx, cy, R * .78, s.badgeLabel);
}

/* ---------- painter ---------- */
/* opt: { preview:bool, images:{logo,sig0,sig1} (HTMLImageElement) } */
function draw(canvas, spec, opt) {
  opt = opt || {}; var s = norm(spec), P = palette(s), L = LBL[s.lang], rtl = s.lang === "ar", img = opt.images || {};
  canvas.width = W; canvas.height = H; var g = canvas.getContext("2d");
  var X_ = function (x) { return rtl ? W - x : x; }, AL = rtl ? "right" : "left", dir = rtl ? "rtl" : "ltr";
  var T1 = function (t, x, y) { g.textAlign = AL; g.direction = dir; g.fillText(t, X_(x), y); };
  var CAP = function (t, x, y, sp) { g.textAlign = AL; g.direction = dir; if (rtl || X.isAr(t)) g.fillText(t, X_(x), y); else X.spaced(g, t, X_(x), y, sp, rtl ? "right" : "left"); };
  var CEN = function (t, x, y, sp) { g.textAlign = "center"; g.direction = X.isAr(t) ? "rtl" : "ltr"; if (X.isAr(t) || !sp) g.fillText(t, x, y); else X.spaced(g, t, x, y, sp, "center"); g.direction = dir; };
  var modern = s.layout !== "center", hasBadge = s.badge !== "none", light = !P.dark;
  var name = String(s.name || "").trim() || (opt.preview ? { en: "Recipient Name", ar: "اسم المستلم", fr: "Nom du destinataire", es: "Nombre del destinatario" }[s.lang] : "");
  var layout = { qr: s.qr ? X.qrBox(rtl) : null };
  g.textBaseline = "alphabetic";

  /* surface */
  var bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, P.bg[0]); bg.addColorStop(.55, P.bg[1]); bg.addColorStop(1, P.bg[2]); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  var gl = g.createRadialGradient(rtl ? W : 0, 0, 40, rtl ? W : 0, 0, 1700); gl.addColorStop(0, "rgba(" + P.rgb + "," + P.glow + ")"); gl.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gl; g.fillRect(0, 0, W, H);
  var tg = g.createLinearGradient(rtl ? W : 0, 0, rtl ? 0 : W, 0); tg.addColorStop(0, P.accent); tg.addColorStop(1, P.accent2); g.fillStyle = tg; g.fillRect(0, 0, W, 16);
  g.strokeStyle = "rgba(" + P.rgb + "," + (P.dark ? .30 : .35) + ")"; g.lineWidth = 2.5; X.rr(g, 58, 58, W - 116, H - 116, 44); g.stroke();

  /* helpers for the issuer mark */
  function mark(cxL, top, h, centered) {
    var w = 0;
    if (s.logo === "vyroxx") { X.logo(g, P, centered ? cxL : X_(cxL + h * .36), top, h); w = h * .72; }
    else if (s.logo === "custom" && img.logo) { var ir = img.logo.width / img.logo.height, ih = h, iw = ih * ir; if (iw > 330) { iw = 330; ih = iw / ir; } w = iw; g.drawImage(img.logo, centered ? cxL - iw / 2 : (rtl ? X_(cxL) - iw : cxL), top + (h - ih) / 2, iw, ih); }
    return w;
  }
  function issuerText(x, y, big) {
    var t = s.issuer || ""; if (!t) return;
    g.font = "700 " + (big || 54) + "px " + F; g.fillStyle = P.ink; g.direction = X.isAr(t) ? "rtl" : "ltr";
    if (t === "VYROXX IT") {
      g.textAlign = "left"; var a = g.measureText("VYROXX ").width, b = g.measureText("IT").width;
      var sx = rtl ? X_(x) - a - b : x; g.fillText("VYROXX ", sx, y); g.fillStyle = P.accent; g.fillText("IT", sx + a, y);
    } else { g.textAlign = AL; g.fillText(t, X_(x), y); }
    g.direction = dir;
  }

  var hasChips = s.chips.length > 0, hasMet = s.metrics.length > 0;
  var bodyTxt = sub(s.body, s), certify = sub(s.certify, s), program = sub(s.program, s), title = sub(s.title, s);
  var colW = modern ? (hasBadge ? 1640 : 2500) : 2300;

  if (modern) {
    /* ===== MODERN: left column + badge ===== */
    if (hasBadge) {
      var BX = X_(2390), BY = 960, BR = 480;
      badge(g, P, s.badge, BX, BY, BR, s);
      if (s.stars > 0) stars(g, P, BX, BY + BR + 90, s.stars, s.starsOf, 25);
      if (s.badgeLabel && s.badge !== "seal") { g.fillStyle = P.warn; g.font = "700 34px " + F; CEN(s.badgeLabel, BX, BY + BR + 168, X.isAr(s.badgeLabel) ? 0 : 10); }
    }
    var lw = mark(M, 110, 128, false);
    issuerText(M + (lw ? lw + 38 : 0), 168, 54);
    if (s.issuerSub) { g.fillStyle = P.muted; g.font = "400 28px " + F; T1(s.issuerSub, M + (lw ? lw + 38 : 0), 218); }
    g.strokeStyle = P.line; g.lineWidth = 2; g.beginPath(); g.moveTo(M, 292); g.lineTo(W - M, 292); g.stroke();
    var sh = (hasMet ? 0 : 70) + (hasChips ? 0 : 40);
    if (title) { g.fillStyle = P.accent; g.fillRect(rtl ? W - M - 84 : M, 438 + sh, 84, 8); g.font = "700 40px " + F; g.fillStyle = P.accent; CAP(title.toUpperCase ? (X.isAr(title) ? title : title.toUpperCase()) : title, M + 112, 462 + sh, 9); }
    if (certify) { g.fillStyle = P.muted; g.font = "400 44px " + F; T1(certify, M, 572 + sh); }
    var nf = "700 %px " + F, fs = 156; g.font = nf.replace("%", fs); while (g.measureText(name).width > colW && fs > 60) { fs -= 4; g.font = nf.replace("%", fs); }
    g.fillStyle = P.ink; g.direction = X.isAr(name) ? "rtl" : "ltr"; g.textAlign = AL; g.fillText(name, X_(M), 770 + sh); g.direction = dir;
    var ul = g.createLinearGradient(X_(M), 0, X_(M + 1500), 0); ul.addColorStop(0, P.accent); ul.addColorStop(1, "rgba(0,0,0,0)");
    g.strokeStyle = ul; g.lineWidth = 6; g.beginPath(); g.moveTo(X_(M), 822 + sh); g.lineTo(X_(M + 1500), 822 + sh); g.stroke();
    var by = 918 + sh, bf = 45; g.font = "400 " + bf + "px " + F; var lines = X.wrap(g, bodyTxt, colW);
    if (lines.length === 2) lines = X.balance(g, bodyTxt, colW); if (lines.length > 3) { bf = 38; g.font = "400 " + bf + "px " + F; lines = X.wrap(g, bodyTxt, colW).slice(0, 5); }
    g.fillStyle = P.ink; g.globalAlpha = .92; lines.forEach(function (l, i) { T1(l, M, by + i * (bf + 25)); }); g.globalAlpha = 1;
    var yEnd = by + (lines.length ? (lines.length - 1) * (bf + 25) : -70);
    if (program) { g.font = "700 52px " + F; g.fillStyle = P.accent; var pf = 52; while (g.measureText(program).width > colW && pf > 30) { pf -= 2; g.font = "700 " + pf + "px " + F; } T1(program, M, yEnd + 100); yEnd += 100; }
    if (hasChips) chips(g, P, s, M, yEnd + 62, colW + 60, rtl, X_, "left");
    if (hasMet) metrics(g, P, s, M, 1366, 560, rtl, X_, T1, CAP);
  } else {
    /* ===== CENTERED ===== */
    var lw2 = mark(CX, 96, 132, true);
    var iy = 96 + 132 + 70; if (s.logo === "none" || (!lw2 && s.logo !== "vyroxx")) iy = 190;
    g.textAlign = "center"; g.font = "700 50px " + F; g.fillStyle = P.ink;
    if (s.issuer) { var t0 = s.issuer; if (t0 === "VYROXX IT") { g.textAlign = "left"; g.direction = "ltr"; var a1 = g.measureText("VYROXX ").width, b1 = g.measureText("IT").width; g.fillText("VYROXX ", CX - (a1 + b1) / 2, iy); g.fillStyle = P.accent; g.fillText("IT", CX - (a1 + b1) / 2 + a1, iy); g.direction = dir; } else CEN(t0, CX, iy, 0); }
    if (s.issuerSub) { g.fillStyle = P.muted; g.font = "400 28px " + F; CEN(s.issuerSub, CX, iy + 46, 0); }
    var ty = iy + 150;
    if (title) { g.fillStyle = P.accent; g.font = "700 46px " + F; CEN(X.isAr(title) ? title : title.toUpperCase(), CX, ty, 12); }
    if (certify) { g.fillStyle = P.muted; g.font = "400 44px " + F; CEN(certify, CX, ty + 100, 0); }
    var nf2 = "700 %px " + F, fs2 = 170; g.font = nf2.replace("%", fs2); while (g.measureText(name).width > 2300 && fs2 > 60) { fs2 -= 4; g.font = nf2.replace("%", fs2); }
    g.fillStyle = P.ink; CEN(name, CX, ty + 290, 0);
    var u2 = g.createLinearGradient(CX - 800, 0, CX + 800, 0); u2.addColorStop(0, "rgba(0,0,0,0)"); u2.addColorStop(.5, P.accent); u2.addColorStop(1, "rgba(0,0,0,0)");
    g.strokeStyle = u2; g.lineWidth = 6; g.beginPath(); g.moveTo(CX - 800, ty + 345); g.lineTo(CX + 800, ty + 345); g.stroke();
    var bf2 = 45, by2 = ty + 440; g.font = "400 " + bf2 + "px " + F; var l2 = X.wrap(g, bodyTxt, 2200); if (l2.length === 2) l2 = X.balance(g, bodyTxt, 2200);
    if (l2.length > 3) { bf2 = 38; g.font = "400 " + bf2 + "px " + F; l2 = X.wrap(g, bodyTxt, 2200).slice(0, 4); }
    g.fillStyle = P.ink; g.globalAlpha = .92; l2.forEach(function (l, i) { CEN(l, CX, by2 + i * (bf2 + 25), 0); }); g.globalAlpha = 1;
    var ye = by2 + (l2.length ? (l2.length - 1) * (bf2 + 25) : -60);
    if (program) { g.font = "700 52px " + F; g.fillStyle = P.accent; var pf2 = 52; while (g.measureText(program).width > 2300 && pf2 > 30) { pf2 -= 2; g.font = "700 " + pf2 + "px " + F; } CEN(program, CX, ye + 95, 0); ye += 95; }
    if (hasChips) chips(g, P, s, CX, ye + 56, 2300, rtl, X_, "center");
    if (hasMet) metrics(g, P, s, CX - (s.metrics.length - 1) * 330 - 0, 1470, 660, rtl, X_, T1, CAP, true);
  }

  /* ===== footer (both layouts) ===== */
  var fy = 1700; g.strokeStyle = P.line; g.lineWidth = 2; g.beginPath(); g.moveTo(M, fy); g.lineTo(W - M, fy); g.stroke();
  var dateTxt = fmtDate(s.date, s.lang), idTxt = s.id || (opt.preview ? "VXC-" + new Date().getFullYear() + "-XXXXXXXX" : "");
  function infoCol(x, y0, label, value, color, ltr) {
    g.fillStyle = P.muted; g.font = "500 24px " + F; CAP(label, x, y0, 6);
    g.fillStyle = color || P.ink; g.font = "700 " + (ltr ? 38 : 42) + "px " + F; g.direction = ltr ? "ltr" : (X.isAr(value) ? "rtl" : dir); g.textAlign = AL; g.fillText(value, X_(x), y0 + 62); g.direction = dir;
  }
  function sigBlock(x, sg, i, w) {
    var im = img["sig" + i]; if (im) { var ih = 96, iw = ih * im.width / im.height; if (iw > w) { iw = w; ih = iw * im.height / im.width; } g.drawImage(im, rtl ? X_(x) - iw : x, fy + 128 - ih - 8, iw, ih); }
    g.strokeStyle = P.muted; g.lineWidth = 2; g.beginPath(); g.moveTo(X_(x), fy + 132); g.lineTo(X_(x + w), fy + 132); g.stroke();
    g.fillStyle = P.ink; g.font = "700 36px " + F; if (sg.name) { var f2 = 36; while (g.measureText(sg.name).width > w && f2 > 22) { f2 -= 2; g.font = "700 " + f2 + "px " + F; } g.direction = X.isAr(sg.name) ? "rtl" : dir; g.textAlign = AL; g.fillText(sg.name, X_(x), fy + 178); g.direction = dir; }
    g.fillStyle = P.muted; g.font = "400 27px " + F; if (sg.title) { g.direction = X.isAr(sg.title) ? "rtl" : dir; g.textAlign = AL; g.fillText(sg.title, X_(x), fy + 216); g.direction = dir; }
  }
  var extra = [];
  if (s.expires) extra.push(L.exp + ": " + fmtDate(s.expires, s.lang)); if (s.place) extra.push(s.place);
  if (modern) {
    infoCol(M, fy + 66, L.date, dateTxt);
    if (idTxt) infoCol(M + 620, fy + 66, L.id, idTxt, P.accent, true);
    var sx0 = M + 1250;
    if (s.sigs.length) s.sigs.forEach(function (sg, i) { sigBlock(sx0 + i * 560, sg, i, 480); });
    else { g.fillStyle = P.muted; g.font = "500 24px " + F; CAP(L.by, sx0, fy + 66, 6); g.fillStyle = P.ink; g.font = "700 40px " + F; g.direction = X.isAr(s.issuer) ? "rtl" : dir; g.textAlign = AL; g.fillText(s.issuer, X_(sx0), fy + 128); g.direction = dir; if (s.issuerSub) { g.fillStyle = P.muted; g.font = "400 27px " + F; T1(s.issuerSub, sx0, fy + 170); } }
    if (extra.length) { g.fillStyle = P.muted; g.font = "400 27px " + F; extra.forEach(function (t, i) { T1(t, M, fy + 164 + i * 40); }); }
  } else {
    infoCol(M, fy + 66, L.date, dateTxt); if (idTxt) infoCol(M, fy + 190, L.id, idTxt, P.accent, true);
    if (extra.length) { g.fillStyle = P.muted; g.font = "400 27px " + F; extra.forEach(function (t, i) { T1(t, M, fy + 300 + i * 36); }); }
    var bR = 110, mid = CX;
    if (hasBadge) { var bk = s.badge; g.save(); badge(g, P, bk, mid, fy + 150, bk === "radar" ? 150 : 135, s); g.restore(); }
    var off = hasBadge ? 560 : 330;
    s.sigs.forEach(function (sg, i) { var cxs = s.sigs.length === 1 ? mid - off : mid + (i ? off : -off); sigBlock((rtl ? cxs + 200 : cxs - 200), sg, i, 400); });
    if (!s.sigs.length && !hasBadge && s.issuer) { g.fillStyle = P.muted; g.font = "500 24px " + F; CEN(L.by, mid, fy + 66, 6); g.fillStyle = P.ink; g.font = "700 40px " + F; CEN(s.issuer, mid, fy + 128, 0); }
  }
  if (s.qr) {
    var qb = layout.qr, ok = (!opt.preview && s.id) ? X.drawQR(g, P, C.verifyUrl(s.id), qb) : false;
    if (!ok) {
      g.fillStyle = P.qrBg; g.globalAlpha = opt.preview ? .14 : 1; X.rr(g, qb.x, qb.y, qb.s, qb.s, 20); g.fill(); g.globalAlpha = 1;
      g.setLineDash([14, 12]); g.strokeStyle = P.muted; g.lineWidth = 3; X.rr(g, qb.x + 12, qb.y + 12, qb.s - 24, qb.s - 24, 14); g.stroke(); g.setLineDash([]);
      g.fillStyle = P.muted; g.font = "700 38px " + F; g.textAlign = "center"; g.direction = "ltr"; g.fillText("QR", qb.x + qb.s / 2, qb.y + qb.s / 2 + 13); g.direction = dir;
    }
    g.fillStyle = P.muted; g.font = "500 22px " + F; g.textAlign = "center";
    if (rtl) { g.textAlign = "left"; g.fillText(L.scan, qb.x, qb.y + qb.s + 40); } else X.spaced(g, L.scan, qb.x + qb.s, qb.y + qb.s + 40, 3, "right");
  }
  if (s.foot) { g.fillStyle = P.muted; g.globalAlpha = .85; g.font = "400 25px " + F; T1(sub(s.foot, s), M, H - 104); g.globalAlpha = 1; }
  if (opt.preview) {
    g.save(); g.translate(CX, 1040); g.rotate(-Math.PI / 11); g.textAlign = "center"; g.direction = dir; g.fillStyle = P.wm + ".08)";
    var wsz = 380; g.font = "700 " + wsz + "px " + F; while (g.measureText(L.prev).width > 2100 && wsz > 80) { wsz -= 10; g.font = "700 " + wsz + "px " + F; } g.fillText(L.prev, 0, wsz * .35); g.restore();
  }
  return layout;
}
function chips(g, P, s, x0, y0, maxW, rtl, X_, align) {
  var cols = [P.accent, P.warn, P.hot, P.ok], PH = 56, GAP = 14, rows = [], row = [], rw = 0;
  g.font = "500 28px " + F;
  s.chips.forEach(function (t, i) { var o = { t: t, w: g.measureText(t).width + 58, c: s.rainbow ? cols[i % 4] : P.accent }; if (rw + o.w + (row.length ? GAP : 0) > maxW && row.length) { rows.push(row); row = []; rw = 0; } row.push(o); rw += o.w + (row.length > 1 ? GAP : 0); });
  if (row.length) rows.push(row);
  rows.forEach(function (r, ri) {
    var tw = r.reduce(function (a, p) { return a + p.w; }, 0) + GAP * (r.length - 1), x = align === "center" ? x0 - tw / 2 : x0, yy = y0 + ri * (PH + 14);
    if (align === "center" && rtl) r = r.slice();
    r.forEach(function (p) {
      var rx = align === "center" ? x : (rtl ? W - x - p.w : x);
      g.fillStyle = p.c; g.globalAlpha = P.dark ? .12 : .09; X.rr(g, rx, yy, p.w, PH, PH / 2); g.fill(); g.globalAlpha = .85; g.strokeStyle = p.c; g.lineWidth = 2.5; X.rr(g, rx, yy, p.w, PH, PH / 2); g.stroke(); g.globalAlpha = 1;
      g.fillStyle = p.c; g.beginPath(); g.arc(rtl ? rx + p.w - 26 : rx + 26, yy + PH / 2, 6, 0, Math.PI * 2); g.fill();
      g.fillStyle = P.ink; g.textAlign = "center"; g.direction = X.isAr(p.t) ? "rtl" : "ltr"; g.fillText(p.t, rx + p.w / 2 + (rtl ? -12 : 12), yy + PH / 2 + 9.5); g.direction = rtl ? "rtl" : "ltr";
      x += p.w + GAP;
    });
  });
}
function metrics(g, P, s, x0, my, colw, rtl, X_, T1, CAP, center) {
  var AL = rtl ? "right" : "left";
  if (!center) { g.strokeStyle = P.line; g.lineWidth = 2; g.beginPath(); g.moveTo(X_(M), my); g.lineTo(X_(M + 1640), my); g.stroke(); }
  s.metrics.forEach(function (m, i) {
    var x = center ? x0 + i * colw : M + i * colw;
    if (i) { g.strokeStyle = P.line; g.lineWidth = 2; g.beginPath(); g.moveTo(X_(center ? x - colw / 2 : x - 44), my + (center ? 0 : 40)); g.lineTo(X_(center ? x - colw / 2 : x - 44), my + (center ? 160 : 206)); g.stroke(); }
    g.fillStyle = P.muted; g.font = "500 25px " + F;
    if (center) { g.textAlign = "center"; g.direction = X.isAr(m.k) ? "rtl" : "ltr"; if (X.isAr(m.k)) g.fillText(m.k || "", X_(x), my + 40); else X.spaced(g, String(m.k || "").toUpperCase(), X_(x), my + 40, 5, "center"); }
    else CAP(String(m.k || "").toUpperCase(), x, my + 78, 6);
    var fs = 76, v = String(m.v || ""); g.font = "700 " + fs + "px " + F; while (g.measureText(v).width > colw - 70 && fs > 36) { fs -= 4; g.font = "700 " + fs + "px " + F; }
    g.fillStyle = i === 0 ? P.accent : P.ink; g.direction = X.isAr(v) ? "rtl" : "ltr";
    if (center) { g.textAlign = "center"; g.fillText(v, X_(x), my + 122); } else { g.textAlign = AL; g.fillText(v, X_(x), my + 175); }
    g.direction = rtl ? "rtl" : "ltr";
  });
}

/* ---------- export ---------- */
function pdf(canvas, spec, opt) {
  var s = norm(spec), q = s.qr ? X.qrBox(s.lang === "ar") : null;
  return C.toBlob(canvas, "image/jpeg", 0.93).then(X.b2u8).then(function (jpg) {
    var url = (opt && opt.preview) || !s.id || !s.qr ? "" : C.verifyUrl(s.id);
    var bytes = X.pdfFromJpeg(jpg, canvas.width, canvas.height, { title: (s.title || "Certificate") + " - " + (s.name || ""), subject: (s.id || "") + " - " + (s.name || ""), keywords: "VYROXX, certificate, " + (s.id || ""), url: url }, { qr: q });
    return new Blob([bytes], { type: "application/pdf" });
  });
}
function loadImg(src) {
  return new Promise(function (res) { if (!src) return res(null); var i = new Image(); i.onload = function () { res(i); }; i.onerror = function () { res(null); }; i.src = src; });
}
root.VXCertGen = { draw: draw, pdf: pdf, loadImg: loadImg, norm: norm, fmtDate: fmtDate, DEF: DEF, STYLES: STYLES, LBL: LBL, sub: sub };
})(typeof window !== "undefined" ? window : globalThis);
