/* VYROXX IT - portfolio showcase: (1) website concepts with live previews, (2) VYROXX ARSENAL tools.
   To add a site: copy its .html into /demos and add an entry to DEMOS. Tools come from arsenal-data.js. */
(function(){
var DEMOS=[
{id:"gym",file:"demos/gym.html",name:"VYROXX GYM",ac:"#FFD400",on:"#151100",
 cat:{en:"Fitness & gyms",ar:"الصالات الرياضية",fr:"Salles de sport",es:"Gimnasios"},
 d:{en:"A bold, high-energy site for a bodybuilding gym: services, clear membership prices, a photo gallery and a join form.",ar:"موقع قوي وحماسي لصالة كمال أجسام: الخدمات، أسعار اشتراكات واضحة، معرض صور ونموذج انضمام.",fr:"Un site percutant pour une salle de musculation : services, tarifs clairs, galerie et formulaire d’inscription.",es:"Un sitio potente para un gimnasio: servicios, precios claros, galería y formulario de inscripción."},
 k:{en:["Membership plans & prices","Gallery of equipment & training","Join form with WhatsApp contact"],ar:["باقات الاشتراك وأسعارها","معرض للأجهزة والتدريب","نموذج انضمام وتواصل عبر واتساب"],fr:["Abonnements et tarifs","Galerie du matériel et des cours","Inscription et contact WhatsApp"],es:["Planes y precios de suscripción","Galería de equipos y entrenos","Inscripción y contacto por WhatsApp"]}},
{id:"vx",file:"demos/vx.html",name:"VYROXX VX",ac:"#E4182B",on:"#ffffff",
 cat:{en:"Online store",ar:"المتاجر الإلكترونية",fr:"Boutique en ligne",es:"Tienda online"},
 d:{en:"A streetwear storefront with a filterable shop, a shopping cart, a 2026 lookbook and a newsletter signup.",ar:"واجهة متجر ملابس شارع: متجر قابل للتصفية، سلة مشتريات، لوك بوك 2026 واشتراك في النشرة.",fr:"Une vitrine streetwear : boutique filtrable, panier, lookbook 2026 et inscription à la newsletter.",es:"Un escaparate streetwear: tienda filtrable, carrito, lookbook 2026 y suscripción a la newsletter."},
 k:{en:["Filterable product grid","Cart & size selection","Lookbook & newsletter"],ar:["شبكة منتجات قابلة للتصفية","سلة مشتريات واختيار المقاس","لوك بوك ونشرة بريدية"],fr:["Grille produits filtrable","Panier et choix de taille","Lookbook et newsletter"],es:["Catálogo filtrable","Carrito y selección de talla","Lookbook y newsletter"]}},
{id:"academy",file:"demos/academy.html",name:"VYROXX ACADEMY",ac:"#7C5CFF",on:"#ffffff",
 cat:{en:"Education",ar:"التعليم",fr:"Éducation",es:"Educación"},
 d:{en:"An online-tutoring platform page: courses by level, expert teachers, plans, FAQ and a free-trial booking form.",ar:"صفحة منصة دروس عن بعد: دروس لكل مستوى، أساتذة متخصصون، باقات أسعار، أسئلة شائعة ونموذج حجز حصة مجانية.",fr:"Une plateforme de cours à distance : cours par niveau, enseignants experts, forfaits, FAQ et réservation d’un cours d’essai.",es:"Una plataforma de clases en línea: cursos por nivel, profesores expertos, planes, preguntas frecuentes y reserva de clase gratis."},
 k:{en:["Courses filtered by level","Teachers, plans & pricing","Free-trial booking form"],ar:["دروس مُصنّفة حسب المستوى","الأساتذة والباقات والأسعار","نموذج حجز حصة تجريبية"],fr:["Cours filtrés par niveau","Enseignants, forfaits et tarifs","Réservation d’un cours d’essai"],es:["Cursos filtrados por nivel","Profesores, planes y precios","Reserva de clase de prueba"]}},
{id:"barber",file:"demos/barber.html",name:"VYROXX BARBER",ac:"#19C37D",on:"#04150e",
 cat:{en:"Barbershops",ar:"صالونات الحلاقة",fr:"Barbiers",es:"Barberías"},
 d:{en:"A premium barbershop site: services with prices, appointment booking, the barber team and the shop location.",ar:"موقع حلاقة رجالية فاخرة: الخدمات والأسعار، حجز موعد، فريق الحلاقين وموقع الصالون.",fr:"Un site de barbier haut de gamme : services et prix, prise de rendez-vous, équipe et adresse.",es:"Un sitio de barbería premium: servicios y precios, reserva de cita, equipo y ubicación."},
 k:{en:["Services with an instant total","Appointment booking (date & time)","Barber team & location"],ar:["خدمات بمجموع فوري","حجز موعد بالتاريخ والوقت","فريق الحلاقين والموقع"],fr:["Services avec total instantané","Rendez-vous (date et heure)","Équipe et adresse"],es:["Servicios con total inmediato","Reserva de cita (fecha y hora)","Equipo y ubicación"]}},
{id:"beauty",file:"demos/beauty.html",name:"VYROXX BEAUTY",ac:"#FF4F9A",on:"#ffffff",
 cat:{en:"Beauty salons",ar:"صالونات التجميل",fr:"Salons de beauté",es:"Salones de belleza"},
 d:{en:"A luxury women’s salon site with a “find your package” quiz, beauty packages and online booking.",ar:"موقع صالون نسائي فاخر مع اختبار «اكتشفي باقتك»، باقات تجميل وحجز موعد.",fr:"Un site de salon féminin haut de gamme avec un quiz « trouvez votre forfait », des forfaits beauté et la réservation en ligne.",es:"Un sitio de salón de belleza de lujo con test «encuentra tu paquete», paquetes y reserva online."},
 k:{en:["Interactive package quiz","Beauty packages & services","Date & time booking"],ar:["اختبار تفاعلي لاختيار الباقة","باقات وخدمات تجميل","حجز بالتاريخ والوقت"],fr:["Quiz interactif de forfaits","Forfaits et services beauté","Réservation date et heure"],es:["Test interactivo de paquetes","Paquetes y servicios de belleza","Reserva de fecha y hora"]}},
{id:"group",file:"demos/group.html",name:"VYROXX GROUP",ac:"#2F80FF",on:"#ffffff",
 cat:{en:"Corporate",ar:"مواقع الشركات",fr:"Sites d’entreprise",es:"Sitios corporativos"},
 d:{en:"A corporate site for a multi-brand group: about, six brands under one roof, a timeline, leadership and a contact form.",ar:"موقع شركة لمجموعة علامات تجارية: عن المجموعة، ست علامات تحت مظلة واحدة، مسيرة، فريق قيادة ونموذج تواصل.",fr:"Un site corporate pour un groupe multi-marques : présentation, six marques, parcours, direction et formulaire de contact.",es:"Un sitio corporativo para un grupo multimarca: quiénes somos, seis marcas, trayectoria, liderazgo y formulario de contacto."},
 k:{en:["Six-brand showcase","Company journey timeline","Leadership & contact form"],ar:["عرض ست علامات تجارية","خط زمني لمسيرة المجموعة","فريق القيادة ونموذج تواصل"],fr:["Vitrine de six marques","Parcours de l’entreprise","Direction et formulaire de contact"],es:["Escaparate de seis marcas","Trayectoria de la empresa","Liderazgo y formulario de contacto"]}}
];
var SD={
en:{nWeb:"Website concepts",nArs:"Arsenal tools",nPro:"Projects",wh:"Website concepts",wp:"Six complete website directions designed and built by VYROXX IT. Hover a card to scroll the site, or open it live exactly as a customer would.",ah:"VYROXX ARSENAL",ap:"Free cybersecurity tools built and tested by VYROXX IT. They run on your own device and nothing leaves it.",ph:"Projects & case studies",pp:"Selected real work and examples across IT support, web development and security.",prev:"Live preview",newtab:"New tab",order:"Order a similar site",tool:"Open tool",free:"Free",concept:"Concept",close:"Close",dsk:"Desktop",tab:"Tablet",mob:"Mobile",ct:"Your brand could be next",cp:"Tell us about your business and we’ll design a site like these, built for your customers.",cb:"Start my website"},
ar:{nWeb:"واجهات المواقع",nArs:"أدوات الترسانة",nPro:"المشاريع",wh:"واجهات مواقع صممناها",wp:"ست واجهات مواقع كاملة صممتها وبنتها VYROXX IT. مرّر الفأرة على أي بطاقة لتتصفّح الموقع، أو افتحه حيًا كما يراه العميل تمامًا.",ah:"ترسانة VYROXX",ap:"أدوات أمن سيبراني مجانية بنتها VYROXX IT واختبرتها. تعمل على جهازك أنت ولا يغادره شيء منها.",ph:"المشاريع ودراسات الحالة",pp:"مختارات من أعمال حقيقية وأمثلة في الدعم التقني وتطوير الويب والأمن.",prev:"معاينة حية",newtab:"تبويب جديد",order:"اطلب موقعًا مشابهًا",tool:"افتح الأداة",free:"مجانية",concept:"نموذج",close:"إغلاق",dsk:"حاسوب",tab:"لوحي",mob:"جوال",ct:"علامتك قد تكون التالية",cp:"أخبرنا عن نشاطك وسنصمم لك موقعًا بهذا المستوى، مبنيًا لعملائك.",cb:"ابدأ موقعي"},
fr:{nWeb:"Maquettes de sites",nArs:"Outils Arsenal",nPro:"Projets",wh:"Maquettes de sites web",wp:"Six sites complets conçus et réalisés par VYROXX IT. Survolez une carte pour faire défiler le site, ou ouvrez-le en direct comme un client.",ah:"VYROXX ARSENAL",ap:"Des outils de cybersécurité gratuits, conçus et testés par VYROXX IT. Ils tournent sur votre appareil et rien ne le quitte.",ph:"Projets et études de cas",pp:"Une sélection de réalisations et d’exemples en support IT, web et sécurité.",prev:"Aperçu en direct",newtab:"Nouvel onglet",order:"Commander un site similaire",tool:"Ouvrir l’outil",free:"Gratuit",concept:"Maquette",close:"Fermer",dsk:"Ordinateur",tab:"Tablette",mob:"Mobile",ct:"Votre marque pourrait être la prochaine",cp:"Parlez-nous de votre activité et nous concevrons un site de ce niveau, pensé pour vos clients.",cb:"Lancer mon site"},
es:{nWeb:"Webs de muestra",nArs:"Herramientas Arsenal",nPro:"Proyectos",wh:"Sitios web de muestra",wp:"Seis sitios completos diseñados y construidos por VYROXX IT. Pasa el cursor para recorrer el sitio o ábrelo en vivo como un cliente.",ah:"VYROXX ARSENAL",ap:"Herramientas de ciberseguridad gratuitas creadas y probadas por VYROXX IT. Funcionan en tu dispositivo y nada sale de él.",ph:"Proyectos y casos",pp:"Una selección de trabajos y ejemplos en soporte TI, desarrollo web y seguridad.",prev:"Vista previa en vivo",newtab:"Nueva pestaña",order:"Pedir un sitio similar",tool:"Abrir herramienta",free:"Gratis",concept:"Muestra",close:"Cerrar",dsk:"Escritorio",tab:"Tableta",mob:"Móvil",ct:"Tu marca podría ser la siguiente",cp:"Cuéntanos sobre tu negocio y diseñaremos un sitio así, pensado para tus clientes.",cb:"Empezar mi web"}};
window.VX_DEMOS=DEMOS;window.VX_SD=SD;
var AR=window.VX_ARSENAL||{},TOOLS=AR.tools||[],HUB=AR.hub||{},PYJS={netguard:"Python",triage:"Python",vulntrack:"Python",webguard:"Python",sentinel:"JavaScript",shield:"JavaScript"};
var ORDER="request.html?svc="+encodeURIComponent("تصميم وتطوير المواقع");
var lang="en",UPS=[],built=false;
function $(i){return document.getElementById(i)}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function pick(o){return o?(o[lang]||o.en||""):""}
function sd(k){return(SD[lang]&&SD[lang][k])||SD.en[k]||""}
function bind(n,f){UPS.push(function(){n.textContent=f()});n.textContent=f();return n}
function head(ic,hk,pk){var d=el("div","dh"),t=el("div");d.appendChild(el("span","di",ic));t.appendChild(bind(el("h2"),function(){return sd(hk)}));t.appendChild(bind(el("p"),function(){return sd(pk)}));d.appendChild(t);return d}
function link(cls,href,fn,ext){var a=el("a",cls);a.href=href;if(ext){a.target="_blank";a.rel="noopener"}return bind(a,fn)}
/* ---------- modal ---------- */
var md,mf,mt;
function buildModal(){md=el("div","md");md.setAttribute("role","dialog");md.setAttribute("aria-modal","true");
 var bar=el("div","md-bar"),ttl=el("b","md-t"),dv=el("div","md-dv");mt=ttl;
 [["dsk","100%"],["tab","820px"],["mob","390px"]].forEach(function(x,i){var b=el("button","md-b");b.type="button";bind(b,function(){return sd(x[0])});b.setAttribute("aria-pressed",String(i===0));b.onclick=function(){mf.style.maxWidth=x[1];[].forEach.call(dv.children,function(c){c.setAttribute("aria-pressed","false")});b.setAttribute("aria-pressed","true")};dv.appendChild(b)});
 var nt=link("md-b","#",function(){return"↗ "+sd("newtab")},true),od=link("md-b md-o",ORDER,function(){return sd("order")+" →"}),cl=el("button","md-b md-x");cl.type="button";bind(cl,function(){return"✕ "+sd("close")});cl.onclick=closeModal;
 bar.appendChild(ttl);bar.appendChild(dv);bar.appendChild(nt);bar.appendChild(od);bar.appendChild(cl);
 var st=el("div","md-st");mf=document.createElement("iframe");mf.title="Preview";mf.setAttribute("sandbox","allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox");st.appendChild(mf);
 md.appendChild(bar);md.appendChild(st);md.addEventListener("click",function(e){if(e.target===st)closeModal()});document.body.appendChild(md);md._nt=nt;
 document.addEventListener("keydown",function(e){if(e.key==="Escape"&&md.classList.contains("on"))closeModal()})}
function openModal(d){if(!md)buildModal();mt.textContent=d.name;md._nt.href=d.file;mf.style.maxWidth="100%";[].forEach.call(md.querySelectorAll(".md-dv .md-b"),function(b,i){b.setAttribute("aria-pressed",String(i===0))});mf.src=d.file;md.style.setProperty("--ac",d.ac);md.classList.add("on");document.documentElement.style.overflow="hidden";md.querySelector(".md-x").focus()}
function closeModal(){md.classList.remove("on");mf.src="about:blank";document.documentElement.style.overflow=""}
/* ---------- website concepts ---------- */
function wcard(d){
 var c=el("article","wc");c.style.setProperty("--ac",d.ac);c.style.setProperty("--on",d.on);
 var fr=el("div","wc-fr"),bar=el("div","wc-bar");bar.appendChild(el("i"));bar.appendChild(el("i"));bar.appendChild(el("i"));bar.appendChild(el("span","wc-url","vyroxx.demo/"+d.id));fr.appendChild(bar);
 var vp=el("div","wc-vp"),f=document.createElement("iframe");f.setAttribute("data-src",d.file);f.title=d.name;f.tabIndex=-1;f.setAttribute("aria-hidden","true");f.setAttribute("sandbox","allow-scripts allow-same-origin allow-forms");vp.appendChild(f);
 var ov=el("button","wc-ov");ov.type="button";ov.appendChild(bind(el("span"),function(){return"⤢ "+sd("prev")}));ov.onclick=function(){openModal(d)};vp.appendChild(ov);fr.appendChild(vp);c.appendChild(fr);
 var raf=0;
 vp.addEventListener("pointerenter",function(){try{var w=f.contentWindow,de=w.document.documentElement,h=de.scrollHeight-w.innerHeight;if(h<60)return;de.style.scrollBehavior="auto";var t0=performance.now(),from=w.scrollY,dur=Math.max(5000,h*3);cancelAnimationFrame(raf);(function s(t){var p=Math.min((t-t0)/dur,1);w.scrollTo(0,from+(h-from)*p);if(p<1)raf=requestAnimationFrame(s)})(t0)}catch(e){}});
 vp.addEventListener("pointerleave",function(){try{cancelAnimationFrame(raf);var w=f.contentWindow,from=w.scrollY,t0=performance.now();(function s(t){var p=Math.min((t-t0)/450,1);w.scrollTo(0,from*(1-p));if(p<1)raf=requestAnimationFrame(s)})(t0)}catch(e){}});
 function fit(){var k=vp.clientWidth/1280;if(!k)return;f.style.width="1280px";f.style.height=(vp.clientHeight/k)+"px";f.style.transform="scale("+k+")"}
 fit();if(window.ResizeObserver)new ResizeObserver(fit).observe(vp);else window.addEventListener("resize",fit);
 function go(){if(!f.getAttribute("src"))f.src=f.getAttribute("data-src")}
 if("IntersectionObserver" in window){var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){go();io.disconnect()}},{rootMargin:"400px"});io.observe(vp)}else go();
 f.addEventListener("load",function(){vp.classList.add("ld")});
 var b=el("div","wc-b"),m=el("div","wc-m");m.appendChild(bind(el("span","wc-cat"),function(){return pick(d.cat)}));m.appendChild(bind(el("span","bd"),function(){return sd("concept")}));b.appendChild(m);
 var h3=el("h3");h3.appendChild(el("i","wc-dot"));h3.appendChild(document.createTextNode(d.name));b.appendChild(h3);
 b.appendChild(bind(el("p"),function(){return pick(d.d)}));
 var ul=el("ul","ck");(d.k.en||[]).forEach(function(_,i){ul.appendChild(bind(el("li"),function(){return(pick(d.k)||[])[i]||""}))});b.appendChild(ul);
 var tg=el("div","tags");["AR · EN · FR · ES","Responsive","WhatsApp","HTML · CSS · JS"].forEach(function(x){tg.appendChild(el("span",null,x))});b.appendChild(tg);
 var act=el("div","wc-a"),pv=el("button","wc-go");pv.type="button";bind(pv,function(){return"⤢ "+sd("prev")});pv.onclick=function(){openModal(d)};act.appendChild(pv);
 act.appendChild(link("wc-lk",d.file,function(){return"↗ "+sd("newtab")},true));act.appendChild(link("wc-lk wc-or",ORDER,function(){return sd("order")+" →"}));b.appendChild(act);
 c.appendChild(b);return c}
