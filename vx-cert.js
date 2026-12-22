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
  shell:  { cat: "linux",     pts: 100, n: { en: "Linux Shell",    ar: "طرفية لينكس",       fr: "Shell Linux",     es: "Terminal Linux" } },
  lfi:    { cat: "web",       pts: 100, n: { en: "Path Traversal", ar: "اجتياز المسارات",   fr: "Traversée de chemin", es: "Salto de directorio" } },
  cmdi:   { cat: "web",       pts: 100, n: { en: "Command Injection", ar: "حقن الأوامر",    fr: "Injection de commandes", es: "Inyección de comandos" } },
  csrf:   { cat: "web",       pts: 100, n: { en: "CSRF",           ar: "CSRF",              fr: "CSRF",            es: "CSRF" } },
  upload: { cat: "web",       pts: 100, n: { en: "File Upload",    ar: "رفع الملفات",       fr: "Téléversement",   es: "Subida de archivos" } },
  ssrf:   { cat: "web",       pts: 150, n: { en: "SSRF",           ar: "SSRF",              fr: "SSRF",            es: "SSRF" } },
  vigenere:{ cat: "crypto",   pts: 100, n: { en: "Vigenère",       ar: "فيجينير",           fr: "Vigenère",        es: "Vigenère" } },
  phish:  { cat: "forensics", pts: 50,  n: { en: "Phishing Analysis", ar: "تحليل التصيّد",  fr: "Analyse de phishing", es: "Análisis de phishing" } },
  siem:   { cat: "defense",   pts: 150, n: { en: "SIEM Hunting",   ar: "صيد SIEM",          fr: "Chasse SIEM",     es: "Caza en SIEM" } },
  privesc:{ cat: "linux",     pts: 150, n: { en: "Privilege Escalation", ar: "رفع الصلاحيات", fr: "Élévation de privilèges", es: "Escalada de privilegios" } },
  hashcrack:{ cat: "crypto",  pts: 100, n: { en: "Hash Cracking",  ar: "كسر الهاشات",       fr: "Craquage de hachages", es: "Descifrado de hashes" } },
  xorcrypto:{ cat: "crypto",  pts: 50,  n: { en: "XOR Cipher",     ar: "تشفير XOR",         fr: "Chiffre XOR",     es: "Cifrado XOR" } },
  xxe:    { cat: "web",       pts: 150, n: { en: "XXE",            ar: "XXE",               fr: "XXE",             es: "XXE" } },
  detect: { cat: "defense",   pts: 150, n: { en: "Detection Rules", ar: "قواعد الكشف",      fr: "Règles de détection", es: "Reglas de detección" } },
  triage: { cat: "defense",   pts: 100, n: { en: "Incident Triage", ar: "فرز الحوادث",      fr: "Triage d’incidents", es: "Triaje de incidentes" } }
};
var LAB_ORDER = ["sqli", "xss", "idor", "jwt", "recon", "crypto", "soc", "shell", "lfi", "cmdi", "csrf", "upload", "ssrf", "vigenere", "phish", "siem", "privesc", "hashcrack", "xorcrypto", "xxe", "detect", "triage"];
var MAXPTS = 0; LAB_ORDER.forEach(function (i) { MAXPTS += LABS[i].pts; });
/* learning paths (same ids and lab lists as cyberrange.html) */
var PATHS = {
  web:    { labs: ["recon", "sqli", "idor", "xss", "csrf", "jwt", "lfi", "upload", "cmdi", "xxe", "ssrf"], n: { en: "Web Application Hacker", ar: "مخترق تطبيقات الويب", fr: "Pirate d’applications web", es: "Hacker de aplicaciones web" } },
  blue:   { labs: ["phish", "soc", "siem", "detect", "triage"], n: { en: "Blue Team / SOC Analyst", ar: "الفريق الأزرق / محلل SOC", fr: "Blue Team / Analyste SOC", es: "Blue Team / Analista SOC" } },
  crypto: { labs: ["crypto", "xorcrypto", "vigenere", "hashcrack"], n: { en: "Cryptography Basics", ar: "أساسيات التشفير", fr: "Bases de la cryptographie", es: "Fundamentos de criptografía" } },
  srv:    { labs: ["shell", "cmdi", "lfi", "upload", "privesc", "ssrf"], n: { en: "Server & Linux Attacks", ar: "هجمات الخوادم ولينكس", fr: "Attaques serveur et Linux", es: "Ataques a servidores y Linux" } }
};
var PATH_IDS = ["web", "blue", "crypto", "srv"];
function pathMax(id) { var m = 0; ((PATHS[id] || {}).labs || []).forEach(function (i) { m += LABS[i].pts; }); return m; }

