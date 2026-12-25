/* VYROXX IT - staff panel: Cyber Range certificate requests.
   Mounted by account.html into #tab_certs. Needs: window.vxFb (Firestore helpers), window.vxCtx() (who/lang), VXCert + VXQR.
   Allowed for the owner or a staff member with the explicit "certs" permission (the Firestore rules enforce it too). */
(function () {
"use strict";
var C = window.VXCert, S = { list: null, f: "pending", q: "", n: 20, err: "", busy: "" }, dlg = null, pv = { id: "", style: "dark", lang: "en" };

var A = {
en: { prog: "Check progress", prog_none: "No progress found for this account.", prog_ok: "Timeline looks plausible.", w_fast: "{n} lab(s) were solved less than 60 seconds after the previous one.", w_span: "{n} labs were solved within only {m} minutes.", w_missing: "Claimed labs that are NOT in the account progress: {l}", t_lab: "Lab", t_at: "Solved at", t_pts: "Pts", t_h: "Hints", l_acct: "Account", l_path: "Learning path", studio: "Open the Certificate Studio", tab: "Certificates", none: "No requests here.", ph: "Search name, phone, email, code…", more: "Show more", pending: "Pending", approved: "Approved", rejected: "Rejected", revoked: "Withdrawn", all: "All",
  l_name: "Name on certificate", l_code: "Tracking code", l_date: "Requested", l_via: "Contact via", l_phone: "Phone", l_email: "Email", l_handle: "Username", l_country: "Country", l_lang: "Certificate language",
  l_prog: "Claimed progress", l_show: "Show name publicly", l_note: "Message from client", l_id: "Certificate no.", l_issued: "Issued", l_by: "Handled by", l_admin: "Internal note", yes: "Yes", no: "No (initials only)",
  fix: "Name to print (fix typos here)", reply: "Message to the client (shown with a rejection, optional)", adm: "Internal note (private)", approve: "Approve & issue", reject: "Reject", revoke: "Withdraw certificate", restore: "Restore", preview: "Preview / download", del: "Delete",
  contact: "Contact the client", wa: "WhatsApp", call: "Call", mail: "Email", tg: "Telegram", ig: "Instagram", copy: "Copy message", copied: "Copied ✓",
  q_app: "Issue this certificate for «{n}»?\nIt becomes available to the client immediately with their private code.", q_rej: "Reject this request?", q_rev: "Withdraw this certificate? Its verification page will show it as no longer valid.", q_del: "Delete this request and everything linked to it permanently?",
  e: "Error: ", e_name: "The name must have at least 3 characters.", pts: "pts", labs: "labs", rank: ["Rookie", "Analyst", "Operator", "Elite"],
  style: "Style", dark: "Dark", light: "Light", pdf: "PDF", png: "PNG", close: "Close", warn_unissued: "Not issued yet: preview only.",
  m_app: "Hello {n}, your VYROXX Cyber Range certificate has been approved 🎉\nCollect it here: {u}\nOpen “I have a code” and enter the private tracking code you received when you sent your request. Please don’t share that code with anyone.",
  m_rej: "Hello {n}, thank you for your VYROXX Cyber Range certificate request. Unfortunately it was not approved this time.{r}\nYou can check the details here: {u}",
  m_sub: "Your VYROXX Cyber Range certificate" },
ar: { prog: "فحص التقدّم", prog_none: "لا يوجد تقدّم لهذا الحساب.", prog_ok: "الجدول الزمني يبدو معقولًا.", w_fast: "{n} مختبر(ات) حُلّت بعد أقل من 60 ثانية من السابق.", w_span: "حُلّ {n} مختبرات خلال {m} دقيقة فقط.", w_missing: "مختبرات مُدّعاة غير موجودة في تقدّم الحساب: {l}", t_lab: "المختبر", t_at: "وقت الحل", t_pts: "نقاط", t_h: "تلميحات", l_acct: "الحساب", l_path: "مسار التعلّم", studio: "فتح استوديو الشهادات", tab: "الشهادات", none: "لا توجد طلبات هنا.", ph: "ابحث بالاسم أو الهاتف أو البريد أو الرمز…", more: "عرض المزيد", pending: "قيد المراجعة", approved: "مقبولة", rejected: "مرفوضة", revoked: "مسحوبة", all: "الكل",
  l_name: "الاسم على الشهادة", l_code: "رمز التتبع", l_date: "تاريخ الطلب", l_via: "وسيلة التواصل", l_phone: "الهاتف", l_email: "البريد", l_handle: "اسم المستخدم", l_country: "الدولة", l_lang: "لغة الشهادة",
  l_prog: "التقدّم المُدّعى", l_show: "إظهار الاسم علنًا", l_note: "رسالة العميل", l_id: "رقم الشهادة", l_issued: "تاريخ الإصدار", l_by: "عالجه", l_admin: "ملاحظة داخلية", yes: "نعم", no: "لا (الأحرف الأولى فقط)",
  fix: "الاسم المطبوع (صحّح الأخطاء هنا)", reply: "رسالة للعميل (تظهر مع الرفض، اختيارية)", adm: "ملاحظة داخلية (خاصة)", approve: "موافقة وإصدار", reject: "رفض", revoke: "سحب الشهادة", restore: "استعادة", preview: "معاينة / تنزيل", del: "حذف",
  contact: "تواصل مع العميل", wa: "واتساب", call: "اتصال", mail: "بريد", tg: "تيليجرام", ig: "إنستغرام", copy: "نسخ الرسالة", copied: "تم النسخ ✓",
  q_app: "إصدار الشهادة باسم «{n}»؟\nستصبح متاحة للعميل فورًا برمزه السري.", q_rej: "رفض هذا الطلب؟", q_rev: "سحب هذه الشهادة؟ ستظهر صفحة التحقق أنها لم تعد صالحة.", q_del: "حذف هذا الطلب وكل ما يرتبط به نهائيًا؟",
  e: "خطأ: ", e_name: "يجب ألا يقل الاسم عن 3 أحرف.", pts: "نقطة", labs: "مختبرات", rank: ["مبتدئ", "محلل", "مشغّل", "نخبة"],
  style: "النمط", dark: "داكن", light: "فاتح", pdf: "PDF", png: "PNG", close: "إغلاق", warn_unissued: "لم تُصدَر بعد: معاينة فقط.",
  m_app: "مرحبًا {n}، تمت الموافقة على شهادتك من VYROXX Cyber Range 🎉\nاستلمها من هنا: {u}\nافتح «لدي رمز» وأدخل رمز التتبع السري الذي حصلت عليه عند إرسال طلبك. لا تشاركه مع أحد.",
  m_rej: "مرحبًا {n}، شكرًا لطلبك شهادة VYROXX Cyber Range. للأسف لم تتم الموافقة عليه هذه المرة.{r}\nتفاصيل الطلب هنا: {u}",
  m_sub: "شهادتك من VYROXX Cyber Range" },
fr: { prog: "Vérifier la progression", prog_none: "Aucune progression pour ce compte.", prog_ok: "La chronologie semble plausible.", w_fast: "{n} lab(s) résolu(s) moins de 60 secondes après le précédent.", w_span: "{n} labs résolus en seulement {m} minutes.", w_missing: "Labs déclarés ABSENTS de la progression du compte : {l}", t_lab: "Lab", t_at: "Résolu à", t_pts: "Pts", t_h: "Indices", l_acct: "Compte", l_path: "Parcours", studio: "Ouvrir le studio de certificats", tab: "Certificats", none: "Aucune demande ici.", ph: "Rechercher nom, téléphone, e-mail, code…", more: "Afficher plus", pending: "En attente", approved: "Approuvés", rejected: "Refusés", revoked: "Retirés", all: "Tous",
  l_name: "Nom sur le certificat", l_code: "Code de suivi", l_date: "Demandé le", l_via: "Contact via", l_phone: "Téléphone", l_email: "E-mail", l_handle: "Identifiant", l_country: "Pays", l_lang: "Langue du certificat",
  l_prog: "Progression déclarée", l_show: "Nom affiché publiquement", l_note: "Message du client", l_id: "N° de certificat", l_issued: "Délivré le", l_by: "Traité par", l_admin: "Note interne", yes: "Oui", no: "Non (initiales)",
  fix: "Nom à imprimer (corrigez les fautes ici)", reply: "Message au client (affiché avec un refus, facultatif)", adm: "Note interne (privée)", approve: "Approuver et délivrer", reject: "Refuser", revoke: "Retirer le certificat", restore: "Rétablir", preview: "Aperçu / télécharger", del: "Supprimer",
  contact: "Contacter le client", wa: "WhatsApp", call: "Appeler", mail: "E-mail", tg: "Telegram", ig: "Instagram", copy: "Copier le message", copied: "Copié ✓",
  q_app: "Délivrer ce certificat au nom de « {n} » ?\nIl sera disponible immédiatement avec le code privé du client.", q_rej: "Refuser cette demande ?", q_rev: "Retirer ce certificat ? Sa page de vérification indiquera qu’il n’est plus valide.", q_del: "Supprimer définitivement cette demande et tout ce qui s’y rattache ?",
  e: "Erreur : ", e_name: "Le nom doit comporter au moins 3 caractères.", pts: "pts", labs: "labs", rank: ["Recrue", "Analyste", "Opérateur", "Élite"],
  style: "Style", dark: "Sombre", light: "Clair", pdf: "PDF", png: "PNG", close: "Fermer", warn_unissued: "Pas encore délivré : aperçu seulement.",
  m_app: "Bonjour {n}, votre certificat VYROXX Cyber Range a été approuvé 🎉\nRécupérez-le ici : {u}\nOuvrez « J’ai un code » et saisissez le code de suivi privé reçu lors de votre demande. Ne le partagez avec personne.",
  m_rej: "Bonjour {n}, merci pour votre demande de certificat VYROXX Cyber Range. Elle n’a malheureusement pas été approuvée cette fois.{r}\nDétails : {u}",
  m_sub: "Votre certificat VYROXX Cyber Range" },
es: { prog: "Comprobar progreso", prog_none: "No hay progreso para esta cuenta.", prog_ok: "La cronología parece plausible.", w_fast: "{n} laboratorio(s) resuelto(s) menos de 60 segundos después del anterior.", w_span: "{n} laboratorios resueltos en solo {m} minutos.", w_missing: "Laboratorios declarados que NO están en el progreso de la cuenta: {l}", t_lab: "Laboratorio", t_at: "Resuelto a las", t_pts: "Pts", t_h: "Pistas", l_acct: "Cuenta", l_path: "Ruta de aprendizaje", studio: "Abrir el estudio de certificados", tab: "Certificados", none: "No hay solicitudes aquí.", ph: "Buscar nombre, teléfono, correo, código…", more: "Ver más", pending: "Pendientes", approved: "Aprobados", rejected: "Rechazados", revoked: "Retirados", all: "Todos",
  l_name: "Nombre en el certificado", l_code: "Código de seguimiento", l_date: "Solicitado", l_via: "Contactar por", l_phone: "Teléfono", l_email: "Correo", l_handle: "Usuario", l_country: "País", l_lang: "Idioma del certificado",
  l_prog: "Progreso declarado", l_show: "Nombre visible públicamente", l_note: "Mensaje del cliente", l_id: "N.º de certificado", l_issued: "Emitido", l_by: "Gestionado por", l_admin: "Nota interna", yes: "Sí", no: "No (iniciales)",
  fix: "Nombre a imprimir (corrige errores aquí)", reply: "Mensaje al cliente (se muestra con el rechazo, opcional)", adm: "Nota interna (privada)", approve: "Aprobar y emitir", reject: "Rechazar", revoke: "Retirar certificado", restore: "Restaurar", preview: "Vista previa / descargar", del: "Eliminar",
  contact: "Contactar al cliente", wa: "WhatsApp", call: "Llamar", mail: "Correo", tg: "Telegram", ig: "Instagram", copy: "Copiar mensaje", copied: "Copiado ✓",
  q_app: "¿Emitir este certificado a nombre de «{n}»?\nEstará disponible de inmediato con el código privado del cliente.", q_rej: "¿Rechazar esta solicitud?", q_rev: "¿Retirar este certificado? Su página de verificación indicará que ya no es válido.", q_del: "¿Eliminar definitivamente esta solicitud y todo lo vinculado?",
  e: "Error: ", e_name: "El nombre debe tener al menos 3 caracteres.", pts: "pts", labs: "labs", rank: ["Novato", "Analista", "Operador", "Élite"],
  style: "Estilo", dark: "Oscuro", light: "Claro", pdf: "PDF", png: "PNG", close: "Cerrar", warn_unissued: "Aún no emitido: solo vista previa.",
  m_app: "Hola {n}, tu certificado de VYROXX Cyber Range fue aprobado 🎉\nRecógelo aquí: {u}\nAbre «Tengo un código» e introduce el código de seguimiento privado que recibiste al enviar tu solicitud. No lo compartas con nadie.",
  m_rej: "Hola {n}, gracias por tu solicitud de certificado de VYROXX Cyber Range. Lamentablemente no fue aprobada esta vez.{r}\nDetalles: {u}",
  m_sub: "Tu certificado de VYROXX Cyber Range" }
};

var ctx = function () { return (window.vxCtx && window.vxCtx()) || { lang: "en" }; };
var L = function () { var l = ctx().lang; return A[l] || A.en; };
var esc = C.esc, $ = function (s, r) { return (r || document).querySelector(s); };
var fb = function () { return window.vxFb; };
var ms = function (x) { return x && x.toMillis ? x.toMillis() : (x && x.seconds ? x.seconds * 1000 : null); };
var fmt = function (s, o) { return String(s).replace(/\{(\w+)\}/g, function (m, k) { return o[k] !== undefined ? o[k] : m; }); };
var LOC = { ar: "ar-MA", en: "en-GB", fr: "fr-FR", es: "es-ES" };
var dt = function (x) { var m = ms(x); return m ? new Date(m).toLocaleString(LOC[ctx().lang] || "en-GB") : "—"; };
var URLC = C.SITE + "/certificate.html#collect";

function css() {
  if ($("#cx-css")) return;
  var s = document.createElement("style"); s.id = "cx-css";
  s.textContent = ".cx-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 12px}.cx-bar input[type=search]{flex:1 1 220px;min-width:0}"
  + ".cx-item{border:1px solid var(--line);border-radius:16px;margin:0 0 10px;background:color-mix(in srgb,var(--surface) 92%,transparent)}.cx-item[open]{border-color:var(--accent)}"
  + ".cx-item>summary{list-style:none;cursor:pointer;display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;padding:12px 16px}.cx-item>summary::-webkit-details-marker{display:none}"
  + ".cx-item>summary b{font-size:16px}.cx-item>summary .sp{flex:1}.cx-body{padding:4px 16px 16px;border-top:1px solid var(--line)}"
  + ".cx-f{display:flex;gap:8px;margin:6px 0;font-size:14.5px}.cx-f>span:first-child{color:var(--muted);flex:0 0 150px}.cx-f>span:last-child{min-width:0;overflow-wrap:anywhere}"
  + ".cx-tags{display:flex;flex-wrap:wrap;gap:6px}.cx-tags i{font-style:normal;font-size:12.5px;font-weight:700;padding:1px 10px;border-radius:99px;border:1px solid var(--line)}"
  + ".cx-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;align-items:center}.cx-body textarea,.cx-body input[type=text]{width:100%;margin-top:6px}"
  + ".cx-st{font-size:12.5px;font-weight:800;padding:2px 11px;border-radius:99px;border:1px solid}.cx-st.pending{color:var(--warn,#d98e04)}.cx-st.approved{color:var(--ok,#1c9b63)}.cx-st.rejected,.cx-st.revoked{color:var(--hot)}"
  + ".cx-err{color:var(--hot);font-size:14px;margin:8px 0 0}.cx-dlg{border:1.5px solid var(--accent);border-radius:20px;padding:16px;max-width:min(96vw,1100px);width:100%;background:var(--surface);color:var(--ink)}"
  + ".cx-dlg::backdrop{background:rgba(0,0,0,.6)}.cx-dlg canvas{width:100%;height:auto;border-radius:12px;display:block}.cx-pick{display:inline-flex;gap:6px;flex-wrap:wrap}"
  + "@media(max-width:640px){.cx-f{flex-direction:column;gap:0}.cx-f>span:first-child{flex:none}}";
  document.head.appendChild(s);
  if (!$("#cx-fonts")) { var l = document.createElement("link"); l.id = "cx-fonts"; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;700&display=swap"; document.head.appendChild(l); }
}

/* ---------- data ---------- */
async function load() {
  if (!ctx().canCerts) { S.list = []; return; }
  var f = fb();
  try {
    var q = await f.getDocs(f.collection(f.db, "certs"));
    S.list = q.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); }).sort(function (a, b) { return (ms(b.createdAt) || 0) - (ms(a.createdAt) || 0); });
    S.err = "";
  } catch (e) { S.list = S.list || []; S.err = (e && e.code) || "error"; }
}
function count() { return (S.list || []).filter(function (x) { return (x.status || "pending") === "pending"; }).length; }
function label() { var n = count(); return L().tab + (n ? " (" + n + ")" : ""); }

