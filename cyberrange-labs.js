/* VYROXX Cyber Range: labs (part 1). Everything here is a SIMULATION that runs in the browser. Nothing touches a real system. */
(function(){
"use strict";
var L=window.VXR_LABS=window.VXR_LABS||[];
var H=window.VXR_H={};
H.esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
H.b64e=function(s){return btoa(unescape(encodeURIComponent(s)))};
H.b64d=function(s){return decodeURIComponent(escape(atob(s)))};
H.b64u=function(s){return H.b64e(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")};
H.b64ud=function(s){s=s.replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";return H.b64d(s)};
H.rot13=function(s){return s.replace(/[a-z]/gi,function(c){var b=c<="Z"?65:97;return String.fromCharCode((c.charCodeAt(0)-b+13)%26+b)})};
H.hex=function(s){var o="";for(var i=0;i<s.length;i++)o+=("0"+s.charCodeAt(i).toString(16)).slice(-2);return o};
H.unhex=function(h){h=h.replace(/\s+/g,"");if(h.length%2||/[^0-9a-f]/i.test(h))throw new Error("not hex");var o="";for(var i=0;i<h.length;i+=2)o+=String.fromCharCode(parseInt(h.substr(i,2),16));return o};
H.h53=function(str,seed){var h1=0xdeadbeef^(seed||0),h2=0x41c6ce57^(seed||0);for(var i=0,ch;i<str.length;i++){ch=str.charCodeAt(i);h1=Math.imul(h1^ch,2654435761);h2=Math.imul(h2^ch,1597334677)}h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);return 4294967296*(2097151&h2)+(h1>>>0)};
H.rng=function(seed){var a=(H.h53(seed)>>>0)||1;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
H.q=function(n){return n==null?"":n};
/* ---------- tiny SQL engine (SQLite-like WHERE clause) ---------- */
var KW={AND:1,OR:1,NOT:1,TRUE:1,FALSE:1,NULL:1,LIKE:1};
function synErr(near){var e=new Error('near "'+String(near).slice(0,24)+'": syntax error');e.sql=true;return e}
function sqlParse(src){
  var i=0,n=src.length,toks=[],c,m;
  while(i<n){
    c=src[i];
    if(/\s/.test(c)){i++;continue}
    if(c==="-"&&src[i+1]==="-")break;
    if(c==="/"&&src[i+1]==="*"){var e=src.indexOf("*/",i+2);if(e<0)break;i=e+2;continue}
    if(c==="'"){var j=i+1,s="";for(;;){if(j>=n)throw synErr(src.slice(i));if(src[j]==="'"){if(src[j+1]==="'"){s+="'";j+=2;continue}break}s+=src[j++]}toks.push({t:"str",v:s,p:i});i=j+1;continue}
    if(/[0-9]/.test(c)){m=/^[0-9]+(\.[0-9]+)?/.exec(src.slice(i));toks.push({t:"num",v:parseFloat(m[0]),p:i});i+=m[0].length;continue}
    if(/[A-Za-z_]/.test(c)){m=/^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i));var w=m[0],u=w.toUpperCase();toks.push(KW[u]?{t:"kw",v:u,p:i}:{t:"id",v:w.toLowerCase(),p:i});i+=w.length;continue}
    var two=src.substr(i,2);
    if(two==="<="||two===">="||two==="<>"||two==="!="||two==="=="){toks.push({t:"op",v:two,p:i});i+=2;continue}
    if("=<>()".indexOf(c)>-1){toks.push({t:"op",v:c,p:i});i++;continue}
    throw synErr(src.slice(i));
  }
  var p=0;
  function pk(){return toks[p]}
  function near(){var t=toks[p];return t?src.slice(t.p):""}
  function isK(t,v){return t&&t.t==="kw"&&t.v===v}
  function orE(){var l=andE();while(isK(pk(),"OR")){p++;l={o:"or",a:l,b:andE()}}return l}
  function andE(){var l=notE();while(isK(pk(),"AND")){p++;l={o:"and",a:l,b:notE()}}return l}
  function notE(){if(isK(pk(),"NOT")){p++;return{o:"not",a:notE()}}return cmp()}
  function cmp(){var l=term(),k=pk();if(k&&k.t==="op"&&["=","==","!=","<>","<",">","<=",">="].indexOf(k.v)>-1){p++;return{o:k.v,a:l,b:term()}}if(isK(k,"LIKE")){p++;return{o:"like",a:l,b:term()}}return l}
  function term(){var k=pk();if(!k)throw synErr("end of input");p++;
    if(k.t==="str"||k.t==="num")return{o:"lit",v:k.v};
    if(k.t==="id")return{o:"col",v:k.v};
    if(isK(k,"TRUE"))return{o:"lit",v:1};if(isK(k,"FALSE"))return{o:"lit",v:0};if(isK(k,"NULL"))return{o:"lit",v:null};
    if(k.t==="op"&&k.v==="("){var e=orE();var c=pk();if(!c||c.v!==")")throw synErr(c?src.slice(c.p):"end of input");p++;return e}
    p--;throw synErr(near())}
  var tree=orE();
  if(p<toks.length)throw synErr(near());
  return tree;
}
function truthy(v){if(v==null)return false;if(typeof v==="number")return v!==0;var n=parseFloat(v);return !isNaN(n)&&n!==0}
function num(v){if(typeof v==="number")return v;var n=Number(v);return v!==""&&!isNaN(n)?n:null}
function sqlEval(n,row){
  switch(n.o){
    case"lit":return n.v;
    case"col":if(!(n.v in row)){var e=new Error("no such column: "+n.v);e.sql=true;throw e}return row[n.v];
    case"and":return truthy(sqlEval(n.a,row))&&truthy(sqlEval(n.b,row))?1:0;
    case"or":return truthy(sqlEval(n.a,row))||truthy(sqlEval(n.b,row))?1:0;
    case"not":return truthy(sqlEval(n.a,row))?0:1;
    case"like":var s=String(sqlEval(n.a,row)),pt=String(sqlEval(n.b,row));return new RegExp("^"+pt.replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/%/g,".*").replace(/_/g,".")+"$","i").test(s)?1:0;
    default:
      var a=sqlEval(n.a,row),b=sqlEval(n.b,row),x=num(a),y=num(b),c;
      if(a==null||b==null)return 0;
      if(x!==null&&y!==null){a=x;b=y}else{a=String(a);b=String(b)}
      c=a<b?-1:(a>b?1:0);
      return({"=":c===0,"==":c===0,"!=":c!==0,"<>":c!==0,"<":c<0,">":c>0,"<=":c<=0,">=":c>=0})[n.o]?1:0;
  }
}
H.sqlWhere=function(where,rows){var tree=sqlParse(where),out=[];rows.forEach(function(r){if(truthy(sqlEval(tree,r)))out.push(r)});return out};
/* ---------- LAB 1: SQL injection (login bypass) ---------- */
L.push({id:"sqli",cat:"web",diff:1,pts:50,icon:"💉",
t:{
en:{n:"Login Bypass (SQL Injection)",b:"The intranet login builds its SQL query by gluing your input into a string. Log in as the administrator without knowing the password, then submit the flag.",h:["Look at the debug panel: it shows the exact query built from your input.","A single quote ' lets you break out of the string. What happens if the rest of the query is cut off with a comment (--)?","Make the condition always true, for example end the username with ' OR 1=1--"],l:"Never build SQL by concatenating user input. Use parameterized (prepared) queries, least-privilege database accounts, generic error messages and input validation. Try Secure mode to watch the same attack fail."},
ar:{n:"تجاوز تسجيل الدخول (حقن SQL)",b:"صفحة دخول الشبكة الداخلية تبني استعلام SQL بلصق ما تكتبه داخل نص. ادخل كمدير دون معرفة كلمة المرور، ثم سلّم العلَم (flag).",h:["انظر إلى لوحة التصحيح: تعرض الاستعلام الدقيق الذي بُني من مدخلاتك.","علامة الاقتباس ' تتيح لك الخروج من النص. ماذا يحدث إن قطعت بقية الاستعلام بتعليق (--)؟","اجعل الشرط صحيحاً دائماً، كأن تنهي اسم المستخدم بـ ' OR 1=1--"],l:"لا تبنِ استعلامات SQL بلصق مدخلات المستخدم أبداً. استعمل الاستعلامات المهيّأة (parameterized)، وحسابات قاعدة بيانات بأقل الصلاحيات، ورسائل خطأ عامة، والتحقق من المدخلات. جرّب «الوضع الآمن» لترى الهجوم نفسه يفشل."},
fr:{n:"Contournement de connexion (injection SQL)",b:"La connexion de l’intranet construit sa requête SQL en collant votre saisie dans une chaîne. Connectez-vous en administrateur sans connaître le mot de passe, puis soumettez le drapeau (flag).",h:["Regardez le panneau de débogage : il montre la requête exacte construite à partir de votre saisie.","Une apostrophe ' permet de sortir de la chaîne. Que se passe-t-il si vous coupez la suite avec un commentaire (--) ?","Rendez la condition toujours vraie, par exemple en terminant l’identifiant par ' OR 1=1--"],l:"Ne construisez jamais du SQL en concaténant des saisies. Utilisez des requêtes préparées, des comptes de base de données à moindres privilèges, des erreurs génériques et une validation. Essayez le mode sécurisé pour voir la même attaque échouer."},
es:{n:"Evasión de inicio de sesión (inyección SQL)",b:"El login de la intranet construye su consulta SQL pegando lo que escribes en una cadena. Entra como administrador sin conocer la contraseña y envía la bandera (flag).",h:["Mira el panel de depuración: muestra la consulta exacta construida con tu entrada.","Una comilla ' permite salir de la cadena. ¿Qué pasa si cortas el resto con un comentario (--)?","Haz la condición siempre verdadera, por ejemplo terminando el usuario con ' OR 1=1--"],l:"Nunca construyas SQL concatenando entradas. Usa consultas parametrizadas, cuentas de base de datos con mínimos privilegios, errores genéricos y validación. Prueba el modo seguro para ver fallar el mismo ataque."}},
mount:function(box,ctx){
  var admin=H.h53(ctx.seed+"adm").toString(36).slice(0,9);
  var rows=[{id:1,username:"admin",password:admin,role:"admin"},{id:2,username:"guest",password:"guest123",role:"user"},{id:3,username:"dev",password:H.h53(ctx.seed+"dev").toString(36).slice(0,8),role:"user"}];
  box.innerHTML='<div class="app"><div class="app-card"><h3>🏦 NorthBank Intranet</h3><p class="app-sub">Employees only. Sign in to continue.</p>'+
  '<label>Username<input id="sqU" autocomplete="off" spellcheck="false" placeholder="username"></label><label>Password<input id="sqP" type="text" autocomplete="off" spellcheck="false" placeholder="password"></label>'+
  '<div class="row"><button class="abtn" id="sqGo">Sign in</button><label class="sw"><input type="checkbox" id="sqSec"><span></span> Secure mode</label></div><div id="sqOut" class="app-out"></div></div>'+
  '<div class="app-dbg"><b>🛠 Debug panel</b> <small>(left on by the developer)</small><pre id="sqDbg" class="code">engine: SQLite 3\nno query yet</pre></div></div>';
  var u=box.querySelector("#sqU"),p=box.querySelector("#sqP"),out=box.querySelector("#sqOut"),dbg=box.querySelector("#sqDbg"),sec=box.querySelector("#sqSec");
  function go(){
    var U=u.value,P=p.value,q,res=[],err="";
    if(sec.checked){
      q="SELECT * FROM users WHERE username=? AND password=?   -- params: ["+JSON.stringify(U)+", "+JSON.stringify(P)+"]";
      res=rows.filter(function(r){return r.username===U&&r.password===P});
    }else{
      q="SELECT * FROM users WHERE username='"+U+"' AND password='"+P+"'";
      try{res=H.sqlWhere(q.slice(q.indexOf("WHERE ")+6),rows)}catch(e){err=e.message}
    }
    dbg.innerHTML="engine: SQLite 3\n"+H.esc(q)+(err?'\n<span class="bad">SQLite error: '+H.esc(err)+"</span>":"\nrows returned: "+res.length);
    if(err){out.innerHTML='<div class="msg bad">Database error: '+H.esc(err)+"</div>";return}
    if(!res.length){out.innerHTML='<div class="msg bad">Invalid username or password.</div>';return}
    var r=res[0];
    out.innerHTML='<div class="msg ok">Welcome, <b>'+H.esc(r.username)+"</b> ("+r.role+")."+(r.role==="admin"?'<br>Admin console unlocked.<br><span class="flag">'+H.esc(ctx.flag)+"</span>":"<br>Standard access only. Nothing sensitive here.")+"</div>";
  }
  box.querySelector("#sqGo").onclick=go;[u,p].forEach(function(e){e.addEventListener("keydown",function(ev){if(ev.key==="Enter")go()})});
}});
/* ---------- LAB 2: reflected XSS ---------- */
L.push({id:"xss",cat:"web",diff:2,pts:100,icon:"🧨",
t:{
en:{n:"Reflected XSS",b:"TechBlog's search page prints your query back into the page without encoding it. Make the page run JavaScript that shows the visitor's cookie, then submit the flag hidden in it.",h:["Look at the page source panel: where does your text end up?","HTML tags you type are treated as HTML. An <img> with a broken image source can run code through an event handler.","Try <img src=x onerror=alert(document.cookie)>"],l:"Encode output for its context (HTML-encode text), validate input, mark session cookies HttpOnly and add a Content-Security-Policy. Try Secure mode to see the payload neutralized."},
ar:{n:"XSS المنعكس",b:"صفحة بحث TechBlog تطبع كلمة بحثك داخل الصفحة دون ترميز. اجعل الصفحة تنفّذ جافاسكربت يعرض كوكي الزائر، ثم سلّم العلَم المخبّأ فيه.",h:["انظر إلى لوحة مصدر الصفحة: أين يصل نصك؟","وسوم HTML التي تكتبها تُعامل كـHTML. وسم <img> بمصدر صورة معطوب ينفّذ كوداً عبر معالج حدث.","جرّب <img src=x onerror=alert(document.cookie)>"],l:"رمّز المخرجات بحسب سياقها (ترميز HTML للنص)، وتحقق من المدخلات، وفعّل HttpOnly لكوكيز الجلسة، وأضف Content-Security-Policy. جرّب «الوضع الآمن» لترى الحمولة تُبطَل."},
fr:{n:"XSS réfléchi",b:"La page de recherche de TechBlog réaffiche votre requête sans l’encoder. Faites exécuter à la page du JavaScript qui affiche le cookie du visiteur, puis soumettez le drapeau qu’il contient.",h:["Regardez le panneau du code source : où atterrit votre texte ?","Les balises HTML saisies sont traitées comme du HTML. Une balise <img> à source cassée peut exécuter du code via un gestionnaire d’événement.","Essayez <img src=x onerror=alert(document.cookie)>"],l:"Encodez la sortie selon son contexte (encodage HTML du texte), validez les entrées, marquez les cookies de session HttpOnly et ajoutez une Content-Security-Policy. Essayez le mode sécurisé pour voir la charge neutralisée."},
es:{n:"XSS reflejado",b:"La búsqueda de TechBlog imprime tu consulta en la página sin codificarla. Haz que la página ejecute JavaScript que muestre la cookie del visitante y envía la bandera que contiene.",h:["Mira el panel del código fuente: ¿dónde acaba tu texto?","Las etiquetas HTML que escribes se tratan como HTML. Una <img> con origen roto puede ejecutar código con un manejador de eventos.","Prueba <img src=x onerror=alert(document.cookie)>"],l:"Codifica la salida según su contexto (codificación HTML del texto), valida entradas, marca las cookies de sesión como HttpOnly y añade una Content-Security-Policy. Prueba el modo seguro para ver la carga neutralizada."}},
mount:function(box,ctx){
  var cookie="session=eyJ1IjoidmljdGltIn0; role=visitor; flag="+ctx.flag;
  box.innerHTML='<div class="app"><div class="app-card"><h3>📰 TechBlog</h3><p class="app-sub">Search our articles.</p><div class="row"><input id="xsQ" class="grow" autocomplete="off" spellcheck="false" placeholder="search…" value="security"><button class="abtn" id="xsGo">Search</button></div>'+
  '<label class="sw"><input type="checkbox" id="xsSec"><span></span> Secure mode</label><div class="app-sub" style="margin-top:12px">Browser view</div><div id="xsView" class="browser"></div></div>'+
  '<div class="app-dbg"><b>📄 Page source (server response)</b><pre id="xsSrc" class="code"></pre><div id="xsLog" class="app-sub"></div></div></div>';
  var q=box.querySelector("#xsQ"),view=box.querySelector("#xsView"),src=box.querySelector("#xsSrc"),log=box.querySelector("#xsLog"),sec=box.querySelector("#xsSec");
  function modal(msg){var m=document.createElement("div");m.className="alertbox";m.innerHTML='<b>techblog.example says</b><div class="am">'+H.esc(msg)+'</div><button class="abtn sm">OK</button>';m.querySelector("button").onclick=function(){m.remove()};view.appendChild(m)}
  function jsOf(js){
    var found=[];
    var re=/\b(alert|prompt|confirm)\s*\(([^)]*)\)/g,m;
    while((m=re.exec(js))){
      var a=m[2].trim(),msg;
      if(/document\.cookie/.test(a))msg=cookie;
      else if(/^(['"`])([\s\S]*)\1$/.test(a))msg=a.slice(1,-1);
      else if(a!==""&&!isNaN(Number(a)))msg=a;
      else msg=a?"["+a+"]":"";
      found.push(msg);
    }
    return found;
  }
  function run(){
    var Q=q.value,html;
    if(sec.checked)html="<h2>Results for: "+H.esc(Q)+"</h2><p>No articles found.</p>";
    else html="<h2>Results for: "+Q+"</h2><p>No articles found.</p>";
    src.textContent=html;view.innerHTML="";log.textContent="";
    var d=(new DOMParser()).parseFromString("<!doctype html><body>"+html+"</body>","text/html"),notes=[],alerts=[];
    var h2=d.body.querySelector("h2");
    var shown=document.createElement("div");shown.className="vtxt";shown.innerHTML="<b>Results for:</b> ";var span=document.createElement("span");span.textContent=h2?h2.textContent:"";shown.appendChild(span);
    var nm=d.body.querySelectorAll("*").length;
    d.body.querySelectorAll("script").forEach(function(s){var js=s.textContent;var f=jsOf(js);notes.push("&lt;script&gt; executed");f.forEach(function(x){alerts.push(x)});if(!f.length)notes.push("script ran (no visible effect)")});
    d.body.querySelectorAll("*").forEach(function(el){
      Array.prototype.slice.call(el.attributes).forEach(function(at){
        if(/^on/i.test(at.name)){
          var tag=el.tagName.toLowerCase(),ev=at.name.toLowerCase(),auto=false;
          if((tag==="img"||tag==="video"||tag==="audio"||tag==="source")&&(ev==="onerror"))auto=true;
          if((tag==="svg"||tag==="body"||tag==="iframe"||tag==="img")&&ev==="onload")auto=tag!=="img"||true;
          if(ev==="onfocus"&&el.hasAttribute("autofocus"))auto=true;
          if(ev==="ontoggle"&&tag==="details"&&el.hasAttribute("open"))auto=true;
          if(auto){var f=jsOf(at.value);notes.push("&lt;"+tag+"&gt; "+ev+" fired automatically");f.forEach(function(x){alerts.push(x)});if(!f.length)notes.push("handler ran (no visible effect)")}
          else notes.push("&lt;"+tag+"&gt; "+ev+" needs a user action (click or hover) to fire")
        }
      });
    });
    view.appendChild(shown);
    alerts.forEach(function(m){modal(m)});
    if(nm>3&&!sec.checked&&!notes.length)notes.push("extra HTML was injected, but nothing executed");
    log.innerHTML=notes.length?"<b>Analysis:</b> "+notes.join(" · "):(sec.checked?"Output was HTML-encoded: your input is shown as plain text.":"");
  }
  box.querySelector("#xsGo").onclick=run;q.addEventListener("keydown",function(e){if(e.key==="Enter")run()});sec.onchange=run;run();
}});
/* ---------- LAB 3: IDOR ---------- */
L.push({id:"idor",cat:"web",diff:1,pts:50,icon:"🧾",
t:{
en:{n:"Someone Else's Invoice (IDOR)",b:"You are logged in as Sara and can open your own invoices. The invoice page trusts the number in the URL. Find the invoice that belongs to the company owner and submit the flag from its notes.",h:["Look at your own invoice address. Which part identifies the invoice?","Invoice numbers are sequential. Change the id value in the address bar.","Browse other ids until you find the invoice owned by the CEO."],l:"Check authorization on the server for every object: confirm the signed-in user owns the record. Unpredictable IDs are defense in depth, never the only protection. Try Secure mode."},
ar:{n:"فاتورة شخص آخر (IDOR)",b:"أنت مسجّل الدخول باسم سارة وتستطيع فتح فواتيرك. صفحة الفاتورة تثق بالرقم الموجود في الرابط. ابحث عن فاتورة مالك الشركة وسلّم العلَم الموجود في ملاحظاتها.",h:["انظر إلى عنوان فاتورتك. أي جزء فيه يحدد الفاتورة؟","أرقام الفواتير متسلسلة. غيّر قيمة id في شريط العنوان.","جرّب أرقاماً أخرى حتى تجد الفاتورة التي يملكها المدير التنفيذي."],l:"تحقق من الصلاحية على الخادم لكل عنصر: تأكد أن المستخدم المسجّل يملك السجل. المعرّفات غير المتوقعة طبقة دفاع إضافية لا الحماية الوحيدة. جرّب «الوضع الآمن»."},
fr:{n:"La facture d’un autre (IDOR)",b:"Vous êtes connecté en tant que Sara et pouvez ouvrir vos factures. La page de facture fait confiance au numéro de l’URL. Trouvez la facture du patron de l’entreprise et soumettez le drapeau de ses notes.",h:["Regardez l’adresse de votre facture. Quelle partie l’identifie ?","Les numéros de facture se suivent. Modifiez la valeur de id dans la barre d’adresse.","Essayez d’autres identifiants jusqu’à trouver la facture du PDG."],l:"Vérifiez l’autorisation côté serveur pour chaque objet : l’utilisateur connecté est-il propriétaire ? Des identifiants imprévisibles sont une défense en profondeur, jamais la seule protection. Essayez le mode sécurisé."},
es:{n:"La factura de otro (IDOR)",b:"Has iniciado sesión como Sara y puedes abrir tus facturas. La página de factura confía en el número de la URL. Encuentra la factura del dueño de la empresa y envía la bandera de sus notas.",h:["Mira la dirección de tu factura. ¿Qué parte la identifica?","Los números de factura son consecutivos. Cambia el valor de id en la barra de direcciones.","Prueba otros id hasta dar con la factura del director."],l:"Comprueba la autorización en el servidor para cada objeto: ¿el usuario autenticado es el propietario? Los identificadores impredecibles son defensa en profundidad, nunca la única protección. Prueba el modo seguro."}},
mount:function(box,ctx){
  var R=H.rng(ctx.seed+"idor"),owners=["omar","lina","youssef","nadia","karim","salma","hamza","imane"],inv={};
  var ceo=1001+Math.floor(R()*58);if(ceo===1042||ceo===1031)ceo+=3;
  for(var i=1001;i<=1060;i++){var o=owners[Math.floor(R()*owners.length)];inv[i]={id:i,owner:o,item:["Laptop repair","Antivirus license","Web hosting","Network cable","Data recovery","Router setup"][Math.floor(R()*6)],amount:(Math.floor(R()*900)+100)+".00 MAD",note:"Thank you for your business."}}
  inv[1042]={id:1042,owner:"sara",item:"Antivirus license",amount:"290.00 MAD",note:"Thank you for your business."};inv[1031]={id:1031,owner:"sara",item:"Router setup",amount:"150.00 MAD",note:"Thank you for your business."};
  inv[ceo]={id:ceo,owner:"ceo.ahmed",item:"Executive security audit",amount:"48,000.00 MAD",note:"CONFIDENTIAL. Internal access token: "+ctx.flag};
  box.innerHTML='<div class="bw"><div class="bw-bar"><span class="bw-dots"><i></i><i></i><i></i></span><input class="bw-url" id="idU" spellcheck="false" value="https://shop.example.com/invoice?id=1042"><button class="abtn sm" id="idGo">Go</button></div>'+
  '<div class="bw-sub"><span>👤 Signed in as <b>sara</b></span><span>My invoices: <a href="#" data-i="1042">#1042</a> · <a href="#" data-i="1031">#1031</a></span><label class="sw"><input type="checkbox" id="idSec"><span></span> Secure mode</label></div><div class="bw-view" id="idV"></div></div>';
  var u=box.querySelector("#idU"),v=box.querySelector("#idV"),sec=box.querySelector("#idSec");
  function go(){
    var url;try{url=new URL(u.value)}catch(e){v.innerHTML='<div class="msg bad">Invalid address.</div>';return}
    if(!/\/invoice$/.test(url.pathname)){v.innerHTML='<div class="err404"><h3>404</h3>Page not found.</div>';return}
    var id=parseInt(url.searchParams.get("id"),10),r=inv[id];
    if(!r){v.innerHTML='<div class="err404"><h3>404</h3>Invoice not found.</div>';return}
    if(sec.checked&&r.owner!=="sara"){v.innerHTML='<div class="err404"><h3>403</h3>Forbidden: this invoice is not yours.</div>';return}
    v.innerHTML='<div class="inv"><div class="inv-h"><b>INVOICE #'+r.id+"</b><span>ShopLite</span></div><dl><dt>Customer</dt><dd>"+H.esc(r.owner)+"</dd><dt>Item</dt><dd>"+H.esc(r.item)+"</dd><dt>Amount</dt><dd>"+H.esc(r.amount)+"</dd><dt>Notes</dt><dd>"+H.esc(r.note).replace(H.esc(ctx.flag),'<span class="flag">'+H.esc(ctx.flag)+"</span>")+"</dd></dl></div>";
  }
  box.querySelector("#idGo").onclick=go;u.addEventListener("keydown",function(e){if(e.key==="Enter")go()});sec.onchange=go;
  box.querySelectorAll("[data-i]").forEach(function(a){a.onclick=function(e){e.preventDefault();u.value="https://shop.example.com/invoice?id="+a.getAttribute("data-i");go()}});go();
}});
/* ---------- LAB 4: JWT alg=none ---------- */
L.push({id:"jwt",cat:"web",diff:2,pts:100,icon:"🎫",
t:{
en:{n:"Forged Admin Token (JWT)",b:"The portal keeps your session in a signed token (JWT). You are a regular user, and the server decides who you are by reading that token. Become admin and open /admin to get the flag.",h:["A JWT has three parts separated by dots: header, payload, signature. The first two are plain Base64URL text.","The header says which algorithm signs the token. What if the server simply believes the header and the algorithm is none?","Decode the parts, set alg to none and role to admin, encode them again, and keep the final dot with an empty signature."],l:"Never trust the algorithm declared inside the token: pin it on the server and reject none. Use maintained libraries, strong secrets and short-lived tokens. Try Secure mode."},
ar:{n:"توكن مدير مزوَّر (JWT)",b:"البوابة تحفظ جلستك في توكن موقَّع (JWT). أنت مستخدم عادي، والخادم يحدد هويتك بقراءة هذا التوكن. كن مديراً وافتح /admin لتحصل على العلَم.",h:["يتكون JWT من ثلاثة أجزاء تفصل بينها نقاط: ترويسة وحمولة وتوقيع. الجزءان الأولان نص Base64URL عادي.","الترويسة تقول أي خوارزمية توقّع التوكن. ماذا لو صدّق الخادم الترويسة وكانت الخوارزمية none؟","فكّ ترميز الجزأين، واجعل alg تساوي none وrole تساوي admin، ثم رمّزهما من جديد وأبقِ النقطة الأخيرة بتوقيع فارغ."],l:"لا تثق أبداً بالخوارزمية المعلنة داخل التوكن: ثبّتها في الخادم وارفض none. استعمل مكتبات محدَّثة وأسراراً قوية وتوكنات قصيرة العمر. جرّب «الوضع الآمن»."},
fr:{n:"Jeton admin falsifié (JWT)",b:"Le portail garde votre session dans un jeton signé (JWT). Vous êtes un utilisateur ordinaire et le serveur vous identifie en lisant ce jeton. Devenez admin et ouvrez /admin pour obtenir le drapeau.",h:["Un JWT a trois parties séparées par des points : en-tête, charge utile, signature. Les deux premières sont du texte Base64URL.","L’en-tête indique l’algorithme de signature. Et si le serveur croyait l’en-tête et que l’algorithme était none ?","Décodez les parties, mettez alg à none et role à admin, ré-encodez, et gardez le dernier point avec une signature vide."],l:"Ne faites jamais confiance à l’algorithme déclaré dans le jeton : imposez-le côté serveur et refusez none. Utilisez des bibliothèques maintenues, des secrets forts et des jetons de courte durée. Essayez le mode sécurisé."},
es:{n:"Token de admin falsificado (JWT)",b:"El portal guarda tu sesión en un token firmado (JWT). Eres un usuario normal y el servidor decide quién eres leyendo ese token. Hazte admin y abre /admin para obtener la bandera.",h:["Un JWT tiene tres partes separadas por puntos: cabecera, carga y firma. Las dos primeras son texto Base64URL.","La cabecera dice qué algoritmo firma el token. ¿Y si el servidor se cree la cabecera y el algoritmo es none?","Decodifica las partes, pon alg en none y role en admin, vuelve a codificar y deja el último punto con firma vacía."],l:"Nunca confíes en el algoritmo declarado dentro del token: fíjalo en el servidor y rechaza none. Usa bibliotecas mantenidas, secretos fuertes y tokens de corta vida. Prueba el modo seguro."}},
mount:function(box,ctx){
  var secret=ctx.seed+"jwt-secret";
  function sig(h,p){return H.b64u(String(H.h53(secret+h+"."+p)))}
  var hd=H.b64u(JSON.stringify({alg:"HS256",typ:"JWT"})),pl=H.b64u(JSON.stringify({user:"sara",role:"user",iat:1767225600})),tok=hd+"."+pl+"."+sig(hd,pl);
  box.innerHTML='<div class="app"><div class="app-card"><h3>🎫 StaffPortal</h3><p class="app-sub">Your session cookie:</p><textarea id="jwT" class="code area" rows="4" spellcheck="false">'+H.esc(tok)+'</textarea>'+
  '<div class="row"><button class="abtn" data-p="/profile">GET /profile</button><button class="abtn" data-p="/admin">GET /admin</button><label class="sw"><input type="checkbox" id="jwSec"><span></span> Secure mode</label></div><pre id="jwR" class="code resp">Send a request…</pre></div>'+
  '<div class="app-dbg"><b>🧰 Base64URL helper</b><textarea id="jwIn" class="code area" rows="3" spellcheck="false" placeholder="paste text here"></textarea><div class="row"><button class="abtn sm" id="jwDec">Decode ↓</button><button class="abtn sm" id="jwEnc">Encode ↓</button></div><textarea id="jwOut" class="code area" rows="3" spellcheck="false" readonly></textarea></div></div>';
  var T=box.querySelector("#jwT"),R=box.querySelector("#jwR"),sec=box.querySelector("#jwSec");
  function req(path){
    var parts=T.value.trim().split("."),h,p;
    try{if(parts.length<2)throw 0;h=JSON.parse(H.b64ud(parts[0]));p=JSON.parse(H.b64ud(parts[1]))}catch(e){R.textContent="HTTP 400\nMalformed token.";return}
    var alg=String(h.alg||""),ok=false;
    if(!sec.checked&&alg.toLowerCase()==="none")ok=true;
    else if(alg==="HS256")ok=(parts[2]||"")===sig(parts[0],parts[1]);
    if(!ok){R.textContent="HTTP 401\nInvalid token signature.";return}
    if(path==="/profile"){R.textContent="HTTP 200\n"+JSON.stringify({user:p.user,role:p.role},null,2);return}
    if(p.role==="admin")R.innerHTML="HTTP 200\nWelcome, administrator.\n<span class=\"flag\">"+H.esc(ctx.flag)+"</span>";
    else R.textContent="HTTP 403\nForbidden: admin role required (your role: "+p.role+").";
  }
  box.querySelectorAll("[data-p]").forEach(function(b){b.onclick=function(){req(b.getAttribute("data-p"))}});
  var I=box.querySelector("#jwIn"),O=box.querySelector("#jwOut");
  box.querySelector("#jwDec").onclick=function(){try{O.value=H.b64ud(I.value.trim())}catch(e){O.value="(not valid Base64URL)"}};
  box.querySelector("#jwEnc").onclick=function(){O.value=H.b64u(I.value)};
}});
})();
/* VYROXX Cyber Range: labs (part 2). SIMULATIONS only. */
(function(){
"use strict";
var L=window.VXR_LABS,H=window.VXR_H;
/* ---------- LAB 5: information disclosure ---------- */
L.push({id:"recon",cat:"web",diff:1,pts:50,icon:"🗂️",
t:{
en:{n:"Forgotten Files (Recon)",b:"A careers website was launched in a hurry. Explore it like an attacker doing reconnaissance and find the secret key the developers left behind.",h:["Public pages often leak information: read the page source and robots.txt.","robots.txt lists paths the owner does not want indexed. Those are exactly where to look.","Open the staging folder and read the files inside."],l:"Remove backups, old configs and staging folders from public servers, disable directory listing, never keep secrets in code or comments, and never rely on robots.txt to hide anything."},
ar:{n:"ملفات منسية (استطلاع)",b:"موقع وظائف أُطلق على عجل. استكشفه كما يفعل مهاجم في مرحلة الاستطلاع، وابحث عن المفتاح السري الذي تركه المطورون.",h:["الصفحات العامة تسرّب معلومات كثيراً: اقرأ مصدر الصفحة وملف robots.txt.","ملف robots.txt يسرد مسارات لا يريد المالك فهرستها، وهي بالضبط ما يجب أن تبحث فيه.","افتح مجلد staging واقرأ الملفات بداخله."],l:"أزل النسخ الاحتياطية والإعدادات القديمة ومجلدات الاختبار من الخوادم العامة، وعطّل عرض محتوى المجلدات، ولا تترك أسراراً في الكود أو التعليقات، ولا تعتمد على robots.txt لإخفاء شيء."},
fr:{n:"Fichiers oubliés (reconnaissance)",b:"Un site de recrutement a été lancé à la hâte. Explorez-le comme un attaquant en phase de reconnaissance et trouvez la clé secrète laissée par les développeurs.",h:["Les pages publiques fuient souvent des informations : lisez le code source et robots.txt.","robots.txt liste les chemins que le propriétaire ne veut pas indexer. C’est exactement là qu’il faut regarder.","Ouvrez le dossier staging et lisez les fichiers qu’il contient."],l:"Retirez sauvegardes, anciennes configurations et dossiers de test des serveurs publics, désactivez le listage des répertoires, ne gardez jamais de secrets dans le code ou les commentaires et ne comptez pas sur robots.txt pour cacher quoi que ce soit."},
es:{n:"Archivos olvidados (reconocimiento)",b:"Una web de empleo se lanzó con prisas. Explórala como un atacante en fase de reconocimiento y encuentra la clave secreta que dejaron los desarrolladores.",h:["Las páginas públicas filtran información: lee el código fuente y robots.txt.","robots.txt lista rutas que el dueño no quiere indexar. Ahí es justo donde mirar.","Abre la carpeta staging y lee los archivos que contiene."],l:"Elimina copias de seguridad, configuraciones antiguas y carpetas de pruebas de los servidores públicos, desactiva el listado de directorios, nunca dejes secretos en código o comentarios y no confíes en robots.txt para ocultar nada."}},
mount:function(box,ctx){
  var pages={
    "/":{k:"page",title:"Acme Careers",body:"<h3>Acme Careers</h3><p>Join our team! We are hiring engineers, designers and analysts.</p><ul><li><a href='/careers'>Open positions</a></li><li><a href='/about'>About us</a></li></ul>",src:"<!DOCTYPE html>\n<html>\n<head><title>Acme Careers</title></head>\n<body>\n<h3>Acme Careers</h3>\n<p>Join our team!</p>\n<!-- TODO(dev): delete the /staging folder before the public launch -->\n<ul><li><a href=\"/careers\">Open positions</a></li></ul>\n</body></html>"},
    "/careers":{k:"page",title:"Open positions",body:"<h3>Open positions</h3><ul><li>Backend Engineer</li><li>UX Designer</li><li>Security Analyst</li></ul>",src:"<h3>Open positions</h3> ..."},
    "/about":{k:"page",title:"About us",body:"<h3>About Acme</h3><p>Founded in 2019. Remote-first team.</p>",src:"<h3>About Acme</h3> ..."},
    "/robots.txt":{k:"text",body:"User-agent: *\nDisallow: /admin/\nDisallow: /staging/"},
    "/admin/":{k:"err",code:403,body:"Forbidden. You don't have permission to access this resource."},
    "/staging/":{k:"text",body:"Index of /staging/\n\n  README.txt        2.1 KB\n  config.old        0.9 KB\n  db_backup.sql.bak 48 MB"},
    "/staging/README.txt":{k:"text",body:"Staging notes\n-------------\nTemporary copy of the careers site.\nOld settings are in config.old. Delete this folder after launch!"},
    "/staging/config.old":{k:"text",body:"# old settings, do not use in production\nDB_HOST=10.0.4.12\nDB_USER=careers_app\nDB_PASS=Spring2024!\nSECRET_KEY="+ctx.flag},
    "/staging/db_backup.sql.bak":{k:"text",body:"-- MySQL dump 10.13\n-- Host: 10.0.4.12  Database: careers\n-- (binary dump truncated: 48 MB)\nINSERT INTO applicants VALUES (1,'…'),(2,'…') …"},
    "/.git/HEAD":{k:"text",body:"ref: refs/heads/main"}
  };
  box.innerHTML='<div class="bw"><div class="bw-bar"><span class="bw-dots"><i></i><i></i><i></i></span><span class="bw-host">https://careers.acme.example</span><input class="bw-url" id="rcU" spellcheck="false" value="/"><button class="abtn sm" id="rcGo">Go</button></div>'+
  '<div class="bw-sub"><button class="abtn sm" id="rcSrc">View source</button><button class="abtn sm" id="rcScan">Scan common paths</button><span id="rcSt" class="app-sub"></span></div><div class="bw-view" id="rcV"></div></div>';
  var u=box.querySelector("#rcU"),v=box.querySelector("#rcV"),st=box.querySelector("#rcSt"),cur="/";
  function norm(p){p=p.trim();if(!p)p="/";if(/^https?:\/\//i.test(p)){try{p=new URL(p).pathname}catch(e){}}if(p[0]!=="/")p="/"+p;return p}
  function go(p){
    p=norm(p);cur=p;u.value=p;var r=pages[p];if(!r&&pages[p+"/"])r=pages[p+"/"];
    if(!r){v.innerHTML='<div class="err404"><h3>404</h3>Not found: '+H.esc(p)+"</div>";st.textContent="404";return}
    if(r.k==="page"){v.innerHTML='<div class="page">'+r.body.replace(/href='([^']*)'/g,"href='$1' data-go='$1'")+"</div>";st.textContent="200 OK";v.querySelectorAll("[data-go]").forEach(function(a){a.onclick=function(e){e.preventDefault();go(a.getAttribute("data-go"))}})}
    else if(r.k==="err"){v.innerHTML='<div class="err404"><h3>'+r.code+"</h3>"+H.esc(r.body)+"</div>";st.textContent=String(r.code)}
    else{var body=H.esc(r.body).replace(H.esc(ctx.flag),'<span class="flag">'+H.esc(ctx.flag)+"</span>");v.innerHTML='<pre class="code plain">'+body+"</pre>";st.textContent="200 OK (text)"}
  }
  box.querySelector("#rcGo").onclick=function(){go(u.value)};u.addEventListener("keydown",function(e){if(e.key==="Enter")go(u.value)});
  box.querySelector("#rcSrc").onclick=function(){var r=pages[cur];if(r&&r.k==="page")v.innerHTML='<pre class="code plain">'+H.esc(r.src)+"</pre>";else st.textContent="Nothing to show"};
  box.querySelector("#rcScan").onclick=function(){
    var words=["admin","backup","staging","login","config","test","api","images","uploads","css","js",".git","robots.txt","wp-admin","old","dev"],out=["$ dirscan https://careers.acme.example  (16 words)"];
    words.forEach(function(w){var p="/"+w,r=pages[p]||pages[p+"/"],code=r?(r.k==="err"?r.code:200):404;if(code!==404)out.push(("/"+w).padEnd(14)+" ["+code+"]")});
    out.push("scan complete.");v.innerHTML='<pre class="code plain">'+H.esc(out.join("\n"))+"</pre>";st.textContent="scan done"};
  go("/");
}});
/* ---------- LAB 6: layers of encoding ---------- */
L.push({id:"crypto",cat:"crypto",diff:1,pts:50,icon:"🧩",
t:{
en:{n:"Layers of Encoding",b:"A message was intercepted. Someone hid the flag under several layers of encoding, one on top of the other. Peel them off. (Encoding is not encryption: anyone can reverse it.)",h:["Recognize the format by its look: only 0-9 and a-f suggests hex.","After hex, the result still looks like another encoding. Keep peeling, one layer at a time.","The layers were applied in this order: reverse, ROT13, Base64, hex. Undo them backwards."],l:"Encoding and obfuscation are not security. Use real encryption (for example AES-GCM) with sound key management, and never store secrets in Base64."},
ar:{n:"طبقات الترميز",b:"اعتُرضت رسالة. أخفى أحدهم العلَم تحت عدة طبقات من الترميز، واحدة فوق الأخرى. انزعها طبقة طبقة. (الترميز ليس تشفيراً: يستطيع أي شخص عكسه.)",h:["تعرّف على الصيغة من شكلها: أرقام 0-9 وحروف a-f فقط توحي بـ hex.","بعد hex تبدو النتيجة ترميزاً آخر. تابع نزع الطبقات واحدة واحدة.","طُبّقت الطبقات بهذا الترتيب: عكس، ثم ROT13، ثم Base64، ثم hex. تراجع عنها بالعكس."],l:"الترميز والتعمية ليسا أماناً. استعمل تشفيراً حقيقياً (مثل AES-GCM) مع إدارة سليمة للمفاتيح، ولا تخزّن أسراراً بصيغة Base64 أبداً."},
fr:{n:"Couches d’encodage",b:"Un message a été intercepté. Quelqu’un a caché le drapeau sous plusieurs couches d’encodage, l’une sur l’autre. Retirez-les. (L’encodage n’est pas du chiffrement : n’importe qui peut l’inverser.)",h:["Reconnaissez le format à son aspect : uniquement 0-9 et a-f évoque de l’hexadécimal.","Après l’hexadécimal, le résultat ressemble encore à un encodage. Continuez, une couche à la fois.","Les couches ont été appliquées dans cet ordre : inversion, ROT13, Base64, hexadécimal. Défaites-les à l’envers."],l:"L’encodage et l’obscurcissement ne sont pas de la sécurité. Utilisez un vrai chiffrement (par exemple AES-GCM) avec une bonne gestion des clés et ne stockez jamais de secrets en Base64."},
es:{n:"Capas de codificación",b:"Se interceptó un mensaje. Alguien escondió la bandera bajo varias capas de codificación, una sobre otra. Quítalas. (Codificar no es cifrar: cualquiera puede revertirlo.)",h:["Reconoce el formato por su aspecto: solo 0-9 y a-f sugiere hexadecimal.","Tras el hexadecimal, el resultado aún parece otra codificación. Sigue pelando capa a capa.","Las capas se aplicaron en este orden: invertir, ROT13, Base64, hexadecimal. Deshazlas al revés."],l:"Codificar y ofuscar no es seguridad. Usa cifrado real (por ejemplo AES-GCM) con buena gestión de claves y nunca guardes secretos en Base64."}},
mount:function(box,ctx){
  var blob=H.hex(H.b64e(H.rot13(ctx.flag.split("").reverse().join(""))));
  box.innerHTML='<div class="app"><div class="app-card"><h3>📡 Intercepted message</h3><textarea class="code area" rows="4" readonly>'+blob+'</textarea><p class="app-sub">Workbench</p><textarea id="cwI" class="code area" rows="4" spellcheck="false">'+blob+'</textarea>'+
  '<div class="row wrap"><button class="abtn sm" data-op="hex">Hex → text</button><button class="abtn sm" data-op="b64">Base64 → text</button><button class="abtn sm" data-op="rot">ROT13</button><button class="abtn sm" data-op="rev">Reverse</button><button class="abtn sm" data-op="url">URL decode</button><button class="abtn sm ghost" data-op="undo">↶ Undo</button></div><div id="cwM" class="app-sub"></div></div></div>';
  var I=box.querySelector("#cwI"),M=box.querySelector("#cwM"),hist=[];
  var ops={hex:function(s){return H.unhex(s)},b64:function(s){return H.b64d(s.trim())},rot:function(s){return H.rot13(s)},rev:function(s){return s.split("").reverse().join("")},url:function(s){return decodeURIComponent(s)}};
  box.querySelectorAll("[data-op]").forEach(function(b){b.onclick=function(){
    var op=b.getAttribute("data-op");M.textContent="";
    if(op==="undo"){if(hist.length)I.value=hist.pop();return}
    try{var r=ops[op](I.value);hist.push(I.value);I.value=r;M.textContent="✓ "+b.textContent+" applied"}catch(e){M.textContent="✗ That doesn't look like valid "+b.textContent.split(" ")[0]+" data."}
  }});
}});
/* ---------- LAB 7: SOC log analysis ---------- */
L.push({id:"soc",cat:"forensics",diff:2,pts:100,icon:"🕵️",
t:{
en:{n:"Incident: Read the Logs",b:"The company website was breached last night. You received the web server access log. Find the attacker's IP address, the vulnerable page and the technique used, then close the case to get the flag.",h:["Filter for the status codes 404 and 500: attackers cause errors when probing.","One IP probes many paths that don't exist, then sends strange characters in a parameter (look for %27, which is a quote).","Use the quick filters 'union' and 'OR'. Which page is being attacked?"],l:"Centralize and monitor logs, alert on bursts of 404/500 errors and suspicious characters, block abusive IPs, and fix the root cause (here: parameterized queries)."},
ar:{n:"حادثة: اقرأ السجلات",b:"اختُرق موقع الشركة ليلة أمس. وصلك سجل وصول خادم الويب. اعثر على عنوان IP للمهاجم والصفحة الضعيفة والتقنية المستعملة، ثم أغلق القضية لتحصل على العلَم.",h:["صفِّ بحسب رمزي الحالة 404 و500: المهاجمون يسببون أخطاء أثناء الفحص.","عنوان IP واحد يجرّب مسارات كثيرة غير موجودة، ثم يرسل رموزاً غريبة في بارامتر (ابحث عن %27 وهي علامة الاقتباس).","استعمل المرشّحين السريعين union وOR. أي صفحة تتعرض للهجوم؟"],l:"اجمع السجلات في مكان واحد وراقبها، ونبّه على موجات أخطاء 404/500 والرموز المشبوهة، واحظر العناوين المسيئة، وعالج السبب الجذري (هنا: الاستعلامات المهيّأة)."},
fr:{n:"Incident : lisez les journaux",b:"Le site de l’entreprise a été compromis cette nuit. Vous avez reçu le journal d’accès du serveur web. Trouvez l’adresse IP de l’attaquant, la page vulnérable et la technique utilisée, puis clôturez le dossier pour obtenir le drapeau.",h:["Filtrez les codes 404 et 500 : les attaquants provoquent des erreurs en sondant.","Une IP sonde beaucoup de chemins inexistants puis envoie des caractères étranges dans un paramètre (cherchez %27, c’est l’apostrophe).","Utilisez les filtres rapides union et OR. Quelle page est attaquée ?"],l:"Centralisez et surveillez les journaux, alertez sur les rafales d’erreurs 404/500 et les caractères suspects, bloquez les IP abusives et corrigez la cause racine (ici : requêtes préparées)."},
es:{n:"Incidente: lee los registros",b:"El sitio de la empresa fue vulnerado anoche. Recibiste el registro de acceso del servidor web. Encuentra la IP del atacante, la página vulnerable y la técnica usada y cierra el caso para obtener la bandera.",h:["Filtra los códigos 404 y 500: los atacantes provocan errores al sondear.","Una IP prueba muchas rutas inexistentes y luego envía caracteres raros en un parámetro (busca %27, que es una comilla).","Usa los filtros rápidos union y OR. ¿Qué página es atacada?"],l:"Centraliza y vigila los registros, alerta ante ráfagas de errores 404/500 y caracteres sospechosos, bloquea IP abusivas y corrige la causa raíz (aquí: consultas parametrizadas)."}},
mount:function(box,ctx){
  var R=H.rng(ctx.seed+"soc"),pick=function(a){return a[Math.floor(R()*a.length)]},ri=function(a,b){return a+Math.floor(R()*(b-a+1))};
  function ip(){return pick([41,105,196,37,62,88,154,203,212])+"."+ri(1,254)+"."+ri(1,254)+"."+ri(2,253)}
  var att="185."+ri(10,240)+"."+ri(1,254)+"."+ri(2,253),normal=[],i;
  for(i=0;i<9;i++)normal.push(ip());
  var uas=["Mozilla/5.0 (Windows NT 10.0; Win64) Chrome/120","Mozilla/5.0 (iPhone; CPU iPhone OS 17) Safari/604","Mozilla/5.0 (X11; Linux x86_64) Firefox/121","Mozilla/5.0 (Android 13) Chrome/120 Mobile"];
  var lines=[],base=2*3600+30*60;
  function add(sec,ipa,m,u,s,sz,ua){var t=base+sec,hh=("0"+Math.floor(t/3600)).slice(-2),mm=("0"+Math.floor(t%3600/60)).slice(-2),ss=("0"+t%60).slice(-2);lines.push({t:t,s:ipa+' - - [12/Mar/2026:'+hh+":"+mm+":"+ss+' +0000] "'+m+" "+u+' HTTP/1.1" '+s+" "+sz+' "-" "'+ua+'"'})}
  for(i=0;i<92;i++){var rr=R(),u=rr<.4?"/products?id="+ri(1,60):rr<.55?"/":rr<.65?"/about":rr<.75?"/static/app.js":rr<.85?"/api/cart":rr<.92?"/contact":"/login";
    var m=u==="/login"?"POST":"GET",s=u==="/login"?(R()<.7?302:401):200;add(ri(0,5400),pick(normal),m,u,s,ri(600,5200),pick(uas))}
  var g=ri(2,5);add(900+g*60,"66.249.66."+ri(1,99),"GET","/robots.txt",200,128,"Googlebot/2.1 (+http://www.google.com/bot.html)");add(900+g*60+3,"66.249.66.77","GET","/sitemap.xml",200,640,"Googlebot/2.1 (+http://www.google.com/bot.html)");
  var A="python-requests/2.31.0",t0=2700+ri(0,300),st=0;
  ["/admin","/wp-login.php","/phpmyadmin","/.env","/backup.zip"].forEach(function(p){st+=ri(2,5);add(t0+st,att,"GET",p,404,ri(180,260),A)});
  st+=ri(8,20);add(t0+st,att,"GET","/products?id=5%27",500,1204,A);
  st+=ri(5,12);add(t0+st,att,"GET","/products?id=5%27%20OR%20%271%27=%271",200,48211,A);
  st+=ri(5,12);add(t0+st,att,"GET","/products?id=-1%20UNION%20SELECT%20username,password%20FROM%20users--",200,3120,A);
  st+=ri(5,12);add(t0+st,att,"GET","/products?id=-1%20UNION%20SELECT%20name,card_no%20FROM%20customers--",200,9910,A);
  add(1800+ri(0,100),pick(normal),"POST","/login",401,310,pick(uas));add(1815+ri(0,100),pick(normal),"POST","/login",401,310,pick(uas));
  lines.sort(function(a,b){return a.t-b.t});
  box.innerHTML='<div class="app"><div class="app-card"><h3>📜 access.log</h3><div class="row wrap"><input id="soF" class="grow" placeholder="filter (e.g. 404, union)" spellcheck="false"><button class="abtn sm ghost" id="soX">Clear</button></div><div class="row wrap" id="soQ"></div><div id="soC" class="app-sub"></div><pre id="soL" class="code logv"></pre></div>'+
  '<div class="app-dbg"><b>📝 Case report</b><label>Attacker IP address<input id="soA" autocomplete="off" spellcheck="false" placeholder="x.x.x.x"></label><label>Vulnerable page (path only)<input id="soP" autocomplete="off" spellcheck="false" placeholder="/…"></label><label>Technique<select id="soT"><option value="">— choose —</option><option value="xss">Cross-site scripting</option><option value="sqli">SQL injection</option><option value="brute">Brute force</option><option value="trav">Directory traversal</option></select></label><div class="row"><button class="abtn" id="soGo">Close case</button></div><div id="soR" class="app-out"></div></div></div>';
  var F=box.querySelector("#soF"),LV=box.querySelector("#soL"),C=box.querySelector("#soC"),Q=box.querySelector("#soQ");
  ["404","500","POST","union","OR","%27"].forEach(function(k){var b=document.createElement("button");b.className="abtn sm ghost";b.textContent=k;b.onclick=function(){F.value=k;draw()};Q.appendChild(b)});
  function draw(){var f=F.value.toLowerCase(),sh=lines.filter(function(l){return!f||l.s.toLowerCase().indexOf(f)>-1});C.textContent=sh.length+" / "+lines.length+" lines";LV.innerHTML=sh.map(function(l){var e=H.esc(l.s);if(f)e=e.replace(new RegExp(H.esc(f).replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"ig"),function(m){return"<mark>"+m+"</mark>"});return e}).join("\n")}
  F.addEventListener("input",draw);box.querySelector("#soX").onclick=function(){F.value="";draw()};draw();
  box.querySelector("#soGo").onclick=function(){
    var a=box.querySelector("#soA").value.trim(),p=box.querySelector("#soP").value.trim().replace(/\?.*$/,""),t=box.querySelector("#soT").value,R2=box.querySelector("#soR"),bad=[];
    if(a!==att)bad.push("IP");if(p!=="/products")bad.push("page");if(t!=="sqli")bad.push("technique");
    R2.innerHTML=bad.length?'<div class="msg bad">Not yet. Re-check: '+bad.join(", ")+".</div>":'<div class="msg ok">Case closed. Well done, analyst.<br><span class="flag">'+H.esc(ctx.flag)+"</span></div>";
  };
}});
/* ---------- LAB 8: terminal recon ---------- */
L.push({id:"shell",cat:"linux",diff:2,pts:100,icon:"💻",
t:{
en:{n:"Recon in the Shell",b:"You are inside a practice machine. The network 10.13.37.0/24 leaked a backup. Use the terminal to discover hosts, enumerate their services and read the flag. Type help to start.",h:["Read the mission file first (cat mission.txt), then scan the network: nmap 10.13.37.0/24","Look at each host's services. A web server may hide notes: try curl http://HOST/ and read the comments.","Follow the developer notes to an FTP server that allows anonymous access: curl ftp://HOST/"],l:"Segment networks, disable anonymous FTP, never leave notes or backups on servers and monitor scans. Knowing reconnaissance helps defenders think like attackers."},
ar:{n:"استطلاع داخل الطرفية",b:"أنت داخل جهاز تدريب. الشبكة 10.13.37.0/24 سرّبت نسخة احتياطية. استعمل الطرفية لاكتشاف الأجهزة وفحص خدماتها وقراءة العلَم. اكتب help للبدء.",h:["اقرأ ملف المهمة أولاً (cat mission.txt) ثم افحص الشبكة: nmap 10.13.37.0/24","انظر إلى خدمات كل جهاز. قد يخفي خادم الويب ملاحظات: جرّب curl http://HOST/ واقرأ التعليقات.","اتبع ملاحظات المطور إلى خادم FTP يسمح بالدخول المجهول: curl ftp://HOST/"],l:"قسّم الشبكات، وعطّل FTP المجهول، ولا تترك ملاحظات أو نسخاً احتياطية على الخوادم، وراقب عمليات الفحص. معرفة الاستطلاع تساعد المدافع على التفكير كمهاجم."},
fr:{n:"Reconnaissance dans le shell",b:"Vous êtes dans une machine d’entraînement. Le réseau 10.13.37.0/24 a fuité une sauvegarde. Utilisez le terminal pour découvrir les hôtes, énumérer leurs services et lire le drapeau. Tapez help pour commencer.",h:["Lisez d’abord le fichier de mission (cat mission.txt), puis scannez le réseau : nmap 10.13.37.0/24","Regardez les services de chaque hôte. Un serveur web peut cacher des notes : essayez curl http://HOTE/ et lisez les commentaires.","Suivez les notes du développeur vers un serveur FTP en accès anonyme : curl ftp://HOTE/"],l:"Segmentez les réseaux, désactivez le FTP anonyme, ne laissez jamais notes ou sauvegardes sur les serveurs et surveillez les scans. Connaître la reconnaissance aide les défenseurs à penser comme des attaquants."},
es:{n:"Reconocimiento en la terminal",b:"Estás dentro de una máquina de práctica. La red 10.13.37.0/24 filtró una copia de seguridad. Usa la terminal para descubrir hosts, enumerar sus servicios y leer la bandera. Escribe help para empezar.",h:["Lee primero el archivo de la misión (cat mission.txt) y escanea la red: nmap 10.13.37.0/24","Mira los servicios de cada host. Un servidor web puede esconder notas: prueba curl http://HOST/ y lee los comentarios.","Sigue las notas del desarrollador hasta un servidor FTP con acceso anónimo: curl ftp://HOST/"],l:"Segmenta las redes, desactiva el FTP anónimo, nunca dejes notas o copias en los servidores y vigila los escaneos. Conocer el reconocimiento ayuda a los defensores a pensar como atacantes."}},
mount:function(box,ctx){
  var fs={"/home/student/mission.txt":"MISSION\n-------\nA company network 10.13.37.0/24 leaked a backup file.\n1) discover the hosts   2) enumerate services   3) follow the clues\nThe flag format is VX{...}\nTip: type help","/home/student/.bash_history":"ls\ncat mission.txt\nnmap -h","/etc/hostname":"vx-range","/home/student/tools/readme.txt":"nmap and curl are installed."};
  var dirs=["/","/home","/home/student","/home/student/tools","/etc"],cwd="/home/student";
  var scan={"10.13.37.1":["53/tcp   open  domain   dnsmasq 2.89","80/tcp   open  http     lighttpd 1.4"],"10.13.37.12":["22/tcp   open  ssh      OpenSSH 8.9","80/tcp   open  http     nginx 1.22"],"10.13.37.25":["21/tcp   open  ftp      vsftpd 3.0.3"],"10.13.37.77":["80/tcp   open  http     Apache httpd 2.4.57"]};
  var web={"http://10.13.37.77/":"<html><head><title>Acme dev server</title></head>\n<body>Under construction.\n<!-- dev notes: /notes-dev.txt -->\n</body></html>","http://10.13.37.77/notes-dev.txt":"Moved the nightly backups to the FTP box 10.13.37.25.\nAnonymous login is on for now. Folder: /backup","http://10.13.37.12/":"<html><body><h1>Welcome to nginx!</h1></body></html>","http://10.13.37.1/":"<html><body>Router admin login</body></html>",
    "ftp://10.13.37.25/":"drwxr-xr-x   2 ftp  ftp   4096 Mar 03  backup\ndrwxr-xr-x   2 ftp  ftp   4096 Mar 03  pub","ftp://10.13.37.25/backup/":"-rw-r--r--   1 ftp  ftp    412 Mar 03  passwords.txt\n-rw-r--r--   1 ftp  ftp     96 Mar 03  notes.old","ftp://10.13.37.25/backup/passwords.txt":"# leaked credentials (do not share)\nroot:Winter2024!\nbackup:Backup#77\nFLAG="+ctx.flag,"ftp://10.13.37.25/backup/notes.old":"TODO: change the default passwords.","ftp://10.13.37.25/pub/":"(empty)"};
  box.innerHTML='<div class="term" id="tm"><div class="term-out" id="to"></div><div class="term-in"><span id="tp"></span><input id="ti" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="terminal input"></div></div>';
  var out=box.querySelector("#to"),inp=box.querySelector("#ti"),pr=box.querySelector("#tp"),tm=box.querySelector("#tm"),hist=[],hi=0;
  function prompt(){pr.textContent="student@vx-range:"+(cwd==="/home/student"?"~":cwd)+"$ "}
  function say(t,cls){var d=document.createElement("div");if(cls)d.className=cls;d.innerHTML=H.esc(t).replace(H.esc(ctx.flag),'<span class="flag">'+H.esc(ctx.flag)+"</span>");out.appendChild(d);out.scrollTop=out.scrollHeight}
  function resolve(p){if(!p)return cwd;if(p==="~")return"/home/student";if(p[0]!=="/")p=cwd+"/"+p;var parts=[];p.split("/").forEach(function(s){if(!s||s===".")return;if(s==="..")parts.pop();else parts.push(s)});return"/"+parts.join("/")}
  function ls(p,all,long){p=resolve(p);if(dirs.indexOf(p)<0)return fs[p]!==undefined?p.split("/").pop():"ls: cannot access '"+p+"': No such file or directory";var names={};
    Object.keys(fs).concat(dirs).forEach(function(k){if(k!==p&&k.indexOf(p==="/"?"/":p+"/")===0){var rest=k.slice(p==="/"?1:p.length+1);if(rest&&rest.indexOf("/")<0)names[rest]=dirs.indexOf(k)>-1}});
    var arr=Object.keys(names).sort();if(!all)arr=arr.filter(function(n){return n[0]!=="."});return arr.map(function(n){return long?(names[n]?"drwxr-xr-x":"-rw-r--r--")+" student student  "+n:n+(names[n]?"/":"")}).join(long?"\n":"  ")}
  function nmap(a){
    var tg=a.filter(function(x){return x[0]!=="-"})[0],sv=a.indexOf("-sV")>-1||a.indexOf("-sC")>-1,hosts;
    if(!tg)return"Usage: nmap [-sV] <target>";
    if(tg==="10.13.37.0/24")hosts=Object.keys(scan);else if(scan[tg])hosts=[tg];else return"Note: Host seems down. If it is really up, but blocking our ping probes, try -Pn\nNmap done: 1 IP address (0 hosts up) scanned";
    var o=["Starting Nmap 7.94 ( https://nmap.org ) at 2026-03-12 03:00 UTC"];
    hosts.forEach(function(h){o.push("Nmap scan report for "+h,"Host is up (0.00"+(2+h.length%5)+"s latency).",sv?"PORT     STATE SERVICE  VERSION":"PORT     STATE SERVICE");scan[h].forEach(function(l){o.push(sv?l:l.replace(/^(\S+\s+\S+\s+\S+)\s.*$/,"$1"))});if(sv&&h==="10.13.37.25")o.push("|_ftp-anon: Anonymous FTP login allowed (FTP code 230)");o.push("")});
    o.push("Nmap done: "+(tg.indexOf("/")>-1?"256 IP addresses ("+hosts.length+" hosts up)":"1 IP address (1 host up)")+" scanned in 2.31 seconds");return o.join("\n")}
  function curl(a){var url=a.filter(function(x){return x[0]!=="-"})[0];if(!url)return"curl: try 'curl <url>'";if(!/^(https?|ftp):\/\//.test(url))url="http://"+url;
    if(web[url]!==undefined)return web[url];if(web[url+"/"]!==undefined)return web[url+"/"];
    var m=url.match(/^(https?|ftp):\/\/([^\/]+)/);if(m&&scan[m[2]])return"curl: (22) The requested URL returned error: 404 Not Found";return"curl: (7) Failed to connect to "+(m?m[2]:url)+": No route to host"}
  function exec(line){
    var t=line.trim();if(!t)return;say(pr.textContent+t,"cmd");hist.push(t);hi=hist.length;
    var parts=t.match(/"[^"]*"|\S+/g).map(function(x){return x.replace(/^"|"$/g,"")}),c=parts[0],a=parts.slice(1),r="";
    switch(c){
      case"help":r="Available commands:\n  help  ls [-la] [dir]  cd <dir>  pwd  cat <file>  grep [-i] <text> <file>  echo <text>\n  whoami  hostname  clear  nmap [-sV] <target>  curl <url>\nTry: cat mission.txt";break;
      case"ls":var fl2=a.filter(function(x){return x[0]==="-"}).join("");r=ls(a.filter(function(x){return x[0]!=="-"})[0],fl2.indexOf("a")>-1,fl2.indexOf("l")>-1);break;
      case"pwd":r=cwd;break;
      case"cd":var np=resolve(a[0]||"~");if(dirs.indexOf(np)>-1)cwd=np;else r="bash: cd: "+(a[0]||"")+": No such file or directory";break;
      case"cat":if(!a[0])r="cat: missing file";else{var f=resolve(a[0]);r=fs[f]!==undefined?fs[f]:"cat: "+a[0]+": No such file or directory"}break;
      case"grep":var ci=a[0]==="-i";var pat=ci?a[1]:a[0],fl=ci?a[2]:a[1];if(!pat||!fl)r="usage: grep [-i] <text> <file>";else{var ff=fs[resolve(fl)];r=ff===undefined?"grep: "+fl+": No such file or directory":ff.split("\n").filter(function(l){return ci?l.toLowerCase().indexOf(pat.toLowerCase())>-1:l.indexOf(pat)>-1}).join("\n")}break;
      case"echo":r=a.join(" ");break;case"whoami":r="student";break;case"hostname":r="vx-range";break;
      case"clear":out.innerHTML="";return;
      case"nmap":r=nmap(a);break;case"curl":r=curl(a);break;
      default:r=c+": command not found. Type help";
    }
    if(r)say(r);
  }
  inp.addEventListener("keydown",function(e){
    if(e.key==="Enter"){var v=inp.value;inp.value="";exec(v);prompt()}
    else if(e.key==="ArrowUp"){if(hi>0){hi--;inp.value=hist[hi]||"";e.preventDefault()}}
    else if(e.key==="ArrowDown"){if(hi<hist.length){hi++;inp.value=hist[hi]||"";e.preventDefault()}}
  });
  tm.addEventListener("click",function(){inp.focus()});
  say("VYROXX Cyber Range — practice shell. Everything here is simulated.\nType 'help' to begin.");prompt();
}});
})();