function cta(){var s=el("div","sx-cta"),t=el("div");t.appendChild(bind(el("h3"),function(){return sd("ct")}));t.appendChild(bind(el("p"),function(){return sd("cp")}));s.appendChild(t);s.appendChild(link("btn",ORDER,function(){return sd("cb")}));return s}
/* ---------- arsenal ---------- */
function tcard(t){
 var c=el("article","ac");c.style.setProperty("--ac",t.c);c.style.setProperty("--on",t.on);
 var cv=el("div","ac-cv");cv.appendChild(bind(el("span","ac-ep"),function(){return pick(t.ep)}));cv.appendChild(el("div","ac-ic",t.ic));
 var tm=el("div","ac-tm");["$ "+t.id+" --start","✔ runs on your device","✔ nothing leaves it"].forEach(function(x){tm.appendChild(el("span",null,x))});cv.appendChild(tm);c.appendChild(cv);
 var b=el("div","wc-b"),m=el("div","wc-m");m.appendChild(bind(el("span","wc-cat"),function(){return pick(t.role)}));m.appendChild(bind(el("span","bd live"),function(){return sd("free")}));b.appendChild(m);
 b.appendChild(el("h3","ac-n",t.name));b.appendChild(bind(el("p"),function(){return pick(t.d)}));
 var ul=el("ul","ck");[0,1,2].forEach(function(i){ul.appendChild(bind(el("li"),function(){return(pick(t.k)||[])[i]||""}))});b.appendChild(ul);
 var tg=el("div","tags");[PYJS[t.id]||"Web","Local-first","No sign-up"].forEach(function(x){tg.appendChild(el("span",null,x))});b.appendChild(tg);
 var act=el("div","wc-a");act.appendChild(link("wc-go ac-go",t.page,function(){return sd("tool")+" →"}));b.appendChild(act);c.appendChild(b);return c}