/* ---------- render ---------- */
function masked(c) { return "VXC-•••••-" + String(c).slice(-4); }
function viaLabel(v) { var t = L(); return { whatsapp: t.wa, call: t.call, email: t.mail, telegram: t.tg, instagram: t.ig }[v] || v; }
function contactLinks(r, text, subj) {
  var t = L(), out = [], phone = String(r.phone || "").replace(/[^\d]/g, ""), h = String(r.handle || "").replace(/^@/, "");
  if (phone) { out.push('<a class="btn alt sm" target="_blank" rel="noopener noreferrer" href="https://wa.me/' + phone + "?text=" + encodeURIComponent(text) + '">' + esc(t.wa) + "</a>"); out.push('<a class="btn alt sm" href="tel:+' + phone + '">' + esc(t.call) + "</a>"); }
  if (r.email) out.push('<a class="btn alt sm" href="mailto:' + esc(r.email) + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(text) + '">' + esc(t.mail) + "</a>");
  if (h && r.via === "telegram") out.push('<a class="btn alt sm" target="_blank" rel="noopener noreferrer" href="https://t.me/' + encodeURIComponent(h) + '">' + esc(t.tg) + "</a>");
  if (h && r.via === "instagram") out.push('<a class="btn alt sm" target="_blank" rel="noopener noreferrer" href="https://instagram.com/' + encodeURIComponent(h) + '">' + esc(t.ig) + "</a>");
  out.push('<button type="button" class="btn alt sm" data-cx="copy" data-id="' + esc(r.id) + '">' + esc(t.copy) + "</button>");
  return out.join("");
}
function msgFor(r) {
  var t = A[r.lang] || A.en, st = r.status || "pending";
  var rep = r.reply ? "\n" + r.reply : "";
  return fmt(st === "rejected" ? t.m_rej : t.m_app, { n: r.name, u: URLC, r: rep });
}
function card(r) {
  var t = L(), st = r.status || "pending", F = function (k, v) { return '<div class="cx-f"><span>' + esc(k) + "</span><span>" + v + "</span></div>"; }, ltr = function (x) { return x ? '<span dir="ltr">' + esc(x) + "</span>" : "—"; };
  var labs = (r.labs || []).map(function (id) { return "<i>" + esc((C.LABS[id] && C.LABS[id].n[ctx().lang]) || id) + "</i>"; }).join("");
  var rank = t.rank[r.rank || 0];
  var h = '<details class="cx-item" data-id="' + esc(r.id) + '"><summary><b dir="auto">' + esc(r.name) + '</b><span class="cx-st ' + st + '">' + esc(t[st]) + '</span><span class="muted" dir="ltr">' + esc(r.points) + " " + esc(t.pts) + " · " + (r.labs || []).length + "/" + (C.PATHS[r.path] ? C.PATHS[r.path].labs.length : C.LAB_ORDER.length) + "</span><span class=\"sp\"></span><span class=\"muted\">" + esc(dt(r.createdAt)) + "</span></summary><div class=\"cx-body\">";
  h += F(t.l_code, ltr(masked(r.id))) + F(t.l_date, esc(dt(r.createdAt)));
  h += F(t.l_via, esc(viaLabel(r.via))) + F(t.l_phone, ltr(r.phone)) + F(t.l_email, ltr(r.email)) + (r.handle ? F(t.l_handle, ltr(r.handle)) : "") + F(t.l_country, ltr(r.country)) + F(t.l_lang, esc(String(r.lang || "").toUpperCase()));
  if (r.path && C.PATHS[r.path]) h += F(t.l_path, esc(C.PATHS[r.path].n[ctx().lang]));
  h += F(t.l_prog, esc(rank) + " · " + esc(r.points) + "/" + (C.PATHS[r.path] ? C.pathMax(r.path) : C.MAXPTS)) + '<div class="cx-f"><span></span><span class="cx-tags">' + labs + "</span></div>";
  h += F(t.l_show, esc(r.showName === false ? t.no : t.yes));
  if (r.note) h += F(t.l_note, '<span style="white-space:pre-wrap" dir="auto">' + esc(r.note) + "</span>");
  if (r.certId) h += F(t.l_id, ltr(r.certId)) + F(t.l_issued, esc(dt(r.issuedAt)));
  if (r.handledBy) h += F(t.l_by, ltr(r.handledBy) + " · " + esc(dt(r.handledAt)));
  if (r.adminNote) h += F(t.l_admin, '<span style="white-space:pre-wrap" dir="auto">' + esc(r.adminNote) + "</span>");
  if (st !== "approved" && st !== "revoked") h += '<label class="muted" style="display:block;margin-top:12px;font-size:13px">' + esc(t.fix) + '</label><input type="text" data-cx-name maxlength="80" dir="auto" value="' + esc(r.name) + '">';
  if (st === "pending" || st === "rejected") h += '<label class="muted" style="display:block;margin-top:10px;font-size:13px">' + esc(t.reply) + '</label><textarea data-cx-reply rows="2" maxlength="300" dir="auto">' + esc(r.reply || "") + "</textarea>";
  h += '<label class="muted" style="display:block;margin-top:10px;font-size:13px">' + esc(t.adm) + '</label><textarea data-cx-adm rows="2" maxlength="1000" dir="auto">' + esc(r.adminNote || "") + "</textarea>";
  h += '<div class="cx-acts">';
  if (st === "pending" || st === "rejected") h += '<button type="button" class="btn sm" data-cx="approve" data-id="' + esc(r.id) + '">' + esc(t.approve) + "</button>";
  if (st === "pending") h += '<button type="button" class="btn alt sm danger" data-cx="reject" data-id="' + esc(r.id) + '">' + esc(t.reject) + "</button>";
  if (st === "approved") h += '<button type="button" class="btn alt sm danger" data-cx="revoke" data-id="' + esc(r.id) + '">' + esc(t.revoke) + "</button>";
  if (st === "revoked") h += '<button type="button" class="btn sm" data-cx="restore" data-id="' + esc(r.id) + '">' + esc(t.restore) + "</button>";
  h += '<button type="button" class="btn alt sm" data-cx="preview" data-id="' + esc(r.id) + '">' + esc(t.preview) + "</button>";
  if (ctx().isOwner) h += '<button type="button" class="btn alt sm danger" data-cx="del" data-id="' + esc(r.id) + '">' + esc(t.del) + "</button>";
  h += "</div>";
  if (r.uid) h += '<div class="cx-acts"><button type="button" class="btn alt sm" data-cx="prog" data-id="' + esc(r.id) + '">' + esc(t.prog) + '</button></div><div data-prog></div>';
  h += '<div style="margin-top:14px"><div class="muted" style="font-size:13px;margin-bottom:6px">' + esc(t.contact) + '</div><div class="cx-acts" style="margin:0">' + contactLinks(r, msgFor(r), t.m_sub) + "</div></div>";
  return h + '<p class="cx-err" data-cx-err></p></div></details>';
}
function render() {
  var box = $("#tab_certs"); if (!box || box.hidden) return;
  css(); var t = L();
  if (!ctx().canCerts) { box.innerHTML = ""; return; }
  if (!S.list) { box.innerHTML = '<p class="muted">…</p>'; return; }
  var open = {}; box.querySelectorAll("details[open]").forEach(function (d) { open[d.dataset.id] = 1; });
  var ST = ["pending", "approved", "rejected", "revoked"], cnt = function (s) { return S.list.filter(function (x) { return (x.status || "pending") === s; }).length; };
  var q = S.q.trim().toLowerCase();
  var rows = S.list.filter(function (x) { return (S.f === "all" || (x.status || "pending") === S.f) && (!q || [x.name, x.phone, x.email, x.handle, x.id, x.certId].join(" ").toLowerCase().indexOf(q) >= 0); });
  var h = '<div class="cx-bar"><a class="btn sm" href="vx-control-certs-a93d5e1f7b26.html" target="_blank" rel="noopener">' + esc(t.studio) + "</a></div>" + '<div class="cx-bar">' + ST.map(function (s) { return '<button type="button" class="tabbtn" data-cx-f="' + s + '" aria-pressed="' + (S.f === s) + '">' + esc(t[s]) + " (" + cnt(s) + ")</button>"; }).join("")
    + '<button type="button" class="tabbtn" data-cx-f="all" aria-pressed="' + (S.f === "all") + '">' + esc(t.all) + " (" + S.list.length + ")</button></div>"
    + '<div class="cx-bar"><input type="search" id="cxQ" dir="auto" placeholder="' + esc(t.ph) + '" value="' + esc(S.q) + '" autocomplete="off"></div>';
  if (S.err) h += '<p class="cx-err">' + esc(t.e + S.err) + "</p>";
  h += rows.length ? rows.slice(0, S.n).map(card).join("") : '<p class="muted">' + esc(t.none) + "</p>";
  if (rows.length > S.n) h += '<button type="button" class="btn alt bm" data-cx="more">' + esc(t.more) + " (" + (rows.length - S.n) + ")</button>";
  box.innerHTML = h;
  box.querySelectorAll("details").forEach(function (d) { if (open[d.dataset.id]) d.open = true; });
}

