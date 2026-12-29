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
let D,tab="p",filter="",seen="";
function preview(P){
  const box=$("#pvbox"),s=sel(Object.fromEntries(P.map(p=>[p.id,p.name])),seen),f=h("iframe",{title:"معاينة"});
  const show=()=>{seen=s.value;const p=P.find(x=>x.id===seen);const page=p?.mode==="open"?(DEF[seen]?seen+".html":""):"locked.html?p="+seen+"&m="+(p?.mode||"request");f.src=page||"about:blank";$("#pvn").textContent=p?MODE[p.mode]:""};
  s.onchange=show;box.replaceChildren(s,f);if(P.length)show();
}
const URLA=new URL("access.html",location.href).href;
const copy=async(t,m="نُسخ")=>{try{await navigator.clipboard.writeText(t);say(m)}catch(e){prompt("انسخ:",t)}};
const invite=(c,n)=>`مرحبًا، كود تفعيل ${n}:\n${c}\nفعّله من هنا: ${URLA}`;
const b2=(t,f,c)=>Object.assign(btn(t,f),{className:c||""});
const card=(...k)=>h("div",{className:"card"},...k),row=(...k)=>h("div",{className:"row"},...k),tag=t=>h("span",{className:"tag",textContent:t});
async function load(){
  const [P,C,Q,L,G]=await Promise.all(["platforms","accessCodes","accessRequests","accessLog","accessGrants"].map(all));
  D={P,C,Q,L,G};draw();
}
function draw(){
  const {P,C,Q,L,G}=D,names=Object.fromEntries(P.map(p=>[p.id,p.name])),news=Q.filter(q=>q.status==="pending").length;
  $("#stats").replaceChildren(...[["المنصات",P.length],["مفتوحة",P.filter(p=>p.mode==="open").length],["أكواد نشطة",C.filter(c=>!dead(c)).length],["طلبات جديدة",news]].map(([t,n])=>h("div",{className:"card"},h("b",{textContent:n}),t)));
  $(".tabs").replaceChildren(...[["p","🧩 المنصات"],["c","🔑 الأكواد"],["r","📨 الطلبات"+(news?" ("+news+")":"")],["u","👥 المستخدمون"],["l","🕘 السجل"]].map(([k,t])=>b2(t,()=>{tab=k;say("");draw()},tab===k?"":"alt")));
  const view=$("#view");view.replaceChildren();
  const quick=async(platform,email="")=>{const c=await makeCode({platform,days:30,max:1,start:new Date(Date.now()-6e4),end:new Date(Date.now()+14*864e5),email});await copy(invite(c,names[platform]),"أُنشئ الكود ونُسخت رسالته: "+c);return c};
  if(tab==="p"){
    const save=async(p,change)=>{if(p.id)seen=p.id;else seen=change.id||seen;const {id,...x}={...p,...change};await F.setDoc(F.doc(db,"platforms",id),{name:x.name,mode:x.mode,price:x.price});await done(x.name+" → "+(x.price==="paid"?"مدفوعة":"مجانية")+" · "+MODE[x.mode])};
    const cards=P.map(p=>card(row(h("h3",{textContent:p.name}),tag(p.price==="paid"?"مدفوعة":"مجانية")),
      h("div",{className:"seg"},...[["open","🌍 مفتوحة"],["request","🔑 بتصريح"],["closed","⛔ مقفلة"]].map(([m,t])=>b2(t,()=>save(p,m==="open"?{mode:m,price:"free"}:{mode:m}),p.mode===m?"on"+(m==="closed"?" x":""):""))),
      row(b2("⚡ كود سريع",async()=>{await quick(p.id);await load()}),b2(p.price==="paid"?"اجعلها مجانية":"اجعلها مدفوعة",()=>{if(p.price==="paid")return save(p,{price:"free",mode:"open"});if(!confirm("جعلها مدفوعة سيقفلها على الزوار، ولن يفتحها إلا من لديه كود. متابعة؟"))return;return save(p,{price:"paid",mode:p.mode==="closed"?"closed":"request"})},"alt"))));
    const id=inp("المعرف بالإنجليزية"),name=inp("اسم المنصة");
    cards.push(card(h("h3",{textContent:"➕ منصة جديدة"}),id,name,b2("إضافة",async()=>{if(!/^[a-z0-9-]{2,30}$/.test(id.value)||!name.value.trim())throw new Error("أدخل المعرف والاسم");await save({id:id.value,name:name.value,mode:"open",price:"free"},{})},"full")));
    view.append(h("div",{className:"grid"},...cards));
    if(!P.length)view.append(b2("إضافة المنصات الأربع الحالية",async()=>{for(const [id,name] of Object.entries(DEF))await F.setDoc(F.doc(db,"platforms",id),{name,mode:"open",price:"free"});await done("إضافة المنصات")},"full"));
  }
  if(tab==="c"){
    const day=d=>d.toISOString().slice(0,10),cp=sel(names),code=inp("كود يدوي (فارغ = تلقائي)"),days=inp("أيام الوصول",30,"number"),max=inp("عدد المستخدمين",1,"number"),from=inp("يبدأ",day(new Date()),"date"),to=inp("ينتهي",day(new Date(Date.now()+30*864e5)),"date"),mail=inp("خاص ببريد (اختياري)");
    const L2=(t,x)=>h("label",{},t,x);
    const list=h("div",{className:"grid"}),st=sel({all:"كل الحالات",on:"النشطة فقط",off:"غير النشطة"}),show=()=>list.replaceChildren(...C.filter(c=>st.value==="all"||(st.value==="on")===!dead(c)).filter(c=>(c.id+names[c.platform]+G.filter(g=>g.code===c.id).map(g=>g.email)).toLowerCase().includes(filter.toLowerCase())).map(c=>card(
      h("div",{className:"code",textContent:c.id}),row(tag(names[c.platform]||c.platform),tag(dead(c)||"✅ نشط"),tag(`${c.used}/${c.max}`),tag(c.days+" يوم")),
      h("p",{className:"mu",textContent:G.filter(g=>g.code===c.id).map(g=>g.email).join("، ")||"لم يستعمله أحد"}),
      row(b2("📋 نسخ الرسالة",()=>copy(invite(c.id,names[c.platform])),"alt"),b2(c.active?"إلغاء":"إعادة تفعيل",async()=>{if(c.active&&!confirm("إلغاء الكود؟ سيفقد مستعملوه الوصول."))return;await F.updateDoc(F.doc(db,"accessCodes",c.id),{active:!c.active});await done((c.active?"إلغاء ":"تفعيل ")+c.id)},c.active?"red":""),b2("+30 يوم",async()=>{await F.updateDoc(F.doc(db,"accessCodes",c.id),{days:c.days+30,end:F.Timestamp.fromMillis(Math.max(c.end.toMillis(),Date.now())+30*864e5)});await done("تمديد "+c.id)},"alt"),b2("حذف",async()=>{if(!confirm("حذف الكود نهائيًا؟ سيفقد مستعملوه الوصول."))return;await F.deleteDoc(F.doc(db,"accessCodes",c.id));await done("حذف "+c.id)},"red")))));st.onchange=show;
    const search=inp("🔍 ابحث بالكود أو البريد أو المنصة",filter);search.oninput=()=>{filter=search.value;show()};show();
    view.append(card(h("h3",{textContent:"كود جديد"}),L2("المنصة",cp),L2("أيام الوصول",days),L2("عدد المستخدمين",max),h("details",{},h("summary",{textContent:"خيارات متقدمة"}),code,L2("يبدأ",from),L2("ينتهي",to),mail),
      b2("إنشاء ونسخ",async()=>{const c=await makeCode({code:code.value,platform:cp.value,days:+days.value,max:+max.value,start:new Date(from.value+"T00:00"),end:new Date(to.value+"T23:59"),email:mail.value.trim().toLowerCase()});await copy(invite(c,names[cp.value]));await done("إنشاء كود "+c)},"full")),search,st,list);
  }
  const inbox=(q,status,code="")=>F.setDoc(F.doc(db,"accessInbox",q.id),{platform:q.platform,status,code,at:F.serverTimestamp()});
  if(tab==="r")view.append(...(Q.length?Q.sort((a,b)=>b.at-a.at).map(q=>{const s=sel(ST,q.status),note=inp("ملاحظة إدارية",q.note||""),r=F.doc(db,"accessRequests",q.id);
    return card(row(h("h3",{textContent:q.name}),tag(ST[q.status])),h("p",{className:"mu",textContent:`${q.email} · ${names[q.platform]||q.platform} · ${when(q.at)}`}),h("p",{textContent:q.reason||""}),s,note,
      row(b2("✅ قبول ونسخ الكود",async()=>{const c=await quick(q.platform,q.email);await F.updateDoc(r,{status:"approved",code:c,note:note.value});await inbox(q,"approved",c);await done("قبول "+q.email)}),
        b2("حفظ",async()=>{await F.updateDoc(r,{status:s.value,note:note.value});await inbox(q,s.value,["approved","done"].includes(s.value)?q.code||(note.value.match(/VXA-[A-Z0-9-]+/)||[""])[0]:"");await done("طلب "+q.email+" → "+ST[s.value])},"alt"),
        b2("رفض",async()=>{await F.updateDoc(r,{status:"rejected",note:note.value});await inbox(q,"rejected");await done("رفض "+q.email)},"red"),
        b2("حذف",async()=>{if(!confirm("حذف الطلب؟"))return;await F.deleteDoc(r);await F.deleteDoc(F.doc(db,"accessInbox",q.id));await done("حذف طلب "+q.email)},"red")))}):[card(h("p",{textContent:"لا توجد طلبات بعد."}))]));
  if(tab==="u")view.append(...(G.length?G.map(g=>{const c=C.find(x=>x.id===g.code),end=c&&new Date(g.at.toMillis()+c.days*864e5),ok=c?.active&&end>Date.now();
    return card(row(h("h3",{textContent:g.email}),tag(ok?"✅ له وصول":"⛔ منتهٍ")),h("p",{className:"mu",textContent:`${names[g.platform]||g.platform} · فعّل في ${when(g.at)}${end?" · ينتهي "+end.toLocaleDateString("ar-MA"):""}`}),h("div",{className:"code",textContent:g.code}),
      b2("سحب الوصول",async()=>{if(!confirm("سحب وصول "+g.email+"؟"))return;await F.deleteDoc(F.doc(db,"accessGrants",g.id));await done("سحب وصول "+g.email)},"red"))}):[card(h("p",{textContent:"لا يوجد مستخدمون بعد."}))]));
  preview(P);
  if(tab==="l")view.append(card(...L.sort((a,b)=>b.at-a.at).slice(0,50).map(l=>h("p",{className:"mu",textContent:`${when(l.at)} · ${l.action} · ${l.by}`}))));
}
$("#login").onclick=()=>login().catch(e=>say(e.message));
let idle;const touch=()=>{clearTimeout(idle);idle=setTimeout(()=>Au.signOut(auth),12e5)};["click","keydown"].forEach(e=>addEventListener(e,touch));touch();
Au.onAuthStateChanged(auth,async u=>{
  document.getElementById("who").textContent=u?.email||"";const o=document.getElementById("out");o.hidden=!u;o.onclick=()=>Au.signOut(auth);$("#panel").hidden=true;$("#login").hidden=!!u;if(!u)return;try{await load();$("#panel").hidden=false}catch(e){say("لا توجد صلاحية، أو لم تُنشر القواعد الجديدة: "+e.message)}});
