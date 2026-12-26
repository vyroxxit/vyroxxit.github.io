const V="https://www.gstatic.com/firebasejs/10.12.2/firebase-";
const [A,Au,F]=await Promise.all(["app","auth","firestore"].map(m=>import(V+m+".js")));
const app=A.initializeApp({apiKey:"AIzaSyDcRn9c0mtFmGt_fKZh5KKEM6_kbZq6_e0",authDomain:"vyroxx-it.firebaseapp.com",projectId:"vyroxx-it",appId:"1:546399615544:web:5da34c579291fdc0c6c4cd"}),db=F.getFirestore(app),auth=Au.getAuth(app);
const $=s=>document.querySelector(s),view=$("#view"),LANG=["ar","en","fr","es"],ORD=["en","ar","fr","es"];
let courses=[],lessons=[],tab="c";
const say=m=>$("#msg").textContent=m;
const h=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
const btn=(t,f,cls="")=>h("button",{type:"button",textContent:t,className:cls,onclick:async()=>{try{await f()}catch(e){say("خطأ: "+e.message)}}});
const field=(box,label,value="",tag="input",cls="")=>{const i=h(tag,{value,className:cls});box.append(h("label",{},label,i));return i};
const ref=(c,id)=>F.doc(db,c,id),all=async c=>(await F.getDocs(F.collection(db,c))).docs.map(d=>({...d.data(),id:d.id}));
const name=t=>(t||"").split("|")[1]||(t||"").split("|")[0];
const okId=id=>{if(!/^[a-z0-9._-]{2,40}$/.test(id))throw new Error("المعرّف: حروف إنجليزية صغيرة وأرقام و . _ - فقط")};