/* ---------- actions ---------- */
function find(id) { return (S.list || []).filter(function (x) { return x.id === id; })[0]; }
function initials(n) { return C.initials(n); }
async function act(kind, id, root) {
  var r = find(id), t = L(), f = fb(), me = ctx().email, err = $("[data-cx-err]", root); if (!r) return;
  var nameEl = $("[data-cx-name]", root), replyEl = $("[data-cx-reply]", root), admEl = $("[data-cx-adm]", root);
  var name = nameEl ? nameEl.value.replace(/\s+/g, " ").trim() : r.name, reply = replyEl ? replyEl.value.trim() : (r.reply || ""), adm = admEl ? admEl.value.trim() : (r.adminNote || "");
  var db = f.db, refC = f.doc(db, "certs", id), refS = f.doc(db, "certStatus", id), now = f.serverTimestamp();
  err.textContent = "";
  try {
    if (kind === "approve" || kind === "restore") {
      if (name.length < 3) { err.textContent = t.e_name; return; }
      if (kind === "approve" && !confirm(fmt(t.q_app, { n: name }))) return;
      var certId = r.certId || C.newCertId(), b = f.writeBatch(db), pub = r.showName === false ? initials(name) : name;
      var up = { status: "approved", handledBy: me, handledAt: now, adminNote: adm, name: name };
      if (!r.certId) { up.certId = certId; up.issuedAt = now; }
      b.update(refC, up);
      var st = { status: "approved", updatedAt: now, certId: certId, name: name, lang: r.lang, labs: r.labs, points: r.points, rank: r.rank, reply: "" };
      if (r.path) st.path = r.path;
      st.issuedAt = r.issuedAt || now; b.update(refS, st);
      var vd = { name: pub, points: r.points, rank: r.rank, labs: r.labs, issuedAt: r.issuedAt || now, valid: true, by: me };
      if (r.path) vd.path = r.path;
      b.set(f.doc(db, "certVerify", certId), vd);
      await b.commit();
    } else if (kind === "reject") {
      if (!confirm(t.q_rej)) return;
      var b2 = f.writeBatch(db);
      b2.update(refC, { status: "rejected", handledBy: me, handledAt: now, adminNote: adm });
      b2.update(refS, { status: "rejected", updatedAt: now, reply: reply });
      await b2.commit();
    } else if (kind === "revoke") {
      if (!confirm(t.q_rev)) return;
      var b3 = f.writeBatch(db);
      b3.update(refC, { status: "revoked", handledBy: me, handledAt: now, adminNote: adm });
      b3.update(refS, { status: "revoked", updatedAt: now });
      if (r.certId) b3.update(f.doc(db, "certVerify", r.certId), { valid: false, by: me });
      await b3.commit();
    } else if (kind === "del") {
      if (!confirm(t.q_del)) return;
      await f.deleteDoc(refC); try { await f.deleteDoc(refS); } catch (e1) {} if (r.certId) { try { await f.deleteDoc(f.doc(db, "certVerify", r.certId)); } catch (e2) {} }
      S.list = S.list.filter(function (x) { return x.id !== id; }); render(); notify(); return;
    }
    await load(); render(); notify();
  } catch (e) { err.textContent = t.e + ((e && e.code) || e); }
}
function notify() { if (window.vxCertChanged) window.vxCertChanged(); }

