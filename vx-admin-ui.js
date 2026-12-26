// الثيم، شريط الحساب، ومعاينة الدرس
(function(){
var T=["dark","light","legend","hacker"],r=document.documentElement,g=function(i){return document.getElementById(i)};
try{var s=localStorage.getItem("vx-theme");if(s)r.dataset.theme=s}catch(e){}
g("theme").onclick=function(){var n=T[(T.indexOf(r.dataset.theme||"dark")+1)%4];r.dataset.theme=n;try{localStorage.setItem("vx-theme",n)}catch(e){}};
if(!document.querySelector("[data-t=c]"))return;
var box=g("pvbox"),v=g("view");
function el(t,x,c){var e=document.createElement(t);e.textContent=x;if(c)e.className=c;return e}
function val(root,label){var l=[].find.call(root.querySelectorAll("label"),function(x){return x.firstChild.textContent===label});return l?l.lastChild.value:""}
function draw(){
  var p=el("div","","paper");p.dir="rtl";p.append(el("header","VYROXX ACADEMY"));
  var title=val(v,"العنوان ar");p.append(el("h2",title||"افتح درسًا لتظهر معاينته هنا"));
  var d=v.querySelector("details");
  if(d)[].forEach.call(d.querySelectorAll("label"),function(l){var t=l.lastChild.value;if(t){p.append(el("h4",l.firstChild.textContent));p.append(el("div",t))}});
  [].forEach.call(v.querySelectorAll("fieldset"),function(f){var q=val(f,"السؤال ar");if(!q)return;p.append(el("h4",q));var n=+val(f,"رقم الإجابة الصحيحة (1، 2، 3...)");
    val(f,"الخيارات (خيار في كل سطر)").split("\n").forEach(function(o,i){if(o)p.append(el("div",(i+1===n?"✓ ":"○ ")+o,i+1===n?"ok":""))})});
  box.replaceChildren(p);
}
v.addEventListener("input",draw);new MutationObserver(draw).observe(v,{childList:true,subtree:true});draw();
})();
