// VYROXX Academy globe: classic on the home page, plus=true inside the academy
window.VXGlobe=function(c,names,plus){const X=window.VXUI,D=window.VXA,g=c.getContext("2d"),N=D.fields.length,still=matchMedia("(prefers-reduced-motion:reduce)").matches;
const ico=D.fields.map((f,i)=>new Path2D(X.svg(i).match(/ d="([^"]+)"/)[1]));
const sph=(n)=>Array.from({length:n},(_,i)=>{const y=1-(i+.5)*2/n,r=Math.sqrt(1-y*y),a=i*2.39996;return[Math.cos(a)*r,y,Math.sin(a)*r]});
const P=sph(N),stars=sph(plus?520:260);let T=0,boxes=[];let ry=0,tilt=-.3,tx=-.3,speed=.0035;
c.onpointermove=e=>{const b=c.getBoundingClientRect();speed=((e.clientX-b.left)/b.width-.5)*.02;tx=((e.clientY-b.top)/b.height-.5)*-1.2};c.onpointerleave=()=>{speed=.0035;tx=-.3};
function frame(){if(!c.isConnected)return;const w=c.clientWidth,d=devicePixelRatio||1;if(c.width!=Math.round(w*d))c.width=c.height=Math.round(w*d);g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,w);
const th=document.documentElement.dataset.theme,cs=getComputedStyle(document.documentElement),v=k=>cs.getPropertyValue(k).trim(),ac=v("--accent"),O=w/2,sm=w<460,R=w*(sm?.34:.37);
const col=i=>th=="hacker"?"#00FF41":th=="legend"?["#F5B83D","#B07CFF","#FF6B94"][i%3]:X.C[i];
ry+=speed;T++;boxes=[];tilt+=(tx-tilt)*.05;
const pr=(p,k=1)=>{const x=p[0]*Math.cos(ry)+p[2]*Math.sin(ry),z=p[2]*Math.cos(ry)-p[0]*Math.sin(ry),y=p[1]*Math.cos(tilt)-z*Math.sin(tilt),Z=p[1]*Math.sin(tilt)+z*Math.cos(tilt),s=2.8/(2.8-Z);return[O+x*R*k*s,O+y*R*k*s,Z,s]};
const glow=g.createRadialGradient(O,O,0,O,O,w/2);glow.addColorStop(0,ac+"55");glow.addColorStop(1,ac+"00");g.fillStyle=glow;g.fillRect(0,0,w,w);
g.fillStyle=ac;stars.forEach(p=>{const q=pr(p,.82);g.globalAlpha=.12+(q[2]+1)*.28;g.beginPath();g.arc(q[0],q[1],1.7*q[3],0,7);g.fill()});
g.strokeStyle=ac;[0,1,2].forEach(k=>{g.globalAlpha=.28;g.beginPath();for(let a=0;a<=64;a++){const t_=a/64*6.2832,q=pr([Math.cos(t_),Math.sin(t_)*(k-1)*.55,Math.sin(t_)],1.02+k*.08);a?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])}g.stroke()});
const Q=P.map(p=>pr(p));
P.forEach((a,i)=>P.forEach((b,j)=>{if(j>i&&Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])<1.15){g.globalAlpha=.12+(Q[i][2]+Q[j][2]+2)*.14;g.beginPath();g.moveTo(Q[i][0],Q[i][1]);g.lineTo(Q[j][0],Q[j][1]);g.stroke();
if(plus){const f=(T*.006+(i*7+j)*.137)%1;g.globalAlpha=.35+(Q[i][2]+Q[j][2]+2)*.16;g.fillStyle=col(i);g.shadowColor=col(i);g.shadowBlur=10;g.beginPath();g.arc(Q[i][0]+(Q[j][0]-Q[i][0])*f,Q[i][1]+(Q[j][1]-Q[i][1])*f,3,0,7);g.fill();g.shadowBlur=0}}}));
if(plus){const n=v("--hot");for(let k=0;k<2;k++){const a=T*.012+k*3.14,q=pr([Math.cos(a),Math.sin(a)*.25,Math.sin(a)],1.2);g.globalAlpha=.9;g.fillStyle=k?ac:n;g.shadowColor=g.fillStyle;g.shadowBlur=18;g.beginPath();g.arc(q[0],q[1],5*q[3],0,7);g.fill()}g.shadowBlur=0}
Q.map((q,i)=>[q,i]).sort((a,b)=>a[0][2]-b[0][2]).forEach(([q,i])=>{const r=w*.043*q[3]*(.8+q[2]*.2),k=col(i);g.globalAlpha=.4+(q[2]+1)*.3;
g.shadowColor=k;g.shadowBlur=q[2]>0?24:6;g.fillStyle=v("--surface");g.strokeStyle=k;g.lineWidth=2;g.beginPath();g.arc(q[0],q[1],r,0,7);g.fill();g.stroke();g.shadowBlur=0;
if(plus&&q[2]>.45){const p=(T*.012+i*.3)%1;g.globalAlpha=(1-p)*.6;g.strokeStyle=k;g.beginPath();g.arc(q[0],q[1],r*(1+p*.7),0,7);g.stroke();g.globalAlpha=1}
g.save();g.translate(q[0]-r*.6,q[1]-r*.6);g.scale(r*.05,r*.05);g.lineWidth=1.7;g.stroke(ico[i]);g.restore();
if(q[2]>(sm?.7:.45)){const s=names()[i];g.globalAlpha=Math.min(1,(q[2]-.45)*3);g.font='700 '+(sm?11:plus?14:13)+'px "IBM Plex Sans Arabic",sans-serif';g.textAlign="center";const m=g.measureText(s).width+(sm?14:20),y=sm?Math.min(q[1]+r+5,w-26):q[1]+r+8,cx=sm?Math.max(m/2+2,Math.min(q[0],w-m/2-2)):q[0];if(plus||sm){if(boxes.some(b=>Math.abs(b[0]-cx)<(b[2]+m)/2&&Math.abs(b[1]-y)<28))return;boxes.push([cx,y,m])}g.fillStyle=v("--surface");g.lineWidth=1;g.beginPath();g.roundRect?g.roundRect(cx-m/2,y,m,24,12):g.rect(cx-m/2,y,m,24);g.fill();g.stroke();g.fillStyle=v("--ink");g.fillText(s,cx,y+17)}});
g.globalAlpha=1;if(!still)requestAnimationFrame(frame)}frame()};
