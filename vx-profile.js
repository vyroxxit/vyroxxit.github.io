// الملف الشخصي: بطاقة مختصرة في «حسابي» وصفحة كاملة في profile.html
const V="https://www.gstatic.com/firebasejs/10.12.2/firebase-";
const [A,Au,F]=await Promise.all(["app","auth","firestore"].map(m=>import(V+m+".js")));
const page=document.getElementById("profile");
if(page&&!A.getApps().length)A.initializeApp({apiKey:"AIzaSyDcRn9c0mtFmGt_fKZh5KKEM6_kbZq6_e0",authDomain:"vyroxx-it.firebaseapp.com",projectId:"vyroxx-it",appId:"1:546399615544:web:5da34c579291fdc0c6c4cd"});
while(!A.getApps().length)await new Promise(r=>setTimeout(r,150));
const db=F.getFirestore(A.getApp()),auth=Au.getAuth(A.getApp());
const T={ar:["ملفي الشخصي","تغيير الصورة","ارفع صورتك","أو اختر صورة رمزية","المسمى أو المهنة","المدينة","الشركة","الموقع الإلكتروني","تاريخ الميلاد","نبذة عني","حفظ الملف","حُفظ ملفك","تعذر الحفظ","اكتمال الملف","حذف ملفي","حذف الملف الشخصي وصورته؟","ملف الصورة غير صالح"],
en:["My profile","Change photo","Upload your photo","Or pick an avatar","Job title","City","Company","Website","Birth date","About me","Save profile","Profile saved","Could not save","Profile completion","Delete profile","Delete your profile and photo?","Invalid image"],
fr:["Mon profil","Changer la photo","Importer une photo","Ou choisir un avatar","Métier","Ville","Entreprise","Site web","Date de naissance","À propos","Enregistrer","Profil enregistré","Échec","Profil complété","Supprimer le profil","Supprimer votre profil et la photo ?","Image non valide"],
es:["Mi perfil","Cambiar foto","Sube tu foto","O elige un avatar","Profesión","Ciudad","Empresa","Sitio web","Fecha de nacimiento","Sobre mí","Guardar","Perfil guardado","No se pudo guardar","Perfil completado","Borrar perfil","¿Borrar tu perfil y foto?","Imagen no válida"]};
// 12 صورة رمزية مرسومة: (خلفية، ثم الشكل)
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
const css=`#cidc{display:none!important}.vxp{box-sizing:border-box;border:1px solid var(--line);border-radius:22px;background:var(--surface);overflow:hidden;text-align:start}.vxp *{box-sizing:border-box}.vxp img{border-radius:50%;object-fit:cover}.vxp-mini{display:flex;gap:16px;align-items:center;flex-wrap:wrap;padding:16px 20px;margin:14px 0;grid-column:1/-1}.vxp-mini>img{width:68px;height:68px;border:3px solid var(--accent)}.vxp-mini>div{flex:1;min-width:180px}.vxp b.id{font-family:monospace;letter-spacing:.12em;color:var(--accent);direction:ltr;unicode-bidi:isolate}.vxp-btn{font:inherit;font-weight:700;cursor:pointer;text-decoration:none;border-radius:12px;padding:10px 20px;border:1.5px solid var(--accent);background:var(--accent);color:var(--on-accent,#fff)}.vxp-btn.alt{background:transparent;color:var(--ink);border-color:var(--line)}
.vxp-grid{display:grid;grid-template-columns:320px 1fr;gap:18px;align-items:start}@media(max-width:820px){.vxp-grid{grid-template-columns:1fr}}.vxp-side{text-align:center;padding-bottom:22px}.vxp-cover{height:110px;background:linear-gradient(120deg,var(--accent),#12263A 75%,var(--hot))}.vxp-side>img{width:150px;height:150px;margin-top:-75px;border:6px solid var(--surface);background:var(--surface)}.vxp h2{margin:6px 0 0;font-size:23px}.vxp h3{margin:0;font-size:19px}.vxp .mu{color:var(--muted);font-size:14px;margin:4px 0 12px}.vxp-bar{height:8px;border-radius:9px;background:var(--line);overflow:hidden;margin:6px 22px}.vxp-bar i{display:block;height:100%;background:var(--accent)}.vxp-av{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:12px 22px}.vxp-av button{border:3px solid transparent;border-radius:50%;padding:0;background:none;cursor:pointer}.vxp-av button[aria-pressed=true]{border-color:var(--accent)}.vxp-av img{width:100%;display:block}
.vxp-main{padding:22px}.vxp-head{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:14px}.vxp table{width:100%;border-collapse:separate;border-spacing:0;border:1px solid var(--line);border-radius:14px;overflow:hidden}.vxp th,.vxp td{padding:13px 16px;border-bottom:1px solid var(--line);text-align:start;overflow-wrap:anywhere}.vxp tr:last-child>*{border-bottom:0}.vxp th{width:34%;color:var(--muted);font-weight:500;background:color-mix(in srgb,var(--accent) 7%,transparent)}.vxp-f{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-bottom:14px}.vxp label{font-size:14px;color:var(--muted)}.vxp input,.vxp textarea{width:100%;font:inherit;color:var(--ink);background:var(--bg);border:1.5px solid var(--line);border-radius:12px;padding:9px 12px;margin-top:4px}`;
document.head.append(Object.assign(document.createElement("style"),{textContent:css}));
const h=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const btn=(textContent,onclick,c="")=>h("button",{type:"button",className:"vxp-btn "+c,textContent,onclick});
const cid=async uid=>{const d=new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode("vyroxx-customer|"+uid))),B="0123456789ABCDEFGHJKMNPQRSTVWXYZ";const o=[...d.slice(0,8)].map(n=>B[n&31]).join("");return"VX-U-"+o.slice(0,4)+"-"+o.slice(4)};
const L=()=>T[document.documentElement.lang]?document.documentElement.lang:"en";
let user,data,users,num,card,editing=false,picking=false;
const keys=["job","city","company","website","birth","bio"],max=[80,80,80,120,10,500];
const name=()=>users.name||user.displayName||user.email;
function mini(){
  const x=X[L()];card.replaceChildren(h("img",{src:src(data.photo||"a:5"),alt:""}),h("div",{},h("h3",{textContent:name()}),h("span",{className:"mu",textContent:x[1]+": "}),h("b",{className:"id",textContent:num})),h("a",{className:"vxp-btn",href:"profile.html",textContent:x[0]+" ←"}));
  if(L()!=="ar")card.lastChild.textContent=x[0]+" →";
}
async function save(d){await F.setDoc(F.doc(db,"profiles",user.uid),{...d,updatedAt:F.serverTimestamp()});data=d;
  const sync={city:String(d.city||"").slice(0,80),birth:String(d.birth||"").slice(0,10)};
  try{await F.updateDoc(F.doc(db,"users",user.uid),sync);Object.assign(users,sync)}catch(e){console.warn("profile sync",e.code)}}
