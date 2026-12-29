// Look of the Academy and Access pages, and no emoji on their buttons.
(function(){
var s=document.createElement("style");s.textContent=`body{background:radial-gradient(900px 500px at 0 0,color-mix(in srgb,var(--accent) 17%,transparent),transparent 70%),radial-gradient(800px 450px at 100% 10%,color-mix(in srgb,var(--hot) 10%,transparent),transparent 70%),var(--bg)}

.wrap2 h1{font-weight:800;line-height:1.25;background:linear-gradient(120deg,var(--ink) 35%,var(--accent));-webkit-background-clip:text;background-clip:text;color:transparent}
.nt2{border:1px solid color-mix(in srgb,var(--accent) 40%,var(--line));border-inline-start:5px solid var(--accent);border-radius:14px;padding:12px 18px;background:var(--surface);margin-bottom:18px}
#stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:12px}#stats>*{background:linear-gradient(145deg,color-mix(in srgb,var(--accent) 12%,var(--surface)),var(--surface));border:1px solid color-mix(in srgb,var(--accent) 30%,var(--line));border-radius:18px;padding:14px;text-align:center}#stats b{display:block;font-size:30px;color:var(--accent)}
.tabs{display:flex;flex-wrap:wrap;gap:6px;padding:6px;border-radius:18px;background:var(--surface);border:1px solid var(--line)}.tabs button{flex:1;border-radius:13px}
#view .card,#view fieldset,#view section{border:1px solid var(--line);border-radius:20px;padding:18px 20px;background:var(--surface);margin:0 0 14px}#view .card:hover{border-color:var(--accent);box-shadow:0 20px 34px -26px var(--accent)}#view .row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin:8px 0}
#view input:not([type=checkbox]):not([type=file]),#view select,#view textarea{width:100%;font:inherit;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:9px 14px;margin:4px 0 10px}
.pv{position:sticky;top:12px;border:1px solid var(--line);border-radius:22px;background:var(--surface);padding:14px;box-shadow:0 30px 50px -40px var(--accent)}@media(max-width:900px){.cg{grid-template-columns:1fr}.pv{position:static}}`;
document.head.appendChild(s);
function clean(e){e.querySelectorAll("button").forEach(function(b){var n=b.firstChild;if(n&&n.nodeType===3&&b.id!=="theme"){var v=n.data.replace(/^[\p{Extended_Pictographic}\uFE0F\s]+/u,"");if(v!==n.data)n.data=v}})}
new MutationObserver(function(){clean(document.body)}).observe(document.body,{childList:true,subtree:true,characterData:true});clean(document.body);
})();