/* ---------- build ---------- */
function build(){
 var qn=$("qn"),cn=$("concepts"),ar=$("arsenal"),ph=$("pfHead");if(!qn||!cn||!ar)return;
 [["concepts","nWeb",DEMOS.length],["arsenal","nArs",TOOLS.length],["projects","nPro",(window.VX_PORTFOLIO||[]).length]].forEach(function(x){var a=el("a");a.href="#"+x[0];a.dataset.s=x[0];a.appendChild(bind(el("span"),function(){return sd(x[1])}));a.appendChild(el("b",null,String(x[2])));qn.appendChild(a)});
 cn.appendChild(head("🎨","wh","wp"));var g=el("div","wc-grid");DEMOS.forEach(function(d){g.appendChild(wcard(d))});cn.appendChild(g);cn.appendChild(cta());
 ar.appendChild(head("🛡️","ah","ap"));
 var chips=el("div","ac-chips");[0,1,2].forEach(function(i){chips.appendChild(bind(el("span"),function(){var a=HUB.chips&&(HUB.chips[lang]||HUB.chips.en);return a?a[i]:""}))});
 chips.appendChild(link("ac-hub","arsenal.html",function(){return(HUB.enter&&pick(HUB.enter)||"VYROXX ARSENAL")+" →"}));ar.appendChild(chips);
 var tg=el("div","ac-grid");TOOLS.forEach(function(t){tg.appendChild(tcard(t))});ar.appendChild(tg);
 if(ph)ph.appendChild(head("📁","ph","pp"));
 if("IntersectionObserver" in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){[].forEach.call(qn.children,function(a){a.classList.toggle("on",a.dataset.s===e.target.id)})}})},{rootMargin:"-35% 0px -55% 0px"});["concepts","arsenal","projects"].forEach(function(i){var s=$(i);if(s)io.observe(s)})}
 built=true}
window.vxShow=function(l){lang=SD[l]?l:"en";if(!built)build();else UPS.forEach(function(f){f()})};
})();
