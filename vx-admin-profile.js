// Shows each customer's own profile (photo and details) inside the admin panel.
(function(){
const C=["#0F8B8D","#D9482B","#6C4AB6","#1F6FEB","#B7791F","#158F5B","#C2367A","#12263A","#0E7490","#9A3412","#4338CA","#3F6212"];
const eye='<circle cx="39" cy="50" r="5"/><circle cx="61" cy="50" r="5"/>',smile='<path d="M38 66q12 10 24 0" fill="none" stroke="#12263A" stroke-width="4" stroke-linecap="round"/>';
const face=(top,mid=eye+smile)=>top+`<g fill="#12263A">${mid}</g>`;
const head='<circle cx="50" cy="56" r="30" fill="#fff"/>';
const S=[
face('<path d="M50 14v12" stroke="#fff" stroke-width="4"/><circle cx="50" cy="13" r="6" fill="#fff"/><rect x="20" y="27" width="60" height="55" rx="16" fill="#fff"/>'),
face('<path d="M22 20l18 20h20l18-20 4 40q-10 28-32 28T18 60z" fill="#fff"/>'),
face('<circle cx="26" cy="30" r="13" fill="#fff"/><circle cx="74" cy="30" r="13" fill="#fff"/>'+head),
face(head+'<path d="M19 50q2-34 31-34t31 34q-14-20-31-18t-31 18z" fill="#12263A"/>'),
face(head,'<rect x="28" y="43" width="18" height="13" rx="4"/><rect x="54" y="43" width="18" height="13" rx="4"/><path d="M45 48h10" stroke="#12263A" stroke-width="3"/>'+smile),
'<path d="M50 12l32 12v24q0 28-32 42-32-14-32-42V24z" fill="#fff"/><path d="M34 38l16 32 16-32" fill="none" stroke="#12263A" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>',
face('<circle cx="50" cy="52" r="34" fill="#fff"/><rect x="24" y="36" width="52" height="30" rx="15" fill="#9fe8e8"/>'),
face(head+'<path d="M20 38l30-24 30 24z" fill="#FFD166"/>'),
'<rect x="14" y="24" width="72" height="52" rx="10" fill="#fff"/><path d="M28 40l13 10-13 10M50 62h22" fill="none" stroke="#12263A" stroke-width="6" stroke-linecap="round"/>',
face('<path d="M18 30l14-14 8 16h20l8-16 14 14v26q-6 32-32 32T18 56z" fill="#fff"/>',eye+'<path d="M44 62h12l-6 8z"/>'),
'<path d="M50 10q24 18 18 52H32Q26 28 50 10zM32 46L18 68l16-4zm36 0l14 22-16-4z" fill="#fff"/><circle cx="50" cy="36" r="9" fill="#12263A"/><path d="M42 68h16l-8 22z" fill="#FFD166"/>',
face(head+'<path d="M16 58a34 34 0 0168 0" fill="none" stroke="#12263A" stroke-width="7"/><rect x="12" y="52" width="12" height="24" rx="5" fill="#12263A"/><rect x="76" y="52" width="12" height="24" rx="5" fill="#12263A"/>')];
const av=i=>"data:image/svg+xml,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${C[i]}"/>${S[i]}</svg>`);
const src=p=>p?.startsWith("data:image/jpeg")?p:av(+(p?.slice(2))%12||0);
const X={ar:["عرض ملفي الشخصي","رقم العميل","الاسم","البريد الإلكتروني","الهاتف","معلوماتي","تعديل","رجوع","نسخ","نُسخ","حسابي","سجّل الدخول لعرض ملفك"],
en:["View my profile","Customer number","Name","Email","Phone","My details","Edit","Back","Copy","Copied","My account","Sign in to see your profile"],
fr:["Voir mon profil","Numéro client","Nom","E-mail","Téléphone","Mes informations","Modifier","Retour","Copier","Copié","Mon compte","Connectez-vous pour voir votre profil"],
es:["Ver mi perfil","Número de cliente","Nombre","Correo","Teléfono","Mis datos","Editar","Volver","Copiar","Copiado","Mi cuenta","Inicia sesión para ver tu perfil"]};
// ar|en|fr|es
var T=["الملف الشخصي|Personal profile|Profil personnel|Perfil personal","الصورة|Photo|Photo|Foto","المسمى أو المهنة|Job title|Fonction|Puesto","الشركة|Company|Entreprise|Empresa","المدينة (في الملف)|City (profile)|Ville (profil)|Ciudad (perfil)","الموقع الإلكتروني|Website|Site web|Sitio web","تاريخ الميلاد (في الملف)|Birth date (profile)|Naissance (profil)|Nacimiento (perfil)","نبذة عنه|About|À propos|Sobre él","آخر تحديث للملف|Profile updated|Profil mis à jour|Perfil actualizado","لم يملأ ملفه الشخصي بعد|No profile filled in yet|Profil non rempli|Perfil sin completar"];
window.vxProf={};
window.vxProfRows=function(uid,rF,rS,esc,lang){var i=Math.max(0,["ar","en","fr","es"].indexOf(lang)),x=function(n){return T[n].split("|")[i]},p=window.vxProf[uid];
 if(!p)return rS(x(0))+rF(x(0),x(9));
 var ph=String(p.photo||""),m=/^a:(\d{1,2})$/.exec(ph),src=m&&S[+m[1]]!==undefined?av(+m[1]):/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(ph)?ph:"",v=function(s){return s?'<span dir="auto" style="white-space:pre-wrap">'+esc(s)+'</span>':"—"},w=String(p.website||"");
 return rS(x(0))+rF(x(1),src?'<img alt="" width="110" height="110" style="border-radius:50%;object-fit:cover;border:3px solid var(--accent)" src="'+src.replace(/"/g,"%22")+'">':"—")
  +rF(x(2),v(p.job))+rF(x(3),v(p.company))+rF(x(4),v(p.city))
  +rF(x(5),/^https?:\/\//i.test(w)?'<a dir="ltr" target="_blank" rel="noopener noreferrer" href="'+esc(w).replace(/"/g,"&quot;")+'">'+esc(w)+'</a>':v(w))
  +rF(x(6),v(p.birth))+rF(x(7),v(p.bio))
  +rF(x(8),p.updatedAt&&p.updatedAt.seconds?new Date(p.updatedAt.seconds*1000).toLocaleString(lang):"—")};
})();