var TXT = {
  en: { tp1: "LEARNING PATH CERTIFICATE", bodyP: "has successfully completed the “{path}” learning path of the VYROXX Cyber Range, solving all {n} of its hands-on labs.", sub: "Cyber Range · Hands-on security training", t1: "CERTIFICATE", t2: "OF COMPLETION", certify: "This is to certify that",
        body: "has successfully completed the VYROXX Cyber Range hands-on offensive & defensive cybersecurity training program, solving {n} of {t} simulated labs.",
        rank: "RANK", points: "POINTS", labs: "LABS SOLVED", date: "DATE OF ISSUE", id: "CERTIFICATE NO.", by: "ISSUED BY", team: "Cyber Range Team", scan: "SCAN TO VERIFY", badge: "VERIFIED SKILLS",
        foot: "Training certificate issued by VYROXX IT. It is not an accredited certification.", prev: "PREVIEW",
        ranks: ["Rookie", "Analyst", "Operator", "Elite"], loc: "en-GB" },
  ar: { tp1: "شهادة مسار تعلّم", bodyP: "قد أتمّ بنجاح مسار التعلّم «{path}» في VYROXX Cyber Range، بحلّ جميع مختبراته العملية وعددها {n}.", sub: "ساحة التدريب · تدريب عملي على الأمن السيبراني", t1: "شهادة", t2: "إتمام تدريب", certify: "تشهد هذه الوثيقة بأن",
        body: "قد أتمّ بنجاح برنامج VYROXX Cyber Range للتدريب العملي في الأمن السيبراني (الهجوم والدفاع)، بحلّ {n} من أصل {t} مختبرات محاكاة.",
        rank: "الرتبة", points: "النقاط", labs: "المختبرات المنجزة", date: "تاريخ الإصدار", id: "رقم الشهادة", by: "صادرة عن", team: "فريق Cyber Range", scan: "امسح للتحقق", badge: "مهارات موثّقة",
        foot: "شهادة تدريب صادرة عن VYROXX IT، وليست اعتمادًا رسميًا.", prev: "معاينة",
        ranks: ["مبتدئ", "محلل", "مشغّل", "نخبة"], loc: "ar-u-nu-latn" },
  fr: { tp1: "CERTIFICAT DE PARCOURS", bodyP: "a terminé avec succès le parcours « {path} » du VYROXX Cyber Range, en résolvant les {n} labs pratiques qui le composent.", sub: "Cyber Range · Formation pratique en sécurité", t1: "CERTIFICAT", t2: "DE RÉUSSITE", certify: "Il est certifié que",
        body: "a terminé avec succès le programme pratique de cybersécurité offensive et défensive VYROXX Cyber Range, en résolvant {n} labs de simulation sur {t}.",
        rank: "RANG", points: "POINTS", labs: "LABS RÉSOLUS", date: "DATE D’ÉMISSION", id: "N° DE CERTIFICAT", by: "DÉLIVRÉ PAR", team: "Équipe Cyber Range", scan: "SCANNER POUR VÉRIFIER", badge: "COMPÉTENCES VÉRIFIÉES",
        foot: "Certificat de formation délivré par VYROXX IT. Ce n’est pas une certification accréditée.", prev: "APERÇU",
        ranks: ["Recrue", "Analyste", "Opérateur", "Élite"], loc: "fr-FR" },
  es: { tp1: "CERTIFICADO DE RUTA DE APRENDIZAJE", bodyP: "ha completado con éxito la ruta «{path}» del VYROXX Cyber Range, resolviendo los {n} laboratorios prácticos que la componen.", sub: "Cyber Range · Entrenamiento práctico de seguridad", t1: "CERTIFICADO", t2: "DE FINALIZACIÓN", certify: "Se certifica que",
        body: "ha completado con éxito el programa práctico de ciberseguridad ofensiva y defensiva VYROXX Cyber Range, resolviendo {n} de {t} laboratorios simulados.",
        rank: "RANGO", points: "PUNTOS", labs: "LABS RESUELTOS", date: "FECHA DE EMISIÓN", id: "N.º DE CERTIFICADO", by: "EMITIDO POR", team: "Equipo Cyber Range", scan: "ESCANEA PARA VERIFICAR", badge: "HABILIDADES VERIFICADAS",
        foot: "Certificado de formación emitido por VYROXX IT. No es una certificación acreditada.", prev: "VISTA PREVIA",
        ranks: ["Novato", "Analista", "Operador", "Élite"], loc: "es-ES" }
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
/* tolerant cleaner: "vxc 4k9z2 m7q1x" -> "VXC-4K9Z2-M7Q1X"; maps the confusing letters O,I,L */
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
function rankOf(points, max) {
  var p = +points || 0, M = +max || MAXPTS;
  return p >= Math.floor(M * .9) ? 3 : (p >= Math.floor(M * .58) ? 2 : (p >= Math.floor(M * .25) ? 1 : 0));
}
function pointsOf(ids) { var s = 0; (ids || []).forEach(function (i) { if (LABS[i]) s += LABS[i].pts; }); return s; }

/* fonts: in the browser wait until the web font is ready, otherwise the canvas would use a fallback */
var fontsP = null;
function fonts() {
  if (fontsP) return fontsP;
  var d = root.document;
  if (!d || !d.fonts || !d.fonts.load) return (fontsP = Promise.resolve());
  var list = ['700 100px "IBM Plex Sans Arabic"', '500 100px "IBM Plex Sans Arabic"', '400 100px "IBM Plex Sans Arabic"'];
  var t = new Promise(function (r) { setTimeout(r, 5000); });
  fontsP = Promise.race([Promise.all(list.map(function (f) { return d.fonts.load(f, "AaÉé عربي").catch(function () {}); })), t]).then(function () {});
  return fontsP;
}

/* ---------- palettes (the exact colours of the VYROXX site themes) ---------- */
var PAL = {
  dark: {
    bg0: "#0C1519", bg1: "#10202A", bg2: "#0B1317", surface: "#142228", ink: "#E6EFEF", muted: "#9BB1B5", line: "#24383E",
    accent: "#3CC4C4", hot: "#FF7A59", warn: "#FFC24B", ok: "#3DDC97", on: "#0C1519", shieldLine: "#E6EFEF",
    glowA: "rgba(60,196,196,.20)", glowH: "rgba(255,122,89,.07)", frame: "rgba(60,196,196,.30)", hud: 1, qrBg: "#F2F7F7", qrFg: "#06141B", wm: "rgba(255,255,255,"
  },
  light: {
    bg0: "#FFFFFF", bg1: "#F4F7F6", bg2: "#EAF0EF", surface: "#FFFFFF", ink: "#12263A", muted: "#52667A", line: "#D3DDDD",
    accent: "#0F8B8D", hot: "#D9482B", warn: "#D98E04", ok: "#1C9B63", on: "#FFFFFF", shieldLine: "#12263A",
    glowA: "rgba(15,139,141,.10)", glowH: "rgba(217,72,43,.04)", frame: "rgba(15,139,141,.35)", hud: 1.3, qrBg: "#FFFFFF", qrFg: "#0B1B28", wm: "rgba(18,38,58,"
  }
};
/* one family everywhere: the font of the website */
var F = { sans: '"IBM Plex Sans Arabic","Segoe UI",Tahoma,Arial,sans-serif' };
var M = 190; /* page margin */

/* ---------- drawing primitives ---------- */
function rr(g, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
function star(g, x, y, R, r) {
  g.beginPath();
  for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r : R; g[i ? "lineTo" : "moveTo"](x + Math.cos(a) * rad, y + Math.sin(a) * rad); }
  g.closePath();
}
/* letter-spaced Latin text with alignment (left | right | center) */
function spaced(g, text, x, y, sp, align) {
  var chars = Array.from(text), ws = chars.map(function (c) { return g.measureText(c).width; }), tot = 0;
  ws.forEach(function (w) { tot += w; }); tot += sp * (chars.length - 1);
  var cx = align === "right" ? x - tot : (align === "center" ? x - tot / 2 : x), al = g.textAlign; g.textAlign = "left";
  chars.forEach(function (c, i) { g.fillText(c, cx, y); cx += ws[i] + sp; });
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
/* two-line wrap with balanced line lengths */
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
  g.fillStyle = P.surface; g.fill(shield);
  g.lineWidth = 7; g.lineJoin = "round"; g.strokeStyle = P.shieldLine; g.stroke(shield);
  g.lineWidth = 16; g.lineCap = "round"; g.strokeStyle = P.accent;
  g.beginPath(); g.moveTo(172, 182); g.lineTo(200, 240); g.lineTo(228, 182); g.stroke();
  g.fillStyle = P.hot; g.beginPath(); g.arc(200, 166, 7, 0, Math.PI * 2); g.fill();
  var crown = new root.Path2D("M168 128 L178 104 L200 120 L222 104 L232 128 Z");
  g.fillStyle = P.accent; g.fill(crown); g.lineWidth = 5; g.strokeStyle = P.shieldLine; g.stroke(crown);
  g.restore();
}

function rgbOf(hex) {
  var h = String(hex || "#3CC4C4").replace("#", ""); if (h.length === 3) h = h.replace(/(.)/g, "$1$1");
  var n = parseInt(h, 16); if (isNaN(n)) n = 0x3CC4C4; return ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255);
}

