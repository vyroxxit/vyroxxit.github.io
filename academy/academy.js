(function(){
var D=window.VXA,R=document.documentElement,L=["en","ar","fr","es"],TH=["light","dark","legend","hacker"],cur="all";
function get(k){try{return localStorage.getItem(k)}catch(e){return null}}
function put(k,v){try{localStorage.setItem(k,v)}catch(e){}}
var lang=get("vx-lang");if(L.indexOf(lang)<0)lang="en";
var theme=get("vx-theme");if(TH.indexOf(theme)<0)theme=matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light";
R.dataset.theme=theme;
var $=function(s){return document.querySelector(s)},i=0;
function t(k){return D.t[k][i]}
function field(id){return D.fields.filter(function(f){return f.id===id})[0]}
function count(id){return D.courses.filter(function(c){return c.f===id}).length}
function render(){
 i=L.indexOf(lang);R.lang=lang;R.dir=lang==="ar"?"rtl":"ltr";
 document.querySelectorAll("[data-t]").forEach(function(e){e.textContent=t(e.dataset.t)});
 document.querySelectorAll("[data-lang]").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.lang===lang)});
 $("#nodes").innerHTML=D.fields.map(function(f,n){var a=n*Math.PI/4-Math.PI/2;
  return '<button type="button" class="node" data-f="'+f.id+'" style="--c:'+f.c+';left:'+(50+39*Math.cos(a))+'%;top:'+(50+39*Math.sin(a))+'%"><i>'+f.ic+'</i><span>'+f.n[i]+'</span></button>'}).join("");
 $("#fields").innerHTML=D.fields.map(function(f){return '<button type="button" class="field" data-f="'+f.id+'" style="--c:'+f.c+'"><i>'+f.ic+'</i><b>'+f.n[i]+'</b></button>'}).join("");
 $("#n1").textContent=D.fields.length;$("#n2").textContent=D.courses.length;
 courses();
}
function courses(){
 $("#filters").innerHTML=[{id:"all",n:D.t.all}].concat(D.fields).map(function(f){return '<button type="button" data-f="'+f.id+'" aria-pressed="'+(f.id===cur)+'">'+f.n[i]+'</button>'}).join("");
 var list=D.courses.filter(function(c){return cur==="all"||c.f===cur});
 $("#courses").innerHTML=list.length?list.map(function(c){var f=field(c.f);
  return '<article class="course" style="--c:'+f.c+'"><div class="cover"><i>'+f.ic+'</i><em>'+t("soon")+'</em></div><div class="body"><small>'+f.n[i]+'</small><h3>'+c.n[i]+'</h3><span class="lv l'+c.l+'">'+t("l"+c.l)+'</span></div></article>'}).join(""):'<p>'+t("none")+'</p>';
 document.querySelectorAll(".node").forEach(function(n){n.setAttribute("aria-pressed",n.dataset.f===cur)});
}
document.addEventListener("click",function(e){
 var b=e.target.closest("button");if(!b)return;
 if(b.dataset.lang){lang=b.dataset.lang;put("vx-lang",lang);render()}
 else if(b.id==="theme"){theme=TH[(TH.indexOf(theme)+1)%4];R.dataset.theme=theme;put("vx-theme",theme)}
 else if(b.dataset.f){cur=b.dataset.f;courses();if(!b.closest("#filters"))$("#catalog").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"})}
});
render();
})();
