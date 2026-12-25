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
  en: { dur: "DURATION", plc: "PLACE", bt: "CERTIFICATE DETAILS", bi: "This certificate confirms the achievement of the holder named on the front. Its authenticity can be checked online with the QR code or the certificate number.", vo: "VERIFY ONLINE", sg: "AUTHORIZED SIGNATURES", ct: "CONTACT", date: "DATE OF ISSUE", id: "CERTIFICATE NO.", by: "ISSUED BY", exp: "VALID UNTIL", scan: "SCAN TO VERIFY", prev: "PREVIEW", loc: "en-GB" },
  ar: { dur: "المدة", plc: "المكان", bt: "تفاصيل الشهادة", bi: "تؤكد هذه الشهادة إنجاز صاحبها المذكور في الوجه الأمامي. ويمكن التحقق من صحتها عبر الإنترنت برمز QR أو برقم الشهادة.", vo: "تحقق عبر الإنترنت", sg: "التوقيعات المعتمدة", ct: "للتواصل", date: "تاريخ الإصدار", id: "رقم الشهادة", by: "صادرة عن", exp: "صالحة حتى", scan: "امسح للتحقق", prev: "معاينة", loc: "ar-u-nu-latn" },
  fr: { dur: "DURÉE", plc: "LIEU", bt: "DÉTAILS DU CERTIFICAT", bi: "Ce certificat atteste la réussite du titulaire nommé au recto. Son authenticité peut être vérifiée en ligne avec le QR code ou le numéro du certificat.", vo: "VÉRIFIER EN LIGNE", sg: "SIGNATURES AUTORISÉES", ct: "CONTACT", date: "DATE D’ÉMISSION", id: "N° DE CERTIFICAT", by: "DÉLIVRÉ PAR", exp: "VALIDE JUSQU’AU", scan: "SCANNER POUR VÉRIFIER", prev: "APERÇU", loc: "fr-FR" },
  es: { dur: "DURACIÓN", plc: "LUGAR", bt: "DETALLES DEL CERTIFICADO", bi: "Este certificado confirma el logro del titular indicado en el anverso. Su autenticidad puede comprobarse en línea con el código QR o el número del certificado.", vo: "VERIFICAR EN LÍNEA", sg: "FIRMAS AUTORIZADAS", ct: "CONTACTO", date: "FECHA DE EMISIÓN", id: "N.º DE CERTIFICADO", by: "EMITIDO POR", exp: "VÁLIDO HASTA", scan: "ESCANEA PARA VERIFICAR", prev: "VISTA PREVIA", loc: "es-ES" }
};
var DEF = { lang: "en", style: "dark", layout: "modern", badge: "radar", accent: "#3CC4C4", accent2: "#FF7A59", stars: 0, starsOf: 5, badgeLabel: "", title: "", certify: "", name: "", body: "", program: "", hours: "",
  chips: [], rainbow: false, metrics: [], issuer: "VYROXX IT", issuerSub: "", logo: "vyroxx", place: "", id: "", date: 0, expires: 0, sigs: [], qr: true, foot: "",
  back: { on: true, title: "", intro: "", items: [], notes: "", address: "", phone: "", email: "", site: "", terms: "", stamp: true, sigs: true } };

