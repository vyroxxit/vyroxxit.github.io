/* VYROXX IT - anonymous visitor ID + "online now" heartbeat.
   - Runs ONLY after the visitor accepted analytics in the consent window (vx-consent.a === 1).
   - Stores a random ID in this browser (localStorage "vx-vid"). No IP, no fingerprinting, no query strings.
   - Writes to the "visitors" collection through the Firestore REST API (no SDK). Fails silently.
   - Public API: window.VXV.id(), window.VXV.link(uid, idToken), window.VXV.unlink() (used by account.html). */
(function(){
"use strict";
if(window.__vxv)return;window.__vxv=1;
var P=location.pathname;if(/vx-control/.test(P))return;
var KEY="AIzaSyDcRn9c0mtFmGt_fKZh5KKEM6_kbZq6_e0",DB="projects/vyroxx-it/databases/(default)/documents",API="https://firestore.googleapis.com/v1/"+DB+":commit?key="+KEY;
var B32="0123456789ABCDEFGHJKMNPQRSTVWXYZ",HB=60000,MIN=16000;
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){return null}}
function ss(k,v){try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(e){return null}}
function consent(){var c=null;try{c=JSON.parse(ls("vx-consent"))}catch(e){}return c?(c.a===1?1:0):-1}
function allowed(){return consent()===1&&!ls("vx-notrack")}
function newId(){var a=new Uint8Array(8);(window.crypto||window.msCrypto).getRandomValues(a);var o="";for(var i=0;i<8;i++)o+=B32.charAt(a[i]&31);return"VX-G-"+o.slice(0,4)+"-"+o.slice(4)}
function page(){var p=P.replace(/\/+$/,"")||"/";if(p==="/")p="/index.html";return p.slice(0,120)}
function lang(){var l=ls("vx-lang")||document.documentElement.lang||"ar";l=String(l).slice(0,2);return /^(ar|en|fr|es)$/.test(l)?l:"ar"}
function dev(){var w=window.innerWidth||1024,m=/Mobi|Android|iPhone|iPod/i.test(navigator.userAgent||"");return m||w<768?"m":(w<1100&&window.matchMedia&&matchMedia("(pointer:coarse)").matches?"t":"d")}
var vid=ls("vx-vid")||"",seen=ls("vx-vseen")==="1",n=parseInt(ls("vx-vn"),10)||0,last=0,busy=false,pend=null;
function wipe(){ls("vx-vid",null);ls("vx-vseen",null);ls("vx-vn",null);vid="";seen=false;n=0}
function send(){
  if(busy||!allowed())return;var now=Date.now();if(now-last<MIN)return;
  if(!/^VX-G-[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(vid)){vid=newId();ls("vx-vid",vid);seen=false;n=0}
  var fresh=ss("vx-vs")!=="1",visits=seen?n+(fresh?1:0):1,u=pend,f={page:{stringValue:page()},lang:{stringValue:lang()},dev:{stringValue:dev()},visits:{integerValue:String(visits)}},mask=["page","lang","dev","visits"],tr=[{fieldPath:"last",setToServerValue:"REQUEST_TIME"}];
  if(u){f.uid={stringValue:u.uid};mask.push("uid")}
  var w={update:{name:DB+"/visitors/"+vid,fields:f},updateMask:{fieldPaths:mask},updateTransforms:tr,currentDocument:{exists:seen}};
  if(!seen)tr.push({fieldPath:"first",setToServerValue:"REQUEST_TIME"});
  var h={"Content-Type":"application/json"};if(u&&u.token)h.Authorization="Bearer "+u.token;
  busy=true;
  fetch(API,{method:"POST",headers:h,body:JSON.stringify({writes:[w]}),keepalive:true}).then(function(r){
    busy=false;
    if(r.ok){last=Date.now();seen=true;n=visits;ls("vx-vseen","1");ls("vx-vn",String(n));ss("vx-vs","1");if(u&&pend===u)pend=null;return}
    if(r.status===404||r.status===400){ /* record removed by cleanup: start again as new */ if(seen){seen=false;n=0;ls("vx-vseen",null)} }
    last=Date.now()-MIN+5000;
  }).catch(function(){busy=false;last=Date.now()-MIN+5000});
}
function tick(){
  var c=consent();if(c===0&&(ls("vx-vid")||vid)){wipe();return}
  if(!allowed()||document.hidden)return;
  if(Date.now()-last>=HB||pend)send();
}
window.VXV={
  id:function(){return allowed()?vid:""},
  link:function(uid,token){if(uid)pend={uid:String(uid),token:token||""};setTimeout(tick,Math.max(0,MIN-(Date.now()-last))+300)},
  unlink:function(){pend={uid:"",token:""};setTimeout(tick,Math.max(0,MIN-(Date.now()-last))+300)}
};
setTimeout(tick,1200);setInterval(tick,5000);
document.addEventListener("visibilitychange",function(){if(!document.hidden)setTimeout(tick,400)});
})();
