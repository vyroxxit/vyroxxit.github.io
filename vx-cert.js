/* VYROXX IT - Cyber Range certificate engine.
   One shared file used by certificate.html (request / collect / verify) and by the staff panel (preview).
   - draw(canvas, data, opt)   paints the certificate (3000 x 2121 px = A4 landscape) in 4 languages, dark or light style
   - toBlob(canvas, type, q)   PNG / JPEG
   - pdf(canvas, data, opt)    single-page A4 landscape PDF (the canvas as a JPEG) with a clickable verify link
   - newCode() / newCertId()   crypto-random private tracking code (VXC-XXXXX-XXXXX) and public certificate number
   Everything runs in the browser. No certificate data is sent anywhere by this file. */
(function (root) {
"use strict";

var W = 3000, H = 2121, CX = W / 2;
var SITE = "https://vyroxxit.github.io";
var B32 = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

/* ---------- labs (short skill names shown on the certificate) ---------- */
var LABS = {
  sqli:   { cat: "web",       pts: 50,  n: { en: "SQL Injection",  ar: "حقن SQL",           fr: "Injection SQL",   es: "Inyección SQL" } },
  xss:    { cat: "web",       pts: 100, n: { en: "XSS",            ar: "XSS",               fr: "XSS",             es: "XSS" } },
  idor:   { cat: "web",       pts: 50,  n: { en: "IDOR",           ar: "IDOR",              fr: "IDOR",            es: "IDOR" } },
  jwt:    { cat: "web",       pts: 100, n: { en: "JWT",            ar: "JWT",               fr: "JWT",             es: "JWT" } },
  recon:  { cat: "web",       pts: 50,  n: { en: "Recon",          ar: "الاستطلاع",         fr: "Reconnaissance",  es: "Reconocimiento" } },
  crypto: { cat: "crypto",    pts: 50,  n: { en: "Encoding & Crypto", ar: "الترميز والتشفير", fr: "Encodage",        es: "Codificación" } },
  soc:    { cat: "forensics", pts: 100, n: { en: "Log Analysis",   ar: "تحليل السجلات",     fr: "Analyse de logs", es: "Análisis de logs" } },
  shell:  { cat: "linux",     pts: 100, n: { en: "Linux Shell",    ar: "طرفية لينكس",       fr: "Shell Linux",     es: "Terminal Linux" } }
};
var LAB_ORDER = ["sqli", "xss", "idor", "jwt", "recon", "crypto", "soc", "shell"];
var MAXPTS = 600;

var TXT = {
  en: { brand: "VYROXX CYBER RANGE", sub: "HANDS-ON SECURITY TRAINING", t1: "CERTIFICATE", t2: "OF COMPLETION", certify: "This is to certify that",
        body: "has successfully completed the hands-on offensive & defensive cybersecurity training program, solving {n} of {t} simulated labs.",
        skills: "SKILLS DEMONSTRATED", rank: "RANK", points: "POINTS", labs: "LABS SOLVED", date: "DATE OF ISSUE", id: "CERTIFICATE NO.", scan: "SCAN TO VERIFY",
        foot: "Training certificate issued by VYROXX IT  ·  Not an accredited certification", prev: "PREVIEW", prev2: "NOT YET ISSUED",
        ranks: ["Rookie", "Analyst", "Operator", "Elite"], loc: "en-GB" },
  ar: { brand: "VYROXX CYBER RANGE", sub: "تدريب عملي على الأمن السيبراني", t1: "شهادة", t2: "إتمام تدريب", certify: "تشهد هذه الوثيقة بأن",
        body: "قد أتمّ بنجاح برنامج التدريب العملي في الأمن السيبراني (الهجوم والدفاع)، بحلّ {n} من أصل {t} مختبرات محاكاة.",
        skills: "المهارات المُثبتة", rank: "الرتبة", points: "النقاط", labs: "المختبرات المنجزة", date: "تاريخ الإصدار", id: "رقم الشهادة", scan: "امسح للتحقق",
        foot: "شهادة تدريب صادرة عن VYROXX IT  ·  وليست اعتمادًا رسميًا", prev: "معاينة", prev2: "لم تُصدَر بعد",
        ranks: ["مبتدئ", "محلل", "مشغّل", "نخبة"], loc: "ar-u-nu-latn" },
  fr: { brand: "VYROXX CYBER RANGE", sub: "FORMATION PRATIQUE EN SÉCURITÉ", t1: "CERTIFICAT", t2: "DE RÉUSSITE", certify: "Il est certifié que",
        body: "a terminé avec succès le programme pratique de cybersécurité offensive et défensive, en résolvant {n} labs de simulation sur {t}.",
        skills: "COMPÉTENCES DÉMONTRÉES", rank: "RANG", points: "POINTS", labs: "LABS RÉSOLUS", date: "DATE D’ÉMISSION", id: "N° DE CERTIFICAT", scan: "SCANNER POUR VÉRIFIER",
        foot: "Certificat de formation délivré par VYROXX IT  ·  Pas une certification accréditée", prev: "APERÇU", prev2: "NON ENCORE ÉMIS",
        ranks: ["Recrue", "Analyste", "Opérateur", "Élite"], loc: "fr-FR" },
  es: { brand: "VYROXX CYBER RANGE", sub: "ENTRENAMIENTO PRÁCTICO DE SEGURIDAD", t1: "CERTIFICADO", t2: "DE FINALIZACIÓN", certify: "Se certifica que",
        body: "ha completado con éxito el programa práctico de ciberseguridad ofensiva y defensiva, resolviendo {n} de {t} laboratorios simulados.",
        skills: "HABILIDADES DEMOSTRADAS", rank: "RANGO", points: "PUNTOS", labs: "LABS RESUELTOS", date: "FECHA DE EMISIÓN", id: "N.º DE CERTIFICADO", scan: "ESCANEA PARA VERIFICAR",
        foot: "Certificado de formación emitido por VYROXX IT  ·  No es una certificación acreditada", prev: "VISTA PREVIA", prev2: "AÚN NO EMITIDO",
        ranks: ["Novato", "Analista", "Operador", "Élite"], loc: "es-ES" }
};

/* ---------- palettes ---------- */
var PAL = {
  dark: {
    bg0: "#050E14", bg1: "#0D2430", bg2: "#071820", glowT: "rgba(60,196,196,.20)", glowB: "rgba(214,175,92,.10)",
    gold: ["#FBEBB5", "#D8B15E", "#9C7A2F"], teal: "#3CC4C4", ink: "#EEF5F5", name: ["#FFFFFF", "#F3E2A9"], muted: "#93AEB3",
    ring: "rgba(60,196,196,", rosette: "rgba(216,177,94,", panel: "rgba(255,255,255,.035)", panelLine: "rgba(216,177,94,.45)",
    shield: "#142228", shieldLine: "#E6EFEF", hot: "#FF7A59", qrBg: "#F2F7F7", qrFg: "#06141B",
    cat: { web: "#3CC4C4", crypto: "#FFC24B", forensics: "#FF7A59", linux: "#3DDC97" }, pillBg: .12, wm: "rgba(255,255,255,"
  },
  light: {
    bg0: "#FFFEFB", bg1: "#F4EDD9", bg2: "#FBF7EC", glowT: "rgba(15,139,141,.10)", glowB: "rgba(165,127,44,.10)",
    gold: ["#D2AE58", "#A57F2C", "#7A5A17"], teal: "#0F8B8D", ink: "#12263A", name: ["#12263A", "#12263A"], muted: "#52667A",
    ring: "rgba(15,139,141,", rosette: "rgba(165,127,44,", panel: "rgba(18,38,58,.03)", panelLine: "rgba(165,127,44,.6)",
    shield: "#FFFFFF", shieldLine: "#12263A", hot: "#D9482B", qrBg: "#FFFFFF", qrFg: "#0B1B28",
    cat: { web: "#0F8B8D", crypto: "#B7791F", forensics: "#D9482B", linux: "#1C9B63" }, pillBg: .09, wm: "rgba(18,38,58,"
  }
};

var F = {
  title: '"Cinzel","Cormorant Garamond",Georgia,"Times New Roman",serif',
  serif: '"Cormorant Garamond",Georgia,"Times New Roman",serif',
  arSerif: '"Amiri","IBM Plex Sans Arabic","Traditional Arabic","Times New Roman",serif',
  sans: '"IBM Plex Sans Arabic","Segoe UI",Tahoma,Arial,sans-serif'
};

/* ---------- small helpers ---------- */
function isAr(s) { return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(s || ""); }
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
function rnd(n) {
  var a = new Uint8Array(n), c = root.crypto || root.msCrypto;
  if (c && c.getRandomValues) c.getRandomValues(a); else for (var i = 0; i < n; i++) a[i] = Math.floor(Math.random() * 256);
  var o = ""; for (var j = 0; j < n; j++) o += B32.charAt(a[j] & 31); return o;
}
function newCode() { return "VXC-" + rnd(5) + "-" + rnd(5); }
function newCertId(year) { return "VXC-" + (year || new Date().getFullYear()) + "-" + rnd(8); }
var CODE_RE = /^VXC-[0-9A-HJKMNP-TV-Z]{5}-[0-9A-HJKMNP-TV-Z]{5}$/;
var CID_RE = /^VXC-[0-9]{4}-[0-9A-HJKMNP-TV-Z]{8}$/;
/* tolerant cleaner: "vxc 4k9z2 m7q1x" -> "VXC-4K9Z2-M7Q1X"; maps the confusing letters O,I,L,U */
function cleanCode(s) {
  s = String(s || "").toUpperCase().replace(/[^0-9A-Z]/g, "");
  if (s.indexOf("VXC") === 0) s = s.slice(3);
  s = s.replace(/O/g, "0").replace(/[IL]/g, "1");
  if (s.length === 10) return "VXC-" + s.slice(0, 5) + "-" + s.slice(5);
  return null;
}
function cleanCertId(s) {
  s = String(s || "").toUpperCase().replace(/[^0-9A-Z]/g, "");
  if (s.indexOf("VXC") === 0) s = s.slice(3);
  s = s.replace(/(\d{4})(.*)/, function (m, y, r) { return y + r.replace(/O/g, "0").replace(/[IL]/g, "1"); });
  if (s.length === 12) return "VXC-" + s.slice(0, 4) + "-" + s.slice(4);
  return null;
}
function initials(name) {
  return String(name || "").trim().split(/\s+/).filter(Boolean).map(function (w) { return w.charAt(0).toUpperCase() + "."; }).join(" ");
}
function verifyUrl(certId) { return SITE + "/certificate.html?verify=" + encodeURIComponent(certId); }
function fmtDate(ms, lang) {
  var d = new Date(ms || Date.now()), loc = (TXT[lang] || TXT.en).loc;
  try { return d.toLocaleDateString(loc, { day: "numeric", month: "long", year: "numeric" }); }
  catch (e) { return d.toISOString().slice(0, 10); }
}
function rankOf(points) {
  var p = +points || 0;
  return p >= Math.floor(MAXPTS * .9) ? 3 : (p >= Math.floor(MAXPTS * .58) ? 2 : (p >= Math.floor(MAXPTS * .25) ? 1 : 0));
}
function pointsOf(ids) { var s = 0; (ids || []).forEach(function (i) { if (LABS[i]) s += LABS[i].pts; }); return s; }

/* fonts: in the browser wait until the web fonts are ready, otherwise the canvas would use fallbacks */
var fontsP = null;
function fonts() {
  if (fontsP) return fontsP;
  var d = root.document;
  if (!d || !d.fonts || !d.fonts.load) return (fontsP = Promise.resolve());
  var list = ['700 100px "Cinzel"', '500 100px "Cinzel"', 'italic 700 100px "Cormorant Garamond"', 'italic 500 100px "Cormorant Garamond"', '500 100px "Cormorant Garamond"',
              '700 100px "Amiri"', '400 100px "Amiri"', '500 60px "IBM Plex Sans Arabic"', '700 60px "IBM Plex Sans Arabic"'];
  var t = new Promise(function (r) { setTimeout(r, 5000); });
  fontsP = Promise.race([Promise.all(list.map(function (f) { return d.fonts.load(f, "AaÉé عربي").catch(function () {}); })), t]).then(function () {});
  return fontsP;
}

/* ---------- drawing primitives ---------- */
function goldGrad(g, P, x0, y0, x1, y1) {
  var gr = g.createLinearGradient(x0, y0, x1, y1);
  gr.addColorStop(0, P.gold[0]); gr.addColorStop(.5, P.gold[1]); gr.addColorStop(1, P.gold[2]);
  return gr;
}
function rr(g, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
function diamond(g, x, y, r) { g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.closePath(); }
function star(g, x, y, R, r) {
  g.beginPath();
  for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r : R; g[i ? "lineTo" : "moveTo"](x + Math.cos(a) * rad, y + Math.sin(a) * rad); }
  g.closePath();
}
/* letter-spaced Latin text, centred on cx */
function spaced(g, text, cx, y, sp) {
  var chars = Array.from(text), ws = chars.map(function (c) { return g.measureText(c).width; }), tot = 0;
  ws.forEach(function (w) { tot += w; }); tot += sp * (chars.length - 1);
  var x = cx - tot / 2, al = g.textAlign; g.textAlign = "left";
  chars.forEach(function (c, i) { g.fillText(c, x, y); x += ws[i] + sp; });
  g.textAlign = al;
}
function wrap(g, text, maxW) {
  var words = String(text).split(/\s+/), lines = [], cur = "";
  words.forEach(function (w) {
    var t = cur ? cur + " " + w : w;
    if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
  });
  if (cur) lines.push(cur);
  return lines;
}

/* two-line wrap with balanced line lengths (no lonely last words) */
function balance(g, text, maxW) {
  var lines = wrap(g, text, maxW);
  if (lines.length !== 2) return lines;
  var words = String(text).split(/\s+/), best = lines, bw = 1e9;
  for (var i = 1; i < words.length; i++) {
    var a = words.slice(0, i).join(" "), b = words.slice(i).join(" "), m = Math.max(g.measureText(a).width, g.measureText(b).width);
    if (m < bw && m <= maxW) { bw = m; best = [a, b]; }
  }
  return best;
}

/* the VYROXX emblem (same paths as the site logo) */
function logo(g, P, cx, top, h) {
  var s = h / 204;
  g.save(); g.translate(cx - 200 * s, top - 96 * s); g.scale(s, s);
  var shield = new root.Path2D("M200 135 L255 155 V215 C255 250 230 275 200 292 C170 275 145 250 145 215 V155 Z");
  g.fillStyle = P.shield; g.fill(shield);
  g.lineWidth = 7; g.lineJoin = "round"; g.strokeStyle = P.shieldLine; g.stroke(shield);
  g.lineWidth = 16; g.lineCap = "round"; g.strokeStyle = P.teal;
  g.beginPath(); g.moveTo(172, 182); g.lineTo(200, 240); g.lineTo(228, 182); g.stroke();
  g.fillStyle = P.hot; g.beginPath(); g.arc(200, 166, 7, 0, Math.PI * 2); g.fill();
  var crown = new root.Path2D("M168 128 L178 104 L200 120 L222 104 L232 128 Z");
  g.fillStyle = P.teal; g.fill(crown); g.lineWidth = 5; g.strokeStyle = P.shieldLine; g.stroke(crown);
  g.restore();
}

/* guilloche rosette (hypotrochoid) used as a security-paper background */
function rosette(g, cx, cy, R, r, d, turns, steps) {
  var k = (R - r) / r;
  g.beginPath();
  for (var i = 0; i <= steps; i++) {
    var t = i / steps * Math.PI * 2 * turns;
    var x = cx + (R - r) * Math.cos(t) + d * Math.cos(k * t), y = cy + (R - r) * Math.sin(t) - d * Math.sin(k * t);
    if (i) g.lineTo(x, y); else g.moveTo(x, y);
  }
  g.stroke();
}

/* corner ornament, drawn for the top-left corner then mirrored by the caller */
function corner(g, P) {
  g.lineCap = "round";
  g.strokeStyle = goldGrad(g, P, 0, 0, 340, 340); g.lineWidth = 12;
  g.beginPath(); g.moveTo(0, 300); g.lineTo(0, 0); g.lineTo(300, 0); g.stroke();
  g.lineWidth = 3;
  [60, 100, 140].forEach(function (r, i) { g.globalAlpha = .75 - i * .2; g.beginPath(); g.arc(0, 0, r + 40, 0, Math.PI / 2); g.stroke(); });
  g.globalAlpha = 1;
  g.fillStyle = goldGrad(g, P, 0, 0, 340, 340);
  g.beginPath(); g.arc(0, 300, 15, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(300, 0, 15, 0, Math.PI * 2); g.fill();
  diamond(g, 0, 0, 30); g.fill();
  g.strokeStyle = P.teal; g.lineWidth = 3; g.globalAlpha = .8;
  g.beginPath(); g.moveTo(34, 330); g.lineTo(34, 120); g.lineTo(120, 34); g.lineTo(330, 34); g.stroke(); g.globalAlpha = 1;
  g.fillStyle = P.teal; g.beginPath(); g.arc(34, 330, 8, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(330, 34, 8, 0, Math.PI * 2); g.fill();
}

/* divider: fading gold line with a centre diamond */
function divider(g, P, y, half) {
  var l = g.createLinearGradient(CX - half, 0, CX + half, 0);
  l.addColorStop(0, "rgba(0,0,0,0)"); l.addColorStop(.5, P.gold[1]); l.addColorStop(1, "rgba(0,0,0,0)");
  g.strokeStyle = l; g.lineWidth = 3; g.beginPath(); g.moveTo(CX - half, y); g.lineTo(CX + half, y); g.stroke();
  g.fillStyle = goldGrad(g, P, CX - 30, y - 30, CX + 30, y + 30); diamond(g, CX, y, 16); g.fill();
  [-1, 1].forEach(function (s) { diamond(g, CX + s * 52, y, 7); g.fill(); });
}

/* scalloped gold seal with ring text and the emblem */
function seal(g, P, cx, cy, R, lang) {
  var n = 56, gr = goldGrad(g, P, cx - R, cy - R, cx + R, cy + R);
  g.save();
  g.shadowColor = "rgba(0,0,0,.35)"; g.shadowBlur = 30; g.shadowOffsetY = 10;
  g.fillStyle = gr; g.beginPath();
  for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; g.moveTo(cx + Math.cos(a) * R + 11, cy + Math.sin(a) * R); g.arc(cx + Math.cos(a) * R, cy + Math.sin(a) * R, 11, 0, Math.PI * 2); }
  g.fill(); g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill();
  g.restore();
  g.lineWidth = 3; g.strokeStyle = "rgba(0,0,0,.28)";
  [R - 10, R - 22].forEach(function (r) { g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke(); });
  g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, R - 16, 0, Math.PI * 2); g.stroke();
  /* inner face */
  var face = g.createRadialGradient(cx - R * .25, cy - R * .3, 10, cx, cy, R * .62);
  face.addColorStop(0, P === PAL.dark ? "#1B3D49" : "#FFFDF4"); face.addColorStop(1, P === PAL.dark ? "#071820" : "#EFE3C2");
  g.fillStyle = face; g.beginPath(); g.arc(cx, cy, R * .6, 0, Math.PI * 2); g.fill();
  g.lineWidth = 3; g.strokeStyle = "rgba(0,0,0,.3)"; g.beginPath(); g.arc(cx, cy, R * .6, 0, Math.PI * 2); g.stroke();
  logo(g, P, cx, cy - R * .36, R * .66);
  /* ring text */
  var txt = "VYROXX IT SERVICES  ★  CYBER RANGE  ★  ", chars = Array.from(txt), rad = R * .8;
  g.save(); g.translate(cx, cy); g.font = "700 " + Math.round(R * .15) + "px " + F.title; g.fillStyle = P === PAL.dark ? "#1A1306" : "#3F2D07";
  g.textAlign = "center"; g.textBaseline = "middle";
  var step = Math.PI * 2 / chars.length;
  chars.forEach(function (c, i) { g.save(); g.rotate(-Math.PI / 2 + step * i + step / 2); g.translate(0, -rad); g.fillText(c, 0, 0); g.restore(); });
  g.restore();
}

/* QR code from the VXQR matrix helper (vx-qr.js) */
function drawQR(g, P, text, x, y, size) {
  g.fillStyle = P.qrBg; rr(g, x, y, size, size, 22); g.fill();
  var m = root.VXQR && root.VXQR.matrix ? root.VXQR.matrix(text) : null;
  if (!m) return false;
  var n = m.length, cell = size / (n + 4);
  g.fillStyle = P.qrFg;
  for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (m[r][c]) g.fillRect(x + (c + 2) * cell, y + (r + 2) * cell, cell + .6, cell + .6);
  return true;
}

/* ---------- main painter ---------- */
/* data: {name, lang, labs:[ids], points, rank?, certId, issuedAt(ms)}   opt: {style:"dark"|"light", preview:bool} */
function draw(canvas, data, opt) {
  opt = opt || {};
  var lang = TXT[data.lang] ? data.lang : "en", T = TXT[lang], rtl = lang === "ar";
  var P = PAL[opt.style === "light" ? "light" : "dark"], preview = !!opt.preview;
  canvas.width = W; canvas.height = H;
  var g = canvas.getContext("2d");
  var ids = (data.labs || []).filter(function (i) { return LABS[i]; });
  var points = data.points != null ? +data.points : pointsOf(ids);
  var rank = data.rank != null ? +data.rank : rankOf(points);
  var name = String(data.name || "").trim() || (preview ? { en: "Your Name", ar: "اسمك الكامل", fr: "Votre nom", es: "Tu nombre" }[lang] : "");
  var certId = data.certId || "VXC-" + new Date().getFullYear() + "-XXXXXXXX";
  var layout = { w: W, h: H, qr: null };
  g.textBaseline = "alphabetic"; g.textAlign = "center"; g.direction = rtl ? "rtl" : "ltr";

  /* 1. paper */
  var bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, P.bg0); bg.addColorStop(.5, P.bg1); bg.addColorStop(1, P.bg2);
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  var gl = g.createRadialGradient(CX, 0, 50, CX, 0, 1500); gl.addColorStop(0, P.glowT); gl.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gl; g.fillRect(0, 0, W, H);
  gl = g.createRadialGradient(CX, H, 50, CX, H, 1300); gl.addColorStop(0, P.glowB); gl.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gl; g.fillRect(0, 0, W, H);
  g.lineWidth = 2;
  for (var i = 1; i <= 16; i++) { g.strokeStyle = P.ring + (opt.style === "light" ? ".07)" : ".05)"); g.beginPath(); g.arc(CX, 1060, i * 105, 0, Math.PI * 2); g.stroke(); }
  g.strokeStyle = P.ring + (opt.style === "light" ? ".05)" : ".035)");
  for (i = 0; i < 36; i++) { var a = i / 36 * Math.PI * 2; g.beginPath(); g.moveTo(CX, 1060); g.lineTo(CX + Math.cos(a) * 1800, 1060 + Math.sin(a) * 1800); g.stroke(); }
  g.lineWidth = 1.6;
  g.strokeStyle = P.rosette + (opt.style === "light" ? ".16)" : ".10)"); rosette(g, CX, 1060, 700, 105, 190, 7, 4200);
  g.strokeStyle = P.rosette + (opt.style === "light" ? ".10)" : ".07)"); rosette(g, CX, 1060, 560, 80, 150, 2, 3200);
  g.save(); g.globalAlpha = opt.style === "light" ? .06 : .05; logo(g, P, CX, 760, 700); g.restore();

  /* 2. frame */
  g.lineJoin = "miter";
  g.strokeStyle = goldGrad(g, P, 0, 0, W, H); g.lineWidth = 14; g.strokeRect(58, 58, W - 116, H - 116);
  g.strokeStyle = P.teal; g.globalAlpha = .75; g.lineWidth = 3; g.strokeRect(98, 98, W - 196, H - 196);
  g.strokeStyle = goldGrad(g, P, 0, 0, W, H); g.globalAlpha = .55; g.lineWidth = 1.6; g.strokeRect(116, 116, W - 232, H - 232); g.globalAlpha = 1;
  [[98, 98, 1, 1], [W - 98, 98, -1, 1], [98, H - 98, 1, -1], [W - 98, H - 98, -1, -1]].forEach(function (c) {
    g.save(); g.translate(c[0], c[1]); g.scale(c[2], c[3]); corner(g, P); g.restore();
  });
  g.fillStyle = goldGrad(g, P, 0, 0, W, H);
  [[98, H / 2], [W - 98, H / 2]].forEach(function (p) { diamond(g, p[0], p[1], 20); g.fill(); });

  /* 3. header */
  var light = opt.style === "light";
  g.save(); var lg = g.createRadialGradient(CX, 228, 20, CX, 228, 250); lg.addColorStop(0, light ? "rgba(15,139,141,.13)" : "rgba(60,196,196,.42)"); lg.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = lg; g.fillRect(CX - 300, 0, 600, 520); g.restore();
  logo(g, P, CX, 125, 205);
  g.fillStyle = P.teal; g.font = "700 52px " + F.title; spaced(g, T.brand, CX, 392, 15);
  g.fillStyle = P.muted; g.font = rtl ? "500 34px " + F.sans : "500 27px " + F.title;
  if (rtl) g.fillText(T.sub, CX, 446); else spaced(g, T.sub, CX, 444, 9);
  divider(g, P, 498, 560);

  /* 4. title */
  g.fillStyle = goldGrad(g, P, CX - 700, 500, CX + 700, 720);
  if (rtl) { g.font = "700 170px " + F.arSerif; g.fillText(T.t1, CX, 655); }
  else { g.font = "700 150px " + F.title; spaced(g, T.t1, CX, 640, 26); }
  g.fillStyle = P.teal;
  if (rtl) { g.font = "700 72px " + F.arSerif; g.fillText(T.t2, CX, 762); }
  else { g.font = "500 58px " + F.title; spaced(g, T.t2, CX, 730, 22); }

  /* 5. recipient */
  g.fillStyle = P.muted; g.font = rtl ? "400 50px " + F.arSerif : "italic 500 54px " + F.serif; g.fillText(T.certify, CX, rtl ? 872 : 838);
  var nameFont = isAr(name) ? "700 %px " + F.arSerif : "italic 700 %px " + F.serif, fs = isAr(name) ? 175 : 195;
  g.font = nameFont.replace("%", fs); while (g.measureText(name).width > 2250 && fs > 70) { fs -= 6; g.font = nameFont.replace("%", fs); }
  var no = isAr(name) ? 26 : 0, ng = g.createLinearGradient(0, 980 - fs + no, 0, 1020 + no); ng.addColorStop(0, P.name[0]); ng.addColorStop(1, P.name[1]);
  g.save(); if (!light) { g.shadowColor = "rgba(216,177,94,.35)"; g.shadowBlur = 40; }
  g.fillStyle = ng; g.direction = isAr(name) ? "rtl" : "ltr"; g.fillText(name, CX, 1010 + no); g.restore(); g.direction = rtl ? "rtl" : "ltr";
  divider(g, P, 1062 + (isAr(name) ? 14 : 0), 900);

  /* 6. body (two balanced lines) */
  g.fillStyle = P.ink; g.font = rtl ? "400 45px " + F.sans : "500 50px " + F.serif;
  var body = T.body.replace("{n}", ids.length).replace("{t}", LAB_ORDER.length);
  balance(g, body, 2150).forEach(function (l, i) { g.fillText(l, CX, 1146 + i * 68); });

  /* 7. skills */
  g.fillStyle = P.muted; g.font = rtl ? "500 28px " + F.sans : "500 23px " + F.title;
  if (rtl) g.fillText(T.skills, CX, 1284); else spaced(g, T.skills, CX, 1284, 8);
  var pills = ids.slice().sort(function (a, b) { return LAB_ORDER.indexOf(a) - LAB_ORDER.indexOf(b); }).map(function (id) { return { id: id, t: LABS[id].n[lang], c: P.cat[LABS[id].cat] }; });
  g.font = "600 31px " + F.sans;
  var PH = 60, GAP = 18, rows = [], row = [], rw = 0;
  pills.forEach(function (p) {
    p.w = g.measureText(p.t).width + 68;
    if (rw + p.w + (row.length ? GAP : 0) > 2400 && row.length) { rows.push(row); row = []; rw = 0; }
    row.push(p); rw += p.w + (row.length > 1 ? GAP : 0);
  });
  if (row.length) rows.push(row);
  var py = 1308 + (rows.length === 1 ? 30 : 0);
  rows.forEach(function (r, ri) {
    var tw = r.reduce(function (s, p) { return s + p.w; }, 0) + GAP * (r.length - 1), x = CX - tw / 2, yy = py + ri * (PH + 16);
    (rtl ? r.slice().reverse() : r).forEach(function (p) {
      g.fillStyle = p.c; g.globalAlpha = P.pillBg; rr(g, x, yy, p.w, PH, PH / 2); g.fill(); g.globalAlpha = 1;
      g.strokeStyle = p.c; g.globalAlpha = .75; g.lineWidth = 2.5; rr(g, x, yy, p.w, PH, PH / 2); g.stroke(); g.globalAlpha = 1;
      g.fillStyle = p.c; g.beginPath(); g.arc(x + 29, yy + PH / 2, 6.5, 0, Math.PI * 2); g.fill();
      g.fillStyle = P.ink; g.textAlign = "left"; g.direction = isAr(p.t) ? "rtl" : "ltr"; g.fillText(p.t, x + 48, yy + PH / 2 + 10.5); g.textAlign = "center"; g.direction = rtl ? "rtl" : "ltr";
      x += p.w + GAP;
    });
  });

  /* 8. stats panel */
  var sy = 1450, sh = 188, sw = 2250, sx = CX - sw / 2;
  g.fillStyle = P.panel; rr(g, sx, sy, sw, sh, 28); g.fill();
  g.strokeStyle = P.panelLine; g.lineWidth = 2.5; rr(g, sx, sy, sw, sh, 28); g.stroke();
  var cells = [
    { k: T.rank, v: T.ranks[rank], stars: true },
    { k: T.points, v: points + " / " + MAXPTS },
    { k: T.labs, v: ids.length + " / " + LAB_ORDER.length }
  ];
  if (rtl) cells.reverse();
  var cw = sw / 3;
  cells.forEach(function (c, i) {
    var cx = sx + cw * i + cw / 2;
    if (i) { g.strokeStyle = P.panelLine; g.globalAlpha = .6; g.lineWidth = 2; g.beginPath(); g.moveTo(sx + cw * i, sy + 30); g.lineTo(sx + cw * i, sy + sh - 30); g.stroke(); g.globalAlpha = 1; }
    g.fillStyle = P.muted; g.font = rtl ? "500 28px " + F.sans : "500 23px " + F.title;
    if (rtl) g.fillText(c.k, cx, sy + 52); else spaced(g, c.k, cx, sy + 50, 7);
    g.fillStyle = goldGrad(g, P, cx - 200, sy + 60, cx + 200, sy + 150);
    g.font = isAr(c.v) ? (c.stars ? "700 60px " : "700 70px ") + F.arSerif : "700 64px " + F.title; g.direction = isAr(c.v) ? "rtl" : "ltr";
    g.fillText(c.v, cx, sy + (c.stars ? (isAr(c.v) ? 124 : 116) : 134)); g.direction = rtl ? "rtl" : "ltr";
    if (c.stars) {
      for (var s = 0; s < 4; s++) {
        var sxp = cx - 60 + s * 40, on = s <= rank;
        star(g, sxp, sy + 158, 13, 5.5);
        if (on) { g.fillStyle = goldGrad(g, P, sxp - 13, sy + 145, sxp + 13, sy + 171); g.fill(); } else { g.strokeStyle = P.muted; g.lineWidth = 1.8; g.stroke(); }
      }
    }
  });

  /* 9. footer: info | seal | QR  (mirrored for Arabic) */
  var qs = 215, qy = 1698, infoX = rtl ? W - 540 : 540, qrX = rtl ? 540 : W - 540;
  g.textAlign = "center";
  g.fillStyle = P.muted; g.font = rtl ? "500 26px " + F.sans : "500 21px " + F.title;
  if (rtl) g.fillText(T.date, infoX, 1730); else spaced(g, T.date, infoX, 1730, 6);
  g.fillStyle = P.ink; g.font = rtl ? "700 44px " + F.sans : "700 40px " + F.title; g.fillText(fmtDate(data.issuedAt, lang), infoX, 1786);
  g.fillStyle = P.muted; g.font = rtl ? "500 26px " + F.sans : "500 21px " + F.title;
  if (rtl) g.fillText(T.id, infoX, 1856); else spaced(g, T.id, infoX, 1856, 6);
  g.fillStyle = goldGrad(g, P, infoX - 250, 1870, infoX + 250, 1910); g.direction = "ltr";
  g.font = "700 37px " + F.title; spaced(g, certId, infoX, 1906, 2); g.direction = rtl ? "rtl" : "ltr";
  seal(g, P, CX, 1810, 135, lang);
  var qx = qrX - qs / 2;
  var okQR = preview ? false : drawQR(g, P, verifyUrl(certId), qx, qy, qs);
  if (!okQR) {
    g.fillStyle = P.qrBg; g.globalAlpha = preview ? .12 : 1; rr(g, qx, qy, qs, qs, 22); g.fill(); g.globalAlpha = 1;
    g.setLineDash([14, 12]); g.strokeStyle = P.muted; g.lineWidth = 3; rr(g, qx + 10, qy + 10, qs - 20, qs - 20, 16); g.stroke(); g.setLineDash([]);
    g.fillStyle = P.muted; g.font = "700 40px " + F.title; g.fillText("QR", qrX, qy + qs / 2 + 14);
  }
  layout.qr = { x: qx, y: qy, s: qs };
  g.fillStyle = P.muted; g.font = rtl ? "500 24px " + F.sans : "500 19px " + F.title;
  if (rtl) g.fillText(T.scan, qrX, qy + qs + 38); else spaced(g, T.scan, qrX, qy + qs + 36, 5);

  /* 10. footer line */
  g.fillStyle = P.muted; g.globalAlpha = .9; g.font = rtl ? "400 26px " + F.sans : "500 26px " + F.serif;
  g.fillText(T.foot, CX, 1984); g.globalAlpha = 1;

  /* 11. preview watermark */
  if (preview) {
    g.save(); g.translate(CX, 1000); g.rotate(-Math.PI / 11); g.textAlign = "center"; g.fillStyle = P.wm + ".09)";
    var wf = rtl ? "700 %px " + F.arSerif : "700 %px " + F.title, wsz = rtl ? 400 : 330;
    g.font = wf.replace("%", wsz); while (g.measureText(T.prev).width > 2000 && wsz > 80) { wsz -= 10; g.font = wf.replace("%", wsz); }
    g.fillText(T.prev, 0, wsz * .35);
    g.restore();
  }
  return layout;
}

/* ---------- export ---------- */
function toBlob(canvas, type, q) {
  return new Promise(function (res, rej) {
    if (canvas.toBlob) canvas.toBlob(function (b) { b ? res(b) : rej(new Error("blob")); }, type || "image/png", q);
    else rej(new Error("toBlob unsupported"));
  });
}
function b2u8(blob) {
  return new Promise(function (res, rej) {
    if (blob.arrayBuffer) return blob.arrayBuffer().then(function (b) { res(new Uint8Array(b)); }, rej);
    var fr = new FileReader(); fr.onload = function () { res(new Uint8Array(fr.result)); }; fr.onerror = rej; fr.readAsArrayBuffer(blob);
  });
}
function ascii(s) { return String(s).replace(/[^\x20-\x7E]/g, "?").replace(/[\\()]/g, "\\$&"); }
function u16hex(s) {
  var h = "FEFF"; for (var i = 0; i < s.length; i++) h += ("0000" + s.charCodeAt(i).toString(16)).slice(-4); return "<" + h.toUpperCase() + ">";
}
function enc(s) { var a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i) & 255; return a; }

