// Clean address bar on every page: no ".html", no "index", no leftover "#section".
// Real parameters (?s=..., ?next=...) are kept because pages need them.
(function(){
if(window.__vxurl||window.top!==window||!/\.github\.io$/.test(location.hostname))return;window.__vxurl=1;
function tidy(){var p=location.pathname,h=location.hash,id="";
 try{id=decodeURIComponent(h.slice(1))}catch(e){}
 var q=p.replace(/\/index(\.html)?$/,"/").replace(/\.html$/,""),k=id==="top"||(id&&document.getElementById(id))?"":h;
 if(q!==p||k!==h)history.replaceState(history.state,"",q+location.search+k)}
function go(){setTimeout(tidy,400)}
if(document.readyState==="complete")go();else addEventListener("load",go);
addEventListener("hashchange",go);
})();