/* ---------- account progress check ---------- */
async function checkProgress(id, root) {
  var r = find(id), t = L(), f = fb(), box = $("[data-prog]", root); if (!r || !r.uid) return;
  box.innerHTML = '<p class="muted">…</p>';
  try {
    var snap = await f.getDoc(f.doc(f.db, "rangeProgress", r.uid));
    if (!snap.exists()) { box.innerHTML = '<p class="cx-err">' + esc(t.prog_none) + "</p>"; return; }
    var d = snap.data(), sv = d.solved || {}, ids = Object.keys(sv).sort(function (a, b) { return (sv[a].at || 0) - (sv[b].at || 0); });
    var rows = ids.map(function (k) { var e = sv[k]; return "<tr><td>" + esc((C.LABS[k] && C.LABS[k].n[ctx().lang]) || k) + "</td><td>" + esc(e.at ? new Date(e.at).toLocaleString(LOC[ctx().lang] || "en-GB") : "—") + "</td><td>" + esc(e.pts) + "</td><td>" + esc(e.h || 0) + "</td></tr>"; }).join("");
    var warn = [], fast = 0, i;
    for (i = 1; i < ids.length; i++) if ((sv[ids[i]].at || 0) - (sv[ids[i - 1]].at || 0) < 60000) fast++;
    if (fast) warn.push(fmt(t.w_fast, { n: fast }));
    if (ids.length >= 5) { var span = Math.round(((sv[ids[ids.length - 1]].at || 0) - (sv[ids[0]].at || 0)) / 60000); if (span < ids.length * 2) warn.push(fmt(t.w_span, { n: ids.length, m: span })); }
    var miss = (r.labs || []).filter(function (x) { return !sv[x]; });
    if (miss.length) warn.push(fmt(t.w_missing, { l: miss.join(", ") }));
    box.innerHTML = '<div class="tblw" style="max-height:260px;overflow:auto;border:1px solid var(--line);border-radius:10px;margin-top:8px"><table style="width:100%;border-collapse:collapse;font-size:13px"><tr><th style="text-align:start;padding:4px 8px">' + esc(t.t_lab) + '</th><th style="text-align:start;padding:4px 8px">' + esc(t.t_at) + '</th><th style="text-align:start;padding:4px 8px">' + esc(t.t_pts) + '</th><th style="text-align:start;padding:4px 8px">' + esc(t.t_h) + "</th></tr>" + rows + "</table></div>"
      + (warn.length ? warn.map(function (w) { return '<p class="cx-err">⚠ ' + esc(w) + "</p>"; }).join("") : '<p style="color:var(--ok);margin:8px 0 0">✓ ' + esc(t.prog_ok) + "</p>");
  } catch (e) { box.innerHTML = '<p class="cx-err">' + esc(t.e + ((e && e.code) || e)) + "</p>"; }
}