function fmtDate(ms, lang) {
  try { return new Date(ms).toLocaleDateString((LBL[lang] || LBL.en).loc, { day: "numeric", month: "long", year: "numeric" }); } catch (e) { return new Date(ms).toISOString().slice(0, 10); }
}
function norm(spec) {
  var s = Object.assign({}, DEF, spec || {});
  if (!LBL[s.lang]) s.lang = "en"; if (!STYLES[s.style]) s.style = "dark";
  s.chips = (s.chips || []).filter(Boolean).slice(0, 12); s.metrics = (s.metrics || []).filter(function (m) { return m && (m.k || m.v); }).slice(0, 3);
  s.sigs = (s.sigs || []).filter(function (x) { return x && (x.name || x.title || x.img); }).slice(0, 2);
  s.date = +s.date || Date.now(); s.expires = +s.expires || 0; s.stars = Math.max(0, Math.min(5, +s.stars || 0)); s.starsOf = Math.max(s.stars, Math.min(5, +s.starsOf || 5));
  s.back = Object.assign({}, DEF.back, (spec && spec.back) || {});
  s.back.items = (s.back.items || []).filter(function (i) { return i && (i.k || i.v); }).slice(0, 16);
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

/* ---------- shared pieces ---------- */
function paper(g, P, rtl) {
  var bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, P.bg[0]); bg.addColorStop(.55, P.bg[1]); bg.addColorStop(1, P.bg[2]); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  var gl = g.createRadialGradient(rtl ? W : 0, 0, 40, rtl ? W : 0, 0, 1700); gl.addColorStop(0, "rgba(" + P.rgb + "," + P.glow + ")"); gl.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gl; g.fillRect(0, 0, W, H);
  var tg = g.createLinearGradient(rtl ? W : 0, 0, rtl ? 0 : W, 0); tg.addColorStop(0, P.accent); tg.addColorStop(1, P.accent2); g.fillStyle = tg; g.fillRect(0, 0, W, 16);
  g.strokeStyle = "rgba(" + P.rgb + "," + (P.dark ? .30 : .35) + ")"; g.lineWidth = 2.5; X.rr(g, 58, 58, W - 116, H - 116, 44); g.stroke();
}
function ctxHelpers(g, rtl) {
  var X_ = function (x) { return rtl ? W - x : x; }, AL = rtl ? "right" : "left", dir = rtl ? "rtl" : "ltr";
  return {
    X_: X_, AL: AL, dir: dir,
    T1: function (t, x, y) { g.textAlign = AL; g.direction = X.isAr(t) ? "rtl" : "ltr"; g.fillText(t, X_(x), y); g.direction = dir; },
    CAP: function (t, x, y, sp) { g.textAlign = AL; g.direction = dir; if (rtl || X.isAr(t)) g.fillText(t, X_(x), y); else X.spaced(g, t, X_(x), y, sp, rtl ? "right" : "left"); },
    CEN: function (t, x, y, sp) { g.textAlign = "center"; g.direction = X.isAr(t) ? "rtl" : "ltr"; if (X.isAr(t) || !sp) g.fillText(t, x, y); else X.spaced(g, t, x, y, sp, "center"); g.direction = dir; }
  };
}
function tint(im, P, opt, key) {
  if (!im || !opt || !opt.tint || !opt.tint[key]) return im;
  try {
    var c = opt.mk ? opt.mk(im.width, im.height) : (function () { var e = document.createElement("canvas"); e.width = im.width; e.height = im.height; return e; })(), cg = c.getContext("2d");
    cg.drawImage(im, 0, 0); cg.globalCompositeOperation = "source-in"; cg.fillStyle = P.ink; cg.fillRect(0, 0, im.width, im.height); return c;
  } catch (e) { return im; }
}
/* issuer mark + name at the top of a page */
function header(g, P, s, H_, img, small) {
  var X_ = H_.X_, rtl = s.lang === "ar", w = 0, h = small ? 96 : 128, top = small ? 112 : 110;
  if (s.logo === "vyroxx") { X.logo(g, P, X_(M + h * .36), top, h); w = h * .72; }
  else if (s.logo === "custom" && img.logo) { var ir = img.logo.width / img.logo.height, ih = h, iw = ih * ir; if (iw > 330) { iw = 330; ih = iw / ir; } w = iw; g.drawImage(img.logo, rtl ? X_(M) - iw : M, top + (h - ih) / 2, iw, ih); }
  var x = M + (w ? w + 38 : 0), t = s.issuer || "";
  if (t) {
    g.font = "700 " + (small ? 44 : 54) + "px " + F; g.fillStyle = P.ink; g.direction = X.isAr(t) ? "rtl" : "ltr";
    if (t === "VYROXX IT") { g.textAlign = "left"; var a = g.measureText("VYROXX ").width, b = g.measureText("IT").width, sx = rtl ? X_(x) - a - b : x; g.fillText("VYROXX ", sx, small ? 158 : 168); g.fillStyle = P.accent; g.fillText("IT", sx + a, small ? 158 : 168); }
    else { g.textAlign = H_.AL; g.fillText(t, X_(x), small ? 158 : 168); }
    g.direction = H_.dir;
  }
  if (s.issuerSub && !small) { g.fillStyle = P.muted; g.font = "400 28px " + F; H_.T1(s.issuerSub, x, 218); }
  g.strokeStyle = P.line; g.lineWidth = 2; g.beginPath(); g.moveTo(M, 292); g.lineTo(W - M, 292); g.stroke();
}
/* ---------- chips ---------- */
function chipLayout(g, s, maxW, k) {
  var fs = Math.round((s.chips.length > 14 ? 25 : 28) * k), PH = Math.round(56 * k), GAP = Math.round(14 * k), pad = Math.round(58 * k), rows = [], row = [], rw = 0;
  g.font = "500 " + fs + "px " + F;
  s.chips.forEach(function (t, i) { var o = { t: t, w: g.measureText(t).width + pad, i: i }; if (rw + o.w + (row.length ? GAP : 0) > maxW && row.length) { rows.push(row); row = []; rw = 0; } row.push(o); rw += o.w + (row.length > 1 ? GAP : 0); });
  if (row.length) rows.push(row);
  return { rows: rows, PH: PH, GAP: GAP, GAPY: Math.round(14 * k), fs: fs, pad: pad };
}
function chips(g, P, s, x0, y0, rtl, align, CL) {
  var cols = [P.accent, P.warn, P.hot, P.ok];
  CL.rows.forEach(function (r, ri) {
    var tw = r.reduce(function (a, p) { return a + p.w; }, 0) + CL.GAP * (r.length - 1), x = align === "center" ? x0 - tw / 2 : x0, yy = y0 + ri * (CL.PH + CL.GAPY);
    r.forEach(function (p) {
      var c = s.rainbow ? cols[p.i % 4] : P.accent, rx = align === "center" ? x : (rtl ? W - x - p.w : x);
      g.fillStyle = c; g.globalAlpha = P.dark ? .12 : .09; X.rr(g, rx, yy, p.w, CL.PH, CL.PH / 2); g.fill(); g.globalAlpha = .85; g.strokeStyle = c; g.lineWidth = 2.5; X.rr(g, rx, yy, p.w, CL.PH, CL.PH / 2); g.stroke(); g.globalAlpha = 1;
      g.fillStyle = c; g.beginPath(); g.arc(rtl ? rx + p.w - CL.pad * .45 : rx + CL.pad * .45, yy + CL.PH / 2, 6, 0, Math.PI * 2); g.fill();
      g.font = "500 " + CL.fs + "px " + F; g.fillStyle = P.ink; g.textAlign = "center"; g.direction = X.isAr(p.t) ? "rtl" : "ltr"; g.fillText(p.t, rx + p.w / 2 + (rtl ? -CL.pad * .2 : CL.pad * .2), yy + CL.PH / 2 + CL.fs * .34); g.direction = rtl ? "rtl" : "ltr";
      x += p.w + CL.GAP;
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
/* vertical flow of body / programme / tags: shrinks to fit, then cuts, and reports what happened */
function flow(g, s, bodyTxt, program, colW, chipW, y0, bottom, warn) {
  var k, res;
  for (k = 1; k >= .5; k -= .07) {
    var bf = Math.round(45 * k), gap = Math.round(25 * k), pf = Math.round(52 * k);
    g.font = "400 " + bf + "px " + F; var lines = X.wrap(g, bodyTxt, colW); if (lines.length === 2) lines = X.balance(g, bodyTxt, colW);
    var y = y0 + (lines.length ? (lines.length - 1) * (bf + gap) : -30), py = 0;
    if (program) { var f2 = pf; g.font = "700 " + f2 + "px " + F; while (g.measureText(program).width > colW && f2 > 26) { f2 -= 2; g.font = "700 " + f2 + "px " + F; } pf = f2; py = y + Math.round(100 * k); y = py; }
    var ch = null, cy = 0, end = y + 20;
    if (s.chips.length) { ch = chipLayout(g, s, chipW, k); cy = y + Math.round(62 * k); end = cy + ch.rows.length * (ch.PH + ch.GAPY) - ch.GAPY; }
    res = { k: k, bf: bf, gap: gap, lines: lines, pf: pf, py: py, ch: ch, cy: cy, end: end };
    if (end <= bottom) { if (k < 1) warn.push("shrunk"); return res; }
  }
  var d = res.bf + res.gap, cut = false;
  while (res.end > bottom && res.lines.length > 2) { res.lines.pop(); res.py -= d; res.cy -= d; res.end -= d; cut = true; }
  if (cut) { var ll = res.lines[res.lines.length - 1]; res.lines[res.lines.length - 1] = ll.replace(/[\s.,;:،]+$/, "") + "…"; warn.push("cut:body"); }
  if (res.ch) while (res.end > bottom && res.ch.rows.length > 1) { res.ch.rows.pop(); res.end -= res.ch.PH + res.ch.GAPY; warn.push("cut:tags"); }
  return res;
}
function backQr(rtl) { var s = 300; return { x: rtl ? M + 260 : W - M - 820 + 260, y: 470, s: s }; }

/* ---------- painter: front ---------- */
/* opt: { preview:bool, images:{logo,sig0,sig1}, tint:{sig0:true}, mk:function(w,h) } -> returns {qr, warn:[...]} */
function draw(canvas, spec, opt) {
  opt = opt || {}; var s = norm(spec), P = palette(s), L = LBL[s.lang], rtl = s.lang === "ar", img = opt.images || {};
  canvas.width = W; canvas.height = H; var g = canvas.getContext("2d"), H_ = ctxHelpers(g, rtl), X_ = H_.X_, AL = H_.AL, dir = H_.dir, T1 = H_.T1, CAP = H_.CAP, CEN = H_.CEN;
  var modern = s.layout !== "center", hasBadge = s.badge !== "none", warn = [];
  var name = String(s.name || "").trim() || (opt.preview ? { en: "Recipient Name", ar: "اسم المستلم", fr: "Nom du destinataire", es: "Nombre del destinatario" }[s.lang] : "");
  var layout = { qr: s.qr ? X.qrBox(rtl) : null, warn: warn };
  g.textBaseline = "alphabetic"; paper(g, P, rtl);
  var hasChips = s.chips.length > 0, hasMet = s.metrics.length > 0;
  var bodyTxt = sub(s.body, s), certify = sub(s.certify, s), program = sub(s.program, s), title = sub(s.title, s);
  var colW = modern ? (hasBadge ? 1640 : 2500) : 2300;

  if (modern) {
    if (hasBadge) {
      var BX = X_(2390), BY = 960, BR = 480; badge(g, P, s.badge, BX, BY, BR, s);
      if (s.stars > 0) stars(g, P, BX, BY + BR + 90, s.stars, s.starsOf, 25);
      if (s.badgeLabel && s.badge !== "seal") { g.fillStyle = P.warn; g.font = "700 34px " + F; CEN(s.badgeLabel, BX, BY + BR + 168, X.isAr(s.badgeLabel) ? 0 : 10); }
    }
    header(g, P, s, H_, img, false);
    var sh = (hasMet ? 0 : 70) + (hasChips ? 0 : 40);
    if (title) { g.fillStyle = P.accent; g.fillRect(rtl ? W - M - 84 : M, 438 + sh, 84, 8); g.font = "700 40px " + F; g.fillStyle = P.accent; CAP(X.isAr(title) ? title : title.toUpperCase(), M + 112, 462 + sh, 9); }
    if (certify) { g.fillStyle = P.muted; g.font = "400 44px " + F; T1(certify, M, 572 + sh); }
    var nf = "700 %px " + F, fs = 156; g.font = nf.replace("%", fs); while (g.measureText(name).width > colW && fs > 60) { fs -= 4; g.font = nf.replace("%", fs); }
    g.fillStyle = P.ink; g.direction = X.isAr(name) ? "rtl" : "ltr"; g.textAlign = AL; g.fillText(name, X_(M), 770 + sh); g.direction = dir;
    var ul = g.createLinearGradient(X_(M), 0, X_(M + 1500), 0); ul.addColorStop(0, P.accent); ul.addColorStop(1, "rgba(0,0,0,0)");
    g.strokeStyle = ul; g.lineWidth = 6; g.beginPath(); g.moveTo(X_(M), 822 + sh); g.lineTo(X_(M + 1500), 822 + sh); g.stroke();
    var by = 918 + sh, fl = flow(g, s, bodyTxt, program, colW, colW + 60, by, hasMet ? 1318 : 1660, warn);
    g.font = "400 " + fl.bf + "px " + F; g.fillStyle = P.ink; g.globalAlpha = .92; fl.lines.forEach(function (l, i) { T1(l, M, by + i * (fl.bf + fl.gap)); }); g.globalAlpha = 1;
    if (program) { g.font = "700 " + fl.pf + "px " + F; g.fillStyle = P.accent; T1(program, M, fl.py); }
    if (fl.ch) chips(g, P, s, M, fl.cy, rtl, "left", fl.ch);
    if (hasMet) metrics(g, P, s, M, 1366, 560, rtl, X_, T1, CAP);
  } else {
    var mk = null;
    if (s.logo === "vyroxx") { X.logo(g, P, CX, 96, 132); }
    else if (s.logo === "custom" && img.logo) { var ir = img.logo.width / img.logo.height, ih = 132, iw = ih * ir; if (iw > 380) { iw = 380; ih = iw / ir; } g.drawImage(img.logo, CX - iw / 2, 96 + (132 - ih) / 2, iw, ih); }
    var iy = (s.logo === "none") ? 170 : 96 + 132 + 70;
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
    var by2 = ty + 440, fl2 = flow(g, s, bodyTxt, program, 2200, 2300, by2, hasMet ? 1425 : 1660, warn);
    g.font = "400 " + fl2.bf + "px " + F; g.fillStyle = P.ink; g.globalAlpha = .92; fl2.lines.forEach(function (l, i) { CEN(l, CX, by2 + i * (fl2.bf + fl2.gap), 0); }); g.globalAlpha = 1;
    if (program) { g.font = "700 " + fl2.pf + "px " + F; g.fillStyle = P.accent; CEN(program, CX, fl2.py, 0); }
    if (fl2.ch) chips(g, P, s, CX, fl2.cy, rtl, "center", fl2.ch);
    if (hasMet) metrics(g, P, s, CX - (s.metrics.length - 1) * 330, 1470, 660, rtl, X_, T1, CAP, true);
  }

  /* footer */
  var fy = 1700; g.strokeStyle = P.line; g.lineWidth = 2; g.beginPath(); g.moveTo(M, fy); g.lineTo(W - M, fy); g.stroke();
  var dateTxt = fmtDate(s.date, s.lang), idTxt = s.id || (opt.preview ? "VXC-" + new Date().getFullYear() + "-XXXXXXXX" : "");
  function infoCol(x, y0, label, value, color, ltr) {
    g.fillStyle = P.muted; g.font = "500 24px " + F; CAP(label, x, y0, 6);
    g.fillStyle = color || P.ink; g.font = "700 " + (ltr ? 38 : 42) + "px " + F; g.direction = ltr ? "ltr" : (X.isAr(value) ? "rtl" : dir); g.textAlign = AL; g.fillText(value, X_(x), y0 + 62); g.direction = dir;
  }
  function sigBlock(x, sg, i, w) {
    var im = tint(img["sig" + i], P, opt, "sig" + i);
    if (im) { var ih = 96, iw = ih * im.width / im.height; if (iw > w) { iw = w; ih = iw * im.height / im.width; } g.drawImage(im, rtl ? X_(x) - iw : x, fy + 128 - ih - 8, iw, ih); }
    g.strokeStyle = P.muted; g.lineWidth = 2; g.beginPath(); g.moveTo(X_(x), fy + 132); g.lineTo(X_(x + w), fy + 132); g.stroke();
    g.fillStyle = P.ink; g.font = "700 36px " + F; if (sg.name) { var f2 = 36; while (g.measureText(sg.name).width > w && f2 > 22) { f2 -= 2; g.font = "700 " + f2 + "px " + F; } g.direction = X.isAr(sg.name) ? "rtl" : dir; g.textAlign = AL; g.fillText(sg.name, X_(x), fy + 178); g.direction = dir; }
    g.fillStyle = P.muted; g.font = "400 27px " + F; if (sg.title) { g.direction = X.isAr(sg.title) ? "rtl" : dir; g.textAlign = AL; g.fillText(sg.title, X_(x), fy + 216); g.direction = dir; }
  }
  var extra = [];
  if (s.hours && !/\{hours\}/.test(s.body + s.title + s.program + s.foot)) extra.push(L.dur + ": " + s.hours);
  if (s.expires) extra.push(L.exp + ": " + fmtDate(s.expires, s.lang));
  if (s.place && !/\{place\}/.test(s.body + s.foot)) extra.push(L.plc + ": " + s.place);
  if (modern) {
    infoCol(M, fy + 66, L.date, dateTxt); if (idTxt) infoCol(M + 620, fy + 66, L.id, idTxt, P.accent, true);
    var sx0 = M + 1250;
    if (s.sigs.length) s.sigs.forEach(function (sg, i) { sigBlock(sx0 + i * 560, sg, i, 480); });
    else { g.fillStyle = P.muted; g.font = "500 24px " + F; CAP(L.by, sx0, fy + 66, 6); g.fillStyle = P.ink; g.font = "700 40px " + F; g.direction = X.isAr(s.issuer) ? "rtl" : dir; g.textAlign = AL; g.fillText(s.issuer, X_(sx0), fy + 128); g.direction = dir; if (s.issuerSub) { g.fillStyle = P.muted; g.font = "400 27px " + F; T1(s.issuerSub, sx0, fy + 170); } }
    g.fillStyle = P.muted; g.font = "400 27px " + F; extra.slice(0, 3).forEach(function (t, i) { T1(t, M, fy + 176 + i * 36); });
  } else {
    infoCol(M, fy + 66, L.date, dateTxt); if (idTxt) infoCol(M, fy + 190, L.id, idTxt, P.accent, true);
    g.fillStyle = P.muted; g.font = "400 27px " + F; extra.slice(0, 3).forEach(function (t, i) { T1(t, M, fy + 292 + i * 36); });
    var mid = CX;
    if (hasBadge) { var bk = s.badge; badge(g, P, bk, mid, fy + 150, bk === "radar" ? 150 : 135, s); }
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

/* ---------- painter: back side ---------- */
function drawBack(canvas, spec, opt) {
  opt = opt || {}; var s = norm(spec), P = palette(s), L = LBL[s.lang], B = s.back, rtl = s.lang === "ar", img = opt.images || {}, warn = [];
  canvas.width = W; canvas.height = H; var g = canvas.getContext("2d"), H_ = ctxHelpers(g, rtl), X_ = H_.X_, AL = H_.AL, dir = H_.dir, T1 = H_.T1, CAP = H_.CAP;
  g.textBaseline = "alphabetic"; paper(g, P, rtl); header(g, P, s, H_, img, true);
  var layout = { qr: s.qr ? backQr(rtl) : null, warn: warn }, colW = 1650;
  /* title */
  g.fillStyle = P.accent; g.fillRect(rtl ? W - M - 84 : M, 372, 84, 8); g.font = "700 40px " + F; g.fillStyle = P.accent; CAP(X.isAr(B.title || L.bt) ? (B.title || L.bt) : (B.title || L.bt).toUpperCase(), M + 112, 396, 9);
  /* intro */
  var intro = sub(B.intro || L.bi, s), y = 478; g.font = "400 40px " + F; g.fillStyle = P.ink; g.globalAlpha = .92;
  var il = X.wrap(g, intro, colW); if (il.length > 5) { il = il.slice(0, 5); il[4] = il[4].replace(/[\s.,;:،]+$/, "") + "…"; warn.push("cut:intro"); }
  il.forEach(function (l, i) { T1(l, M, y + i * 58); }); g.globalAlpha = 1; y += il.length * 58 + 28;
  /* items: check list in 1 or 2 columns */
  var items = B.items, bottomItems = B.notes ? 1380 : 1590;
  if (items.length) {
    var cols = items.length > 7 ? 2 : 1, cw = cols === 2 ? 800 : colW, rowH = items.length > 12 ? 62 : 74, per = Math.ceil(items.length / cols);
    if (y + per * rowH > bottomItems) { rowH = Math.max(44, Math.floor((bottomItems - y) / per)); warn.push("shrunk"); }
    items.forEach(function (it, i) {
      var c = Math.floor(i / per), r = i % per, x = M + c * (cw + 50), yy = y + r * rowH, cx = X_(x + 17);
      g.fillStyle = P.accent; g.globalAlpha = .16; g.beginPath(); g.arc(cx, yy - 10, 17, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
      g.strokeStyle = P.accent; g.lineWidth = 4; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(cx - 7 * (rtl ? -1 : 1), yy - 9); g.lineTo(cx - 2 * (rtl ? -1 : 1), yy - 3); g.lineTo(cx + 8 * (rtl ? -1 : 1), yy - 18); g.stroke();
      var fs = Math.round(rowH > 66 ? 36 : 32); g.font = "700 " + (fs - 4) + "px " + F; var vw = it.v ? Math.min(cw * .4, g.measureText(it.v).width + 24) : 0; g.font = "500 " + fs + "px " + F; var lab = it.k, mw = cw - 60 - vw - 14;
      while (g.measureText(lab).width > mw && lab.length > 4) lab = lab.slice(0, -2);
      if (lab !== it.k) lab = lab.replace(/\s+$/, "") + "…";
      g.fillStyle = P.ink; g.textAlign = AL; g.direction = X.isAr(lab) ? "rtl" : dir; g.fillText(lab, X_(x + 56), yy); g.direction = dir;
      if (it.v) { g.fillStyle = P.muted; g.font = "700 " + (fs - 4) + "px " + F; g.textAlign = rtl ? "left" : "right"; g.direction = X.isAr(it.v) ? "rtl" : "ltr"; g.fillText(it.v, X_(x + cw - 4) , yy); g.direction = dir; }
      g.strokeStyle = P.line; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X_(x + 56), yy + 18); g.lineTo(X_(x + cw), yy + 18); g.stroke();
    });
    y += per * rowH + 24;
  }
  /* notes */
  if (B.notes) {
    var nt = sub(B.notes, s); g.font = "400 34px " + F; var nl = X.wrap(g, nt, colW - 70), maxL = Math.max(1, Math.floor((1590 - y - 70) / 48));
    if (nl.length > maxL) { nl = nl.slice(0, maxL); nl[maxL - 1] = nl[maxL - 1].replace(/[\s.,;:،]+$/, "") + "…"; warn.push("cut:notes"); }
    var ph = nl.length * 48 + 44; g.fillStyle = P.accent; g.globalAlpha = P.dark ? .08 : .07; X.rr(g, rtl ? W - M - colW : M, y, colW, ph, 22); g.fill(); g.globalAlpha = 1;
    g.fillStyle = P.accent; g.fillRect(rtl ? W - M - colW : M, y + 14, 6, ph - 28);
    g.fillStyle = P.ink; nl.forEach(function (l, i) { T1(l, M + 40, y + 58 + i * 48); });
  }
  /* verification card */
  var cx0 = rtl ? M : W - M - 820, cardY = 340, cardH = 1270; g.fillStyle = P.accent; g.globalAlpha = P.dark ? .07 : .06; X.rr(g, cx0, cardY, 820, cardH, 30); g.fill(); g.globalAlpha = 1;
  g.strokeStyle = "rgba(" + P.rgb + ",.35)"; g.lineWidth = 2.5; X.rr(g, cx0, cardY, 820, cardH, 30); g.stroke();
  var cc = cx0 + 410; g.fillStyle = P.accent; g.font = "700 28px " + F; g.textAlign = "center"; g.direction = X.isAr(L.vo) ? "rtl" : "ltr"; if (X.isAr(L.vo)) g.fillText(L.vo, cc, 420); else X.spaced(g, L.vo, cc, 420, 7, "center"); g.direction = dir;
  if (s.qr) {
    var qb = layout.qr, ok = (!opt.preview && s.id) ? X.drawQR(g, P, C.verifyUrl(s.id), qb) : false;
    if (!ok) { g.fillStyle = P.qrBg; g.globalAlpha = opt.preview ? .14 : 1; X.rr(g, qb.x, qb.y, qb.s, qb.s, 20); g.fill(); g.globalAlpha = 1; g.setLineDash([14, 12]); g.strokeStyle = P.muted; g.lineWidth = 3; X.rr(g, qb.x + 12, qb.y + 12, qb.s - 24, qb.s - 24, 14); g.stroke(); g.setLineDash([]); g.fillStyle = P.muted; g.font = "700 38px " + F; g.textAlign = "center"; g.direction = "ltr"; g.fillText("QR", qb.x + qb.s / 2, qb.y + qb.s / 2 + 13); g.direction = dir; }
    g.fillStyle = P.muted; g.font = "500 22px " + F; g.textAlign = "center"; g.direction = X.isAr(L.scan) ? "rtl" : "ltr"; if (X.isAr(L.scan)) g.fillText(L.scan, cc, qb.y + qb.s + 44); else X.spaced(g, L.scan, cc, qb.y + qb.s + 44, 4, "center"); g.direction = dir;
  }
  var iy = 905, idTxt = s.id || (opt.preview ? "VXC-" + new Date().getFullYear() + "-XXXXXXXX" : "");
  function cardRow(label, value, color, ltr, yy) {
    g.fillStyle = P.muted; g.font = "500 22px " + F; g.textAlign = "center"; g.direction = X.isAr(label) ? "rtl" : "ltr"; if (X.isAr(label)) g.fillText(label, cc, yy); else X.spaced(g, label, cc, yy, 5, "center");
    g.fillStyle = color || P.ink; g.font = "700 " + (ltr ? 36 : 38) + "px " + F; g.direction = ltr ? "ltr" : (X.isAr(value) ? "rtl" : "ltr"); g.fillText(value, cc, yy + 50); g.direction = dir;
  }
  if (idTxt) { cardRow(L.id, idTxt, P.accent, true, iy); iy += 130; }
  cardRow(L.date, fmtDate(s.date, s.lang), null, false, iy); iy += 130;
  if (s.expires) { cardRow(L.exp, fmtDate(s.expires, s.lang), null, false, iy); iy += 130; }
  g.fillStyle = P.muted; g.font = "400 24px " + F; g.textAlign = "center"; g.direction = "ltr"; g.fillText("vyroxxit.github.io/certificate.html", cc, Math.min(iy + 16, 1262)); g.direction = dir;
  if (B.stamp) { var sr = 118, sy = cardY + cardH - sr - 70; seal(g, P, cc, sy, sr, s.issuer); }
  /* footer: signatures + contact + terms */
  var fy = 1700; g.strokeStyle = P.line; g.lineWidth = 2; g.beginPath(); g.moveTo(M, fy); g.lineTo(W - M, fy); g.stroke();
  function sigBlock(x, sg, i, w) {
    var im = tint(img["sig" + i], P, opt, "sig" + i);
    if (im) { var ih = 96, iw = ih * im.width / im.height; if (iw > w) { iw = w; ih = iw * im.height / im.width; } g.drawImage(im, rtl ? X_(x) - iw : x, fy + 128 - ih - 8, iw, ih); }
    g.strokeStyle = P.muted; g.lineWidth = 2; g.beginPath(); g.moveTo(X_(x), fy + 132); g.lineTo(X_(x + w), fy + 132); g.stroke();
    g.fillStyle = P.ink; g.font = "700 34px " + F; if (sg.name) { var f2 = 34; while (g.measureText(sg.name).width > w && f2 > 22) { f2 -= 2; g.font = "700 " + f2 + "px " + F; } g.direction = X.isAr(sg.name) ? "rtl" : dir; g.textAlign = AL; g.fillText(sg.name, X_(x), fy + 176); g.direction = dir; }
    g.fillStyle = P.muted; g.font = "400 26px " + F; if (sg.title) { g.direction = X.isAr(sg.title) ? "rtl" : dir; g.textAlign = AL; g.fillText(sg.title, X_(x), fy + 212); g.direction = dir; }
  }
  var sgs = B.sigs ? s.sigs : [];
  if (sgs.length) { g.fillStyle = P.muted; g.font = "500 22px " + F; CAP(L.sg, M, fy - 26, 5); sgs.forEach(function (sg, i) { sigBlock(M + i * 540, sg, i, 460); }); }
  var cl = [B.address, B.phone, B.email, B.site].filter(Boolean);
  if (cl.length) { g.fillStyle = P.muted; g.font = "500 22px " + F; CAP(L.ct, M + 1180, fy - 26, 5); g.fillStyle = P.ink; g.font = "400 30px " + F; cl.slice(0, 4).forEach(function (t, i) { g.direction = X.isAr(t) ? "rtl" : "ltr"; T1(t, M + 1180, fy + 100 + i * 42); }); g.direction = dir; }
  var terms = sub(B.terms || "", s);
  if (terms) { g.fillStyle = P.muted; g.globalAlpha = .9; g.font = "400 24px " + F; var tl = X.wrap(g, terms, 2420).slice(0, 2); tl.forEach(function (l, i) { T1(l, M, H - 112 + i * 32); }); g.globalAlpha = 1; }
  if (opt.preview) {
    g.save(); g.translate(CX, 1040); g.rotate(-Math.PI / 11); g.textAlign = "center"; g.direction = dir; g.fillStyle = P.wm + ".07)";
    var wsz = 380; g.font = "700 " + wsz + "px " + F; while (g.measureText(L.prev).width > 2100 && wsz > 80) { wsz -= 10; g.font = "700 " + wsz + "px " + F; } g.fillText(L.prev, 0, wsz * .35); g.restore();
  }
  return layout;
}

/* ---------- export: 1 or 2 pages (front, back) ---------- */
function enc(t) { var a = new Uint8Array(t.length); for (var i = 0; i < t.length; i++) a[i] = t.charCodeAt(i) & 255; return a; }
function ascii(t) { return String(t).replace(/[^\x20-\x7E]/g, "?").replace(/[\\()]/g, "\\$&"); }
function u16(t) { var h = "FEFF"; for (var i = 0; i < t.length; i++) h += ("0000" + t.charCodeAt(i).toString(16)).slice(-4); return "<" + h.toUpperCase() + ">"; }
function buildPdf(pages, meta) {
  var PW = 841.89, PH = 595.28, parts = [], offs = [], len = 0, N = pages.length;
  function push(b) { if (typeof b === "string") b = enc(b); parts.push(b); len += b.length; }
  function obj(n, body) { offs[n] = len; push(n + " 0 obj\n"); push(body); push("\nendobj\n"); }
  var annotIds = [], nextAnnot = 3 + N * 3 + 1;
  push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  obj(1, "<< /Type /Catalog /Pages 2 0 R /Lang (en) /ViewerPreferences << /DisplayDocTitle true /FitWindow true >> >>");
  var kids = []; for (var i = 0; i < N; i++) kids.push((3 + i * 3) + " 0 R");
  obj(2, "<< /Type /Pages /Kids [" + kids.join(" ") + "] /Count " + N + " >>");
  var annObjs = [];
  pages.forEach(function (p, i) {
    var pid = 3 + i * 3, iid = pid + 1, cid = pid + 2, an = "";
    if (p.link) { var aid = nextAnnot++; annObjs.push([aid, p.link]); an = " /Annots [" + aid + " 0 R]"; }
    obj(pid, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + PW + " " + PH + "] /Resources << /XObject << /Im0 " + iid + " 0 R >> /ProcSet [/PDF /ImageC] >> /Contents " + cid + " 0 R" + an + " >>");
    offs[iid] = len; push(iid + " 0 obj\n<< /Type /XObject /Subtype /Image /Width " + p.w + " /Height " + p.h + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + p.jpg.length + " >>\nstream\n"); push(p.jpg); push("\nendstream\nendobj\n");
    var cs = "q " + PW + " 0 0 " + PH + " 0 0 cm /Im0 Do Q"; obj(cid, "<< /Length " + cs.length + " >>\nstream\n" + cs + "\nendstream");
  });
  var infoId = 3 + N * 3;
  obj(infoId, "<< /Title " + u16(meta.title || "Certificate") + " /Author (VYROXX IT SERVICES) /Subject " + u16(meta.subject || "") + " /Creator (VYROXX Certificate Studio) /Producer (vx-cert-gen.js) /Keywords (" + ascii(meta.keywords || "VYROXX, certificate") + ") >>");
  annObjs.forEach(function (a) {
    var q = a[1].box, x1 = q.x / W * PW, x2 = (q.x + q.s) / W * PW, y1 = (H - q.y - q.s) / H * PH, y2 = (H - q.y) / H * PH;
    obj(a[0], "<< /Type /Annot /Subtype /Link /Rect [" + [x1, y1, x2, y2].map(function (v) { return v.toFixed(2); }).join(" ") + "] /Border [0 0 0] /A << /S /URI /URI (" + ascii(a[1].url) + ") >> >>");
  });
  var total = nextAnnot, xr = len; push("xref\n0 " + total + "\n0000000000 65535 f \n");
  for (var k = 1; k < total; k++) push(("0000000000" + offs[k]).slice(-10) + " 00000 n \n");
  push("trailer\n<< /Size " + total + " /Root 1 0 R /Info " + infoId + " 0 R >>\nstartxref\n" + xr + "\n%%EOF");
  var out = new Uint8Array(len), p = 0; parts.forEach(function (b) { out.set(b, p); p += b.length; }); return out;
}
/* front [, back] canvases -> PDF blob. The QR on each page links to the verification page. */
function pdf(front, back, spec, opt) {
  var s = norm(spec), rtl = s.lang === "ar", url = (opt && opt.preview) || !s.id || !s.qr ? "" : C.verifyUrl(s.id), cvs = [front].concat(back ? [back] : []);
  return Promise.all(cvs.map(function (c) { return C.toBlob(c, "image/jpeg", 0.93).then(X.b2u8); })).then(function (jp) {
    var pages = jp.map(function (j, i) { var link = (url && s.qr) ? { url: url, box: i === 0 ? X.qrBox(rtl) : backQr(rtl) } : null; return { jpg: j, w: cvs[i].width, h: cvs[i].height, link: link }; });
    var bytes = buildPdf(pages, { title: (s.title || "Certificate") + " - " + (s.name || ""), subject: (s.id || "") + " - " + (s.name || ""), keywords: "VYROXX, certificate, " + (s.id || "") });
    return new Blob([bytes], { type: "application/pdf" });
  });
}
function loadImg(src) {
  return new Promise(function (res) { if (!src) return res(null); var i = new Image(); i.onload = function () { res(i); }; i.onerror = function () { res(null); }; i.src = src; });
}
root.VXCertGen = { draw: draw, drawBack: drawBack, pdf: pdf, loadImg: loadImg, norm: norm, fmtDate: fmtDate, DEF: DEF, STYLES: STYLES, LBL: LBL, sub: sub };
})(typeof window !== "undefined" ? window : globalThis);