async function load(){
  const [c,l,k]=await Promise.all([all("academyCourses"),all("academyLessons"),all("academyKeys")]);
  courses=c.sort((a,b)=>a.order-b.order);
  lessons=l.map(d=>{const body=JSON.parse(d.body),key=k.find(x=>x.id===d.id)||{answers:[],requires:""};return{course:body.id.split(".")[0],...body,answers:key.answers,requires:key.requires}}).sort((a,b)=>a.id.localeCompare(b.id));
  draw();
}
async function saveLesson(l){
  okId(l.id);
  const {answers,requires="",...pub}=l,b=F.writeBatch(db);
  b.set(ref("academyLessons",l.id),{body:JSON.stringify(pub)});
  b.set(ref("academyKeys",l.id),{answers,requires});
  await b.commit();
}
function courseForm(c={id:"",title:"",order:courses.length+1,published:false}){
  const f=h("fieldset",{},h("legend",{textContent:c.id?name(c.title):"دورة جديدة"}));
  const id=field(f,"المعرّف (مثل linux)",c.id,"input","ltr");id.readOnly=!!c.id;
  const names=LANG.map(x=>field(f,"الاسم "+x,c.title.split("|")[ORD.indexOf(x)]||""));
  const order=field(f,"الترتيب",c.order),pub=h("input",{type:"checkbox",checked:c.published});
  f.append(h("label",{},pub," منشورة للطلاب"),btn("حفظ",async()=>{okId(id.value);
    await F.setDoc(ref("academyCourses",id.value),{title:ORD.map(x=>names[LANG.indexOf(x)].value.replaceAll("|","/")).join("|"),order:+order.value||0,published:pub.checked});say("حُفظت الدورة");await load()}));
  if(c.id)f.append(btn("حذف",async()=>{if(lessons.some(l=>l.course===c.id))throw new Error("احذف دروسها أولًا");if(confirm("حذف الدورة؟")){await F.deleteDoc(ref("academyCourses",c.id));await load()}},"red"));
  return f;
}
function edit(src){
  const l=structuredClone(src||{id:"",course:courses[0]?.id||"linux",title:"|||",exam:[],answers:[],requires:""});
  view.textContent="";const f=h("section");view.append(f);
  const id=field(f,"معرّف الدرس (مثل linux.users)",l.id,"input","ltr");id.readOnly=!!src;
  const course=field(f,"معرّف الدورة",l.course,"input","ltr");
  const titles=LANG.map(x=>field(f,"العنوان "+x,l.title.split("|")[ORD.indexOf(x)]||""));
  const req=h("select",{},h("option",{value:"",textContent:"لا شيء"}),...lessons.filter(x=>x.id!==l.id).map(x=>h("option",{value:x.id,textContent:x.id})));req.value=l.requires;f.append(h("label",{},"يُفتح بعد النجاح في",req));
  const cmd=field(f,"أوامر التمرين المقبولة (أمر في كل سطر)",(l.answer||[]).join("\n"),"textarea","ltr");
  const texts=LANG.map(x=>{const d=h("details",{open:x==="ar"},h("summary",{textContent:"الشرح: "+x}));f.append(d);
    return [x,[["text","الشرح"],["concept","المفهوم الأساسي"],["code","الأمثلة"],["map","المخطط"],["story","السيناريو"],["task","التمرين"]].map(([k,t])=>[k,field(d,t,l[x]?.[k]||"","textarea")])]});
  const qs=h("div");f.append(h("h3",{textContent:"أسئلة الامتحان"}),qs);const rows=[];
  const addQ=(q={q:"|||",options:["","",""]},ans=0)=>{const s=h("fieldset"),r={s};
    r.q=LANG.map(x=>field(s,"السؤال "+x,q.q.split("|")[ORD.indexOf(x)]||""));
    r.o=field(s,"الخيارات (خيار في كل سطر)",q.options.join("\n"),"textarea");r.a=field(s,"رقم الإجابة الصحيحة (1، 2، 3...)",ans+1);
    s.append(btn("حذف السؤال",()=>{s.remove();rows.splice(rows.indexOf(r),1)},"red"));rows.push(r);qs.append(s)};
  l.exam.forEach((q,i)=>addQ(q,l.answers[i]));
  const join=a=>ORD.map(x=>a[LANG.indexOf(x)].value.replaceAll("|","/")).join("|");
  f.append(btn("+ سؤال",()=>addQ()),h("br"),btn("💾 حفظ ونشر",async()=>{
    okId(id.value);if(!src&&lessons.some(x=>x.id===id.value))throw new Error("المعرّف مستعمل");
    const exam=[],answers=[];
    for(const r of rows){const options=r.o.value.split("\n").map(s=>s.trim()).filter(Boolean),a=+r.a.value-1;if(options.length<2||!(a>=0&&a<options.length&&Number.isInteger(a)))throw new Error("راجع الخيارات ورقم الإجابة");exam.push({q:join(r.q),options});answers.push(a)}
    if(!exam.length||exam.length>30)throw new Error("من 1 إلى 30 سؤالًا");
    texts.forEach(([x,fs])=>{const o={...l[x]};fs.forEach(([k,i])=>i.value?o[k]=i.value:delete o[k]);if(Object.keys(o).length)l[x]=o});
    await saveLesson({...l,id:id.value,course:course.value,title:join(titles),answer:cmd.value.split("\n").filter(Boolean),exam,answers,requires:req.value});say("حُفظ الدرس");await load()}),btn("رجوع",draw));
}
async function students(){
  const [ex,users]=await Promise.all([all("academyExam"),all("users").catch(()=>[])]);
  const s=h("section",{},h("p",{textContent:"طلاب حاولوا الامتحان: "+ex.length}));
  ex.forEach(e=>{const u=users.find(x=>x.id===e.id);s.append(h("div",{className:"row"},h("span",{textContent:(u?.name||u?.email||e.id)+" — نجح في: "+(Object.keys(e.done||{}).join("، ")||"لا شيء")}),
    btn("إعادة ضبط",async()=>{if(confirm("حذف تقدم هذا الطالب؟")){await F.deleteDoc(ref("academyExam",e.id));draw()}},"red")))});
  view.append(s);
}
function draw(){
  view.textContent="";
  if(tab==="c")view.append(...courses.map(courseForm),courseForm());
  if(tab==="l"){const s=h("section",{},btn("+ درس جديد",()=>edit()));const q=h("input",{placeholder:"🔍 ابحث في الدروس"});q.oninput=()=>s.querySelectorAll(".row").forEach(r=>r.hidden=!r.textContent.toLowerCase().includes(q.value.toLowerCase()));s.append(q);lessons.forEach(l=>s.append(h("div",{className:"row"},h("span",{textContent:l.id+" — "+name(l.title)}),h("span",{},btn("تعديل",()=>edit(l)),btn("نسخ",async()=>{const id=prompt("معرّف النسخة",l.id+"-copy");if(!id)return;okId(id);if(lessons.some(x=>x.id===id))throw new Error("المعرّف مستعمل");await saveLesson({...l,id});await load()}),btn("حذف",async()=>{
    if(lessons.some(x=>x.requires===l.id))throw new Error("درس آخر يعتمد عليه، غيّره أولًا");
    if(confirm("حذف الدرس نهائيًا؟")){const b=F.writeBatch(db);b.delete(ref("academyLessons",l.id));b.delete(ref("academyKeys",l.id));await b.commit();await load()}},"red")))));view.append(s)}
  if(tab==="s")students().catch(e=>say("خطأ: "+e.message));
  if(tab==="i"){const file=h("input",{type:"file",accept:".json"});view.append(h("section",{},h("p",{textContent:"ملف الدروس الخاص. لا ترفعه إلى GitHub."}),file,btn("نشر",async()=>{
    const d=JSON.parse(await file.files[0].text());for(const l of d.lessons){if(!l.answers?.length||l.answers.length!==l.exam?.length)throw new Error("درس غير مكتمل: "+l.id);await saveLesson({course:l.id.split(".")[0],...l})}say("تم نشر "+d.lessons.length+" درس");await load()})))}
}
document.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{tab=b.dataset.t;say("");draw()});
$("#login").onclick=()=>Au.signInWithPopup(auth,new Au.GoogleAuthProvider()).catch(e=>say(e.message));
let idle;const touch=()=>{clearTimeout(idle);idle=setTimeout(()=>Au.signOut(auth),12e5)};["click","keydown"].forEach(e=>addEventListener(e,touch));touch();
Au.onAuthStateChanged(auth,async u=>{
  document.getElementById("who").textContent=u?.email||"";const o=document.getElementById("out");o.hidden=!u;o.onclick=()=>Au.signOut(auth);
  $("#panel").hidden=true;view.textContent="";$("#login").hidden=!!u;if(!u)return;
  try{await load();$("#panel").hidden=false;say("")}catch(e){say("لا توجد صلاحية، أو لم تُنشر القواعد الجديدة: "+e.message)}
});
