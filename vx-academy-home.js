(function(){
var el=document.getElementById("vxaPromo");if(!el)return;
var T={en:["Learn IT with VYROXX","Training in cybersecurity, networks, development and more.","Enter the Academy"],
ar:["تعلّم التقنية مع VYROXX","تكوين في الأمن السيبراني والشبكات والبرمجة وغيرها.","ادخل الأكاديمية"],
fr:["Apprenez l’IT avec VYROXX","Formations en cybersécurité, réseaux, développement et plus.","Entrer à l’Académie"],
es:["Aprende IT con VYROXX","Formación en ciberseguridad, redes, desarrollo y más.","Entrar en la Academia"]};
var s=document.createElement("style");
s.textContent=".vxa-promo{display:flex;flex-wrap:wrap;gap:20px;align-items:center;justify-content:space-between;margin:34px 0;padding:34px;border-radius:22px;text-decoration:none;color:#EAF4F4;border:1.5px solid #3CC4C4;background:radial-gradient(500px 260px at 80% 0,#0F8B8D88,transparent 70%),#081620;box-shadow:0 18px 44px #0F8B8D44;transition:translate .25s,box-shadow .25s}.vxa-promo:hover{translate:0 -4px;box-shadow:0 24px 60px #0F8B8D77}.vxa-promo span>*{display:block}.vxa-promo b{color:#3CC4C4;text-align:start}.vxa-promo strong{font-size:clamp(24px,4vw,38px);line-height:1.4}.vxa-promo small{font-size:16px;color:#B5CBD0}.vxa-promo em{font-style:normal;font-weight:700;background:#3CC4C4;color:#081620;padding:12px 26px;border-radius:10px}";
document.head.appendChild(s);
function set(){var t=T[document.documentElement.lang]||T.en;el.querySelector("strong").textContent=t[0];el.querySelector("small").textContent=t[1];el.querySelector("em").textContent=t[2]}
set();new MutationObserver(set).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
})();
