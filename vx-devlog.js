// Security log of signed-in accounts: device, browser and public IP. Never used for anonymous reports.
(function(){
// ar|en|fr|es
var T=["سجل الأجهزة والدخول|Devices and sign-ins|Appareils et connexions|Dispositivos y accesos","لا يوجد سجل بعد|No records yet|Aucun enregistrement|Sin registros","لأمان حسابك نسجّل عند الدخول نوع الجهاز والمتصفح وعنوان IP والوقت، ولا نسلّمها إلا للسلطات المختصة عند الاقتضاء.|For account security we record your device, browser, IP address and time at sign-in. They are shared only with competent authorities when required.|Pour la sécurité du compte, nous enregistrons appareil, navigateur, adresse IP et heure. Ces données ne sont transmises qu’aux autorités compétentes si nécessaire.|Por seguridad registramos dispositivo, navegador, IP y hora. Solo se entregan a las autoridades competentes cuando proceda."];
function tx(n,l){return T[n].split("|")[Math.max(0,["ar","en","fr","es"].indexOf(l))]}
window.vxDev={};
window.vxDevRows=function(uid,rF,rS,esc,lang){var a=(window.vxDev[uid]||[]).slice().sort(function(x,y){return(y.at&&y.at.seconds||0)-(x.at&&x.at.seconds||0)}).slice(0,5);
 return rS(tx(0,lang))+(a.length?a.map(function(d){return rF(d.at&&d.at.seconds?new Date(d.at.seconds*1000).toLocaleString(lang):"—",'<span dir="ltr" style="display:inline-block;text-align:start"><b>'+esc([d.type,d.brand,d.model].filter(Boolean).join(" · "))+"</b><br>"+esc(d.os+" · "+d.browser)+"<br>IP: <b>"+esc(d.ip||"—")+"</b><br><small>"+esc(d.screen+" · "+d.tz+" · "+d.lang)+"<br>"+esc(d.ua)+"</small></span>")}).join(""):rF(tx(0,lang),tx(1,lang)))};
async function info(){var u=navigator.userAgent,d=navigator.userAgentData,h={};try{if(d)h=await d.getHighEntropyValues(["model","platformVersion"])}catch(e){}
 var tab=/iPad|Tablet/i.test(u)||(/Android/.test(u)&&!/Mobile/.test(u))||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1),mob=!tab&&/Mobi|iPhone|Android/i.test(u);
 var brand=/iPhone|iPad|Macintosh/.test(u)?"Apple":/SM-|Samsung/i.test(u+h.model)?"Samsung":/Redmi|Xiaomi|POCO|\bMi /i.test(u+h.model)?"Xiaomi":/Huawei|Honor/i.test(u+h.model)?"Huawei/Honor":/OPPO|CPH\d/i.test(u+h.model)?"OPPO":/vivo/i.test(u+h.model)?"vivo":/Pixel/i.test(u+h.model)?"Google":"";
 var os=/iPhone|iPad/.test(u)?"iOS "+((u.match(/OS (\d+[_\d]*)/)||[])[1]||"").replace(/_/g,"."):/Android/.test(u)?"Android "+(h.platformVersion||(u.match(/Android ([\d.]+)/)||[])[1]||""):/Windows/.test(u)?"Windows":/Mac OS/.test(u)?"macOS":/Linux/.test(u)?"Linux":"?";
 var br=(u.match(/(EdgA?|OPR|SamsungBrowser|CriOS|FxiOS|Firefox|Chrome)\/([\d.]+)/)||u.match(/(Version)\/([\d.]+).*Safari/)||[]),names={Version:"Safari",Edg:"Edge",EdgA:"Edge",OPR:"Opera",CriOS:"Chrome",FxiOS:"Firefox"};
 var ip="";try{ip=(await(await fetch("https://api.ipify.org?format=json")).json()).ip||""}catch(e){}
 return{type:tab?"Tablet":mob?"Phone":"Computer",brand:brand,model:String(h.model||(/iPhone/.test(u)?"iPhone":/iPad/.test(u)?"iPad":"")).slice(0,60),os:os,browser:br[1]?(names[br[1]]||br[1])+" "+br[2]:"?",ip:String(ip).slice(0,45),ua:u.slice(0,300),screen:screen.width+"x"+screen.height,lang:String(navigator.language||"").slice(0,20),tz:String(Intl.DateTimeFormat().resolvedOptions().timeZone||"").slice(0,60)}}
async function start(){try{var V="https://www.gstatic.com/firebasejs/10.12.2/firebase-",a=await import(V+"app.js"),au=await import(V+"auth.js"),fs=await import(V+"firestore.js");
 var app=a.getApps().length?a.getApp():a.initializeApp({apiKey:"AIzaSyDcRn9c0mtFmGt_fKZh5KKEM6_kbZq6_e0",authDomain:"vyroxx-it.firebaseapp.com",projectId:"vyroxx-it",appId:"1:546399615544:web:5da34c579291fdc0c6c4cd"});
 au.onAuthStateChanged(au.getAuth(app),async function(user){var n=document.getElementById("vxNotice");
  if(!user){if(!n&&/account/.test(location.pathname)){n=document.createElement("p");n.id="vxNotice";n.style.cssText="max-width:640px;margin:16px auto;padding:0 16px;font-size:13px;opacity:.75;text-align:center";n.textContent=tx(2,document.documentElement.lang);document.body.appendChild(n)}return}
  if(n)n.remove();
  try{var x=await info(),k=0,s=x.ua+x.ip;for(var i=0;i<s.length;i++)k=(k*31+s.charCodeAt(i))>>>0;
   x.uid=user.uid;x.email=String(user.email||"").slice(0,200);x.at=fs.serverTimestamp();
   await fs.setDoc(fs.doc(fs.getFirestore(app),"deviceLog",user.uid+"_"+new Date().toISOString().slice(0,10)+"_"+k.toString(36)),x)}catch(e){/* already logged today */}})}catch(e){}}
if(document.readyState==="complete")setTimeout(start,1500);else addEventListener("load",function(){setTimeout(start,1500)});
})();
