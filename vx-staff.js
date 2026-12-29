// One list of staff permissions, shared by the admin panel and the Control Center.
// Every text is: ar|en|fr|es
window.VXSTAFF=(function(){
var G=[
["📨","الطلبات والدفع|Requests and payment|Demandes et paiement|Solicitudes y pagos",[
 ["viewRequests","عرض الطلبات وتتبعها|View requests|Voir les demandes|Ver solicitudes"],
 ["editRequests","تغيير حالة الطلبات|Change request status|Modifier le statut|Cambiar estado"],
 ["editPayment","تحديد حالة الدفع|Set payment status|Définir le paiement|Fijar el pago"]]],
["👥","العملاء والآراء|Customers and reviews|Clients et avis|Clientes y opiniones",[
 ["viewUsers","عرض العملاء والزوار|View customers and visitors|Voir clients et visiteurs|Ver clientes y visitantes"],
 ["banUsers","حظر العملاء ورفع الحظر|Ban and unban|Bannir et débannir|Bloquear y desbloquear",1],
 ["moderateReviews","مراجعة الآراء ونشرها|Moderate reviews|Modérer les avis|Moderar opiniones"]]],
["🚩","البلاغات|Reports|Signalements|Denuncias",[
 ["viewReports","عرض البلاغات|View reports|Voir les signalements|Ver denuncias",1],
 ["editReports","معالجة البلاغات|Handle reports|Traiter les signalements|Gestionar denuncias",1]]],
["🎓","الأكاديمية|Academy|Académie|Academia",[
 ["academy","إدارة الدورات والدروس والامتحانات|Manage courses, lessons and exams|Gérer cours et examens|Gestionar cursos y exámenes"]]],
["🔐","التحكم في الوصول|Access control|Contrôle d’accès|Control de acceso",[
 ["access","المنصات وأكواد وطلبات الدخول|Platforms, codes and access requests|Plateformes, codes et demandes|Plataformas, códigos y solicitudes",1]]],
["📜","العقود والشهادات|Contracts and certificates|Contrats et certificats|Contratos y certificados",[
 ["contracts","مولّد العقود|Contract generator|Générateur de contrats|Generador de contratos",1],
 ["certs","استوديو الشهادات وطلباتها|Certificate studio and requests|Studio de certificats|Estudio de certificados",1]]],
["🎛️","مركز التحكم|Control Center|Centre de contrôle|Centro de control",[
 ["control","دخول كامل|Full access|Accès complet|Acceso completo",1],
 ["ctlSwitch","الإيقاف والاستئناف والجدولة|Stop, resume and schedule|Arrêt et planification|Parar y programar",1],
 ["ctlContent","الرسائل وشريط الإعلان|Messages and banner|Messages et bandeau|Mensajes y barra"]]]];
var ALL=["all","كل الصلاحيات|All permissions|Toutes les permissions|Todos los permisos"],
NOTE="لا تشمل: العقود والشهادات ومركز التحكم|Not included: contracts, certificates, Control Center|Exclus : contrats, certificats, centre de contrôle|Excluye: contratos, certificados, centro de control",
EXCL=["contracts","certs","control","ctlSwitch","ctlContent"],
DEP={editRequests:"viewRequests",editPayment:"viewRequests",banUsers:"viewUsers",editReports:"viewReports"},
TPL=[["دعم|Support|Support|Soporte",["viewRequests","editRequests","viewUsers"]],["محاسبة|Finance|Finance|Finanzas",["viewRequests","editPayment"]],["إشراف|Moderator|Modération|Moderación",["moderateReviews","viewReports","editReports"]],["مدير الأكاديمية|Academy manager|Académie|Academia",["academy"]],["مسؤول الوصول|Access manager|Accès|Accesos",["access","viewUsers"]],["كل الصلاحيات|Everything|Tout|Todo",["all"]],["مسح|Clear|Effacer|Limpiar",[]]];
var keys=["all"];G.forEach(function(g){g[2].forEach(function(p){keys.push(p[0])})});
function html(m,attr,name,lang){
 var i=Math.max(0,["ar","en","fr","es"].indexOf(lang)),x=function(s){return s.split("|")[i]},isNew=!/data-(e|email)=/.test(attr);
 function box(k,label,warn){var cov=m.all===true&&k!=="all"&&EXCL.indexOf(k)<0;
  return'<label><input type="checkbox" '+attr+' data-'+name+'="'+k+'"'+(cov||m[k]===true?" checked":"")+(cov?" disabled":"")+'><span>'+label+(warn?' <b title="⚠">⚠</b>':"")+'</span></label>'}
 return'<div class="vxst">'+(isNew?'<p>'+TPL.map(function(t,n){return'<button type="button" data-vxt="'+n+'">'+x(t[0])+'</button>'}).join("")+'</p>':"")
  +'<div class="vxall">'+box("all",x(ALL[1])+' <small>'+x(NOTE)+'</small>')+'</div><div class="vxg">'
  +G.map(function(g){var on=g[2].filter(function(p){return m[p[0]]===true||(m.all===true&&EXCL.indexOf(p[0])<0)}).length;
   return'<fieldset><legend>'+g[0]+" "+x(g[1])+' <em>'+on+"/"+g[2].length+'</em></legend>'+g[2].map(function(p){return box(p[0],x(p[1]),p[2])}).join("")+'</fieldset>'}).join("")+'</div></div>'}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-vxt]");if(!b)return;e.preventDefault();e.stopPropagation();
 var r=b.closest(".vxst"),want=TPL[+b.dataset.vxt][1],all=r.querySelectorAll("input");
 all.forEach(function(c){var k=c.dataset.perm||c.dataset.p;c.disabled=false;c.checked=want.indexOf(k)>=0||(want[0]==="all"&&EXCL.indexOf(k)<0)});
 all[0].dispatchEvent(new Event("change",{bubbles:true}))},true);