// account fields shared by every sign-in method (platform, Google, Facebook). ar|en|fr|es
const N=["اسم المستخدم|Username|Nom d’utilisateur|Nombre de usuario","الاسم|Name|Nom|Nombre","رقم الهاتف / WhatsApp|Phone / WhatsApp|Téléphone / WhatsApp|Teléfono / WhatsApp","يمكن تغيير اسم المستخدم مرة كل 60 يومًا (3 إلى 20: a-z و0-9 و . _)|You can change your username once every 60 days (3–20: a-z, 0-9, . _)|Modifiable une fois tous les 60 jours (3 à 20 : a-z, 0-9, . _)|Se puede cambiar cada 60 días (3–20: a-z, 0-9, . _)","التغيير القادم متاح في|Next change available on|Prochain changement le|Próximo cambio disponible el","اسم المستخدم غير صالح|Invalid username|Nom d’utilisateur non valide|Nombre de usuario no válido","اسم المستخدم محجوز|This username is taken|Nom d’utilisateur déjà pris|Ese nombre ya está en uso","اكتب اسمك|Enter your name|Saisissez votre nom|Escribe tu nombre"];
const n_=i=>N[i].split("|")[Math.max(0,["ar","en","fr","es"].indexOf(L()))];
const nextChange=()=>{const at=users.usernameAt?.toMillis?.()??users.usernameAt;const t=at?at+60*864e5:0;return t>Date.now()?new Date(t):null};
async function saveAccount(nm,ph,un){
  nm=nm.slice(0,200);ph=ph.slice(0,100);un=un.toLowerCase();
  if(!nm)throw{msg:n_(7)};
  const ref=F.doc(db,"users",user.uid),old=users.username||"",base={name:nm,phone:ph};
  if(un&&un!==old){
    if(!/^[a-z0-9._]{3,20}$/.test(un))throw{msg:n_(5)};
    const wait=nextChange();if(wait)throw{msg:n_(4)+" "+wait.toLocaleDateString(L())};
    const uref=F.doc(db,"usernames",un);if((await F.getDoc(uref)).exists())throw{msg:n_(6)};
    const w=F.writeBatch(db);
    w.set(uref,{uid:user.uid,email:user.email,createdAt:F.serverTimestamp()});
    if(old){const o=F.doc(db,"usernames",old),x=await F.getDoc(o);if(x.exists()&&x.data().uid===user.uid)w.delete(o)}
    w.update(ref,{...base,username:un,usernameAt:F.serverTimestamp()});
    await w.commit();Object.assign(users,base,{username:un,usernameAt:Date.now()});
  }else if(nm!==(users.name||"")||ph!==(users.phone||"")){await F.updateDoc(ref,base);Object.assign(users,base)}
  if(nm!==user.displayName)try{await Au.updateProfile(user,{displayName:nm})}catch(e){}
}
const clean=()=>Object.fromEntries([["photo",data.photo||"a:5"],...keys.map(k=>[k,data[k]||""])]);
function full(){
  const t=T[L()],x=X[L()],msg=h("p",{className:"mu",role:"status"});
  const photo=async v=>{try{await save({...clean(),photo:v});picking=false;full()}catch(e){msg.textContent=t[12]}};
  const file=h("input",{type:"file",accept:"image/*",hidden:true});
  file.onchange=async()=>{try{const m=await createImageBitmap(file.files[0]),s=Math.min(m.width,m.height),c=h("canvas",{width:220,height:220});c.getContext("2d").drawImage(m,(m.width-s)/2,(m.height-s)/2,s,s,0,0,220,220);await photo(c.toDataURL("image/jpeg",.82))}catch(e){msg.textContent=t[16]}};
  const pct=Math.round([data.photo,...keys.map(k=>data[k])].filter(Boolean).length/7*100),bar=h("i");bar.style.width=pct+"%";
  const side=h("div",{className:"vxp vxp-side"},h("div",{className:"vxp-cover"}),h("img",{src:src(data.photo||"a:5"),alt:""}),h("h2",{textContent:name()}),h("p",{className:"mu",textContent:[data.job,data.city].filter(Boolean).join(" · ")}),h("b",{className:"id",textContent:num}),h("p",{className:"mu",textContent:t[13]+": "+pct+"%"}),h("div",{className:"vxp-bar"},bar),h("p",{},btn(t[1],()=>{picking=!picking;full()},"alt")),msg);
  if(picking)side.append(h("p",{className:"mu",textContent:t[3]}),h("div",{className:"vxp-av"},...S.map((_,i)=>h("button",{type:"button",ariaLabel:"avatar "+(i+1),ariaPressed:String(data.photo==="a:"+i),onclick:()=>photo("a:"+i)},h("img",{src:av(i),alt:""})))),btn("📷 "+t[2],()=>file.click()),file);
  const main=h("div",{className:"vxp vxp-main"},h("div",{className:"vxp-head"},h("h3",{textContent:x[5]}),btn(editing?x[7]:"✎ "+x[6],()=>{editing=!editing;full()},"alt")));
  if(editing){
    const f=keys.map((k,i)=>{const e=h(k==="bio"?"textarea":"input",{maxLength:max[i],value:data[k]||""});if(k==="birth")e.type="date";if(k==="bio")e.rows=3;return e});
    const inN=h("input",{maxLength:200,value:users.name||user.displayName||""}),inP=h("input",{maxLength:100,dir:"ltr",value:users.phone||""}),inU=h("input",{maxLength:20,dir:"ltr",value:users.username||"",autocomplete:"off",disabled:!!nextChange()});
    const hint=h("p",{className:"mu",textContent:nextChange()?n_(4)+" "+nextChange().toLocaleDateString(L()):n_(3)});
    main.append(h("div",{className:"vxp-f"},h("label",{},n_(1),inN),h("label",{},n_(2),inP),h("label",{},n_(0),inU,hint),...f.map((e,i)=>h("label",{},t[4+i],e))),btn(t[10],async()=>{try{await saveAccount(inN.value.trim(),inP.value.trim(),inU.value.trim());await save({photo:data.photo||"a:5",...Object.fromEntries(keys.map((k,i)=>[k,f[i].value.trim()]))});editing=false;full()}catch(e){msg.textContent=e.msg||t[12]}}));
  }else{
    const copy=btn(x[8],async()=>{await navigator.clipboard.writeText(num);copy.textContent=x[9]},"alt");
    const rows=[[x[1],h("span",{},h("b",{className:"id",textContent:num})," ",copy)],[x[2],name()],[n_(0),users.username?"@"+users.username:""],[x[3],user.email],[x[4],users.phone],...keys.map((k,i)=>[t[4+i],data[k]])];
    main.append(h("table",{},h("tbody",{},...rows.map(([k,v])=>h("tr",{},h("th",{textContent:k}),h("td",{},v||"—"))))));
  }
  page.replaceChildren(h("div",{className:"vxp-grid"},side,main));
}
const draw=()=>page?full():card&&mini();
Au.onAuthStateChanged(auth,async u=>{
  user=u;card?.remove();card=null;const app=document.getElementById("app");
  if(!u){if(page)page.replaceChildren(h("p",{},h("a",{className:"vxp-btn",href:"account.html",textContent:X[L()][11]})));return}
  const get=c=>F.getDoc(F.doc(db,c,u.uid)).then(s=>s.data()||{}).catch(()=>({}));
  [data,users,num]=await Promise.all([get("profiles"),get("users"),cid(u.uid)]);if(user!==u)return;
 for(const k of ["city","birth"])if(!data[k]&&users[k])data[k]=users[k];
  if(!page){if(!app)return;card?.remove();card=h("section",{className:"vxp vxp-mini"});const title=app.querySelector("h1");title?title.after(card):app.prepend(card)}
  draw();
});
new MutationObserver(()=>{if(user&&data)draw()}).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
