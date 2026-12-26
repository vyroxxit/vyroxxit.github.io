// إدارة الأكاديمية داخل مركز التحكم. الصلاحية تفرضها قواعد Firestore.
const V="https://www.gstatic.com/firebasejs/10.12.2/firebase-";
const [A,Au,F]=await Promise.all(["app","auth","firestore"].map(m=>import(V+m+".js")));
while(!A.getApps().length)await new Promise(r=>setTimeout(r,200));
const app=A.getApp(),db=F.getFirestore(app);
let box;
Au.onAuthStateChanged(Au.getAuth(app),async u=>{
  if(box){box.remove();box=null}
  if(!u)return;
  let keys;try{keys=await F.getDocs(F.collection(db,"academyKeys"))}catch(e){return}
  box=document.createElement("section");box.className="card";box.dir="rtl";
  box.innerHTML='<h2>🎓 VYROXX Academy</h2><p class="sub">ارفع ملف الدروس الخاص (JSON). لا تضعه في GitHub.</p><input type="file" accept=".json"> <button type="button" class="btn sm">نشر</button><p role="status"></p><ul></ul>';
  const [file,btn,msg,list]=["input","button","[role=status]","ul"].map(s=>box.querySelector(s));
  const show=ids=>{list.textContent="";ids.forEach(i=>{const li=document.createElement("li");li.textContent=i;list.append(li)})};
  show(keys.docs.map(d=>d.id));
  btn.onclick=async()=>{
    try{
      const data=JSON.parse(await file.files[0].text()),b=F.writeBatch(db);
      for(const l of data.lessons){
        if(!l.id||!l.answers?.length||l.answers.length!==l.exam?.length)throw new Error("درس غير مكتمل: "+l.id);
        const {answers,requires="",...pub}=l;
        b.set(F.doc(db,"academyLessons",l.id),{body:JSON.stringify(pub)});  // Firestore لا يقبل القوائم المتداخلة
        b.set(F.doc(db,"academyKeys",l.id),{answers,requires});
      }
      await b.commit();msg.textContent="تم نشر "+data.lessons.length+" درس.";show(data.lessons.map(l=>l.id));
    }catch(e){msg.textContent="تعذر النشر: "+e.message}
  };
  document.getElementById("panel").append(box);
});