/* the Cyber Range radar (same artwork as the Cyber Range hero) used as the certificate badge */
function radar(g, P, cx, cy, R) {
  var k = P.hud, a = P.accent, rgbc = rgbOf(a);
  function rgba(al) { return "rgba(" + rgbc + "," + Math.min(1, al * k) + ")"; }
  var gl = g.createRadialGradient(cx, cy, R * .1, cx, cy, R * 1.08); gl.addColorStop(0, rgba(k > 1 ? .12 : .30)); gl.addColorStop(1, rgba(0));
  g.fillStyle = gl; g.beginPath(); g.arc(cx, cy, R * 1.08, 0, Math.PI * 2); g.fill();
  g.lineCap = "round";
  g.strokeStyle = rgba(.55); g.lineWidth = 4; g.setLineDash([4, 22]); g.beginPath(); g.arc(cx, cy, R * .96, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = rgba(.42); g.lineWidth = R * .036; g.setLineDash([3, R * .0585]); g.beginPath(); g.arc(cx, cy, R * .80, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
  [[.60, .38], [.40, .32], [.20, .32]].forEach(function (r) { g.strokeStyle = rgba(r[1]); g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R * r[0], 0, Math.PI * 2); g.stroke(); });
  g.strokeStyle = rgba(.26); g.lineWidth = 3; g.beginPath(); g.moveTo(cx, cy - R * .98); g.lineTo(cx, cy + R * .98); g.moveTo(cx - R * .98, cy); g.lineTo(cx + R * .98, cy); g.stroke();
  /* sweep */
  g.save(); g.translate(cx, cy); g.rotate(-Math.PI * .27);
  var sw = g.createLinearGradient(0, 0, R * .93, 0); sw.addColorStop(0, rgba(0)); sw.addColorStop(1, rgba(.55));
  g.fillStyle = sw; g.beginPath(); g.moveTo(0, 0); g.lineTo(R * .93, 0); g.arc(0, 0, R * .93, 0, -Math.PI * .30, true); g.closePath(); g.fill();
  g.strokeStyle = rgba(.8); g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(R * .93, 0); g.stroke(); g.restore();
  /* blips */
  [[.52, -.62, P.hot], [.66, 2.55, P.warn], [.34, 1.1, P.hot]].forEach(function (b) {
    var x = cx + Math.cos(b[1]) * R * b[0], y = cy + Math.sin(b[1]) * R * b[0];
    g.fillStyle = b[2]; g.globalAlpha = .22; g.beginPath(); g.arc(x, y, R * .05, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 1; g.beginPath(); g.arc(x, y, R * .022, 0, Math.PI * 2); g.fill();
  });
  /* core */
  g.fillStyle = P.surface; g.beginPath(); g.arc(cx, cy, R * .36, 0, Math.PI * 2); g.fill();
  g.strokeStyle = a; g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, R * .36, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = rgba(.5); g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, R * .405, 0, Math.PI * 2); g.stroke();
  logo(g, P, cx, cy - R * .26, R * .52);
}

/* QR box position is fixed, so the PDF link can be placed without repainting */
function qrBox(rtl) { var s = 214; return { x: rtl ? M : W - M - s, y: 1736, s: s }; }
function drawQR(g, P, text, b) {
  g.fillStyle = P.qrBg; rr(g, b.x, b.y, b.s, b.s, 20); g.fill();
  if (P.qrBg === "#FFFFFF") { g.strokeStyle = P.line; g.lineWidth = 2; rr(g, b.x, b.y, b.s, b.s, 20); g.stroke(); }
  var m = root.VXQR && root.VXQR.matrix ? root.VXQR.matrix(text) : null;
  if (!m) return false;
  var n = m.length, cell = b.s / (n + 6);
  g.fillStyle = P.qrFg;
  for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (m[r][c]) g.fillRect(b.x + (c + 3) * cell, b.y + (r + 3) * cell, cell + .6, cell + .6);
  return true;
}

/* ---------- main painter ---------- */
/* data: {name, lang, labs:[ids], points, rank?, certId, issuedAt(ms)}   opt: {style:"dark"|"light", preview:bool} */
function draw(canvas, data, opt) {
  opt = opt || {};
  var lang = TXT[data.lang] ? data.lang : "en", T = TXT[lang], rtl = lang === "ar";
  var P = PAL[opt.style === "light" ? "light" : "dark"], light = opt.style === "light", preview = !!opt.preview;
  canvas.width = W; canvas.height = H;
  var g = canvas.getContext("2d");
  var ids = (data.labs || []).filter(function (i) { return LABS[i]; });
  if (PATHS[data.path]) ids = PATHS[data.path].labs.filter(function (i) { return ids.indexOf(i) > -1; });
  var points = data.points != null ? +data.points : pointsOf(ids);
  var pth = PATHS[data.path] ? data.path : "", pmax = pth ? pathMax(pth) : MAXPTS, ptotal = pth ? PATHS[pth].labs.length : LAB_ORDER.length;
  var rank = data.rank != null ? +data.rank : rankOf(points, pmax);
  var name = String(data.name || "").trim() || (preview ? { en: "Your Name", ar: "اسمك الكامل", fr: "Votre nom", es: "Tu nombre" }[lang] : "");
  var certId = data.certId || "VXC-" + new Date().getFullYear() + "-XXXXXXXX";
  var layout = { w: W, h: H, qr: qrBox(rtl) };
  var X = function (x) { return rtl ? W - x : x; }, AL = rtl ? "right" : "left", dir = rtl ? "rtl" : "ltr";
  var T1 = function (t, x, y) { g.textAlign = AL; g.direction = dir; g.fillText(t, X(x), y); };            /* start-aligned text */
  var CAP = function (t, x, y, sp) { g.textAlign = AL; g.direction = dir; if (rtl) g.fillText(t, X(x), y); else spaced(g, t, x, y, sp, "left"); }; /* small caps label */
  g.textBaseline = "alphabetic";

  /* 1. surface */
  var bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, P.bg0); bg.addColorStop(.55, P.bg1); bg.addColorStop(1, P.bg2);
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  var gl = g.createRadialGradient(rtl ? W : 0, 0, 40, rtl ? W : 0, 0, 1700); gl.addColorStop(0, P.glowA); gl.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gl; g.fillRect(0, 0, W, H);
  gl = g.createRadialGradient(rtl ? 0 : W, 640, 40, rtl ? 0 : W, 640, 1200); gl.addColorStop(0, P.glowH); gl.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gl; g.fillRect(0, 0, W, H);
  var tg = g.createLinearGradient(rtl ? W : 0, 0, rtl ? 0 : W, 0); tg.addColorStop(0, P.accent); tg.addColorStop(1, P.hot);
  g.fillStyle = tg; g.fillRect(0, 0, W, 16);
  g.strokeStyle = P.frame; g.lineWidth = 2.5; rr(g, 58, 58, W - 116, H - 116, 44); g.stroke();

  /* 2. badge (right side; mirrored for Arabic) */
  var BX = X(2390), BY = 960, BR = 480;
  radar(g, P, BX, BY, BR);
  for (var s = 0; s < 4; s++) {
    var sx = BX - 105 + s * 70; star(g, sx, BY + BR + 92, 25, 10.5);
    if (s <= rank) { g.fillStyle = P.warn; g.fill(); } else { g.strokeStyle = P.muted; g.globalAlpha = .6; g.lineWidth = 3; g.stroke(); g.globalAlpha = 1; }
  }
  g.fillStyle = P.warn; g.font = "700 34px " + F.sans; g.textAlign = "center"; g.direction = dir;
  if (rtl) g.fillText(T.ranks[rank], BX, BY + BR + 168); else spaced(g, T.ranks[rank].toUpperCase(), BX, BY + BR + 168, 10, "center");

  /* 3. header */
  logo(g, P, X(M + 46), 118, 128);
  g.font = "700 54px " + F.sans; g.fillStyle = P.ink; g.direction = "ltr"; g.textAlign = rtl ? "right" : "left";
  var wm = "VYROXX ", wmW = g.measureText(wm).width, itW = g.measureText("IT").width, wx = rtl ? X(M + 120) : M + 120;
  if (rtl) { g.fillStyle = P.accent; g.fillText("IT", wx, 168); g.fillStyle = P.ink; g.fillText(wm, wx - itW, 168); }
  else { g.fillText(wm, wx, 168); g.fillStyle = P.accent; g.fillText("IT", wx + wmW, 168); }
  g.fillStyle = P.muted; g.font = "400 28px " + F.sans; g.direction = dir; T1(T.sub, M + 120, 218);
  g.strokeStyle = P.line; g.lineWidth = 2; g.beginPath(); g.moveTo(M, 292); g.lineTo(W - M, 292); g.stroke();

  /* 4. title + recipient */
  g.fillStyle = P.accent; g.fillRect(rtl ? W - M - 84 : M, 438, 84, 8);
  g.font = "700 40px " + F.sans; CAP(pth ? T.tp1 : T.t1 + " " + T.t2, M + 112, 462, 9);
  g.fillStyle = P.muted; g.font = "400 44px " + F.sans; T1(T.certify, M, 572);
  var nf = "700 %px " + F.sans, fs = 156, maxN = 1640;
  g.font = nf.replace("%", fs); while (g.measureText(name).width > maxN && fs > 64) { fs -= 4; g.font = nf.replace("%", fs); }
  g.fillStyle = P.ink; g.direction = isAr(name) ? "rtl" : (rtl ? "ltr" : "ltr"); g.textAlign = AL; g.fillText(name, X(M), 770); g.direction = dir;
  var ul = g.createLinearGradient(X(M), 0, X(M + 1500), 0); ul.addColorStop(0, P.accent); ul.addColorStop(1, "rgba(0,0,0,0)");
  g.strokeStyle = ul; g.lineWidth = 6; g.beginPath(); g.moveTo(X(M), 822); g.lineTo(X(M + 1500), 822); g.stroke();

  /* 5. body */
  g.fillStyle = P.ink; g.globalAlpha = .92; g.font = "400 45px " + F.sans;
  var body = (pth ? T.bodyP.replace("{path}", PATHS[pth].n[lang]) : T.body).replace("{n}", ids.length).replace("{t}", ptotal);
  balance(g, body, 1640).forEach(function (l, i) { T1(l, M, 918 + i * 70); });
  g.globalAlpha = 1;

  /* 6. skills (same tags as the Cyber Range lab cards) */
  var CAT = { web: P.accent, crypto: P.warn, forensics: P.hot, linux: P.ok, defense: light ? "#4C5FD5" : "#8FA2FF" };
  var pills = ids.slice().sort(function (a, b) { return LAB_ORDER.indexOf(a) - LAB_ORDER.indexOf(b); }).map(function (id) { return { t: LABS[id].n[lang], c: CAT[LABS[id].cat] }; });
  var many = ids.length > 14; g.font = "500 " + (many ? 25 : 28) + "px " + F.sans;
  var PH = many ? 50 : 56, GAP = many ? 12 : 14, rows = [], row = [], rw = 0;
  pills.forEach(function (p) {
    p.w = g.measureText(p.t).width + (many ? 48 : 58);
    if (rw + p.w + (row.length ? GAP : 0) > 1700 && row.length) { rows.push(row); row = []; rw = 0; }
    row.push(p); rw += p.w + (row.length > 1 ? GAP : 0);
  });
  if (row.length) rows.push(row);
  rows.forEach(function (r, ri) {
    var x = M, yy = 1086 + ri * (PH + 14);
    r.forEach(function (p) {
      var rx = rtl ? W - x - p.w : x;
      g.fillStyle = p.c; g.globalAlpha = light ? .09 : .12; rr(g, rx, yy, p.w, PH, PH / 2); g.fill(); g.globalAlpha = .85;
      g.strokeStyle = p.c; g.lineWidth = 2.5; rr(g, rx, yy, p.w, PH, PH / 2); g.stroke(); g.globalAlpha = 1;
      g.fillStyle = p.c; g.beginPath(); g.arc(rtl ? rx + p.w - 26 : rx + 26, yy + PH / 2, 6, 0, Math.PI * 2); g.fill();
      g.fillStyle = P.ink; g.textAlign = "center"; g.direction = isAr(p.t) ? "rtl" : "ltr"; g.fillText(p.t, rx + p.w / 2 + (rtl ? -12 : 12), yy + PH / 2 + 9.5); g.direction = dir;
      x += p.w + GAP;
    });
  });

  /* 7. metrics */
  var my = 1366;
  g.strokeStyle = P.line; g.lineWidth = 2; g.beginPath(); g.moveTo(X(M), my); g.lineTo(X(M + 1640), my); g.stroke();
  var cells = [[T.rank, T.ranks[rank], P.accent], [T.points, points + " / " + pmax, P.ink], [T.labs, ids.length + " / " + ptotal, P.ink]];
  cells.forEach(function (c, i) {
    var x = M + i * 560;
    if (i) { g.strokeStyle = P.line; g.beginPath(); g.moveTo(X(x - 44), my + 40); g.lineTo(X(x - 44), my + 206); g.stroke(); }
    g.fillStyle = P.muted; g.font = "500 25px " + F.sans; CAP(c[0], x, my + 78, 6);
    g.fillStyle = c[2]; g.font = "700 76px " + F.sans; g.direction = isAr(c[1]) ? "rtl" : "ltr"; g.textAlign = AL; g.fillText(c[1], X(x), my + 175); g.direction = dir;
  });

  /* 8. footer */
  var fy = 1700;
  g.strokeStyle = P.line; g.lineWidth = 2; g.beginPath(); g.moveTo(M, fy); g.lineTo(W - M, fy); g.stroke();
  g.fillStyle = P.muted; g.font = "500 24px " + F.sans; CAP(T.date, M, fy + 66, 6); CAP(T.id, M + 700, fy + 66, 6); CAP(T.by, M + 1380, fy + 66, 6);
  g.fillStyle = P.ink; g.font = "700 42px " + F.sans; T1(fmtDate(data.issuedAt, lang), M, fy + 128);
  g.direction = "ltr"; g.textAlign = AL; g.fillStyle = P.accent; g.font = "700 40px " + F.sans; g.fillText(certId, X(M + 700), fy + 128); g.direction = dir;
  g.fillStyle = P.ink; g.font = "700 42px " + F.sans; g.direction = "ltr"; g.textAlign = AL; g.fillText("VYROXX IT", X(M + 1380), fy + 128); g.direction = dir;
  g.fillStyle = P.muted; g.font = "400 28px " + F.sans; T1(T.team, M + 1380, fy + 170);
  var qb = layout.qr, okQR = preview ? false : drawQR(g, P, verifyUrl(certId), qb);
  if (!okQR) {
    g.fillStyle = P.qrBg; g.globalAlpha = preview ? .14 : 1; rr(g, qb.x, qb.y, qb.s, qb.s, 20); g.fill(); g.globalAlpha = 1;
    g.setLineDash([14, 12]); g.strokeStyle = P.muted; g.lineWidth = 3; rr(g, qb.x + 12, qb.y + 12, qb.s - 24, qb.s - 24, 14); g.stroke(); g.setLineDash([]);
    g.fillStyle = P.muted; g.font = "700 38px " + F.sans; g.textAlign = "center"; g.direction = "ltr"; g.fillText("QR", qb.x + qb.s / 2, qb.y + qb.s / 2 + 13); g.direction = dir;
  }
  g.fillStyle = P.muted; g.font = "500 22px " + F.sans; g.textAlign = "center"; g.direction = dir;
  if (rtl) { g.textAlign = "left"; g.fillText(T.scan, qb.x, qb.y + qb.s + 40); } else spaced(g, T.scan, qb.x + qb.s, qb.y + qb.s + 40, 3, "right");
  g.fillStyle = P.muted; g.globalAlpha = .85; g.font = "400 25px " + F.sans; T1(T.foot, M, H - 104); g.globalAlpha = 1;

  /* 9. preview watermark */
  if (preview) {
    g.save(); g.translate(W / 2, 1040); g.rotate(-Math.PI / 11); g.textAlign = "center"; g.direction = dir; g.fillStyle = P.wm + ".08)";
    var wsz = 380; g.font = "700 " + wsz + "px " + F.sans; while (g.measureText(T.prev).width > 2100 && wsz > 80) { wsz -= 10; g.font = "700 " + wsz + "px " + F.sans; }
    g.fillText(T.prev, 0, wsz * .35); g.restore();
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
  var layout = { qr: qrBox(data.lang === "ar") };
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
  _p: { logo: logo, radar: radar, drawQR: drawQR, qrBox: qrBox, rr: rr, star: star, spaced: spaced, wrap: wrap, balance: balance, pdfFromJpeg: pdfFromJpeg, b2u8: b2u8, isAr: isAr, rgbOf: rgbOf, M: M },
  verifyUrl: verifyUrl, fmtDate: fmtDate, rankOf: rankOf, pointsOf: pointsOf, PATHS: PATHS, PATH_IDS: PATH_IDS, pathMax: pathMax, initials: initials, esc: esc
};
})(typeof window !== "undefined" ? window : globalThis);