document.addEventListener("change",function(e){var c=e.target,r=c.closest&&c.closest(".vxst");if(!r)return;
 r.querySelectorAll("fieldset").forEach(function(f){f.querySelector("em").textContent=f.querySelectorAll("input:checked").length+"/"+f.querySelectorAll("input").length});
 var d=c.checked&&DEP[c.dataset.perm||c.dataset.p];if(!d)return;var o=r.querySelector('[data-perm="'+d+'"],[data-p="'+d+'"]');
 if(o&&!o.checked){o.checked=true;o.dispatchEvent(new Event("change",{bubbles:true}))}},true);
var s=document.createElement("style");s.textContent=".vxst{grid-column:1/-1;width:100%;margin:8px 0}.vxst p{display:flex;flex-wrap:wrap;gap:6px}.vxst button{font:inherit;font-size:13px;padding:4px 14px;border-radius:99px;cursor:pointer;background:transparent;color:inherit;border:1px solid var(--line,#ccc)}.vxg{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}.vxst fieldset,.vxall{border:1px solid var(--line,#ccc);border-radius:16px;padding:10px 14px;margin:0}.vxall{margin-bottom:12px;border-color:var(--accent,#0F8B8D)}.vxst legend{font-weight:700;padding:0 8px}.vxst em{font-style:normal;font-size:12px;color:var(--accent,#0F8B8D)}.vxst label{display:flex;gap:10px;align-items:flex-start;margin:0;padding:6px 4px;border-radius:10px;cursor:pointer;font-weight:400;font-size:14px}.vxst label:has(:checked){background:color-mix(in srgb,var(--accent,#0F8B8D) 11%,transparent)}.vxst input{width:auto;margin:5px 0 0;flex:none}.vxst b{color:#D9482B}.vxst small{display:block;opacity:.7}";
document.head.appendChild(s);
return{html:html,keys:keys}})();
