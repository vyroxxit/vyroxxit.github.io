import {Au,F,db,auth,login} from "./vx-fb.js";
const $=s=>document.querySelector(s),say=m=>$("#msg").textContent=m;
const h=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const inp=(ph,value="",type="text")=>h("input",{placeholder:ph,title:ph,value,type});
const sel=(o,v)=>{const s=h("select",{},...Object.entries(o).map(([value,textContent])=>h("option",{value,textContent})));if(v)s.value=v;return s};
const btn=(t,f)=>h("button",{type:"button",textContent:t,onclick:async()=>{try{await f()}catch(e){say("خطأ: "+e.message)}}});
const all=async c=>(await F.getDocs(F.collection(db,c))).docs.map(d=>({...d.data(),id:d.id}));
const when=t=>t?.toDate().toLocaleString("ar-MA")||"";
const log=action=>F.addDoc(F.collection(db,"accessLog"),{action,by:auth.currentUser.email,at:F.serverTimestamp()});
const done=async a=>{await log(a);say("تم: "+a);await load()};
const DEF={arsenal:"VYROXX ARSENAL",haven:"VYROXX HAVEN",cyberrange:"VYROXX CYBER RANGE",academy:"VYROXX ACADEMY"};
const MODE={open:"مفتوحة للجميع",request:"للمصرح لهم فقط",closed:"مقفلة"},ST={pending:"قيد الانتظار",contacted:"تم التواصل",approved:"تمت الموافقة",rejected:"مرفوض",done:"مكتمل"};
const rand=()=>{const A="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";return"VXA-"+[...crypto.getRandomValues(new Uint8Array(12))].map((n,i)=>(i&&i%4===0?"-":"")+A[n%32]).join("")};
const dead=c=>!c.active?"ملغي":c.end.toMillis()<Date.now()?"منتهي":c.used>=c.max?"مستعمل":c.start.toMillis()>Date.now()?"لم يبدأ":"";
async function makeCode({code,platform,days,max,start,end,email}){
  code=(code||rand()).trim().toUpperCase();
  if(!/^[A-Z0-9-]{12,40}$/.test(code))throw new Error("الكود اليدوي: 12 حرفًا على الأقل (A-Z 0-9 -)");
  if(!(days>=1&&max>=1&&start<end))throw new Error("راجع المدة والعدد والتاريخين");
  const r=F.doc(db,"accessCodes",code);if((await F.getDoc(r)).exists())throw new Error("الكود موجود");
  await F.setDoc(r,{platform,days,max,used:0,active:true,email,start:F.Timestamp.fromDate(start),end:F.Timestamp.fromDate(end)});return code;
}
async function load(){
  const [P,C,Q,L]=await Promise.all(["platforms","accessCodes","accessRequests","accessLog"].map(all));
  const st=[["المنصات",P.length],["مفتوحة",P.filter(p=>p.mode==="open").length],["مقيدة أو مقفلة",P.filter(p=>p.mode!=="open").length],["أكواد نشطة",C.filter(c=>!dead(c)).length],["أكواد غير نشطة",C.filter(dead).length],["طلبات جديدة",Q.filter(q=>q.status==="pending").length]];
  $("#stats").replaceChildren(...st.map(([t,n])=>h("div",{},h("b",{textContent:n}),t)));
  const platRow=p=>{const id=inp("المعرف",p.id),name=inp("الاسم",p.name),mode=sel(MODE,p.mode),price=sel({free:"مجانية",paid:"مدفوعة"},p.price);id.readOnly=!!p.id;
    return h("div",{className:"row"},id,name,mode,price,btn(p.id?"حفظ":"+ إضافة",async()=>{if(!/^[a-z0-9-]{2,30}$/.test(id.value))throw new Error("المعرف: حروف إنجليزية صغيرة وأرقام");
      await F.setDoc(F.doc(db,"platforms",id.value),{name:name.value,mode:mode.value,price:price.value});await done("منصة "+id.value+" → "+MODE[mode.value])}))};
  $("#pl").replaceChildren(...P.map(platRow),platRow({id:"",name:"",mode:"open",price:"free"}));
  if(!P.length)$("#pl").append(btn("إضافة المنصات الأربع الحالية",async()=>{for(const [id,name] of Object.entries(DEF))await F.setDoc(F.doc(db,"platforms",id),{name,mode:"open",price:"free"});await done("إضافة المنصات الحالية")}));
  const names=Object.fromEntries(P.map(p=>[p.id,p.name])),day=d=>d.toISOString().slice(0,10);
  const cp=sel(names),code=inp("كود يدوي (اتركه فارغًا للتلقائي)"),days=inp("مدة الوصول بالأيام",30,"number"),max=inp("عدد المستخدمين",1,"number"),from=inp("يبدأ",day(new Date()),"date"),to=inp("ينتهي",day(new Date(Date.now()+30*864e5)),"date"),mail=inp("خاص ببريد (اختياري)");
  $("#cf").replaceChildren(h("div",{className:"row"},cp,code,days,max,from,to,mail,btn("إنشاء كود",async()=>{const c=await makeCode({code:code.value,platform:cp.value,days:+days.value,max:+max.value,start:new Date(from.value+"T00:00"),end:new Date(to.value+"T23:59"),email:mail.value.trim().toLowerCase()});await done("إنشاء كود "+c)})));
  const G=await all("accessGrants");
  $("#cl").replaceChildren(...C.map(c=>h("div",{className:"row"},h("b",{textContent:`${c.id} · ${names[c.platform]||c.platform} · ${c.used}/${c.max} · ${c.days} يوم · ${dead(c)||"نشط"} ${G.filter(g=>g.code===c.id).map(g=>"← "+g.email).join(" ")}`}),
    btn(c.active?"إلغاء":"إعادة تفعيل",async()=>{await F.updateDoc(F.doc(db,"accessCodes",c.id),{active:!c.active});await done((c.active?"إلغاء ":"تفعيل ")+c.id)}))));
  $("#rq").replaceChildren(...Q.sort((a,b)=>b.at-a.at).map(q=>{const s=sel(ST,q.status),note=inp("ملاحظة إدارية",q.note||""),ref=F.doc(db,"accessRequests",q.id);
    return h("div",{className:"row"},h("b",{textContent:`${q.name} · ${q.email} · ${names[q.platform]||q.platform} · ${when(q.at)}${q.reason?" · "+q.reason:""}`}),s,note,
      btn("حفظ",async()=>{await F.updateDoc(ref,{status:s.value,note:note.value});await done("طلب "+q.email+" → "+ST[s.value])}),
      btn("قبول وإنشاء كود",async()=>{const c=await makeCode({platform:q.platform,days:30,max:1,start:new Date(Date.now()-6e4),end:new Date(Date.now()+14*864e5),email:q.email});await F.updateDoc(ref,{status:"approved",note:(note.value+" الكود: "+c).trim()});await done("قبول "+q.email)}))}));
  $("#lg").replaceChildren(...L.sort((a,b)=>b.at-a.at).slice(0,50).map(l=>h("div",{className:"row",textContent:`${when(l.at)} · ${l.action} · ${l.by}`})));
}
$("#login").onclick=()=>login().catch(e=>say(e.message));
let idle;const touch=()=>{clearTimeout(idle);idle=setTimeout(()=>Au.signOut(auth),12e5)};["click","keydown"].forEach(e=>addEventListener(e,touch));touch();
Au.onAuthStateChanged(auth,async u=>{$("#panel").hidden=true;$("#login").hidden=!!u;if(!u)return;try{await load();$("#panel").hidden=false}catch(e){say("لا توجد صلاحية، أو لم تُنشر القواعد الجديدة: "+e.message)}});
