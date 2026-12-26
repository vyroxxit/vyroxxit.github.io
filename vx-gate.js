// يعرض شاشة القفل. الحماية الفعلية للبيانات تفرضها قواعد Firestore.
const p=document.querySelector('script[data-platform]').dataset.platform;
(async()=>{
  const r=await fetch("https://firestore.googleapis.com/v1/projects/vyroxx-it/databases/(default)/documents/platforms/"+p).catch(()=>null);
  if(!r||!r.ok)return;
  const mode=(await r.json()).fields?.mode?.stringValue;if(!mode||mode==="open")return;
  const {Au,F,db,auth,lang}=await import("./vx-fb.js");
  const T={ar:["هذه المنصة مغلقة حاليًا","الوصول إلى هذه المنصة يتطلب تصريحًا","طلب الوصول","الرئيسية"],en:["This platform is currently closed","This platform requires access approval","Request access","Home"],fr:["Cette plateforme est fermée","Cette plateforme nécessite une autorisation","Demander l’accès","Accueil"],es:["Esta plataforma está cerrada","Esta plataforma requiere autorización","Solicitar acceso","Inicio"]}[lang()];
  const d=document.createElement("div"),root=d.attachShadow({mode:"open"});
  d.style.cssText="position:fixed;inset:0;z-index:2147483000;overflow:auto";
  root.innerHTML=`<link rel="stylesheet" href="vx-access.css"><style>.w{min-height:100%;display:grid;place-items:center;padding:20px;background:radial-gradient(600px 500px at 50% 30%,#3cc4c42e,transparent 70%),#0C1519;color:#E6EFEF;font:17px/1.7 "IBM Plex Sans Arabic",sans-serif}.card{width:min(440px,100%);text-align:center;padding:34px 24px}.o{width:110px;height:110px;margin:0 auto 18px;border-radius:50%;display:grid;place-items:center;font-size:50px;border:2px solid #3CC4C4;animation:p 2.2s ease-out infinite}@keyframes p{from{box-shadow:0 0 0 0 #3cc4c488}to{box-shadow:0 0 0 22px #3cc4c400}}@media(prefers-reduced-motion:reduce){.o{animation:none}}h2{font-size:22px;margin:0 0 8px}</style>
  <div class="w" dir="${lang()==="ar"?"rtl":"ltr"}"><div class="card"><div class="o">🔒</div><p class="tag">VYROXX ${p.toUpperCase()}</p><h2>${T[mode==="closed"?0:1]}</h2>${mode==="request"?`<a class="b full" href="access.html?p=${p}">${T[2]}</a>`:""}<a class="b alt full" href="index.html">${T[3]}</a></div></div>`;
  document.body.append(d);document.documentElement.style.overflow="hidden";
  Au.onAuthStateChanged(auth,async u=>{if(!u)return;try{
    const g=(await F.getDoc(F.doc(db,"accessGrants",u.uid+"_"+p))).data();
    const owner=u.email==="vyroxxvx@gmail.com"&&u.emailVerified;
    let ok=owner;
    if(!ok&&mode==="request"&&g){const c=(await F.getDoc(F.doc(db,"accessCodes",g.code))).data();ok=c?.active===true&&g.at.toMillis()+c.days*864e5>Date.now()}
    if(ok){d.remove();document.documentElement.style.overflow=""}
  }catch(e){}});
})();
