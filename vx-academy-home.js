(function(){var el=document.getElementById("vxaPromo");if(!el)return;
var l=document.createElement("link");l.rel="stylesheet";l.href="vx-academy.css";document.head.appendChild(l);
// eyebrow | tagline | lead | 3 rows | button
var T={en:["LEARNING PLATFORM","Learn. Practise. Grow.","24 learning paths in 8 IT fields, from your first steps to advanced level, in four languages.","Paths by level","Track your progress","Practise in the Cyber Range","Enter the Academy"],
ar:["منصة التعلّم","تعلّم. طبّق. تقدّم.","24 مسارًا تعليميًا في 8 مجالات تقنية، من خطواتك الأولى إلى المستوى المتقدم، بأربع لغات.","مسارات حسب المستوى","تابع تقدّمك","طبّق في Cyber Range","ادخل الأكاديمية"],
fr:["PLATEFORME D’APPRENTISSAGE","Apprendre. Pratiquer. Progresser.","24 parcours dans 8 domaines IT, des premiers pas au niveau avancé, en quatre langues.","Parcours par niveau","Suivez votre progression","Pratiquez dans le Cyber Range","Entrer à l’Académie"],
es:["PLATAFORMA DE APRENDIZAJE","Aprende. Practica. Avanza.","24 itinerarios en 8 áreas IT, desde los primeros pasos hasta nivel avanzado, en cuatro idiomas.","Itinerarios por nivel","Sigue tu progreso","Practica en el Cyber Range","Entrar en la Academia"]};
var C=["var(--accent)","#D9900F","var(--hot)"],n=[["🛡️",50,0],["🌐",100,50],["💻",50,100],["🤖",0,50]];
el.innerHTML='<div class="rgx"><div><span class="tp-eyebrow vxa-eb"></span><h2 class="rgx-h vxa-h">VYROXX <b>Academy</b></h2><p class="rgx-t"></p><p class="sub"></p><div class="vxa-rows">'+["🧭","📈","🧪"].map(function(i,k){return'<span style="--c:'+C[k]+'">'+i+' <em style="font-style:normal"></em></span>'}).join("")+'</div><a class="btn" href="academy.html"></a></div><div class="vxa-orb" aria-hidden="true"><b>🎓</b>'+n.map(function(x,k){return'<i style="--c:'+C[k%3]+';left:'+x[1]+'%;top:'+x[2]+'%">'+x[0]+'</i>'}).join("")+'</div></div>';
function set(){var t=T[document.documentElement.lang]||T.en;el.querySelectorAll(".vxa-eb,.rgx-t,.sub,em,.btn").forEach(function(e,i){e.textContent=t[i]})}
set();new MutationObserver(set).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]})})();
