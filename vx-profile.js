// الملف الشخصي داخل «حسابي». الصورة تُصغّر في المتصفح وتُحفظ في profiles/{uid}
const V="https://www.gstatic.com/firebasejs/10.12.2/firebase-";
const [A,Au,F]=await Promise.all(["app","auth","firestore"].map(m=>import(V+m+".js")));
while(!A.getApps().length)await new Promise(r=>setTimeout(r,150));
const db=F.getFirestore(A.getApp());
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
const css=`.vxp{border:1px solid var(--line);border-radius:26px;background:var(--surface);overflow:hidden;margin:16px 0;grid-column:1/-1}.vxp-c{height:150px;background:radial-gradient(circle at 80% 0,#ffffff55,transparent 45%),linear-gradient(120deg,var(--accent),#12263A 70%,var(--hot,#D9482B))}.vxp-b{padding:0 24px 24px}.vxp-h{display:flex;gap:18px;align-items:flex-end;flex-wrap:wrap;margin-top:-64px}.vxp-h>img{width:132px;height:132px;border-radius:50%;border:5px solid var(--surface);object-fit:cover;background:var(--surface)}.vxp h2{margin:0;font-size:26px}.vxp .mu{color:var(--muted);margin:0;font-size:14px;overflow-wrap:anywhere}.vxp-bar{height:8px;border-radius:9px;background:var(--line);overflow:hidden;margin:6px 0 16px}.vxp-bar i{display:block;height:100%;background:var(--accent)}.vxp-av{display:grid;grid-template-columns:repeat(auto-fill,minmax(62px,1fr));gap:10px;margin:10px 0 16px}.vxp-av button{border:3px solid transparent;border-radius:50%;padding:0;background:none;cursor:pointer;aspect-ratio:1}.vxp-av button[aria-pressed=true]{border-color:var(--accent)}.vxp-av img{width:100%;border-radius:50%;display:block}.vxp-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}.vxp label{display:block;font-size:14px;color:var(--muted)}.vxp input,.vxp textarea{box-sizing:border-box;width:100%;font:inherit;color:var(--ink);background:transparent;border:1.5px solid var(--line);border-radius:12px;padding:9px 12px}.vxp .btn2{font:inherit;font-weight:700;cursor:pointer;border-radius:12px;padding:10px 20px;border:1.5px solid var(--accent);background:var(--accent);color:var(--on-accent,#fff);margin:12px 6px 0 0;display:inline-block}.vxp .ghost{background:transparent;color:var(--ink);border-color:var(--line)}`;
document.head.append(Object.assign(document.createElement("style"),{textContent:css}));
const h=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
let card,user,data,users;
function draw(){
  const lang=T[document.documentElement.lang]?document.documentElement.lang:"en",t=T[lang];
  const img=h("img",{alt:""}),msg=h("span",{className:"mu",role:"status"});let photo=data.photo||"a:5";img.src=src(photo);
  const picks=S.map((_,i)=>{const b=h("button",{type:"button",ariaLabel:"avatar "+(i+1),onclick:()=>set("a:"+i)},h("img",{src:av(i),alt:""}));return b});
  const set=v=>{photo=v;img.src=src(v);picks.forEach((b,i)=>b.setAttribute("aria-pressed",v==="a:"+i))};set(photo);
  const file=h("input",{type:"file",accept:"image/*",hidden:true});
  file.onchange=async()=>{try{const m=await createImageBitmap(file.files[0]),s=Math.min(m.width,m.height),c=h("canvas",{width:220,height:220});c.getContext("2d").drawImage(m,(m.width-s)/2,(m.height-s)/2,s,s,0,0,220,220);set(c.toDataURL("image/jpeg",.82))}catch(e){msg.textContent=t[16]}};
  const keys=["job","city","company","website","birth","bio"],max=[80,80,80,120,10,500];
  const fields=keys.map((k,i)=>{const e=h(k==="bio"?"textarea":"input",{maxLength:max[i],value:data[k]||""});if(k==="birth")e.type="date";if(k==="bio")e.rows=3;return e});
  const pct=Math.round([data.photo,...keys.map(k=>data[k])].filter(Boolean).length/7*100),bar=h("i");bar.style.width=pct+"%";
  const picker=h("div",{hidden:true},h("p",{className:"mu",textContent:t[3]}),h("div",{className:"vxp-av"},...picks),h("button",{type:"button",className:"btn2 ghost",textContent:"📷 "+t[2],onclick:()=>file.click()}),file);
  const save=h("button",{type:"button",className:"btn2",textContent:t[10],onclick:async()=>{
    const d={photo,updatedAt:F.serverTimestamp()};keys.forEach((k,i)=>d[k]=fields[i].value.trim());
    try{await F.setDoc(F.doc(db,"profiles",user.uid),d);data=d;draw();card.querySelector("[role=status]").textContent=T[lang][11]}catch(e){msg.textContent=t[12]}}});
  const del=h("button",{type:"button",className:"btn2 ghost",textContent:t[14],onclick:async()=>{if(!confirm(t[15]))return;try{await F.deleteDoc(F.doc(db,"profiles",user.uid));data={};draw()}catch(e){msg.textContent=t[12]}}});
  const body=h("div",{className:"vxp-b"},
    h("div",{className:"vxp-h"},img,h("div",{},h("h2",{textContent:users.name||user.displayName||t[0]}),h("p",{className:"mu",textContent:[data.job,data.city].filter(Boolean).join(" · ")}),h("p",{className:"mu",dir:"ltr",textContent:[user.email,users.phone].filter(Boolean).join(" · ")}))),
    h("button",{type:"button",className:"btn2 ghost",textContent:t[1],onclick:()=>picker.hidden=!picker.hidden}),picker,
    h("p",{className:"mu",textContent:t[13]+": "+pct+"%"}),h("div",{className:"vxp-bar"},bar),
    h("div",{className:"vxp-g"},...fields.map((f,i)=>h("label",{},t[4+i],f))),save,del,msg);
  card.replaceChildren(h("div",{className:"vxp-c"}),body);
}
Au.onAuthStateChanged(Au.getAuth(A.getApp()),async u=>{
  user=u;card?.remove();card=null;const app=document.getElementById("app");if(!u||!app)return;
  const get=c=>F.getDoc(F.doc(db,c,u.uid)).then(s=>s.data()||{}).catch(()=>({}));
  [data,users]=await Promise.all([get("profiles"),get("users")]);if(user!==u)return;
  card?.remove();card=h("section",{className:"vxp"});const title=app.querySelector("h1");title?title.after(card):app.prepend(card);draw();
});
new MutationObserver(()=>{if(card&&data)draw()}).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
