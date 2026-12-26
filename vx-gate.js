// يحوّل غير المصرح لهم إلى locked.html. حماية البيانات الفعلية تفرضها قواعد Firestore.
const p=document.querySelector('script[data-platform]').dataset.platform;
(async()=>{
  const r=await fetch("https://firestore.googleapis.com/v1/projects/vyroxx-it/databases/(default)/documents/platforms/"+p).catch(()=>null);
  if(!r||!r.ok)return;
  const mode=(await r.json()).fields?.mode?.stringValue;if(!mode||mode==="open")return;
  const root=document.documentElement;root.style.visibility="hidden";
  const lock=()=>location.replace("locked.html?p="+p+"&m="+mode);
  try{
    const {Au,F,db,auth}=await import("./vx-fb.js");
    Au.onAuthStateChanged(auth,async u=>{
      let ok=!!u&&u.email==="vyroxxvx@gmail.com"&&u.emailVerified;
      try{if(!ok&&u&&mode==="request"){
        const g=(await F.getDoc(F.doc(db,"accessGrants",u.uid+"_"+p))).data();
        if(g){const c=(await F.getDoc(F.doc(db,"accessCodes",g.code))).data();ok=c?.active===true&&g.at.toMillis()+c.days*864e5>Date.now()}
      }}catch(e){}
      ok?root.style.visibility="":lock();
    });
  }catch(e){lock()}
})();
