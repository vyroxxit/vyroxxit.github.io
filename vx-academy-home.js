(function(){var el=document.getElementById("vxaPromo");if(!el)return;
var T={en:["Learning platform","Understand. Practise. Prove it.","Structured lessons with diagrams, real scenarios, exercises and tests. Each lesson unlocks the next, and your progress follows your account.","Enter the Academy"],
ar:["منصة التكوين","افهم. طبّق. أثبت.","دروس منظّمة بمخططات وسيناريوهات واقعية وتمارين واختبارات. كل درس تنجح فيه يفتح التالي، وتقدّمك محفوظ في حسابك.","ادخل الأكاديمية"],
fr:["Plateforme de formation","Comprendre. Pratiquer. Réussir.","Des leçons structurées avec schémas, cas réels, exercices et tests. Chaque leçon réussie ouvre la suivante.","Entrer à l’Académie"],
es:["Plataforma de formación","Comprende. Practica. Demuestra.","Lecciones con diagramas, casos reales, ejercicios y pruebas. Cada lección superada abre la siguiente.","Entrar en la Academia"]};
function go(){var U=window.VXUI;el.innerHTML='<div class="vh"><div><span class="eb"></span><h2 class="ttl">VYROXX <b>Academy</b></h2><p class="tg"></p><p class="ld"></p>'+U.row()+'<a class="go" href="academy.html"></a></div>'+U.player+'</div>';
function set(){var t=T[document.documentElement.lang]||T.en;el.querySelectorAll(".eb,.tg,.ld,.go").forEach(function(e,i){e.textContent=t[i]})}
set();new MutationObserver(set).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]})}
var s=document.createElement("script");s.src="vx-academy-ui.js";s.onload=go;document.head.appendChild(s)})();