/* ---------- preview / download dialog ---------- */
function dataFor(r) {
  return { name: (S.edit && S.edit.id === r.id ? S.edit.name : "") || r.name, lang: pv.lang, path: r.path || "", labs: r.labs, points: r.points, rank: r.rank, certId: r.certId || "", issuedAt: ms(r.issuedAt) || Date.now() };
}
async function paintDlg() {
  var r = find(pv.id); if (!r || !dlg) return;
  var issued = (r.status === "approved" || r.status === "revoked") && r.certId;
  await C.fonts(); C.draw($("canvas", dlg), dataFor(r), { style: pv.style, preview: !issued });
  $("[data-cx-warn]", dlg).textContent = issued ? "" : L().warn_unissued;
}
function openPreview(id, root) {
  var r = find(id), t = L(); if (!r) return; css();
  var ne = root && $("[data-cx-name]", root); S.edit = ne ? { id: id, name: ne.value.trim() } : null;
  pv = { id: id, style: "dark", lang: r.lang || "en" };
  if (!dlg) { dlg = document.createElement("dialog"); dlg.className = "cx-dlg"; document.body.appendChild(dlg); dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); }); }
  dlg.innerHTML = '<div class="cx-acts" style="margin:0 0 10px"><span class="cx-pick">' + ["dark", "light"].map(function (s) { return '<button type="button" class="tabbtn" data-cx-s="' + s + '" aria-pressed="' + (pv.style === s) + '">' + esc(t[s]) + "</button>"; }).join("") + "</span>"
    + '<span class="cx-pick">' + ["en", "ar", "fr", "es"].map(function (l) { return '<button type="button" class="tabbtn" data-cx-l="' + l + '" aria-pressed="' + (pv.lang === l) + '">' + l.toUpperCase() + "</button>"; }).join("") + "</span><span class=\"sp\" style=\"flex:1\"></span>"
    + '<button type="button" class="btn sm" data-cx-x="pdf">' + esc(t.pdf) + '</button><button type="button" class="btn alt sm" data-cx-x="png">' + esc(t.png) + '</button><button type="button" class="btn alt sm" data-cx-x="close">' + esc(t.close) + "</button></div>"
    + '<p class="muted" data-cx-warn style="margin:0 0 8px"></p><canvas></canvas>';
  dlg.onclick = async function (e) {
    var b = e.target.closest("button"); if (e.target === dlg) { dlg.close(); return; } if (!b) return;
    if (b.dataset.cxS) { pv.style = b.dataset.cxS; dlg.querySelectorAll("[data-cx-s]").forEach(function (x) { x.setAttribute("aria-pressed", String(x.dataset.cxS === pv.style)); }); paintDlg(); }
    else if (b.dataset.cxL) { pv.lang = b.dataset.cxL; dlg.querySelectorAll("[data-cx-l]").forEach(function (x) { x.setAttribute("aria-pressed", String(x.dataset.cxL === pv.lang)); }); paintDlg(); }
    else if (b.dataset.cxX === "close") dlg.close();
    else if (b.dataset.cxX) {
      var rr = find(pv.id), cv = document.createElement("canvas"), d = dataFor(rr), issued = (rr.status === "approved" || rr.status === "revoked") && rr.certId;
      await C.fonts(); C.draw(cv, d, { style: pv.style, preview: !issued });
      var base = "VYROXX-CyberRange-Certificate-" + (rr.certId || "PREVIEW");
      if (b.dataset.cxX === "pdf") C.save(await C.pdf(cv, d, { preview: !issued }), base + ".pdf"); else C.save(await C.toBlob(cv, "image/png"), base + ".png");
    }
  };
  dlg.showModal(); paintDlg();
}