/* single-page A4 landscape PDF: the certificate image + a clickable link over the QR code */
function pdfFromJpeg(jpg, w, h, meta, layout) {
  var PW = 841.89, PH = 595.28, parts = [], offs = [], len = 0;
  function push(b) { if (typeof b === "string") b = enc(b); parts.push(b); len += b.length; }
  function obj(n, body) { offs[n] = len; push(n + " 0 obj\n"); push(body); push("\nendobj\n"); }
  var hasLink = !!(meta.url && layout && layout.qr), q = layout && layout.qr;
  push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  obj(1, "<< /Type /Catalog /Pages 2 0 R /Lang (en) /PageMode /UseNone /ViewerPreferences << /DisplayDocTitle true /FitWindow true >> >>");
  obj(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  obj(3, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + PW + " " + PH + "] /Resources << /XObject << /Im0 4 0 R >> /ProcSet [/PDF /ImageC] >> /Contents 5 0 R" + (hasLink ? " /Annots [7 0 R]" : "") + " >>");
  offs[4] = len; push("4 0 obj\n<< /Type /XObject /Subtype /Image /Width " + w + " /Height " + h + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + jpg.length + " >>\nstream\n"); push(jpg); push("\nendstream\nendobj\n");
  var cs = "q " + PW + " 0 0 " + PH + " 0 0 cm /Im0 Do Q";
  obj(5, "<< /Length " + cs.length + " >>\nstream\n" + cs + "\nendstream");
  obj(6, "<< /Title " + u16hex(meta.title || "Certificate") + " /Author (VYROXX IT SERVICES) /Subject " + u16hex(meta.subject || "") + " /Creator (VYROXX Cyber Range) /Producer (vx-cert.js) /Keywords (" + ascii(meta.keywords || "VYROXX, Cyber Range, certificate") + ") >>");
  var n = 7;
  if (hasLink) {
    var x1 = q.x / W * PW, x2 = (q.x + q.s) / W * PW, y1 = (H - q.y - q.s) / H * PH, y2 = (H - q.y) / H * PH;
    obj(7, "<< /Type /Annot /Subtype /Link /Rect [" + [x1, y1, x2, y2].map(function (v) { return v.toFixed(2); }).join(" ") + "] /Border [0 0 0] /A << /S /URI /URI (" + ascii(meta.url) + ") >> >>");
    n = 8;
  }
  var xr = len; push("xref\n0 " + n + "\n0000000000 65535 f \n");
  for (var i = 1; i < n; i++) push(("0000000000" + offs[i]).slice(-10) + " 00000 n \n");
  push("trailer\n<< /Size " + n + " /Root 1 0 R /Info 6 0 R >>\nstartxref\n" + xr + "\n%%EOF");
  var out = new Uint8Array(len), p = 0; parts.forEach(function (b) { out.set(b, p); p += b.length; });
  return out;
}
function pdf(canvas, data, opt) {
  var layout = { qr: { x: 0, y: 0, s: 0 } };
  /* the layout is deterministic: recompute the QR box without repainting */
  var rtl = data.lang === "ar", qs = 215, qrX = rtl ? 540 : W - 540; layout.qr = { x: qrX - qs / 2, y: 1698, s: qs };
  var T = TXT[data.lang] || TXT.en;
  return toBlob(canvas, "image/jpeg", 0.93).then(b2u8).then(function (jpg) {
    var bytes = pdfFromJpeg(jpg, canvas.width, canvas.height, {
      title: "VYROXX Cyber Range - " + T.t1 + " " + T.t2 + " - " + (data.name || ""),
      subject: (data.certId || "") + " - " + (data.name || ""), keywords: "VYROXX, Cyber Range, certificate, " + (data.certId || ""),
      url: opt && opt.preview ? "" : verifyUrl(data.certId)
    }, layout);
    return new Blob([bytes], { type: "application/pdf" });
  });
}
function save(blob, filename) {
  var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = filename; a.rel = "noopener";
  document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
}

root.VXCert = {
  W: W, H: H, LABS: LABS, LAB_ORDER: LAB_ORDER, MAXPTS: MAXPTS, TXT: TXT, SITE: SITE,
  fonts: fonts, draw: draw, toBlob: toBlob, pdf: pdf, save: save,
  newCode: newCode, newCertId: newCertId, cleanCode: cleanCode, cleanCertId: cleanCertId, CODE_RE: CODE_RE, CID_RE: CID_RE,
  verifyUrl: verifyUrl, fmtDate: fmtDate, rankOf: rankOf, pointsOf: pointsOf, initials: initials, esc: esc
};
})(typeof window !== "undefined" ? window : globalThis);
