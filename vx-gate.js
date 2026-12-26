// يعرض شاشة القفل. الحماية الفعلية للبيانات تفرضها قواعد Firestore.
const p=document.querySelector('script[data-platform]').dataset.platform;
(async()=>{
  const r=await fetch("https://firestore.googleapis.com/v1/projects/vyroxx-it/databases/(default)/documents/platforms/"+p).catch(()=>null);
  if(!r||!r.ok)return;
  const mode=(await r.json()).fields?.mode?.stringValue;if(!mode||mode==="open")return;
  const {Au,F,db,auth,lang}=await import("./vx-fb.js");
  const T={ar:["هذه المنصة مغلقة حاليًا","الوصول إلى هذه المنصة يتطلب تصريحًا","طلب الوصول","الرئيسية"],en:["This platform is currently closed","This platform requires access approval","Request access","Home"],fr:["Cette plateforme est fermée","Cette plateforme nécessite une autorisation","Demander l’accès","Accueil"],es:["Esta plataforma está cerrada","Esta plataforma requiere autorización","Solicitar acceso","Inicio"]}[lang()];
  const d=document.createElement("div");d.dir=lang()==="ar"?"rtl":"ltr";
  d.style.cssText="position:fixed;inset:0;z-index:2147483000;display:grid;place-content:center;justify-items:center;gap:14px;padding:24px;text-align:center;background:#0C1519;color:#E6EFEF;font:18px/1.7 'IBM Plex Sans Arabic',sans-serif";
  const link=(h,t,bg)=>`<a href="${h}" style="padding:10px 28px;border-radius:12px;text-decoration:none;font-weight:700;${bg}">${t}</a>`;
  d.innerHTML=`<div style="font-size:54px">🔒</div><h2 style="margin:0">${T[mode==="closed"?0:1]}</h2>${mode==="request"?link("access.html?p="+p,T[2],"background:#3CC4C4;color:#0C1519"):""}${link("index.html",T[3],"border:1px solid #24383E;color:#E6EFEF")}`;
  document.body.append(d);document.documentElement.style.overflow="hidden";
  Au.onAuthStateChanged(auth,async u=>{if(!u)return;try{
    const g=(await F.getDoc(F.doc(db,"accessGrants",u.uid+"_"+p))).data();
    const owner=u.email==="vyroxxvx@gmail.com"&&u.emailVerified;
    let ok=owner;
    if(!ok&&mode==="request"&&g){const c=(await F.getDoc(F.doc(db,"accessCodes",g.code))).data();ok=c?.active===true&&g.at.toMillis()+c.days*864e5>Date.now()}
    if(ok){d.remove();document.documentElement.style.overflow=""}
  }catch(e){}});
})();
