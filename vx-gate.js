// قفل واجهة لمنصة: <script type="module" src="vx-gate.js?p=arsenal"></script>
import {initializeApp,getApps,getApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFirestore,doc,getDoc} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {vxAccess} from "./vx-access.js";
const p=new URL(import.meta.url).searchParams.get("p");
const app=getApps().length?getApp():initializeApp({
  apiKey:"AIzaSyDcRn9c0mtFmGt_fKZh5KKEM6_kbZq6_e0",
  authDomain:"vyroxx-it.firebaseapp.com",
  projectId:"vyroxx-it",
  appId:"1:546399615544:web:5da34c579291fdc0c6c4cd"
});
const auth=getAuth(app),db=getFirestore(app),api=vxAccess(db,auth);
const T={ar:["هذه المنصة مقفلة","سجّل الدخول ببريد مؤكَّد","كود التفعيل","تفعيل","الاسم الكامل","الهاتف","معلومات إضافية","اطلب الوصول","أُرسل الطلب","تعذّرت العملية"],
fr:["Plateforme verrouillée","Connectez-vous avec un e-mail vérifié","Code d’activation","Activer","Nom complet","Téléphone","Informations","Demander l’accès","Demande envoyée","Échec"],
en:["This platform is locked","Sign in with a verified email","Activation code","Activate","Full name","Phone","More details","Request access","Request sent","Failed"],
es:["Plataforma bloqueada","Inicia sesión con un correo verificado","Código de activación","Activar","Nombre completo","Teléfono","Más información","Solicitar acceso","Solicitud enviada","Error"]};
async function allowed(u){
 if((await getDoc(doc(db,"accessProducts",p))).data()?.locked!==true)return true;
 if(!u?.emailVerified)return false;
 if(u.email=="vyroxxvx@gmail.com")return true;
 try{const e=(await getDoc(doc(db,"entitlements",u.uid+"_"+p))).data();
  if(!e||(e.expiresAt&&e.expiresAt.toDate()<new Date()))return false;
  return (await getDoc(doc(db,"accessCodes",e.code))).data()?.revoked===false}catch{return false}}
let box;
function lock(u){
 const lang=(document.documentElement.lang||"ar").slice(0,2),t=T[lang]||T.en;
 box?.remove();box=document.createElement("dialog");
 box.dir=lang=="ar"?"rtl":"ltr";
 box.style.cssText="width:min(420px,92vw);background:#101828;color:#e6edf7;border:1px solid #4de1c1;border-radius:16px;padding:20px;font:16px/1.7 system-ui";
 const add=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;e.style.cssText="display:block;width:100%;box-sizing:border-box;margin:6px 0;padding:8px;font:inherit";box.append(e);return e};
 add("h2","🔒 "+t[0]);
 if(!u?.emailVerified)add("a",t[1]).href="account.html";
 else{const msg=()=>status,inp=ph=>{const i=add("input","");i.placeholder=ph;i.setAttribute("aria-label",ph);return i};
  const code=inp(t[2]),go=add("button",t[3]),n=inp(t[4]),ph=inp(t[5]),m=inp(t[6]),via=add("select",""),send=add("button",t[7]),status=add("p","");
  ["whatsapp","call","email","telegram"].forEach(v=>via.add(new Option(v,v)));
  go.onclick=async()=>{try{await api.redeem(code.value);location.reload()}catch{msg().textContent=t[9]}};
  send.onclick=async()=>{try{await api.request(p,{name:n.value,phone:ph.value,via:via.value,message:m.value});msg().textContent=t[8]}catch{msg().textContent=t[9]}}}
 box.addEventListener("cancel",e=>e.preventDefault());document.body.append(box);box.showModal()}
onAuthStateChanged(auth,async u=>{try{if(await allowed(u))box?.remove();else lock(u)}catch(e){console.warn(e)}});