/* ---------- events (delegated on the tab container) ---------- */
document.addEventListener("click", function (e) {
  var box = $("#tab_certs"); if (!box || !box.contains(e.target)) return;
  var fb2 = e.target.closest("[data-cx-f]"); if (fb2) { S.f = fb2.dataset.cxF; S.n = 20; render(); return; }
  var b = e.target.closest("[data-cx]"); if (!b) return;
  var k = b.dataset.cx, root = b.closest("details");
  if (k === "more") { S.n += 20; render(); }
  else if (k === "preview") openPreview(b.dataset.id, root);
  else if (k === "prog") checkProgress(b.dataset.id, root);
  else if (k === "copy") { var r = find(b.dataset.id), ta = root && $("[data-cx-reply]", root); var rr = Object.assign({}, r, ta ? { reply: ta.value.trim() } : {}); var txt = msgFor(rr), done = function () { b.textContent = L().copied; setTimeout(function () { b.textContent = L().copy; }, 1500); }; if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, done); else done(); }
  else act(k, b.dataset.id, root);
});
document.addEventListener("input", function (e) { if (e.target && e.target.id === "cxQ") { S.q = e.target.value; S.n = 20; var p = e.target.selectionStart; render(); var i = $("#cxQ"); if (i) { i.focus(); try { i.setSelectionRange(p, p); } catch (x) {} } } });

window.VXCertAdmin = { load: load, render: render, label: label, count: count };
})();
