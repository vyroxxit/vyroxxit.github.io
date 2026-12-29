// Four languages, no emoji and one professional look for the Academy and Access admin pages.
(function(){
var L=["ar","en","fr","es"],lang;try{lang=localStorage.getItem("vx-lang")}catch(e){}if(L.indexOf(lang)<0)lang="ar";
// ar|en|fr|es   (a key ending with ~ is a prefix)
var D=`التحكم في الوصول|Access Hub|Centre d’accès|Centro de accesos
إدارة الأكاديمية|Academy Studio|Studio Académie|Estudio Academia
استوديو الأكاديمية|Academy Studio|Studio Académie|Estudio Academia
مركز الوصول|Access Hub|Centre d’accès|Centro de accesos
افتح المنصات أو اقفلها، وأنشئ الأكواد، وتابع الطلبات والمستخدمين من مكان واحد.|Open or lock platforms, create codes and follow requests and users in one place.|Ouvrez ou verrouillez les plateformes, créez des codes et suivez les demandes.|Abre o bloquea plataformas, crea códigos y sigue las solicitudes.
الدورات والدروس وأسئلة الامتحان والطلاب، مع معاينة الدرس وأنت تكتبه.|Courses, lessons, exams and students, with a live lesson preview.|Cours, leçons, examens et élèves, avec aperçu en direct.|Cursos, lecciones, exámenes y alumnos, con vista previa.
تنبيه: قفل الصفحات يحمي الواجهة. الحماية الفعلية على الخادم تشمل حاليًا تقدّم Cyber Range.|Note: locking pages protects the interface. Server protection currently covers Cyber Range progress.|Note : le verrouillage protège l’interface. La protection serveur couvre la progression Cyber Range.|Nota: el bloqueo protege la interfaz. La protección del servidor cubre el progreso de Cyber Range.
تنبيه: صفحة الطلاب لم ترتبط بهذه البيانات بعد.|Note: the student page is not linked to this data yet.|Note : la page élève n’est pas encore liée.|Nota: la página del alumno aún no está vinculada.
مركز التحكم|Control Center|Centre de contrôle|Centro de control
تسجيل الخروج|Sign out|Déconnexion|Cerrar sesión
الدخول بحساب Google|Sign in with Google|Connexion Google|Entrar con Google
معاينة مباشرة|Live preview|Aperçu en direct|Vista previa
معاينة|Preview|Aperçu|Vista previa
المنصات|Platforms|Plateformes|Plataformas
مفتوحة|Open|Ouvertes|Abiertas
أكواد نشطة|Active codes|Codes actifs|Códigos activos
طلبات جديدة|New requests|Nouvelles demandes|Solicitudes nuevas
الأكواد|Codes|Codes|Códigos
الطلبات|Requests|Demandes|Solicitudes
المستخدمون|Users|Utilisateurs|Usuarios
السجل|Log|Journal|Registro
مفتوحة للجميع|Open to everyone|Ouverte à tous|Abierta a todos
للمصرح لهم فقط|Authorised only|Autorisés uniquement|Solo autorizados
مقفلة|Locked|Verrouillée|Bloqueada
بتصريح|By permit|Sur autorisation|Con permiso
مدفوعة|Paid|Payante|De pago
مجانية|Free|Gratuite|Gratuita
كود سريع|Quick code|Code rapide|Código rápido
اجعلها مجانية|Make free|Rendre gratuite|Hacer gratuita
اجعلها مدفوعة|Make paid|Rendre payante|Hacer de pago
منصة جديدة|New platform|Nouvelle plateforme|Nueva plataforma
المعرف بالإنجليزية|ID in English|Identifiant en anglais|ID en inglés
اسم المنصة|Platform name|Nom de la plateforme|Nombre
إضافة|Add|Ajouter|Añadir
إضافة المنصات الأربع الحالية|Add the four current platforms|Ajouter les quatre plateformes|Añadir las cuatro plataformas
كود جديد|New code|Nouveau code|Nuevo código
المنصة|Platform|Plateforme|Plataforma
أيام الوصول|Access days|Jours d’accès|Días de acceso
عدد المستخدمين|Number of users|Nombre d’utilisateurs|Número de usuarios
خيارات متقدمة|Advanced options|Options avancées|Opciones avanzadas
كود يدوي (فارغ = تلقائي)|Manual code (empty = automatic)|Code manuel (vide = auto)|Código manual (vacío = auto)
يبدأ|Starts|Début|Inicio
ينتهي|Ends|Fin|Fin
خاص ببريد (اختياري)|Only for this email (optional)|Réservé à un e-mail (option)|Solo para un correo (opcional)
إنشاء ونسخ|Create and copy|Créer et copier|Crear y copiar
كل الحالات|All states|Tous les états|Todos
النشطة فقط|Active only|Actifs|Activos
غير النشطة|Inactive|Inactifs|Inactivos
ابحث بالكود أو البريد أو المنصة|Search code, email or platform|Chercher code, e-mail, plateforme|Buscar código, correo o plataforma
ملغي|Cancelled|Annulé|Anulado
منتهي|Expired|Expiré|Caducado
مستعمل|Used|Utilisé|Usado
لم يبدأ|Not started|Pas commencé|No iniciado
نشط|Active|Actif|Activo
لم يستعمله أحد|Not used yet|Jamais utilisé|Sin usar
نسخ الرسالة|Copy message|Copier le message|Copiar mensaje
إلغاء|Cancel|Annuler|Anular
إعادة تفعيل|Reactivate|Réactiver|Reactivar
+30 يوم|+30 days|+30 jours|+30 días
حذف|Delete|Supprimer|Eliminar
قيد الانتظار|Pending|En attente|Pendiente
تم التواصل|Contacted|Contacté|Contactado
تمت الموافقة|Approved|Approuvé|Aprobado
مرفوض|Rejected|Refusé|Rechazado
مكتمل|Done|Terminé|Completado
ملاحظة إدارية|Admin note|Note interne|Nota interna
قبول ونسخ الكود|Approve and copy code|Approuver et copier|Aprobar y copiar
حفظ|Save|Enregistrer|Guardar
رفض|Reject|Refuser|Rechazar
لا توجد طلبات بعد.|No requests yet.|Aucune demande.|Sin solicitudes.
له وصول|Has access|Accès actif|Con acceso
منتهٍ|Ended|Terminé|Finalizado
سحب الوصول|Revoke access|Retirer l’accès|Revocar acceso
لا يوجد مستخدمون بعد.|No users yet.|Aucun utilisateur.|Sin usuarios.
الدورات|Courses|Cours|Cursos
الدروس|Lessons|Leçons|Lecciones
الطلاب|Students|Élèves|Alumnos
استيراد|Import|Importer|Importar
دورة جديدة|New course|Nouveau cours|Nuevo curso
المعرّف (مثل linux)|ID (e.g. linux)|Identifiant (ex. linux)|ID (ej. linux)
الترتيب|Order|Ordre|Orden
منشورة للطلاب|Published to students|Publié|Publicado
درس جديد|New lesson|Nouvelle leçon|Nueva lección
+ درس جديد|+ New lesson|+ Nouvelle leçon|+ Nueva lección
ابحث في الدروس|Search lessons|Chercher une leçon|Buscar lecciones
تعديل|Edit|Modifier|Editar
نسخ|Copy|Copier|Copiar
معرّف الدرس (مثل linux.users)|Lesson ID (e.g. linux.users)|ID de leçon (ex. linux.users)|ID de lección (ej. linux.users)
معرّف الدورة|Course ID|ID du cours|ID del curso
لا شيء|Nothing|Rien|Nada
يُفتح بعد النجاح في|Unlocks after passing|S’ouvre après réussite de|Se abre tras aprobar
أوامر التمرين المقبولة (أمر في كل سطر)|Accepted commands (one per line)|Commandes acceptées (une par ligne)|Comandos aceptados (uno por línea)
الشرح|Explanation|Explication|Explicación
المفهوم الأساسي|Key concept|Notion clé|Concepto clave
الأمثلة|Examples|Exemples|Ejemplos
المخطط|Diagram|Schéma|Diagrama
السيناريو|Scenario|Scénario|Escenario
التمرين|Exercise|Exercice|Ejercicio
أسئلة الامتحان|Exam questions|Questions d’examen|Preguntas
الخيارات (خيار في كل سطر)|Options (one per line)|Choix (un par ligne)|Opciones (una por línea)
رقم الإجابة الصحيحة (1، 2، 3...)|Correct answer number (1, 2, 3...)|Numéro de la bonne réponse|Número de la respuesta correcta
حذف السؤال|Delete question|Supprimer la question|Eliminar pregunta
+ سؤال|+ Question|+ Question|+ Pregunta
حفظ ونشر|Save and publish|Enregistrer et publier|Guardar y publicar
رجوع|Back|Retour|Volver
إعادة ضبط|Reset|Réinitialiser|Restablecer
نشر|Publish|Publier|Publicar
ملف الدروس الخاص. لا ترفعه إلى GitHub.|Private lessons file. Do not upload it to GitHub.|Fichier privé. Ne le publiez pas sur GitHub.|Archivo privado. No lo subas a GitHub.
الاسم~|Name |Nom |Nombre 
العنوان~|Title |Titre |Título 
السؤال~|Question |Question |Pregunta 
الشرح:~|Explanation:|Explication :|Explicación:
خطأ:~|Error:|Erreur :|Error:
تم:~|Done:|Fait :|Hecho:
طلاب حاولوا الامتحان:~|Students who took the exam:|Élèves ayant passé l’examen :|Alumnos examinados:
لا توجد صلاحية، أو لم تُنشر القواعد الجديدة:~|No permission, or the new rules are not published:|Pas d’autorisation, ou règles non publiées :|Sin permiso o reglas sin publicar:`.split("\n").map(function(l){return l.split("|")});
var M={},P=[];D.forEach(function(r){if(/~$/.test(r[0])){r[0]=r[0].slice(0,-1);P.push(r)}else M[r[0]]=r});
function tr(s){var c=s.replace(/^[\p{Extended_Pictographic}\uFE0F\s]+/u,"").trim(),i=L.indexOf(lang);if(M[c])return M[c][i];
 for(var k=0;k<P.length;k++)if(c.indexOf(P[k][0])===0)return (i?P[k][i]:P[k][0])+c.slice(P[k][0].length);return /^\p{Extended_Pictographic}/u.test(s.trim())?c:s}
function node(n){var p=n.parentElement;if(!p||p.closest("script,style,textarea,.paper,.code,.vxl"))return;if(n._ar===undefined)n._ar=n.nodeValue;if(n._ar.trim())n.nodeValue=tr(n._ar)}
function walk(el){if(el.nodeType===3)return node(el);if(el.nodeType!==1)return;
 [el].concat([].slice.call(el.querySelectorAll("[placeholder],[title]"))).forEach(function(e){["placeholder","title"].forEach(function(a){if(e.hasAttribute(a)){e["_"+a]=e["_"+a]||e.getAttribute(a);e.setAttribute(a,tr(e["_"+a]))}})});
 var w=document.createTreeWalker(el,4),n;while(n=w.nextNode())node(n)}
var oc=window.confirm,op=window.prompt;window.confirm=function(m){return oc.call(window,tr(m))};window.prompt=function(m,v){return op.call(window,tr(m),v)};
var root=document.documentElement,tools=document.querySelector(".tools"),seg=document.createElement("div");seg.className="vxl";
L.forEach(function(l){var b=document.createElement("button");b.type="button";b.textContent=l==="ar"?"ع":l.toUpperCase();b.dataset.l=l;b.onclick=function(){lang=l;try{localStorage.setItem("vx-lang",l)}catch(e){}apply()};seg.append(b)});
var th=document.getElementById("theme");tools.insertBefore(seg,th);th.textContent="◐";th.addEventListener("click",function(){th.textContent="◐"});
function apply(){root.lang=lang;root.dir=lang==="ar"?"rtl":"ltr";[].forEach.call(seg.children,function(b){b.setAttribute("aria-pressed",b.dataset.l===lang)});walk(document.body);document.title=(document.querySelector("h1")||{}).textContent+" · VYROXX IT"}
var s=document.createElement("style");s.textContent=`body{background:radial-gradient(900px 500px at 0 0,color-mix(in srgb,var(--accent) 17%,transparent),transparent 70%),radial-gradient(800px 450px at 100% 10%,color-mix(in srgb,var(--hot) 10%,transparent),transparent 70%),var(--bg)}
.wrap2{width:min(1320px,94%)}.vxl{display:flex;direction:ltr;border:1px solid var(--line);border-radius:12px;overflow:hidden}.vxl button{font:inherit;font-size:13px;padding:7px 13px;border:0;background:var(--surface);color:var(--ink);cursor:pointer}.vxl [aria-pressed=true]{background:var(--accent);color:var(--on-accent);font-weight:700}
.wrap2>header{border-bottom:1px solid var(--line);margin-bottom:26px}.wrap2 h1{font-weight:800;line-height:1.25;background:linear-gradient(120deg,var(--ink) 35%,var(--accent));-webkit-background-clip:text;background-clip:text;color:transparent}
.nt2{border:1px solid color-mix(in srgb,var(--accent) 40%,var(--line));border-inline-start:5px solid var(--accent);border-radius:14px;padding:12px 18px;background:var(--surface);margin-bottom:18px}
#stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:12px}#stats>*{background:linear-gradient(145deg,color-mix(in srgb,var(--accent) 12%,var(--surface)),var(--surface));border:1px solid color-mix(in srgb,var(--accent) 30%,var(--line));border-radius:18px;padding:14px;text-align:center}#stats b{display:block;font-size:30px;color:var(--accent)}
.tabs{display:flex;flex-wrap:wrap;gap:6px;padding:6px;border-radius:18px;background:var(--surface);border:1px solid var(--line)}.tabs button{flex:1;border-radius:13px}
#view .card,#view fieldset,#view section{border:1px solid var(--line);border-radius:20px;padding:18px 20px;background:var(--surface);margin:0 0 14px}#view .card:hover{border-color:var(--accent);box-shadow:0 20px 34px -26px var(--accent)}#view .row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin:8px 0}
#view input:not([type=checkbox]):not([type=file]),#view select,#view textarea{width:100%;font:inherit;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:9px 14px;margin:4px 0 10px}
.pv{position:sticky;top:12px;border:1px solid var(--line);border-radius:22px;background:var(--surface);padding:14px;box-shadow:0 30px 50px -40px var(--accent)}@media(max-width:900px){.cg{grid-template-columns:1fr}.pv{position:static}}`;
document.head.appendChild(s);
new MutationObserver(function(m){m.forEach(function(x){x.addedNodes.forEach(walk)})}).observe(document.body,{childList:true,subtree:true});
apply();
})();
