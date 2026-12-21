/* VYROXX Cyber Range: labs (part 2). Everything here is a SIMULATION that runs in the browser. Nothing touches a real system.
   New labs: lfi, cmdi, csrf, upload, ssrf, vigenere, phish, siem. Needs cyberrange-labs.js first (window.VXR_LABS, window.VXR_H). */
(function(){
"use strict";
var L=window.VXR_LABS=window.VXR_LABS||[],H=window.VXR_H;
if(!H)return;
var esc=H.esc;
/* ---------- shared UI helpers ---------- */
(function(){
  if(document.getElementById("vxr-l2css"))return;
  var s=document.createElement("style");s.id="vxr-l2css";
  s.textContent=".tbl{width:100%;border-collapse:collapse;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12.5px}"
  +".tbl th,.tbl td{text-align:start;padding:4px 8px;border-bottom:1px solid var(--line);white-space:nowrap}.tbl th{color:var(--muted);font-weight:700;position:sticky;top:0;background:var(--surface)}"
  +".tblw{max-height:300px;overflow:auto;border:1px solid var(--line);border-radius:10px;margin-top:8px}"
  +".qs{font-size:13px;min-height:1.2em;margin-top:2px}.qs.ok{color:var(--ok)}.qs.bad{color:var(--hot)}"
  +".app.one{grid-template-columns:1fr}.hdrs{max-height:340px;overflow:auto}.mini{font-size:13px;color:var(--muted);margin:6px 0 0}"
  +".kv{display:grid;grid-template-columns:auto 1fr;gap:2px 12px;font-size:13px;margin:6px 0 0}.kv b{color:var(--muted);font-weight:600}";
  document.head.appendChild(s);
})();
/* a small answer form: reveals the flag when every field is correct */
function quiz(node,cfg){
  node.innerHTML='<div class="app-card"><h3>'+esc(cfg.title)+'</h3><p class="app-sub">'+esc(cfg.sub||"")+"</p>"+cfg.fields.map(function(f,i){return"<label>"+esc(f.label)+'<input data-q="'+i+'" autocomplete="off" spellcheck="false" placeholder="'+esc(f.ph||"")+'"></label><div class="qs" data-s="'+i+'"></div>'}).join("")+
  '<div class="row"><button class="abtn" data-go>Check answers</button></div><div data-out></div></div>';
  var go=node.querySelector("[data-go]"),out=node.querySelector("[data-out]");
  function run(){
    var ok=0;
    cfg.fields.forEach(function(f,i){
      var v=node.querySelector('[data-q="'+i+'"]').value.trim(),s=node.querySelector('[data-s="'+i+'"]'),good=v&&f.test(v);
      s.textContent=v?(good?"✓ correct":"✗ not quite"):"";s.className="qs "+(v?(good?"ok":"bad"):"");if(good)ok++;
    });
    out.innerHTML=ok===cfg.fields.length?'<div class="msg ok">'+esc(cfg.ok||"All answers are correct.")+'<br><span class="flag">'+esc(cfg.flag)+"</span></div>":"";
  }
  go.onclick=run;node.addEventListener("keydown",function(e){if(e.key==="Enter"&&e.target.tagName==="INPUT")run()});
}
function norm(s){return String(s).trim().toLowerCase().replace(/\.$/,"")}
function hostOf(s){s=norm(s).replace(/^[a-z]+:\/\//,"");s=s.replace(/^.*@/,"").split(/[\/?#]/)[0].replace(/^<|>$/g,"");return s}
function tag(seed,k,n){return H.h53(seed+k).toString(36).slice(0,n||8)}
/* argv splitter with quotes */
function argv(s){var a=[],cur="",q="",i,c,has=false;for(i=0;i<s.length;i++){c=s[i];if(q){if(c===q)q="";else cur+=c;continue}if(c==="'"||c==='"'){q=c;has=true;continue}if(/\s/.test(c)){if(cur||has){a.push(cur);cur="";has=false}continue}cur+=c}if(cur||has)a.push(cur);return a}

/* ============ LAB 9: path traversal (LFI) ============ */
L.push({id:"lfi",cat:"web",diff:2,pts:100,icon:"📂",
t:{
en:{n:"Path Traversal (LFI)",b:"A document viewer loads pages with ?page=name. Escape the pages folder, read a private file on the server and submit the flag.",h:["Look at the server log panel: it shows the exact path the server opens.","The sequence ../ means “go up one folder”. Read the notes page to learn where private files live.","If a filter removes ../ only once, write it so that removing it leaves another ../ (for example ....//)."],l:"Never build file paths from user input. Use an allow-list of file names, resolve the final path and check that it stays inside the allowed folder, and run the web server with minimal permissions."},
ar:{n:"اجتياز المسارات (LFI)",b:"عارض مستندات يحمّل الصفحات عبر ?page=اسم. اخرج من مجلد الصفحات، واقرأ ملفًا خاصًا على الخادم ثم أرسل العلم.",h:["انظر إلى سجل الخادم: يعرض المسار الدقيق الذي يفتحه الخادم.","التسلسل ../ يعني «اصعد مجلدًا واحدًا». اقرأ صفحة الملاحظات لتعرف أين الملفات الخاصة.","إن كان المرشّح يحذف ../ مرة واحدة فاكتبها بحيث يبقى بعد الحذف ../ آخر (مثل ....//)."],l:"لا تبنِ مسارات الملفات من مدخلات المستخدم أبدًا. استعمل قائمة أسماء مسموحة، وحلّ المسار النهائي وتأكد أنه داخل المجلد المسموح، وشغّل خادم الويب بأقل الصلاحيات."},
fr:{n:"Traversée de chemin (LFI)",b:"Un visionneur de documents charge les pages via ?page=nom. Sortez du dossier des pages, lisez un fichier privé du serveur et soumettez le flag.",h:["Regardez le journal du serveur : il montre le chemin exact ouvert.","La séquence ../ signifie « remonter d’un dossier ». Lisez la page de notes pour savoir où sont les fichiers privés.","Si un filtre retire ../ une seule fois, écrivez-le de sorte qu’il en reste un autre après suppression (par ex. ....//)."],l:"Ne construisez jamais un chemin de fichier à partir d’une saisie. Utilisez une liste blanche de noms, résolvez le chemin final et vérifiez qu’il reste dans le dossier autorisé, et exécutez le serveur avec le minimum de droits."},
es:{n:"Salto de directorio (LFI)",b:"Un visor de documentos carga páginas con ?page=nombre. Sal de la carpeta de páginas, lee un archivo privado del servidor y envía la flag.",h:["Mira el registro del servidor: muestra la ruta exacta que abre.","La secuencia ../ significa «subir una carpeta». Lee la página de notas para saber dónde están los archivos privados.","Si un filtro quita ../ una sola vez, escríbelo de modo que tras quitarlo quede otro ../ (p. ej. ....//)."],l:"Nunca construyas rutas de archivo con datos del usuario. Usa una lista blanca de nombres, resuelve la ruta final y comprueba que sigue dentro de la carpeta permitida, y ejecuta el servidor con los mínimos permisos."}},
mount:function(box,ctx){
  var FS={
    "/var/www/pages/index.txt":"Welcome to DocsHub, the internal document viewer.\nAvailable pages: about.txt, contact.txt, faq.txt, notes.txt",
    "/var/www/pages/about.txt":"DocsHub is the internal document viewer of Acme Corp.\nMaintained by the web team.",
    "/var/www/pages/contact.txt":"IT helpdesk: ext. 4242 · helpdesk@acme.example",
    "/var/www/pages/faq.txt":"Q: Where are documents stored?\nA: In /var/www/pages.\nQ: Who can read them?\nA: Every employee.",
    "/var/www/pages/notes.txt":"Developer notes\n- public pages: /var/www/pages\n- app config: /var/www/config\n- private files (never expose): /var/www/private\n- TODO: replace the quick ../ filter with a real fix",
    "/var/www/config/app.env":"APP_ENV=production\nDB_HOST=10.0.0.5\nDB_USER=docs\nDB_PASS="+tag(ctx.seed,"lfidb",10),
    "/var/www/private/flag.txt":ctx.flag,
    "/etc/passwd":"root:x:0:0:root:/root:/bin/bash\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin\ndocs:x:1001:1001::/home/docs:/bin/bash"
  };
  function resolve(p){var o=[];p.split("/").forEach(function(s){if(s===""||s===".")return;if(s==="..")o.pop();else o.push(s)});return"/"+o.join("/")}
  box.innerHTML='<div class="app one"><div class="app-card"><h3>📂 DocsHub</h3><p class="app-sub">Internal document viewer</p>'+
  '<div class="bw"><div class="bw-bar"><span class="bw-dots"><i></i><i></i><i></i></span><span class="bw-host">docs.acme.example/view?page=</span><input class="bw-url" id="lfP" value="about.txt" autocomplete="off" spellcheck="false"><button class="abtn sm" id="lfGo">Open</button></div>'+
  '<div class="bw-sub"><label class="sw"><input type="checkbox" id="lfF" checked><span></span> Developer filter: remove “../”</label></div><div class="bw-view"><pre class="code plain" id="lfO">Ready.</pre></div></div>'+
  '<div class="app-dbg" style="margin-top:12px"><b>🛠 Server log</b><pre class="code" id="lfL">waiting for a request…</pre></div></div></div>';
  var P=box.querySelector("#lfP"),O=box.querySelector("#lfO"),Lg=box.querySelector("#lfL"),F=box.querySelector("#lfF");
  function go(){
    var raw=P.value,v=F.checked?raw.split("../").join(""):raw,full="/var/www/pages/"+v,res=resolve(full);
    var log="request:  GET /view?page="+raw+"\nfilter:   "+(F.checked?"removed “../” → "+v:"off")+"\nopen():   "+full+"\nresolved: "+res;
    if(Object.prototype.hasOwnProperty.call(FS,res)){log+="\nstatus:   200 OK ("+FS[res].length+" bytes)";O.textContent=FS[res]}
    else{log+='\nstatus:   <span class="bad">404 Not Found</span>';O.textContent="Error: cannot open "+res}
    Lg.innerHTML=esc(log).replace(/&lt;span class=&quot;bad&quot;&gt;(.*?)&lt;\/span&gt;/,'<span class="bad">$1</span>');
  }
  box.querySelector("#lfGo").onclick=go;P.addEventListener("keydown",function(e){if(e.key==="Enter")go()});go();
}});

/* ============ LAB 10: command injection ============ */
L.push({id:"cmdi",cat:"web",diff:2,pts:100,icon:"⌨️",
t:{
en:{n:"Command Injection",b:"A network tool pings the host you type. The server glues your input into a shell command. Run your own command, find the secret file and submit the flag.",h:["The debug panel shows the exact shell command. Your text is pasted into it as it is.","Shells let you chain commands: ; && || | and even $( ). Try a valid host followed by another command.","Use ls to list the folder, then cat to read the secret file. If ; is blocked, other separators still work (note that || only runs the second command when the first one fails)."],l:"Never pass user input to a shell. Call programs with an argument array (no shell), validate the input against a strict pattern (a host name or an IP), and prefer built-in libraries over external commands. Blacklists of characters always miss something."},
ar:{n:"حقن الأوامر",b:"أداة شبكة تعمل ping على المضيف الذي تكتبه. الخادم يلصق مدخلك داخل أمر في الصدفة. نفّذ أمرك الخاص، واعثر على الملف السري وأرسل العلم.",h:["لوحة التصحيح تعرض أمر الصدفة بدقة. نصّك يُلصق فيه كما هو.","الصدفة تسمح بسلسلة الأوامر: ; و&& و|| و| وحتى $( ). جرّب مضيفًا صحيحًا يتبعه أمر آخر.","استعمل ls لعرض المجلد ثم cat لقراءة الملف السري. وإن حُجبت ; فالفواصل الأخرى تعمل (لاحظ أن || لا تشغّل الأمر الثاني إلا إذا فشل الأول)."],l:"لا تمرّر مدخلات المستخدم إلى الصدفة أبدًا. شغّل البرامج بمصفوفة وسائط (بلا صدفة)، وتحقق من المدخل بنمط صارم (اسم مضيف أو IP)، وفضّل المكتبات المدمجة على الأوامر الخارجية. قوائم المنع تفوّت دائمًا شيئًا."},
fr:{n:"Injection de commandes",b:"Un outil réseau envoie un ping à l’hôte saisi. Le serveur colle votre saisie dans une commande shell. Exécutez votre propre commande, trouvez le fichier secret et soumettez le flag.",h:["Le panneau de débogage montre la commande shell exacte. Votre texte y est collé tel quel.","Le shell permet d’enchaîner : ; && || | et même $( ). Essayez un hôte valide suivi d’une autre commande.","Utilisez ls pour lister le dossier puis cat pour lire le fichier secret. Si ; est bloqué, les autres séparateurs marchent (|| n’exécute la seconde commande que si la première échoue)."],l:"Ne passez jamais une saisie à un shell. Lancez les programmes avec un tableau d’arguments (sans shell), validez la saisie avec un motif strict (nom d’hôte ou IP) et préférez les bibliothèques aux commandes externes. Une liste noire oublie toujours quelque chose."},
es:{n:"Inyección de comandos",b:"Una herramienta de red hace ping al host que escribes. El servidor pega tu entrada en un comando de shell. Ejecuta tu propio comando, encuentra el archivo secreto y envía la flag.",h:["El panel de depuración muestra el comando exacto. Tu texto se pega tal cual.","El shell permite encadenar: ; && || | e incluso $( ). Prueba un host válido seguido de otro comando.","Usa ls para listar la carpeta y cat para leer el archivo secreto. Si bloquean ;, los otros separadores funcionan (|| solo ejecuta el segundo comando si el primero falla)."],l:"Nunca pases datos del usuario a un shell. Lanza los programas con una lista de argumentos (sin shell), valida la entrada con un patrón estricto (nombre de host o IP) y prefiere bibliotecas a comandos externos. Una lista negra siempre olvida algo."}},
mount:function(box,ctx){
  var R=H.rng(ctx.seed+"cmdi"),secret="secret_"+tag(ctx.seed,"cmdf",6)+".txt",CWD="/var/www/nettools";
  var FS={};FS[CWD+"/index.php"]="<?php /* ping tool */ ?>";FS[CWD+"/ping.php"]="<?php system('ping -c 1 '.$_GET['host']); ?>";FS[CWD+"/style.css"]="body{font-family:sans-serif}";FS[CWD+"/"+secret]=ctx.flag;
  FS["/etc/passwd"]="root:x:0:0:root:/root:/bin/bash\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin";FS["/etc/hostname"]="nettools-01";
  function absPath(p){if(p[0]!=="/")p=CWD+"/"+p;var o=[];p.split("/").forEach(function(s){if(s===""||s===".")return;if(s==="..")o.pop();else o.push(s)});return"/"+o.join("/")}
  function lsDir(d){d=absPath(d||".");var n={};Object.keys(FS).forEach(function(k){if(k.indexOf(d+"/")===0){n[k.slice(d.length+1).split("/")[0]]=1}});return Object.keys(n).sort()}
  function run(a,stdin){
    var c=a[0],o,i;
    switch(c){
      case"ping":{var h=a.filter(function(x,k){return k>0&&x[0]!=="-"&&a[k-1]!=="-c"}).pop();if(!h)return{o:"ping: usage error: Destination address required",c:2};
        if(!/^(\d{1,3}\.){3}\d{1,3}$/.test(h)&&!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(h))return{o:"ping: "+h+": Name or service not known",c:2};
        return{o:"PING "+h+" ("+h+"): 56 data bytes\n64 bytes from "+h+": icmp_seq=0 ttl=57 time="+(8+Math.floor(R()*30))+".4 ms\n--- "+h+" ping statistics ---\n1 packets transmitted, 1 received, 0% packet loss",c:0}}
      case"echo":return{o:a.slice(1).join(" "),c:0};
      case"whoami":return{o:"www-data",c:0};
      case"id":return{o:"uid=33(www-data) gid=33(www-data) groups=33(www-data)",c:0};
      case"pwd":return{o:CWD,c:0};
      case"uname":return{o:"Linux nettools-01 5.15.0 x86_64 GNU/Linux",c:0};
      case"hostname":return{o:"nettools-01",c:0};
      case"ls":{var d=a.slice(1).filter(function(x){return x[0]!=="-"})[0];var l=lsDir(d);return l.length?{o:l.join("\n"),c:0}:{o:"ls: cannot access '"+(d||"")+"': No such file or directory",c:2}}
      case"cat":{if(a.length<2)return{o:stdin||"",c:0};o=[];var code=0;for(i=1;i<a.length;i++){var p=absPath(a[i]);if(Object.prototype.hasOwnProperty.call(FS,p))o.push(FS[p]);else{o.push("cat: "+a[i]+": No such file or directory");code=1}}return{o:o.join("\n"),c:code}}
      case"grep":{var pat=a[1]||"";return{o:(stdin||"").split("\n").filter(function(x){return x.indexOf(pat)>-1}).join("\n"),c:0}}
      case"head":return{o:(stdin||"").split("\n").slice(0,10).join("\n"),c:0};
      default:return{o:"sh: 1: "+c+": not found",c:127};
    }
  }
  function exec(line,depth){
    if((depth||0)>3)return{out:"",code:1};
    line=line.replace(/\$\(([^()]*)\)|`([^`]*)`/g,function(m,x,y){return exec(x||y,(depth||0)+1).out.replace(/\s+$/,"").replace(/\n/g," ")});
    var parts=[],cur="",q="",i,c;
    for(i=0;i<line.length;i++){c=line[i];
      if(q){cur+=c;if(c===q)q="";continue}
      if(c==="'"||c==='"'){q=c;cur+=c;continue}
      if(c===";"||c==="\n"){parts.push([cur,";"]);cur="";continue}
      if(c==="&"&&line[i+1]==="&"){parts.push([cur,"&&"]);cur="";i++;continue}
      if(c==="|"&&line[i+1]==="|"){parts.push([cur,"||"]);cur="";i++;continue}
      if(c==="|"){parts.push([cur,"|"]);cur="";continue}
      cur+=c}
    parts.push([cur,""]);
    var out=[],last={o:"",c:0},prev=";";
    parts.forEach(function(p){
      var skip=(prev==="&&"&&last.c!==0)||(prev==="||"&&last.c===0),a=argv(p[0].trim());
      if(!skip&&a.length){last=run(a,prev==="|"?last.o:"")}else if(!skip){last={o:"",c:0}}
      if(!skip&&p[1]!=="|"&&last.o!=="")out.push(last.o);
      prev=p[1];
    });
    return{out:out.join("\n"),code:last.c};
  }
  box.innerHTML='<div class="app"><div class="app-card"><h3>🌐 NetTools · Ping</h3><p class="app-sub">Check whether a host is reachable.</p><label>Host<input id="ciH" value="8.8.8.8" autocomplete="off" spellcheck="false"></label>'+
  '<div class="row"><button class="abtn" id="ciGo">Ping</button><label class="sw"><input type="checkbox" id="ciF" checked><span></span> Input filter</label></div><div id="ciE" class="msg bad" hidden></div><pre class="code plain resp" id="ciO">Ready.</pre></div>'+
  '<div class="app-dbg"><b>🛠 Debug panel</b> <small>(left on by the developer)</small><pre class="code" id="ciD">shell: /bin/sh\nno command yet</pre><p class="mini" id="ciN">The input filter rejects the characters ; and &amp;&amp;</p></div></div>';
  var Hh=box.querySelector("#ciH"),O=box.querySelector("#ciO"),D=box.querySelector("#ciD"),E=box.querySelector("#ciE"),F=box.querySelector("#ciF");
  function go(){
    var v=Hh.value;E.hidden=true;
    if(F.checked&&/;|&&/.test(v)){E.textContent="Invalid input: forbidden characters detected.";E.hidden=false;D.textContent="shell: /bin/sh\nrequest rejected by the input filter";O.textContent="";return}
    var cmd="ping -c 1 "+v,r=exec(cmd);
    D.innerHTML="shell: /bin/sh\n$ "+esc(cmd)+"\nexit status: "+r.code;O.textContent=r.out||"(no output)";
  }
  box.querySelector("#ciGo").onclick=go;Hh.addEventListener("keydown",function(e){if(e.key==="Enter")go()});
}});

/* ============ LAB 11: CSRF ============ */
L.push({id:"csrf",cat:"web",diff:2,pts:100,icon:"🪤",
t:{
en:{n:"Cross-Site Request Forgery",b:"You are the attacker. Sam is logged in to MegaBank. Build a web page that makes Sam’s browser send money to your account without Sam noticing, then collect the flag.",h:["The bank changes data with a plain link: /transfer?to=…&amount=…. There is no CSRF token.","A browser loads images automatically and sends the user’s cookies with the request. What if an image points at the transfer URL?","Try <img src=\"https://megabank.example/transfer?to=evil-4321&amount=1000\"> in your page, then press “Victim opens the page”."],l:"A site must not trust a request just because the cookie is valid. Use anti-CSRF tokens and SameSite cookies, never change data with GET, and check the Origin/Referer headers on sensitive actions."},
ar:{n:"تزوير الطلبات عبر المواقع (CSRF)",b:"أنت المهاجم. سام مسجَّل دخوله في MegaBank. ابنِ صفحة ويب تجعل متصفح سام يرسل مالاً إلى حسابك دون أن يشعر، ثم اجمع العلم.",h:["البنك يغيّر البيانات برابط عادي: /transfer?to=…&amount=… ولا يوجد رمز CSRF.","المتصفح يحمّل الصور تلقائيًا ويرسل معها كوكيز المستخدم. ماذا لو أشارت صورة إلى رابط التحويل؟","جرّب <img src=\"https://megabank.example/transfer?to=evil-4321&amount=1000\"> في صفحتك ثم اضغط «الضحية تفتح الصفحة»."],l:"يجب ألا يثق الموقع بطلب لمجرد أن الكوكي صالح. استعمل رموز CSRF وكوكيز SameSite، ولا تغيّر البيانات بطلب GET أبدًا، وافحص ترويستي Origin وReferer في العمليات الحساسة."},
fr:{n:"Falsification de requête (CSRF)",b:"Vous êtes l’attaquant. Sam est connecté à MegaBank. Construisez une page web qui fait envoyer de l’argent à votre compte par le navigateur de Sam sans qu’il s’en aperçoive, puis récupérez le flag.",h:["La banque modifie les données avec un simple lien : /transfer?to=…&amount=…. Il n’y a pas de jeton CSRF.","Le navigateur charge les images automatiquement et envoie les cookies de l’utilisateur. Et si une image pointait vers l’URL de virement ?","Essayez <img src=\"https://megabank.example/transfer?to=evil-4321&amount=1000\"> dans votre page puis cliquez « La victime ouvre la page »."],l:"Un site ne doit pas se fier à une requête sous prétexte que le cookie est valide. Utilisez des jetons anti-CSRF, des cookies SameSite, ne modifiez jamais des données en GET et vérifiez Origin/Referer pour les actions sensibles."},
es:{n:"Falsificación de petición (CSRF)",b:"Tú eres el atacante. Sam tiene la sesión abierta en MegaBank. Crea una página web que haga que el navegador de Sam envíe dinero a tu cuenta sin que se dé cuenta y recoge la flag.",h:["El banco cambia datos con un enlace simple: /transfer?to=…&amount=…. No hay token CSRF.","El navegador carga las imágenes solo y envía las cookies del usuario. ¿Y si una imagen apunta a la URL de transferencia?","Prueba <img src=\"https://megabank.example/transfer?to=evil-4321&amount=1000\"> en tu página y pulsa «La víctima abre la página»."],l:"Un sitio no debe fiarse de una petición solo porque la cookie sea válida. Usa tokens anti-CSRF, cookies SameSite, nunca cambies datos con GET y comprueba Origin/Referer en acciones sensibles."}},
mount:function(box,ctx){
  var sample='<h1>Free kittens!</h1>\n<p>Nothing to click. Just enjoy.</p>\n<!-- write your attack here -->';
  box.innerHTML='<div class="app"><div class="app-card"><h3>🏦 MegaBank</h3><p class="app-sub">Sam is logged in (cookie: session=sam).</p><div class="kv"><b>Account</b><span>sam-1001</span><b>Balance</b><span id="cfB">$5,000.00</span></div>'+
  '<p class="mini">Transfer endpoint (no CSRF token):</p><pre class="code plain">GET https://megabank.example/transfer?to=&lt;account&gt;&amp;amount=&lt;dollars&gt;</pre><div id="cfS"></div></div>'+
  '<div class="app-card"><h3>😈 Your page <small>(evil.example/kittens.html)</small></h3><textarea class="code area" id="cfH" rows="7" spellcheck="false">'+esc(sample)+'</textarea><div class="row"><button class="abtn" id="cfGo">Victim opens the page</button></div></div></div>'+
  '<div class="app one" style="margin-top:12px"><div class="app-dbg"><b>🧭 Victim’s browser log</b><pre class="code" id="cfL">no page opened yet</pre></div></div>';
  var H_=box.querySelector("#cfH"),Lg=box.querySelector("#cfL"),Bal=box.querySelector("#cfB"),St=box.querySelector("#cfS"),bal=5000,done=false;
  function collect(html){
    var doc=new DOMParser().parseFromString(html,"text/html"),reqs=[],base="https://evil.example/kittens.html";
    function add(m,u,fields,why){reqs.push({m:m,u:u,f:fields||null,why:why})}
    [["img","src"],["iframe","src"],["script","src"],["link","href"],["video","src"],["audio","src"],["source","src"],["embed","src"],["object","data"],["input[type=image]","src"]].forEach(function(p){doc.querySelectorAll(p[0]).forEach(function(e){var u=e.getAttribute(p[1]);if(u)add("GET",u,null,"<"+p[0].split("[")[0]+">")})});
    var auto=/\.submit\s*\(|onload\s*=|onerror\s*=/i.test(html);
    doc.querySelectorAll("form").forEach(function(f){
      var m=(f.getAttribute("method")||"get").toUpperCase(),fields={};f.querySelectorAll("input[name],select[name],textarea[name]").forEach(function(i){fields[i.getAttribute("name")]=i.value||i.getAttribute("value")||""});
      if(auto)add(m,f.getAttribute("action")||"",fields,"auto-submitted form");
    });
    var mr=doc.querySelector('meta[http-equiv="refresh" i]');if(mr){var mm=/url=(.+)$/i.exec(mr.getAttribute("content")||"");if(mm)add("GET",mm[1].trim(),null,"meta refresh")}
    return reqs.map(function(r){var url;try{url=new URL(r.u,base)}catch(e){return{r:r,err:"invalid URL"}}if(!/^https?:$/.test(url.protocol))return{r:r,err:"blocked scheme"};return{r:r,url:url}});
  }
  function go(){
    var rs=collect(H_.value),log=[],hit=null;
    rs.forEach(function(x){
      if(x.err){log.push("✗ "+x.r.m+" "+x.r.u+"  ("+x.err+")");return}
      var u=x.url,line=x.r.m+" "+u.href+"  ["+x.r.why+"]";
      if(u.hostname==="megabank.example"){
        line+="\n    Cookie: session=sam  (sent automatically)";
        if(u.pathname==="/transfer"){
          var q=x.r.m==="GET"?{to:u.searchParams.get("to"),amount:u.searchParams.get("amount")}:{to:(x.r.f||{}).to,amount:(x.r.f||{}).amount};
          if(x.r.m==="GET"&&x.r.f){q={to:u.searchParams.get("to")||x.r.f.to,amount:u.searchParams.get("amount")||x.r.f.amount}}
          var amt=parseFloat(q.amount);
          if(q.to&&amt>0){line+="\n    → 200 OK: transferred $"+amt+" to "+q.to;if(q.to==="evil-4321"&&amt>=1000&&!hit)hit=amt}
          else line+="\n    → 400 Bad Request (missing parameters)"
        }else line+="\n    → 200 OK";
      }else line+="\n    → "+(u.hostname==="evil.example"?"200 OK":"external request");
      log.push("✓ "+line);
    });
    Lg.textContent=log.length?"The page triggered "+log.length+" request(s) in Sam’s browser:\n\n"+log.join("\n\n"):"The page triggered no automatic request. Sam only sees a normal page.";
    if(hit&&!done){done=true;bal-=hit;Bal.textContent="$"+bal.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g,",");
      St.innerHTML='<div class="msg ok">Sam’s browser sent your transfer. Account <b>evil-4321</b> received $'+hit+'.<br><span class="flag">'+esc(ctx.flag)+"</span></div>"}
    else if(!hit)St.innerHTML=rs.length?'<div class="msg bad">None of the requests moved money to evil-4321. Check the URL and the amount (at least 1000).</div>':"";
  }
  box.querySelector("#cfGo").onclick=go;
}});

/* ============ LAB 12: unrestricted file upload ============ */
L.push({id:"upload",cat:"web",diff:2,pts:100,icon:"📤",
t:{
en:{n:"Unrestricted File Upload",b:"An avatar uploader only accepts pictures… or so the developers think. Upload a web shell that the server will run, then read the flag file.",h:["The server blocks files ending in .php, but are there other extensions that the web server also treats as PHP?","It also checks the content type and that the file starts with image magic bytes (GIF89a). Both of these come from you.","Try the name shell.phtml (or shell.PHP) with the content GIF89a<?php system($_GET['c']); ?> then open it with ?c=ls and ?c=cat /var/www/flag.txt."],l:"Validate uploads on the server with an allow-list of extensions, rename the files, store them outside the web root (or on a static host that cannot execute code), check the real content, and never trust the file name or Content-Type sent by the client."},
ar:{n:"رفع الملفات غير المقيَّد",b:"أداة رفع الصور الشخصية تقبل الصور فقط... كما يظن المطورون. ارفع قشرة ويب (web shell) ينفّذها الخادم، ثم اقرأ ملف العلم.",h:["الخادم يمنع الملفات المنتهية بـ .php، لكن هل هناك امتدادات أخرى يعاملها خادم الويب كـ PHP؟","يفحص أيضًا نوع المحتوى وأن الملف يبدأ ببايتات الصور السحرية (GIF89a). والاثنان يأتيان منك.","جرّب الاسم shell.phtml (أو shell.PHP) بالمحتوى GIF89a<?php system($_GET['c']); ?> ثم افتحه بـ ?c=ls ثم ?c=cat /var/www/flag.txt."],l:"تحقق من المرفوعات في الخادم بقائمة امتدادات مسموحة، وغيّر أسماء الملفات، وخزّنها خارج جذر الويب (أو على استضافة ثابتة لا تنفّذ الشيفرة)، وافحص المحتوى الحقيقي، ولا تثق باسم الملف ولا بنوع المحتوى القادمين من العميل."},
fr:{n:"Téléversement de fichier non restreint",b:"Un outil d’avatar n’accepte que des images… du moins le croient les développeurs. Téléversez un web shell que le serveur exécutera, puis lisez le fichier du flag.",h:["Le serveur bloque les fichiers finissant par .php, mais d’autres extensions sont-elles aussi traitées comme PHP ?","Il vérifie aussi le type de contenu et que le fichier commence par les octets magiques d’une image (GIF89a). Les deux viennent de vous.","Essayez le nom shell.phtml (ou shell.PHP) avec le contenu GIF89a<?php system($_GET['c']); ?> puis ouvrez-le avec ?c=ls et ?c=cat /var/www/flag.txt."],l:"Validez les fichiers côté serveur avec une liste blanche d’extensions, renommez-les, stockez-les hors de la racine web (ou sur un hébergement statique qui n’exécute pas de code), vérifiez le vrai contenu et ne faites jamais confiance au nom ni au Content-Type envoyés par le client."},
es:{n:"Subida de archivos sin restricción",b:"Un subidor de avatares solo acepta imágenes… o eso creen los desarrolladores. Sube un web shell que el servidor ejecute y lee el archivo de la flag.",h:["El servidor bloquea archivos que acaban en .php, pero ¿hay otras extensiones que el servidor web también trata como PHP?","También comprueba el tipo de contenido y que el archivo empiece con bytes mágicos de imagen (GIF89a). Ambos los pones tú.","Prueba el nombre shell.phtml (o shell.PHP) con el contenido GIF89a<?php system($_GET['c']); ?> y ábrelo con ?c=ls y ?c=cat /var/www/flag.txt."],l:"Valida las subidas en el servidor con una lista blanca de extensiones, renombra los archivos, guárdalos fuera de la raíz web (o en un alojamiento estático que no ejecute código), comprueba el contenido real y nunca confíes en el nombre ni en el Content-Type del cliente."}},
mount:function(box,ctx){
  var up={},EXEC=["php","phtml","php5","phar","pht"];
  box.innerHTML='<div class="app"><div class="app-card"><h3>🖼️ AvatarHub · Upload</h3><p class="app-sub">Pictures only (png, jpg, gif).</p>'+
  '<label>File name<input id="upN" value="avatar.png" autocomplete="off" spellcheck="false"></label><label>Content-Type<input id="upT" value="image/png" autocomplete="off" spellcheck="false"></label>'+
  '<label>File content<textarea class="code area" id="upC" rows="4" spellcheck="false">GIF89a (pretend this is a picture)</textarea></label><div class="row"><button class="abtn" id="upGo">Upload</button></div><div id="upM"></div></div>'+
  '<div class="app-card"><h3>🔎 Open an uploaded file</h3><p class="app-sub">Files are stored in /uploads/ inside the web root.</p><label>URL<input id="upU" value="/uploads/avatar.png" autocomplete="off" spellcheck="false"></label><div class="row"><button class="abtn" id="upV">GET</button></div><pre class="code plain resp" id="upO">—</pre></div></div>';
  var N=box.querySelector("#upN"),Tt=box.querySelector("#upT"),Cc=box.querySelector("#upC"),M=box.querySelector("#upM"),U=box.querySelector("#upU"),O=box.querySelector("#upO");
  function ext(n){var i=n.lastIndexOf(".");return i<0?"":n.slice(i+1)}
  box.querySelector("#upGo").onclick=function(){
    var n=N.value.trim(),t=Tt.value.trim(),c=Cc.value,msg;
    if(!n||/[\/\\]/.test(n))msg=["bad","Invalid file name."];
    else if(ext(n)==="php")msg=["bad","Blocked: PHP files are not allowed."];
    else if(t.toLowerCase().indexOf("image/")!==0)msg=["bad","Blocked: only image content types are allowed (got “"+t+"”)."];
    else if(c.indexOf("GIF89a")!==0)msg=["bad","Blocked: the file does not look like an image (magic bytes check)."];
    else{up[n]=c;msg=["ok","Uploaded! Stored as /uploads/"+n];U.value="/uploads/"+n}
    M.innerHTML='<div class="msg '+msg[0]+'">'+esc(msg[1])+"</div>";
  };
  function sh(cmd){
    var a=argv(cmd);
    switch(a[0]){case"id":return"uid=33(www-data) gid=33(www-data) groups=33(www-data)";case"whoami":return"www-data";case"pwd":return"/var/www/html/uploads";
      case"ls":{var d=(a[1]||"").replace(/\/+$/,"");if(d==="/var/www")return"flag.txt\nhtml";if(d===""||d==="."||d==="/var/www/html/uploads")return Object.keys(up).join("\n");if(d==="/")return"bin\netc\nhome\nvar";return"ls: cannot access '"+a[1]+"': No such file or directory"}
      case"cat":return a[1]==="/var/www/flag.txt"?ctx.flag:(a[1]==="/etc/passwd"?"root:x:0:0:root:/root:/bin/bash\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin":"cat: "+(a[1]||"")+": No such file or directory");
      default:return"sh: 1: "+(a[0]||"")+": not found"}
  }
  box.querySelector("#upV").onclick=function(){
    var raw=U.value.trim(),q=raw.split("?"),path=q[0],params={};
    (q[1]||"").split("&").forEach(function(kv){if(!kv)return;var i=kv.indexOf("=");var k=decodeURIComponent(kv.slice(0,i<0?kv.length:i).replace(/\+/g," ")),v=i<0?"":decodeURIComponent(kv.slice(i+1).replace(/\+/g," "));params[k]=v});
    var m=/^\/uploads\/([^\/]+)$/.exec(path);
    if(!m||!Object.prototype.hasOwnProperty.call(up,m[1])){O.textContent="404 Not Found";return}
    var name=m[1],body=up[name];
    if(EXEC.indexOf(ext(name).toLowerCase())<0){O.textContent="200 OK · Content-Type: image/*\n\n[served as a static file, nothing is executed]\n"+body.slice(0,200);return}
    var out=body.replace(/<\?php([\s\S]*?)\?>/g,function(mm,code){
      var r=/(?:system|shell_exec|passthru|exec)\s*\(\s*\$_(?:GET|REQUEST)\s*\[\s*['"](\w+)['"]\s*\]\s*\)/.exec(code);
      if(r)return params[r[1]]!==undefined?sh(params[r[1]]):"";
      if(/phpinfo\s*\(/.test(code))return"PHP Version 8.2.4 · System: Linux web-01";
      var e=/echo\s+['"]([^'"]*)['"]/.exec(code);return e?e[1]:"";
    });
    O.textContent="200 OK · Content-Type: text/html (executed by the PHP engine)\n\n"+out;
  };
}});

/* ============ LAB 13: SSRF ============ */
L.push({id:"ssrf",cat:"web",diff:3,pts:150,icon:"🪞",
t:{
en:{n:"Server-Side Request Forgery",b:"A link-preview tool fetches any URL you give it from inside the company network. Make it reach the internal admin panel and read the flag.",h:["The admin panel lives on the server itself, on port 8080 at /admin. The tool blocks a few obvious addresses.","The block-list compares the host as text. But the same address can be written in many ways: 127.1, 2130706433, 0x7f000001, [::1], 0 …","Try http://127.1:8080/admin, or a host name that resolves to 127.0.0.1 such as 127.0.0.1.nip.io (the filter only looks for the exact host name)."],l:"Never let a server fetch arbitrary URLs. Use an allow-list of hosts, resolve the name yourself and block private, loopback and link-local ranges after resolution (and after redirects), disable unused URL schemes and protect internal services with authentication."},
ar:{n:"تزوير الطلبات من جهة الخادم (SSRF)",b:"أداة معاينة روابط تجلب أي رابط تعطيه لها من داخل شبكة الشركة. اجعلها تصل إلى لوحة الإدارة الداخلية واقرأ العلم.",h:["لوحة الإدارة على الخادم نفسه، على المنفذ 8080 في المسار /admin. والأداة تحجب بعض العناوين الواضحة.","قائمة المنع تقارن المضيف كنص. لكن العنوان نفسه يُكتب بطرق كثيرة: 127.1 و2130706433 و0x7f000001 و[::1] و0 …","جرّب http://127.1:8080/admin، أو اسم مضيف يُحلّ إلى 127.0.0.1 مثل 127.0.0.1.nip.io (المرشّح يبحث عن اسم المضيف الحرفي فقط)."],l:"لا تدع الخادم يجلب روابط عشوائية. استعمل قائمة مضيفين مسموحة، وحلّ الاسم بنفسك واحجب العناوين الخاصة وloopback وlink-local بعد الحل (وبعد إعادة التوجيه أيضًا)، وعطّل بروتوكولات الروابط غير المستعملة، واحمِ الخدمات الداخلية بمصادقة."},
fr:{n:"Falsification de requête côté serveur (SSRF)",b:"Un outil d’aperçu de lien récupère n’importe quelle URL depuis l’intérieur du réseau de l’entreprise. Faites-lui atteindre le panneau d’administration interne et lisez le flag.",h:["Le panneau d’admin est sur le serveur lui-même, port 8080, chemin /admin. L’outil bloque quelques adresses évidentes.","La liste de blocage compare l’hôte comme du texte. Or une même adresse s’écrit de bien des façons : 127.1, 2130706433, 0x7f000001, [::1], 0 …","Essayez http://127.1:8080/admin, ou un nom d’hôte qui résout vers 127.0.0.1 comme 127.0.0.1.nip.io (le filtre ne cherche que le nom d’hôte exact)."],l:"Ne laissez jamais un serveur récupérer des URL arbitraires. Utilisez une liste blanche d’hôtes, résolvez le nom vous-même et bloquez les plages privées, loopback et link-local après résolution (et après redirection), désactivez les schémas inutiles et protégez les services internes par authentification."},
es:{n:"Falsificación de petición del lado del servidor (SSRF)",b:"Una herramienta de vista previa descarga cualquier URL que le des desde dentro de la red de la empresa. Haz que llegue al panel de administración interno y lee la flag.",h:["El panel de admin está en el propio servidor, puerto 8080, ruta /admin. La herramienta bloquea algunas direcciones obvias.","La lista de bloqueo compara el host como texto, pero una misma dirección se escribe de muchas formas: 127.1, 2130706433, 0x7f000001, [::1], 0 …","Prueba http://127.1:8080/admin, o un nombre que resuelva a 127.0.0.1 como 127.0.0.1.nip.io (el filtro solo busca el nombre de host exacto)."],l:"Nunca dejes que un servidor descargue URLs arbitrarias. Usa una lista blanca de hosts, resuelve el nombre tú mismo y bloquea rangos privados, loopback y link-local tras resolver (y tras redirecciones), desactiva esquemas innecesarios y protege los servicios internos con autenticación."}},
mount:function(box,ctx){
  var BLOCK=["localhost","127.0.0.1","0.0.0.0","169.254.169.254"];
  function ipOf(n){return[(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255].join(".")}
  function num(s){if(/^0x[0-9a-f]+$/i.test(s))return parseInt(s,16);if(/^0[0-7]+$/.test(s))return parseInt(s,8);if(/^\d+$/.test(s))return parseInt(s,10);return NaN}
  function resolve(h){
    h=h.toLowerCase();var m;
    if(h[0]==="["){var x=h.slice(1,-1);if(/^(0{0,4}:){0,6}0{0,4}1$|^::1$|^0:0:0:0:0:0:0:1$/.test(x)||/^::ffff:127\./.test(x))return"127.0.0.1";return null}
    if(h==="localhost"||h==="localtest.me"||/\.localtest\.me$/.test(h))return"127.0.0.1";
    if(h==="metadata.google.internal")return"169.254.169.254";
    m=/^(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})\.nip\.io$/.exec(h);if(m)return m[1];
    var p=h.split(".");
    if(p.length&&p.length<=4&&p.every(function(s){return s!==""&&!isNaN(num(s))})){
      var v=p.map(num),i,n=0,ok=true;
      for(i=0;i<v.length-1;i++){if(v[i]>255)ok=false;n=n*256+v[i]}
      var rest=4-(v.length-1),last=v[v.length-1];if(last>=Math.pow(256,rest))ok=false;
      if(!ok)return null;n=n*Math.pow(256,rest)+last;return ipOf(n>>>0);
    }
    if(h==="example.com"||h==="www.example.com")return"93.184.216.34";
    if(h==="acme.example")return"203.0.113.10";
    return null;
  }
  function parse(u){var m=/^(https?):\/\/(?:[^@\/]*@)?(\[[^\]]+\]|[^:\/?#]+)(?::(\d+))?([^?#]*)(\?[^#]*)?/i.exec(u.trim());if(!m)return null;return{scheme:m[1].toLowerCase(),host:m[2],port:m[3]?+m[3]:(m[1].toLowerCase()==="https"?443:80),path:m[4]||"/"}}
  box.innerHTML='<div class="app"><div class="app-card"><h3>🔗 LinkPreview</h3><p class="app-sub">Paste a URL and we will fetch its title for you.</p><label>URL<input id="srU" value="http://example.com/" autocomplete="off" spellcheck="false"></label><div class="row"><button class="abtn" id="srGo">Fetch preview</button></div><div id="srE"></div><pre class="code plain resp" id="srO">Ready.</pre></div>'+
  '<div class="app-dbg"><b>🛠 Fetcher log</b><pre class="code" id="srL">no request yet</pre><p class="mini">Blocked hosts: '+BLOCK.map(esc).join(", ")+"</p></div></div>";
  var U=box.querySelector("#srU"),O=box.querySelector("#srO"),Lg=box.querySelector("#srL"),E=box.querySelector("#srE");
  function go(){
    E.innerHTML="";var p=parse(U.value);
    if(!p){Lg.textContent="error: not a valid http(s) URL";O.textContent="";E.innerHTML='<div class="msg bad">Only http:// and https:// URLs are supported.</div>';return}
    var log="host:     "+p.host+"\nport:     "+p.port+"\npath:     "+p.path;
    if(BLOCK.indexOf(p.host.toLowerCase())>-1){Lg.textContent=log+"\nfilter:   BLOCKED (internal address)";O.textContent="";E.innerHTML='<div class="msg bad">Blocked: internal addresses are not allowed.</div>';return}
    var ip=resolve(p.host);log+="\nfilter:   passed\nresolved: "+(ip||"(no such host)");
    if(!ip){Lg.textContent=log;O.textContent="Could not resolve host.";return}
    var out;
    if(/^127\./.test(ip)||ip==="0.0.0.0"){
      if(p.port===8080&&p.path==="/admin")out="=== INTERNAL ADMIN PANEL ===\nstatus: ok · users: 14 · uptime: 41d\nflag: "+ctx.flag;
      else if(p.port===8080)out="Admin service v2.1\nRoutes: /admin";
      else if(p.port===80)out="<title>Preview service (internal)</title>\nTip: the admin service listens on another port.";
      else out="Connection refused";
    }else if(ip==="169.254.169.254"){
      if(p.path==="/latest/meta-data/"||p.path==="/latest/meta-data")out="ami-id\ninstance-id\nhostname\niam/";
      else if(/^\/latest\/meta-data\/iam/.test(p.path))out="{\n  \"Role\": \"webapp-role\",\n  \"AccessKeyId\": \"AKIA"+tag(ctx.seed,"ak",12).toUpperCase()+"\",\n  \"note\": \"Nice find! But the flag is in the admin panel.\"\n}";
      else out="404";
    }else if(ip==="93.184.216.34")out="<title>Example Domain</title>";
    else if(ip==="203.0.113.10")out="<title>Acme Corp</title>";
    else out="Connection timed out";
    Lg.textContent=log+"\nrequest:  GET "+p.path+" → "+ip+":"+p.port;O.textContent=out;
  }
  box.querySelector("#srGo").onclick=go;U.addEventListener("keydown",function(e){if(e.key==="Enter")go()});
}});

/* ============ LAB 14: Vigenère ============ */
L.push({id:"vigenere",cat:"crypto",diff:2,pts:100,icon:"🔑",
t:{
en:{n:"Vigenère Cipher",b:"An intercepted message was encrypted with a Vigenère cipher: a short keyword shifts each letter. You know how the message begins. Recover the key and read the flag.",h:["Each plaintext letter is shifted by a letter of the repeating key (A=0, B=1…). Digits and symbols stay as they are.","You know the message starts with “dear agent”. Subtract those letters from the first ciphertext letters to reveal the key letters.","Use the key finder tool, then type the key in the decryption box. The key is a common English word."],l:"Vigenère looks strong but falls to frequency analysis and known-plaintext attacks, because the key repeats. Real encryption uses modern algorithms (AES, ChaCha20) with random keys; never invent your own cipher."},
ar:{n:"تشفير فيجينير",b:"رسالة معترَضة شُفّرت بتشفير فيجينير: كلمة مفتاحية قصيرة تزيح كل حرف. أنت تعرف بداية الرسالة. استرجع المفتاح واقرأ العلم.",h:["كل حرف من النص يُزاح بحرف من المفتاح المتكرر (A=0 وB=1…). الأرقام والرموز تبقى كما هي.","تعرف أن الرسالة تبدأ بـ «dear agent». اطرح هذه الحروف من أول حروف النص المشفّر لتكشف حروف المفتاح.","استعمل أداة إيجاد المفتاح ثم اكتب المفتاح في خانة فك التشفير. المفتاح كلمة إنجليزية شائعة."],l:"فيجينير يبدو قويًا لكنه يسقط أمام تحليل التكرار وهجمات النص المعروف لأن المفتاح يتكرر. التشفير الحقيقي يستعمل خوارزميات حديثة (AES وChaCha20) بمفاتيح عشوائية، ولا تخترع تشفيرك الخاص أبدًا."},
fr:{n:"Chiffre de Vigenère",b:"Un message intercepté a été chiffré avec Vigenère : un mot-clé court décale chaque lettre. Vous savez comment le message commence. Retrouvez la clé et lisez le flag.",h:["Chaque lettre du clair est décalée par une lettre de la clé répétée (A=0, B=1…). Chiffres et symboles restent inchangés.","Vous savez que le message commence par « dear agent ». Soustrayez ces lettres des premières lettres chiffrées pour révéler la clé.","Utilisez l’outil de recherche de clé puis tapez la clé dans la zone de déchiffrement. La clé est un mot anglais courant."],l:"Vigenère semble solide mais tombe face à l’analyse de fréquences et aux attaques à clair connu, car la clé se répète. Le vrai chiffrement utilise des algorithmes modernes (AES, ChaCha20) avec des clés aléatoires ; n’inventez jamais votre propre chiffre."},
es:{n:"Cifrado de Vigenère",b:"Un mensaje interceptado se cifró con Vigenère: una palabra clave corta desplaza cada letra. Sabes cómo empieza el mensaje. Recupera la clave y lee la flag.",h:["Cada letra del texto se desplaza con una letra de la clave repetida (A=0, B=1…). Los dígitos y símbolos no cambian.","Sabes que el mensaje empieza por «dear agent». Resta esas letras de las primeras letras cifradas para ver la clave.","Usa la herramienta para hallar la clave y escríbela en el cuadro de descifrado. La clave es una palabra inglesa común."],l:"Vigenère parece fuerte pero cae ante el análisis de frecuencias y los ataques de texto conocido, porque la clave se repite. El cifrado real usa algoritmos modernos (AES, ChaCha20) con claves aleatorias; nunca inventes tu propio cifrado."}},
mount:function(box,ctx){
  var KEYS=["falcon","shadow","cipher","viking","raptor","matrix","bishop","harbor"],key=KEYS[H.h53(ctx.seed+"vigk")%KEYS.length];
  function vig(t,k,dir){var j=0;return t.replace(/[a-z]/gi,function(ch){var b=ch<="Z"?65:97,s=k.charCodeAt(j%k.length)-97;j++;return String.fromCharCode((ch.charCodeAt(0)-b+dir*s+26)%26+b)})}
  var plain="dear agent, the vault opens at midnight. your access code is "+ctx.flag+". burn this message.",cipher=vig(plain,key,1);
  box.innerHTML='<div class="app"><div class="app-card"><h3>📨 Intercepted message</h3><p class="app-sub">Vigenère · key = one lowercase word</p><pre class="code plain" id="vgC">'+esc(cipher)+"</pre>"+
  '<p class="mini">Known: the message begins with <b>“dear agent”</b>.</p><label>Try a key<input id="vgK" autocomplete="off" spellcheck="false" placeholder="key"></label><pre class="code plain resp" id="vgO">…</pre></div>'+
  '<div class="app-card"><h3>🧮 Key finder</h3><p class="app-sub">Key letter = cipher letter − plain letter (A=0 … Z=25)</p><label>Cipher letters<input id="vgA" autocomplete="off" spellcheck="false" placeholder="first letters of the ciphertext"></label><label>Plain letters<input id="vgB" autocomplete="off" spellcheck="false" placeholder="dearagent"></label><pre class="code plain" id="vgR">key stream: —</pre><p class="mini">Letters only. Spaces, commas and digits do not use up a key letter.</p></div></div>';
  var K=box.querySelector("#vgK"),O=box.querySelector("#vgO"),A=box.querySelector("#vgA"),B=box.querySelector("#vgB"),R=box.querySelector("#vgR");
  function dec(){var k=K.value.toLowerCase().replace(/[^a-z]/g,"");O.textContent=k?vig(cipher,k,-1):"…"}
  function find(){var a=A.value.toLowerCase().replace(/[^a-z]/g,""),b=B.value.toLowerCase().replace(/[^a-z]/g,""),n=Math.min(a.length,b.length),o="";for(var i=0;i<n;i++)o+=String.fromCharCode((a.charCodeAt(i)-b.charCodeAt(i)+26)%26+97);R.textContent="key stream: "+(o||"—")}
  K.addEventListener("input",dec);A.addEventListener("input",find);B.addEventListener("input",find);
}});

/* ============ LAB 15: phishing headers ============ */
L.push({id:"phish",cat:"forensics",diff:1,pts:50,icon:"🎣",
t:{
en:{n:"Phishing: Read the Headers",b:"An employee reported a suspicious “NorthBank security alert”. Inspect the raw email headers and answer the four questions to expose the sender.",h:["Received headers are added by each server, newest on top. The oldest one (at the bottom) shows where the message really started.","The visible From can be faked. Compare it with Return-Path and Reply-To, and look at the SPF result in Authentication-Results.","In the message body, compare the text of the button with the real address it points to."],l:"The From name is easy to forge. Check the full headers (Return-Path, Reply-To, Received, SPF/DKIM/DMARC) and hover over links before clicking. Organisations should enforce SPF, DKIM and DMARC and train staff to report suspicious mail."},
ar:{n:"التصيّد: اقرأ ترويسات البريد",b:"أبلغ موظف عن «تنبيه أمني من NorthBank» مريب. افحص ترويسات البريد الخام وأجب عن الأسئلة الأربعة لتكشف المرسِل.",h:["ترويسات Received يضيفها كل خادم، والأحدث في الأعلى. الأقدم (في الأسفل) يبيّن من أين بدأت الرسالة فعلاً.","خانة From الظاهرة يمكن تزويرها. قارنها بـ Return-Path وReply-To، وانظر نتيجة SPF في Authentication-Results.","في متن الرسالة، قارن نص الزر بالعنوان الحقيقي الذي يشير إليه."],l:"اسم المرسِل (From) سهل التزوير. افحص الترويسات الكاملة (Return-Path وReply-To وReceived وSPF/DKIM/DMARC) ومرّر المؤشر فوق الروابط قبل الضغط. وعلى المؤسسات فرض SPF وDKIM وDMARC وتدريب الموظفين على الإبلاغ عن الرسائل المريبة."},
fr:{n:"Phishing : lisez les en-têtes",b:"Un employé a signalé une « alerte de sécurité NorthBank » suspecte. Inspectez les en-têtes bruts du mail et répondez aux quatre questions pour démasquer l’expéditeur.",h:["Les en-têtes Received sont ajoutés par chaque serveur, le plus récent en haut. Le plus ancien (en bas) montre d’où le message est vraiment parti.","Le From affiché peut être falsifié. Comparez-le à Return-Path et Reply-To et regardez le résultat SPF dans Authentication-Results.","Dans le corps, comparez le texte du bouton avec l’adresse réelle vers laquelle il pointe."],l:"Le nom d’expéditeur (From) se falsifie facilement. Vérifiez les en-têtes complets (Return-Path, Reply-To, Received, SPF/DKIM/DMARC) et survolez les liens avant de cliquer. Les organisations doivent imposer SPF, DKIM et DMARC et former le personnel à signaler les mails suspects."},
es:{n:"Phishing: lee las cabeceras",b:"Un empleado reportó una «alerta de seguridad de NorthBank» sospechosa. Inspecciona las cabeceras del correo y responde las cuatro preguntas para desenmascarar al remitente.",h:["Las cabeceras Received las añade cada servidor, la más reciente arriba. La más antigua (abajo) muestra dónde empezó realmente el mensaje.","El From visible se puede falsificar. Compáralo con Return-Path y Reply-To y mira el resultado SPF en Authentication-Results.","En el cuerpo, compara el texto del botón con la dirección real a la que apunta."],l:"El nombre del remitente (From) se falsifica fácilmente. Revisa las cabeceras completas (Return-Path, Reply-To, Received, SPF/DKIM/DMARC) y pasa el cursor sobre los enlaces antes de pulsar. Las organizaciones deben exigir SPF, DKIM y DMARC y formar al personal para reportar correos sospechosos."}},
mount:function(box,ctx){
  var R=H.rng(ctx.seed+"phish"),ri=function(a,b){return a+Math.floor(R()*(b-a+1))},pick=function(a){return a[Math.floor(R()*a.length)]};
  var ip="185."+ri(20,230)+"."+ri(1,254)+"."+ri(2,253),tld=pick(["top","xyz","click","site"]);
  var bounce="mailer-"+tag(ctx.seed,"mb",5)+"."+tld,reply="nbk-help-"+tag(ctx.seed,"rp",4)+"."+pick(["xyz","online","work"]),link="secure-"+tag(ctx.seed,"lk",5)+"-northbank."+pick(["info","icu","cfd"]);
  var d=function(h,m,s){return"Tue, 17 Mar 2026 "+("0"+h).slice(-2)+":"+("0"+m).slice(-2)+":"+("0"+s).slice(-2)+" +0000"};
  var hdr=["Delivered-To: employee@acme.example",
   "Received: by 2002:a05:6214:1a8c with SMTP id c12csp123456;\n        "+d(9,14,52),
   "Received: from mx.acme.example (mx.acme.example [10.0.0.12])\n        by mail.acme.example with ESMTPS id 7d2f; "+d(9,14,51),
   "Received: from smtp-out."+bounce+" (smtp-out."+bounce+" [203.0.113."+ri(10,200)+"])\n        by mx.acme.example with ESMTP id 55aa; "+d(9,14,49),
   "Received: from [192.168.1."+ri(5,90)+"] (unknown ["+ip+"])\n        by smtp-out."+bounce+" with ESMTPA id 91c3; "+d(9,14,44),
   "Authentication-Results: mx.acme.example;\n        spf=fail (sender IP is 203.0.113.x) smtp.mailfrom="+bounce+";\n        dkim=none; dmarc=fail (p=reject) header.from=northbank.com",
   "Return-Path: <bounce@"+bounce+">",
   "From: \"NorthBank Security\" <security@northbank.com>",
   "Reply-To: \"NorthBank Support\" <help@"+reply+">",
   "To: employee@acme.example",
   "Subject: Urgent: your account will be suspended in 24 hours",
   "Message-ID: <"+tag(ctx.seed,"mid",12)+"@smtp-out."+bounce+">",
   "Content-Type: text/html; charset=UTF-8"].join("\n");
  var body='Dear customer,\n\nWe detected unusual activity on your NorthBank account. To avoid suspension, confirm your identity within 24 hours.\n\n    [ Verify my account ]   →  <a href="https://'+link+'/northbank/login">Verify my account</a>\n\nNorthBank Security Team';
  box.innerHTML='<div class="app one"><div class="app-card"><h3>✉️ Suspicious email</h3><p class="app-sub">Raw headers and body as reported by the employee.</p><pre class="code hdrs" id="phH">'+esc(hdr)+"\n\n"+esc(body)+"</pre></div><div id=\"phQ\"></div></div>";
  quiz(box.querySelector("#phQ"),{title:"Investigation",sub:"Answer all four questions.",flag:ctx.flag,ok:"Sender exposed. Case closed.",fields:[
    {label:"1. Which public IP address did the message originate from?",ph:"x.x.x.x",test:function(v){return norm(v)===ip}},
    {label:"2. Which domain is the real envelope sender (Return-Path)?",ph:"domain",test:function(v){return hostOf(v.replace(/^.*@/,""))===bounce}},
    {label:"3. Which domain would your reply go to (Reply-To)?",ph:"domain",test:function(v){return hostOf(v.replace(/^.*@/,""))===reply}},
    {label:"4. Which domain does the “Verify my account” button really open?",ph:"domain",test:function(v){return hostOf(v)===link}}]});
}});

/* ============ LAB 16: SIEM hunt ============ */
L.push({id:"siem",cat:"defense",diff:3,pts:150,icon:"📡",
t:{
en:{n:"SIEM Hunt: Find the Breach",b:"The SIEM holds a day of login events. One account was compromised by a password-guessing attack. Query the data, find the attacker, the victim account and how many failures came first.",h:["Start by grouping login events by source IP and look for an address with a huge number of failures.","Filter on that IP: event = 'login_failed'. Then look at that IP’s 'login_success' events: which user does it log in as?","Count the failed logins from that IP that happened before its first success (sort by time with the ts column)."],l:"Brute force leaves a clear pattern: many failures from one source followed by a success. Detection rules (thresholds per IP and per account, impossible travel) plus alerts, rate limiting, MFA and account lockout turn this log into an early warning."},
ar:{n:"صيد في SIEM: اكتشف الاختراق",b:"يحتفظ نظام SIEM بيوم كامل من أحداث تسجيل الدخول. اختُرق حساب واحد بهجوم تخمين كلمات المرور. استعلم عن البيانات، واعثر على المهاجم والحساب الضحية وعدد الإخفاقات التي سبقت النجاح.",h:["ابدأ بتجميع أحداث الدخول حسب عنوان المصدر وابحث عن عنوان له عدد هائل من الإخفاقات.","رشّح على ذلك العنوان: event = 'login_failed'. ثم انظر أحداث 'login_success' لذلك العنوان: بأي مستخدم دخل؟","احسب عدد محاولات الدخول الفاشلة من ذلك العنوان قبل أول نجاح له (رتّب بالزمن بعمود ts)."],l:"هجوم التخمين يترك نمطًا واضحًا: إخفاقات كثيرة من مصدر واحد يتبعها نجاح. وقواعد الكشف (عتبة لكل IP ولكل حساب، السفر المستحيل) مع التنبيهات وتحديد المعدل والمصادقة متعددة العوامل وقفل الحساب تحوّل هذا السجل إلى إنذار مبكر."},
fr:{n:"Chasse SIEM : trouvez la compromission",b:"Le SIEM contient une journée d’événements de connexion. Un compte a été compromis par une attaque de devinette de mots de passe. Interrogez les données, trouvez l’attaquant, le compte victime et le nombre d’échecs précédents.",h:["Commencez par regrouper les connexions par IP source et cherchez une adresse avec énormément d’échecs.","Filtrez sur cette IP : event = 'login_failed'. Puis regardez ses 'login_success' : sous quel utilisateur se connecte-t-elle ?","Comptez les échecs de cette IP avant son premier succès (triez par temps avec la colonne ts)."],l:"La force brute laisse un schéma net : de nombreux échecs depuis une source suivis d’un succès. Des règles de détection (seuil par IP et par compte, voyage impossible), des alertes, la limitation de débit, le MFA et le verrouillage de compte transforment ce journal en alerte précoce."},
es:{n:"Caza en SIEM: encuentra la brecha",b:"El SIEM guarda un día de eventos de inicio de sesión. Una cuenta fue comprometida por un ataque de adivinación de contraseñas. Consulta los datos y encuentra al atacante, la cuenta víctima y cuántos fallos hubo antes.",h:["Empieza agrupando los eventos por IP de origen y busca una dirección con una cantidad enorme de fallos.","Filtra por esa IP: event = 'login_failed'. Luego mira sus 'login_success': ¿con qué usuario entra?","Cuenta los fallos de esa IP antes de su primer éxito (ordena por tiempo con la columna ts)."],l:"La fuerza bruta deja un patrón claro: muchos fallos desde un origen seguidos de un éxito. Reglas de detección (umbral por IP y por cuenta, viaje imposible), alertas, límite de intentos, MFA y bloqueo de cuentas convierten este registro en una alerta temprana."}},
mount:function(box,ctx){
  var R=H.rng(ctx.seed+"siem"),ri=function(a,b){return a+Math.floor(R()*(b-a+1))},pick=function(a){return a[Math.floor(R()*a.length)]};
  var users=["alice","bob","carol","dave","erin","frank","grace","heidi","ivan","judy","sara","tom","admin","svc_backup"],ctry=["MA","FR","ES","DE","US","GB","NL"];
  var rows=[],id=0,homes={};
  function ipn(){return pick([41,105,196,37,62,88,154,203])+"."+ri(1,254)+"."+ri(1,254)+"."+ri(2,253)}
  function add(ts,user,ip,c,ev,m){rows.push({id:++id,ts:ts,user:user,src_ip:ip,country:c,event:ev,method:m||"password"})}
  users.forEach(function(u){homes[u]={ip:ipn(),c:pick(ctry)}});
  for(var i=0;i<230;i++){var u=pick(users),h=homes[u],t=ri(0,86399),r=R();
    if(r<.9)add(t,u,h.ip,h.c,"login_success",R()<.3?"sso":"password");else add(t,u,h.ip,h.c,"login_failed");}
  var att="185."+ri(20,230)+"."+ri(1,254)+"."+ri(2,253),attC=pick(["RU","CN","BR","IR"]),victim=pick(["admin","svc_backup"]);
  var targets=["admin","svc_backup","alice","bob","tom","sara"],t0=ri(3*3600,20*3600),nFail=ri(58,96),tt=t0,k;
  for(k=0;k<nFail;k++){tt+=ri(2,19);add(tt,k%3===0?victim:pick(targets),att,attC,"login_failed")}
  tt+=ri(3,9);add(tt,victim,att,attC,"login_success");
  for(k=0;k<3;k++){tt+=ri(40,300);add(tt,victim,att,attC,"login_success")}
  var decoy=ipn(),decoyU=pick(["carol","dave","erin"]),dt=ri(8*3600,18*3600),dn=ri(9,14);
  for(k=0;k<dn;k++){dt+=ri(10,40);add(dt,decoyU,decoy,"MA","login_failed")}
  dt+=ri(10,40);add(dt,decoyU,decoy,"MA","login_success");
  rows.sort(function(a,b){return a.ts-b.ts});rows.forEach(function(r,j){r.id=j+1;var h=("0"+Math.floor(r.ts/3600)).slice(-2),m=("0"+Math.floor(r.ts%3600/60)).slice(-2),s=("0"+r.ts%60).slice(-2);r.time=h+":"+m+":"+s});
  var failsBefore=rows.filter(function(r){return r.src_ip===att&&r.event==="login_failed"&&r.ts<tt-0&&r.ts<rows.filter(function(x){return x.src_ip===att&&x.event==="login_success"})[0].ts}).length;
  box.innerHTML='<div class="app one"><div class="app-card"><h3>📡 Mini-SIEM · auth_events</h3><p class="app-sub">Columns: ts (seconds since midnight), time, user, src_ip, country, event, method. '+rows.length+' events.</p>'+
  '<label>WHERE <small>(SQL conditions: = != &lt; &gt; AND OR NOT LIKE)</small><input id="sgW" value="event = \'login_failed\'" autocomplete="off" spellcheck="false"></label>'+
  '<div class="row wrap"><label class="grow">GROUP BY<select id="sgG"><option value="">(none: show events)</option><option>src_ip</option><option>user</option><option>country</option><option>event</option><option>method</option></select></label><label>ORDER<select id="sgO"><option value="asc">oldest first</option><option value="desc">newest first</option></select></label><button class="abtn" id="sgR">Run query</button></div>'+
  '<div id="sgM" class="mini"></div><div class="tblw"><table class="tbl" id="sgT"></table></div></div><div id="sgQ"></div></div>';
  var W=box.querySelector("#sgW"),G=box.querySelector("#sgG"),Od=box.querySelector("#sgO"),T=box.querySelector("#sgT"),Mm=box.querySelector("#sgM");
  function run(){
    var res;
    try{res=W.value.trim()?H.sqlWhere(W.value.trim(),rows):rows.slice()}catch(e){Mm.innerHTML='<span class="bad">Query error: '+esc(e.message)+"</span>";T.innerHTML="";return}
    res.sort(function(a,b){return Od.value==="asc"?a.ts-b.ts:b.ts-a.ts});
    if(G.value){var c={};res.forEach(function(r){c[r[G.value]]=(c[r[G.value]]||0)+1});var l=Object.keys(c).map(function(k){return[k,c[k]]}).sort(function(a,b){return b[1]-a[1]}).slice(0,25);
      Mm.textContent=res.length+" events · "+l.length+" group(s) shown";T.innerHTML="<tr><th>"+esc(G.value)+"</th><th>count</th></tr>"+l.map(function(x){return"<tr><td>"+esc(x[0])+"</td><td>"+x[1]+"</td></tr>"}).join("")}
    else{Mm.textContent=res.length+" events"+(res.length>60?" (first 60 shown)":"");T.innerHTML="<tr><th>ts</th><th>time</th><th>user</th><th>src_ip</th><th>country</th><th>event</th><th>method</th></tr>"+res.slice(0,60).map(function(r){return"<tr><td>"+r.ts+"</td><td>"+r.time+"</td><td>"+esc(r.user)+"</td><td>"+esc(r.src_ip)+"</td><td>"+r.country+"</td><td>"+r.event+"</td><td>"+r.method+"</td></tr>"}).join("")}
  }
  box.querySelector("#sgR").onclick=run;W.addEventListener("keydown",function(e){if(e.key==="Enter")run()});run();
  quiz(box.querySelector("#sgQ"),{title:"Incident report",sub:"Fill in what you found.",flag:ctx.flag,ok:"Breach confirmed. Great hunting!",fields:[
    {label:"Attacker IP address",ph:"x.x.x.x",test:function(v){return norm(v)===att}},
    {label:"Compromised account",ph:"username",test:function(v){return norm(v)===victim}},
    {label:"Failed logins from the attacker’s IP before its first successful login",ph:"number",test:function(v){return String(parseInt(v,10))===String(failsBefore)}}]});
}});
})();
