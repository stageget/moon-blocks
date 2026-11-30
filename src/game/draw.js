// 戰鬥畫布繪圖
import {foeArt} from '../art/foes.js';
import {godSvg} from '../art/gods.js';
import {templeSvg} from '../art/scene.js';
import {UART, uart} from '../art/units.js';
import {LITE, S} from '../core/state.js';
import {$} from '../core/util.js';
import {LVN, RL, TC, ico} from '../data/cards.js';
import {BX, FX, IMGC, TR, TX} from './battle.js';

function img(key,svg){let m=IMGC[key];if(!m){m=new Image();m.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '));IMGC[key]=m}return m.complete&&m.naturalWidth?m:null}
const GLOW={},glow=col=>{if(GLOW[col])return GLOW[col];const g=document.createElement('canvas');g.width=g.height=64;const x=g.getContext('2d'),r=x.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,col+'cc');r.addColorStop(.5,col+'55');r.addColorStop(1,col+'00');x.fillStyle=r;x.fillRect(0,0,64,64);return GLOW[col]=g};
// 戰鬥背景：每一章一種（0 廟口黃昏、1 夜市），畫一次後快取，尺寸或章節變了才重畫
const BGC={};
function bgOf(ch,W,H,land,gy){const key=[ch,W,H,land,LITE].join('|');if(BGC.key===key)return BGC.cv;const d=Math.min(LITE?1:1.5,window.devicePixelRatio||1),cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(W*d));cv.height=Math.max(1,Math.round(H*d));const c=cv.getContext('2d');c.scale(d,d);
const lg=(y0,y1,st)=>{const g=c.createLinearGradient(0,y0,0,y1);st.forEach(([o,col])=>g.addColorStop(o,col));return g};
const glowAt=(x,y,r,col,a)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');c.globalAlpha=a;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.globalAlpha=1};
const rope=(y,sag,x0,x1)=>{c.strokeStyle='rgba(30,10,10,.75)';c.lineWidth=1.5;c.beginPath();c.moveTo(x0,y);c.quadraticCurveTo((x0+x1)/2,y+sag*2,x1,y);c.stroke();return t=>[x0+(x1-x0)*t,y+sag*2*2*t*(1-t)]};
const lantern=(x,y,r)=>{glowAt(x,y,r*3,'rgba(255,120,60,.9)',.35);c.fillStyle='#d8261c';c.beginPath();c.ellipse(x,y,r,r*1.15,0,0,7);c.fill();c.fillStyle='#ffc94a';c.fillRect(x-r*.55,y-r*1.3,r*1.1,r*.3);c.fillRect(x-r*.55,y+r*1.05,r*1.1,r*.3);c.strokeStyle='rgba(120,10,10,.6)';c.lineWidth=1;c.beginPath();c.ellipse(x,y,r*.45,r*1.1,0,0,7);c.stroke()};
if(ch===1){// 夜市：夜空、霓虹招牌、攤位遮雨棚、彩色燈泡串
 if(land){c.fillStyle=lg(0,gy,[[0,'#140f33'],[1,'#3b1f4f']]);c.fillRect(0,0,W,gy);c.fillStyle='#fff4c8';c.beginPath();c.arc(W*.85,gy*.3,Math.min(18,gy*.13),0,7);c.fill();for(let i=0;i<30;i++){c.fillStyle='rgba(255,255,255,'+(.3+(i*37%10)/20)+')';c.fillRect((i*97)%W,(i*53)%(gy*.7),1.5,1.5)}
  const sw=Math.max(70,W/7),cols=[['#d8261c','#fff'],['#1f5fae','#fff'],['#e0a526','#7a1010'],['#2f7d5b','#fff']],signs=['雞排','珍奶','滷味','烤香腸','蚵仔煎','臭豆腐','地瓜球'];
  for(let i=0,x=6;x<W;i++,x+=sw+8){const [a,b]=cols[i%4],top=gy-sw*.55;c.fillStyle='#2a1a2a';c.fillRect(x,top,sw,gy-top);glowAt(x+sw/2,gy-6,sw*.7,'rgba(255,200,120,.9)',.35);for(let k=0;k<6;k++){c.fillStyle=k%2?b:a;c.beginPath();c.moveTo(x+k*sw/6,top);c.lineTo(x+(k+1)*sw/6,top);c.lineTo(x+(k+1)*sw/6,top+12);c.arc(x+(k+.5)*sw/6,top+12,sw/12,0,Math.PI);c.fill()}
   const s=signs[i%signs.length],nc=['#ff4fd8','#4ff3ff','#ffe14f','#7dff7d'][i%4];c.font='900 '+Math.round(sw*.2)+'px "Noto Serif TC",serif';c.textAlign='center';c.shadowColor=nc;c.shadowBlur=10;c.fillStyle=nc;c.fillText(s,x+sw/2,top-8);c.shadowBlur=0}
  c.fillStyle=lg(gy,H,[[0,'#3a2b3f'],[1,'#1e1622']]);c.fillRect(0,gy,W,H-gy)}
 else{c.fillStyle=lg(0,H,[[0,'#1a1230'],[.35,'#2e2236'],[1,'#1e1622']]);c.fillRect(0,0,W,H);
  c.strokeStyle='rgba(255,255,255,.05)';c.lineWidth=2;c.setLineDash([18,22]);c.beginPath();c.moveTo(W/2,0);c.lineTo(W/2,H);c.stroke();c.setLineDash([]);
  const cols=[['#d8261c','#fff'],['#1f5fae','#fff'],['#e0a526','#7a1010'],['#2f7d5b','#fff']],signs=['雞排','珍奶','滷味','烤香腸','蚵仔煎','臭豆腐'],sh=Math.max(90,H/5);
  for(let side=0;side<2;side++)for(let i=0,y=40;y<H-sh*.6;i++,y+=sh){const [a,b]=cols[(i+side*2)%4],xw=26,x=side?W-xw:0;glowAt(side?W:0,y+sh/2,sh*.55,'rgba(255,190,110,.9)',.3);for(let k=0;k<5;k++){c.fillStyle=k%2?b:a;c.fillRect(x,y+k*sh/5*.8,xw,sh/5*.8)}
   const s=signs[(i*2+side)%signs.length],nc=['#ff4fd8','#4ff3ff','#ffe14f','#7dff7d'][(i+side)%4],fx=side?W-xw-14:xw+14;c.font='900 13px "Noto Serif TC",serif';c.textAlign='center';c.shadowColor=nc;c.shadowBlur=8;c.fillStyle=nc;for(let q=0;q<s.length;q++)c.fillText(s[q],fx,y+sh*.25+q*15);c.shadowBlur=0}}
 for(const [yy,sg] of land?[[gy*.18,gy*.08]]:[[14,10],[H*.33,8]]){const f=rope(yy,sg,0,W);for(let i=1;i<14;i++){const [x,y]=f(i/14),col=['#ff5a5a','#ffe14f','#4ff3ff','#7dff7d','#ff8af0'][i%5];glowAt(x,y+3,9,col,.5);c.fillStyle=col;c.beginPath();c.arc(x,y+3,2.6,0,7);c.fill()}}}
else{// 廟口：黃昏、石板地、參道紅毯、紅柱、燈籠串
 if(land){c.fillStyle=lg(0,gy,[[0,'#f5c27c'],[1,'#ea8f5e']]);c.fillRect(0,0,W,gy);c.fillStyle='#fff1c2';c.beginPath();c.arc(W*.84,gy*.35,Math.min(26,gy*.18),0,7);c.fill();
  c.fillStyle='rgba(150,50,40,.45)';for(let i=0,x=-20;x<W;i++,x+=W/4){const w=W/5,y=gy-12-(i%2)*10;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+w*.5,y-18,x+w,y);c.lineTo(x+w*1.06,y-10);c.quadraticCurveTo(x+w*.5,y-34,x-w*.06,y-10);c.closePath();c.fill();c.fillRect(x+w*.1,y,w*.8,12)}
  c.fillStyle=lg(gy,H,[[0,'#9a6a44'],[1,'#5a3820']]);c.fillRect(0,gy,W,H-gy)}
 else{c.fillStyle=lg(0,H,[[0,'#4a2a30'],[.3,'#8a5a38'],[1,'#5a3820']]);c.fillRect(0,0,W,H)}
 c.strokeStyle='rgba(0,0,0,.09)';c.lineWidth=1;const t0=land?gy:0,rh=land?24:42;for(let y=t0+rh,r=0;y<H;y+=rh,r++){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke();for(let x=(r%2)*rh;x<W;x+=rh*2){c.beginPath();c.moveTo(x,y-rh);c.lineTo(x,y);c.stroke()}}
 c.fillStyle='rgba(180,30,30,.16)';if(land)c.fillRect(0,gy+(H-gy)*.38,W,(H-gy)*.24);else c.fillRect(W*.36,0,W*.28,H);
 if(!land){for(const x of [8,W-22]){c.fillStyle='#a8231b';c.fillRect(x,H*.62,14,H*.38);c.fillStyle='#e0a526';c.fillRect(x-2,H*.62,18,6);c.fillRect(x-2,H*.8,18,4)}}
 const f=rope(land?gy*.12:16,land?gy*.06:12,0,W);for(let i=1;i<6;i++){const [x,y]=f(i/6);c.strokeStyle='rgba(30,10,10,.7)';c.beginPath();c.moveTo(x,y);c.lineTo(x,y+8);c.stroke();lantern(x,y+18,8)}}
BGC.key=key;BGC.cv=cv;return cv}
function draw(){const cv=$('cv'),B=S.B;if(!cv||!B||!cv.width||!cv.clientWidth)return;const W=cv.clientWidth,H=cv.clientHeight,c=cv.getContext('2d');c.setTransform(cv.width/W,0,0,cv.height/H,0,0);
const land=W>=H*1.15&&W>=520,gy=land?H*.42:0,P=(x,l)=>land?[30+x/1060*(W-60),gy+16+l*(H-gy-44)]:[22+l*(W-44),H-16-(x<=TX?0:x<=BX?(x-TX)/(BX-TX)*U*1.9:x<=FX?U*1.9+(x-BX)/(FX-BX)*U*1.3:U*3.2+(x-FX)/(1060-FX)*(H-60-U*3.2))],U=land?Math.max(34,Math.min(100,H*.12)):Math.max(30,Math.min(76,W*.14)),SC=land?(W-60)/1060:(H-60)/1060;
const bar=(x,y,w,f,col)=>{c.fillStyle='rgba(0,0,0,.55)';c.fillRect(x-w/2,y,w,5);c.fillStyle=col;c.fillRect(x-w/2,y,w*Math.max(0,Math.min(1,f)),5)},
flash=(x,y,r,k)=>{if(k>0){c.fillStyle='rgba(255,255,255,'+Math.min(.7,k*3)+')';c.beginPath();c.arc(x,y,r,0,7);c.fill()}},
txt=(s,x,y,sz,col,big)=>{c.font='900 '+Math.round(sz)+'px "Noto Serif TC",serif';c.textAlign='center';c.lineJoin='round';c.lineWidth=big?6:3;c.strokeStyle=big?'#7a1010':'rgba(0,0,0,.7)';c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y)};
c.drawImage(bgOf(S.stage||0,W,H,land,gy),0,0,W,H);
const r0=P(1060,.02),r1=P(0,.98);c.fillStyle='rgba(255,236,200,.09)';c.fillRect(Math.min(r0[0],r1[0]),Math.min(r0[1],r1[1]),Math.abs(r1[0]-r0[0]),Math.abs(r1[1]-r0[1]));
c.setLineDash([6,8]);c.lineWidth=2;c.strokeStyle='rgba(255,240,210,.22)';for(const x of [FX,BX]){const a=P(x,0),b=P(x,1);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}c.setLineDash([]);
const L=[],g=B.god;
{const [x,y]=P(TX,.5),T=U*(land?2.2:1.8);L.push([y,()=>{const ti=img('temple',templeSvg()),gi=img('g_'+S.god,godSvg(S.god));c.save();if(g.hp<=0)c.globalAlpha=.45;if(B.skG>0){const a=c.globalAlpha;c.globalAlpha=a*B.skG;c.drawImage(glow('#ffd36a'),x-T*.8,y-T*1.2,T*1.6,T*1.4);c.globalAlpha=a}if(ti)c.drawImage(ti,x-T/2,y-T*.86,T,T*.86);if(gi)c.drawImage(gi,x-T*.17,y-T*.45,T*.34,T*.34);c.restore();flash(x,y-T*.4,T*.35,g.hitT);bar(x,y+4,T*.6,g.hp/g.mh,'#4cc27f')}])}
for(const u of B.us){const [x,y]=P(u.x,u.lat);L.push([y,()=>{const im=img('u_'+u.a.n,uart(u.a.n,u.a.t)),o=Math.sin(Math.min(1,u.atkT/.2)*Math.PI)*U*.18,ox=land?o:0,oy=land?0:-o,dead=u.hp<=0,tr=u.a.tier;c.save();if(dead)c.globalAlpha=.3;
if(!dead&&(tr==='gold'||tr==='god'||tr==='mut')){const s=U*(tr==='god'?1.6:1.3);c.drawImage(glow(tr==='mut'?'#c79bff':'#ffd36a'),x-s/2+ox,y-U*.5-s/2+oy,s,s)}if(im)c.drawImage(im,x-U/2+ox,y-U+oy,U,U*1.05);c.font=Math.round(U*.34)+'px sans-serif';c.textAlign='center';if(!UART[u.a.n])c.fillText(ico(u.a.n),x+U*.3+ox,y-U*.72+oy);c.restore();
if(!dead){flash(x,y-U*.5,U*.4,u.hitT);bar(x,y-U*1.1,U*.7,u.hp/u.mh,u.psn>0?'#a6e22e':'#4cc27f');if(u.dz>0||u.psn>0){c.font=Math.round(U*.3)+'px sans-serif';c.textAlign='center';c.fillText(u.dz>0?'💫':'☠️',x,y-U*1.18)}txt(u.a.n+((u.a.lv||1)>1?' '+LVN[u.a.lv]:''),x,y+U*.22,Math.max(10,U*.16),'#fff6e4')}}])}
for(const e of B.es){const [x,y]=P(e.x,e.lat);L.push([y,()=>{const sz=U*(e.boss?2.1:e.k==='水'?1.15:e.k==='殭'?1.05:.95),im=img('e_'+e.k,foeArt(e.k)),lift=e.fly?U*.9+Math.sin(B.t*5+e.lat*9)*4:0,bob=e.tg||e.dead?0:e.E.hop?Math.abs(Math.sin((B.t*2.2+e.lat*7)*Math.PI))*U*.3:Math.abs(Math.sin(B.t*9+e.lat*20))*3;c.save();if(e.dead)c.globalAlpha=Math.max(0,e.dieT/.5);
if(e.fly){c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(x,y,sz*.3,sz*.08,0,0,7);c.fill()}if(im)c.drawImage(im,x-sz/2,y-sz-lift-bob,sz,sz);c.restore();
if(!e.dead){flash(x,y-sz/2-lift,sz*.35,e.hitT);if(e.hp<e.mh)bar(x,y-sz-lift-8,sz*.7,e.hp/e.mh,'#e8483a')}}])}
// 記下兵將在畫面上的位置（給點擊判定）；按住的兵將畫出攻擊範圍：妖怪進到這段距離內就會被打（不分哪一路）
B.hit=B.us.filter(u=>u.hp>0).map(u=>{const p=P(u.x,u.lat);return{k:u.k,x:p[0],y:p[1]-U*.45}});B.hitR=U*.7;
{const ru=B.rngK!=null&&B.us.find(u=>u.k===B.rngK&&u.hp>0);if(ru){const a=P(ru.x,.5),b=P(Math.min(1060,ru.x+ru.rng+(ru.R.mel?30:0)),.5),col=TC[ru.a.t]||'#ffd36a';c.save();c.globalAlpha=.22;c.fillStyle=col;if(land)c.fillRect(a[0],gy,b[0]-a[0],H-gy);else c.fillRect(0,b[1],W,a[1]-b[1]);c.globalAlpha=.9;c.strokeStyle=col;c.lineWidth=3;c.setLineDash([8,6]);c.beginPath();if(land){c.moveTo(b[0],gy);c.lineTo(b[0],H)}else{c.moveTo(0,b[1]);c.lineTo(W,b[1])}c.stroke();c.restore();txt('攻擊範圍・'+RL(ru.rng),land?(a[0]+b[0])/2:W/2,land?gy+22:b[1]+20,14,'#fff',0)}}
for(const u of B.us){if(u.hp<=0)continue;const [ux,uy]=P(u.x,u.lat);if(u.tt){const pr=.5+.5*Math.sin(B.t*4),rx=(land?140*SC:TR*(W-44)),ry=(land?TR*(H-gy-44):140*SC);c.strokeStyle='rgba(255,211,106,'+(.18+.15*pr)+')';c.lineWidth=2;c.setLineDash([4,6]);c.beginPath();c.ellipse(ux,uy-U*.2,rx,ry,0,0,7);c.stroke();c.setLineDash([])}
for(const e of B.es)if(!e.dead&&e.tg===u){const [ex,ey]=P(e.x,e.lat);c.strokeStyle=u.tt?'rgba(255,211,106,.55)':'rgba(255,255,255,.35)';c.lineWidth=u.tt?2.5:1.5;c.beginPath();c.moveTo(ux,uy-U*.45);c.lineTo(ex,ey-U*.45);c.stroke()}}
L.sort((a,b)=>a[0]-b[0]).forEach(z=>z[1]());
for(const pr of B.pr){const [x,y]=P(pr.x,pr.lat),yy=y-U*.55;if(pr.ty==='orb'){const rg=c.createRadialGradient(x,yy,0,x,yy,10);rg.addColorStop(0,'#fff');rg.addColorStop(.4,'#c79bff');rg.addColorStop(1,'rgba(199,155,255,0)');c.fillStyle=rg;c.beginPath();c.arc(x,yy,10,0,7);c.fill()}
else if(pr.ty==='gold'){c.drawImage(glow('#ffd36a'),x-14,yy-14,28,28);c.fillStyle='#ffd36a';c.beginPath();c.arc(x,yy,5,0,7);c.fill()}
else{const [tx,ty]=P(pr.tx,pr.tl),a=Math.atan2(ty-y,tx-x);c.strokeStyle='#fff3dd';c.lineWidth=2;c.beginPath();c.moveTo(x-Math.cos(a)*12,yy-Math.sin(a)*12);c.lineTo(x,yy);c.stroke()}}
for(const f of B.fx){const [x,y]=P(f.x,f.lat),k=f.t/f.life;if(f.k==='n'){c.globalAlpha=1-k;txt(f.txt,x,y-U*(f.fly?1.9:1.15)-k*36,f.big?22:Math.max(12,U*.2),f.col);c.globalAlpha=1}
else if(f.k==='r'){const rr=f.rad*SC*(.4+k*.8);c.strokeStyle=f.col;c.globalAlpha=1-k;c.lineWidth=4;c.beginPath();c.ellipse(x,y-U*.3,rr,rr*(land?.45:1),0,0,7);c.stroke();c.globalAlpha=1}
else if(f.k==='s'){const s=U*.32,yy=y-U*.5;c.strokeStyle='rgba(255,255,255,'+(1-k)+')';c.lineWidth=3;c.beginPath();c.moveTo(x-s,yy-s);c.lineTo(x+s,yy+s);c.moveTo(x+s,yy-s);c.lineTo(x-s,yy+s);c.stroke()}}
for(const f of B.fx){if(f.k==='z'){const k=f.t/f.life;c.strokeStyle='rgba(170,220,255,'+(1-k)+')';c.lineWidth=3;c.beginPath();f.pts.forEach((q,i)=>{const [x,y]=P(q.x,q.lat),yy=y-U*.55;if(!i)c.moveTo(x,yy);else{const [px,py]=P(f.pts[i-1].x,f.pts[i-1].lat),mx=(px+x)/2+(Math.random()-.5)*14,my=(py-U*.55+yy)/2+(Math.random()-.5)*14;c.lineTo(mx,my);c.lineTo(x,yy)}});c.stroke()}
else if(f.k==='b'){const k=f.t/f.life,[x1,y1]=P(f.x,f.lat),[x2,y2]=P(f.x2,f.l2);c.strokeStyle='rgba(255,240,170,'+(1-k)*.9+')';c.beginPath();c.moveTo(x1,y1-U*.55);c.lineTo(x2,y2-U*.55);c.lineWidth=16*(1-k)+5;c.strokeStyle='rgba(255,211,106,'+(1-k)*.3+')';c.stroke();c.lineWidth=7*(1-k)+2;c.strokeStyle='rgba(255,240,170,'+(1-k)*.9+')';c.stroke()}}
if(B.banner){const k=B.banner.t/1.4;c.globalAlpha=k<.15?k/.15:k>.8?Math.max(0,(1-k)/.2):1;txt(B.banner.txt,W/2,H*.3,Math.min(48,W*.08),'#ffe08a',1);c.globalAlpha=1}}
function bindCanvas(){const cv=$('cv');if(!cv)return;const r=cv.getBoundingClientRect(),d=Math.min(LITE?1:1.5,window.devicePixelRatio||1);cv.width=Math.max(1,Math.round(r.width*d));cv.height=Math.max(1,Math.round(r.height*d));draw()}

export {draw, bindCanvas};
