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
// 兵將攻擊動作：ATK_T 秒內分成蓄力（往後縮）→出手（往前衝）→收招；不同職業不同動作
// 戰士前衝揮砍、坦克盾擊（壓扁）、射手後座力、法師浮起施法、輔助跳一下
const ATK_T=.35;
const atkAnim=(u,U,land)=>{const r={ox:0,oy:0,sx:1,sy:1,rot:0,k:0,q:1};if(!(u.atkT>0)||u.hp<=0)return r;const q=1-u.atkT/ATK_T,t=u.a.t,
 k=q<.3?-.3*Math.sin(q/.3*Math.PI/2):q<.55?-.3+1.3*Math.sin((q-.3)/.25*Math.PI/2):1-(q-.55)/.45;r.k=k;r.q=q;let f=0,lift=0;
 if(t==='戰'){f=U*.32*k;if(land)r.rot=.28*k;else{r.sy=1+.14*k;r.sx=1-.07*k}}
 else if(t==='坦'){f=U*.18*k;const s=Math.max(0,k);r.sx=1+.2*s;r.sy=1-.14*s}
 else if(t==='射'){f=k>0?-U*.14*k:U*.06*k;r.sy=1-.05*Math.max(0,k)}
 else if(t==='法'){lift=-U*.22*Math.sin(q*Math.PI);r.sx=r.sy=1+.06*Math.sin(q*Math.PI)}
 else{lift=-U*.16*Math.abs(Math.sin(q*Math.PI*2))}
 r.ox=land?f:0;r.oy=(land?0:-f)+lift;return r};
const atkFx=(c,u,x,y,U,land,A)=>{const t=u.a.t,q=A.q,k=A.k,fx=land?1:0,fy=land?0:-1;c.save();
 if(t==='戰'&&q>.3){const a=Math.min(1,(q-.3)/.3),cx=x+fx*U*.45,cy=y-U*.5+fy*U*.45,base=land?0:-Math.PI/2;c.globalAlpha=Math.max(0,1-(q-.3)/.7);c.strokeStyle='#fffbe0';c.lineCap='round';c.lineWidth=U*.09;c.beginPath();c.arc(cx,cy,U*.5,base-1.1,base-1.1+2.2*a);c.stroke();c.strokeStyle='rgba(255,220,120,.6)';c.lineWidth=U*.04;c.beginPath();c.arc(cx,cy,U*.62,base-1.1,base-1.1+2.2*a);c.stroke()}
 else if(t==='坦'&&q>.35){const a=(q-.35)/.65;c.globalAlpha=1-a;c.strokeStyle='#d6dfec';c.lineWidth=3;c.beginPath();c.ellipse(x+fx*U*.4,y-U*.45+fy*U*.4,U*(.2+.4*a),U*(.12+.25*a),0,0,7);c.stroke()}
 else if(t==='射'&&q>.28&&q<.6){const a=(q-.28)/.32;c.globalAlpha=1-a;c.drawImage(glow('#ffe08a'),x+fx*U*.5-U*.45,y-U*.55+fy*U*.5-U*.45,U*.9,U*.9);c.strokeStyle='#fff6c8';c.lineWidth=2;c.beginPath();c.moveTo(x+fx*U*.3,y-U*.55+fy*U*.3);c.lineTo(x+fx*U*(.3+.6*a),y-U*.55+fy*U*(.3+.6*a));c.stroke()}
 else if(t==='法'){const a=Math.sin(q*Math.PI);c.globalAlpha=a;c.strokeStyle='#c79bff';c.lineWidth=2;c.beginPath();c.ellipse(x,y+2,U*.48,U*.16,0,0,7);c.stroke();c.save();c.translate(x,y+2);c.scale(1,.33);c.rotate(q*4);c.beginPath();for(let i=0;i<5;i++){const an=i*Math.PI*.8;c.lineTo(Math.cos(an)*U*.4,Math.sin(an)*U*.4)}c.closePath();c.stroke();c.restore();c.drawImage(glow('#c79bff'),x-U*.35,y-U*1.15,U*.7,U*.7)}
 else if(t==='輔'){c.globalAlpha=Math.sin(q*Math.PI);c.drawImage(glow('#7dff9c'),x-U*.5,y-U*.9,U,U)}
 c.restore()};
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
// cvEl、Bv 給求籤頁的神威展示用（自己的畫布和假戰場），平常戰鬥不帶參數
function draw(cvEl,Bv){const cv=cvEl||$('cv'),B=Bv||S.B,GN=B.gn||S.god;if(!cv||!B||!cv.width||!cv.clientWidth)return;const W=cv.clientWidth,H=cv.clientHeight,c=cv.getContext('2d');c.setTransform(cv.width/W,0,0,cv.height/H,0,0);
const land=W>=H*1.15&&W>=520,gy=land?H*.42:0,P=(x,l)=>land?[30+x/1060*(W-60),gy+16+l*(H-gy-44)]:[22+l*(W-44),H-16-(x<=TX?0:x<=BX?(x-TX)/(BX-TX)*U*1.9:x<=FX?U*1.9+(x-BX)/(FX-BX)*U*1.3:U*3.2+(x-FX)/(1060-FX)*(H-60-U*3.2))],U=land?Math.max(34,Math.min(100,H*.12)):Math.max(30,Math.min(76,W*.14)),SC=land?(W-60)/1060:(H-60)/1060;
const bar=(x,y,w,f,col)=>{c.fillStyle='rgba(0,0,0,.55)';c.fillRect(x-w/2,y,w,5);c.fillStyle=col;c.fillRect(x-w/2,y,w*Math.max(0,Math.min(1,f)),5)},
flash=(x,y,r,k)=>{if(k>0){c.fillStyle='rgba(255,255,255,'+Math.min(.7,k*3)+')';c.beginPath();c.arc(x,y,r,0,7);c.fill()}},
txt=(s,x,y,sz,col,big)=>{c.font='900 '+Math.round(sz)+'px "Noto Serif TC",serif';c.textAlign='center';c.lineJoin='round';c.lineWidth=big?6:3;c.strokeStyle=big?'#7a1010':'rgba(0,0,0,.7)';c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y)};
// 神威特效（battle.js 的 skill() 產生），回傳 true 代表這筆特效已經畫完
const skFx=(f,x,y,k)=>{const al=Math.max(0,1-k);
if(f.k==='sk'){c.save();c.globalAlpha=.16*al;c.fillStyle=f.col;c.fillRect(0,0,W,H);c.translate(x,y-U*.4);c.rotate(f.t*.8);c.globalAlpha=.3*al;c.fillStyle=f.col;const R=Math.max(W,H)*1.2*Math.min(1,k*3);for(let i=0;i<12;i++){c.rotate(Math.PI/6);c.beginPath();c.moveTo(0,0);c.lineTo(R,-R*.07);c.lineTo(R,R*.07);c.closePath();c.fill()}c.restore();c.globalAlpha=.8*al;c.drawImage(glow(f.col),x-U*1.6,y-U*2,U*3.2,U*3.2);c.globalAlpha=1;return true}
if(f.k==='wv'){const q=Math.max(0,(f.t-f.dl)/(f.life-f.dl));if(q<=0)return true;const R=(land?W:H)*1.1*q;c.save();c.globalAlpha=(1-q)*.8;c.strokeStyle=f.col;c.lineWidth=10*(1-q)+2;c.beginPath();c.ellipse(x,y-U*.3,R,land?R*.45:R*.7,0,0,7);c.stroke();c.globalAlpha=(1-q)*.12;c.fillStyle=f.col;c.fill();c.restore();return true}
if(f.k==='bolt'){const R=f.rad*SC,yy=y-U*.3;c.save();c.globalAlpha=al*.55;c.fillStyle='rgba(30,20,60,.6)';c.beginPath();c.ellipse(x,yy,R,R*(land?.45:.6),0,0,7);c.fill();c.globalAlpha=al;c.strokeStyle='#8ad8ff';c.lineWidth=2;c.stroke();
 if(k<.5){const a=1-k*2,top=land?0:Math.max(0,yy-H*.6);c.globalAlpha=a;c.drawImage(glow('#8ad8ff'),x-R*.8,yy-R*.8,R*1.6,R*1.6);c.strokeStyle='#ffffff';c.lineWidth=4*a+1;c.shadowColor='#8ad8ff';c.shadowBlur=LITE?0:14;c.beginPath();c.moveTo(x+(f.z-.5)*30,top);let px=x+(f.z-.5)*30;for(let i=1;i<=6;i++){const yy2=top+(yy-top)*i/6;px=i===6?x:x+(((f.z*7+i*.37)%1)-.5)*28;c.lineTo(px,yy2)}c.stroke();c.shadowBlur=0}c.restore();return true}
if(f.k==='thr'){const [x2,y2]=P(f.x2,f.lat2),y1=y-U*.55,yb=y2-U*.55;c.save();c.globalAlpha=al;c.strokeStyle='#fffbe0';c.lineCap='round';c.lineWidth=U*.12*al+1;c.shadowColor='#ffd36a';c.shadowBlur=LITE?0:10;c.beginPath();c.moveTo(x,y1);c.lineTo(x+(x2-x)*Math.min(1,k*4),y1+(yb-y1)*Math.min(1,k*4));c.stroke();c.restore();return true}
if(f.k==='bell'){c.save();c.globalAlpha=al;c.drawImage(glow('#ffd36a'),x-U*1.2,y-U*1.6,U*2.4,U*2.4);c.restore();txt('金鐘罩！',x,y-U*1.3-k*20,16,'#ffe08a',1);return true}
if(f.k==='pl'){const q=Math.max(0,(f.t-f.dl)/(f.life-f.dl));if(q<=0)return true;c.globalAlpha=1-q;c.drawImage(glow('#7dff9c'),x+f.ox-9,y-U*.5-q*U*1.2-9,18,18);txt('+',x+f.ox,y-U*.4-q*U*1.2,14+6*(1-q),'#d6ffe4',0);c.globalAlpha=1;return true}
if(f.k==='sl'){const R=f.rad*SC,sw=Math.min(1,k*2.2),a0=land?-1.2:Math.PI+.25,a1=land?1.2:2*Math.PI-.25,am=a0+(a1-a0)*sw,cx=land?x-R*.35:x,cy=land?y-U*.3:y+R*.35;c.save();c.lineCap='round';c.globalAlpha=al;c.strokeStyle=f.col;c.lineWidth=22*al+4;c.shadowColor=f.col;c.shadowBlur=LITE?0:18;c.beginPath();c.arc(cx,cy,R,Math.max(a0,am-1.1),am);c.stroke();c.shadowBlur=0;c.strokeStyle='#fffbe0';c.lineWidth=6*al+1;c.beginPath();c.arc(cx,cy,R,Math.max(a0,am-.7),am);c.stroke();c.restore();return true}
if(f.k==='cut'){c.save();c.translate(x,y-U*.5);c.rotate(f.a);c.globalAlpha=al;c.strokeStyle='#fffbe0';c.lineWidth=4*al+1;c.beginPath();c.moveTo(-U*.6*Math.min(1,k*4),0);c.lineTo(U*.6*Math.min(1,k*4),0);c.stroke();c.restore();return true}
if(f.k==='cn'){const px=x+f.vx*f.t,py=y-U*.5+f.vy*f.t+(f.hv?-60:520)*f.t*f.t,r=7;if(f.hv){c.globalAlpha=Math.max(0,1-k);txt('♥',px,py,14+8*(1-k),'#ff6a9a',0);c.globalAlpha=1;return true}c.save();c.globalAlpha=Math.max(0,1-k*k);c.translate(px,py);c.scale(Math.cos(f.t*f.sp),1);c.fillStyle='#ffd36a';c.beginPath();c.arc(0,0,r,0,7);c.fill();c.strokeStyle='#a8722a';c.lineWidth=1.5;c.stroke();c.fillStyle='#a8722a';c.fillRect(-2.2,-2.2,4.4,4.4);c.restore();return true}
if(f.k==='wh'){const q=Math.max(0,(f.t-f.dl)/(f.life-f.dl));if(q<=0)return true;const e=1-Math.pow(1-q,2),r=U*.42;for(let i=5;i>=0;i--){const qq=Math.max(0,e-i*.035),[wx,wy]=P(f.x+(f.x1-f.x)*qq,f.lat),yy=wy-U*.4;if(i){c.globalAlpha=(1-q)*(.5-i*.08);c.drawImage(glow('#ff7a3a'),wx-r*1.4,yy-r*1.4,r*2.8,r*2.8);continue}c.globalAlpha=1-q*q;c.drawImage(glow('#ffb04a'),wx-r*2,yy-r*2,r*4,r*4);c.save();c.translate(wx,yy);c.rotate(f.t*18);c.strokeStyle='#ff4a1a';c.lineWidth=5;c.beginPath();c.arc(0,0,r,0,7);c.stroke();c.strokeStyle='#ffe08a';c.lineWidth=2;for(let s=0;s<6;s++){c.rotate(Math.PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(r,0);c.stroke()}c.restore()}c.globalAlpha=1;return true}
if(f.k==='th'){const [x2,y2]=P(f.x2,f.lat2),y1=y-U*.5,yb=y2-U*.5,mx=(x+x2)/2,my=Math.min(y1,yb)-U*.8,d=Math.min(1,k*3);c.save();c.globalAlpha=al;c.strokeStyle='#ff3a5a';c.lineWidth=3;c.shadowColor='#ff5a8a';c.shadowBlur=LITE?0:10;c.beginPath();c.moveTo(x,y1);const ex=x+(x2-x)*d,ey=y1+(yb-y1)*d;c.quadraticCurveTo(x+(mx-x)*d,y1+(my-y1)*d,ex,ey);c.stroke();c.shadowBlur=0;if(d>=1)txt('♥',x2,yb-6-k*14,16,'#ff7aa0',0);c.restore();return true}
return false};
c.drawImage(bgOf((B.stage!=null?B.stage:S.stage)||0,W,H,land,gy),0,0,W,H);
const r0=P(1060,.02),r1=P(0,.98);c.fillStyle='rgba(255,236,200,.09)';c.fillRect(Math.min(r0[0],r1[0]),Math.min(r0[1],r1[1]),Math.abs(r1[0]-r0[0]),Math.abs(r1[1]-r0[1]));
c.setLineDash([6,8]);c.lineWidth=2;c.strokeStyle='rgba(255,240,210,.22)';for(const x of [FX,BX]){const a=P(x,0),b=P(x,1);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}c.setLineDash([]);
const L=[],g=B.god;
{const [x,y]=P(TX,.5),T=U*(land?2.2:1.8);L.push([y,()=>{const ti=img('temple',templeSvg()),gi=img('g_'+GN,godSvg(GN));c.save();if(g.hp<=0)c.globalAlpha=.45;if(B.skG>0){const a=c.globalAlpha;c.globalAlpha=a*B.skG;c.drawImage(glow('#ffd36a'),x-T*.8,y-T*1.2,T*1.6,T*1.4);c.globalAlpha=a}if(ti)c.drawImage(ti,x-T/2,y-T*.86,T,T*.86);if(gi)c.drawImage(gi,x-T*.17,y-T*.45,T*.34,T*.34);c.restore();flash(x,y-T*.4,T*.35,g.hitT);bar(x,y+4,T*.6,g.hp/g.mh,'#4cc27f')}])}
for(const u of B.us){const [x,y]=P(u.x,u.lat);L.push([y,()=>{const im=img('u_'+u.a.n,uart(u.a.n,u.a.t)),dead=u.hp<=0,tr=u.a.tier,A=atkAnim(u,U,land),ox=A.ox,oy=A.oy;c.save();if(dead)c.globalAlpha=.3;
if(!dead&&u.wellOn){const s=U*1.5*(1+.06*Math.sin(B.t*5));c.save();c.globalAlpha=.7;c.drawImage(glow('#3a4aa8'),x-s/2+ox,y-U*.5-s/2+oy,s,s);c.restore()}if(!dead&&u.a.ss==='berserk'&&u.hp<u.mh*.5){const f=1-u.hp/u.mh,s=U*(1+f)*(1+.08*Math.sin(B.t*12));c.drawImage(glow('#ff4a1a'),x-s/2+ox,y-U*.5-s/2+oy,s,s)}if(!dead&&(tr==='gold'||tr==='god'||tr==='mut')){const s=U*(tr==='god'?1.6:1.3);c.drawImage(glow(tr==='mut'?'#c79bff':'#ffd36a'),x-s/2+ox,y-U*.5-s/2+oy,s,s)}if(im){c.save();c.translate(x+ox,y+oy);if(A.rot)c.rotate(A.rot);c.scale(A.sx,A.sy);c.drawImage(im,-U/2,-U,U,U*1.05);c.restore()}c.font=Math.round(U*.34)+'px sans-serif';c.textAlign='center';if(!UART[u.a.n])c.fillText(ico(u.a.n),x+U*.3+ox,y-U*.72+oy);c.restore();if(!dead&&u.atkT>0)atkFx(c,u,x+ox,y+oy,U,land,A);if(!dead&&u.sh>0){c.save();c.globalAlpha=.35+.1*Math.sin(B.t*6);c.fillStyle='rgba(255,211,106,.35)';c.strokeStyle='#ffd36a';c.lineWidth=2;c.beginPath();c.ellipse(x,y-U*.5,U*.62,U*.68,0,0,7);c.fill();c.stroke();c.restore()}
if(!dead){flash(x,y-U*.5,U*.4,u.hitT);bar(x,y-U*1.1,U*.7,u.hp/u.mh,u.psn>0?'#a6e22e':'#4cc27f');if(u.dz>0||u.psn>0){c.font=Math.round(U*.3)+'px sans-serif';c.textAlign='center';c.fillText(u.dz>0?'💫':'☠️',x,y-U*1.18)}txt(u.a.n+((u.a.lv||1)>1?' '+LVN[u.a.lv]:''),x,y+U*.22,Math.max(10,U*.16),'#fff6e4')}}])}
for(const e of B.es){const [x,y]=P(e.x,e.lat);L.push([y,()=>{const sz=U*(e.boss?2.1:e.k==='水'?1.15:e.k==='殭'?1.05:.95),im=img('e_'+e.k,foeArt(e.k)),lift=e.fly?U*.9+Math.sin(B.t*5+e.lat*9)*4:0,bob=e.tg||e.dead?0:e.E.hop?Math.abs(Math.sin((B.t*2.2+e.lat*7)*Math.PI))*U*.3:Math.abs(Math.sin(B.t*9+e.lat*20))*3;c.save();if(e.dead)c.globalAlpha=Math.max(0,e.dieT/.5);if(e.cur>0&&!e.dead){c.save();c.globalAlpha=.55+.2*Math.sin(B.t*8);c.drawImage(glow('#a04aff'),x-sz*.6,y-sz*.9-lift,sz*1.2,sz*1.2);c.restore()}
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
for(const f of B.fx){const [x,y]=P(f.x,f.lat),k=f.t/f.life;if(skFx(f,x,y,k))continue;if(f.k==='n'){c.globalAlpha=1-k;txt(f.txt,x,y-U*(f.fly?1.9:1.15)-k*36,f.big?22:Math.max(12,U*.2),f.col);c.globalAlpha=1}
else if(f.k==='r'){const rr=f.rad*SC*(.4+k*.8);c.strokeStyle=f.col;c.globalAlpha=1-k;c.lineWidth=4;c.beginPath();c.ellipse(x,y-U*.3,rr,rr*(land?.45:1),0,0,7);c.stroke();c.globalAlpha=1}
else if(f.k==='s'){const s=U*.32,yy=y-U*.5;c.strokeStyle='rgba(255,255,255,'+(1-k)+')';c.lineWidth=3;c.beginPath();c.moveTo(x-s,yy-s);c.lineTo(x+s,yy+s);c.moveTo(x+s,yy-s);c.lineTo(x-s,yy+s);c.stroke()}}
for(const f of B.fx){if(f.k==='z'){const k=f.t/f.life;c.strokeStyle='rgba(170,220,255,'+(1-k)+')';c.lineWidth=3;c.beginPath();f.pts.forEach((q,i)=>{const [x,y]=P(q.x,q.lat),yy=y-U*.55;if(!i)c.moveTo(x,yy);else{const [px,py]=P(f.pts[i-1].x,f.pts[i-1].lat),mx=(px+x)/2+(Math.random()-.5)*14,my=(py-U*.55+yy)/2+(Math.random()-.5)*14;c.lineTo(mx,my);c.lineTo(x,yy)}});c.stroke()}
else if(f.k==='b'){const k=f.t/f.life,[x1,y1]=P(f.x,f.lat),[x2,y2]=P(f.x2,f.l2);c.strokeStyle='rgba(255,240,170,'+(1-k)*.9+')';c.beginPath();c.moveTo(x1,y1-U*.55);c.lineTo(x2,y2-U*.55);c.lineWidth=16*(1-k)+5;c.strokeStyle='rgba(255,211,106,'+(1-k)*.3+')';c.stroke();c.lineWidth=7*(1-k)+2;c.strokeStyle='rgba(255,240,170,'+(1-k)*.9+')';c.stroke()}}
if(B.banner){const k=B.banner.t/1.4;c.globalAlpha=k<.15?k/.15:k>.8?Math.max(0,(1-k)/.2):1;{const bh=Math.min(70,H*.11),by=H*.3,sl=Math.min(1,k/.12),col=B.banner.col||'#ffd36a',gi=img('g_'+GN,godSvg(GN)),fs=Math.min(40,W*.075)*(1+.35*(1-sl));c.save();const bg=c.createLinearGradient(0,0,W,0);bg.addColorStop(0,'rgba(90,10,6,0)');bg.addColorStop(.2,'rgba(90,10,6,.88)');bg.addColorStop(.5,'rgba(150,25,20,.92)');bg.addColorStop(.8,'rgba(90,10,6,.88)');bg.addColorStop(1,'rgba(90,10,6,0)');c.fillStyle=bg;c.fillRect(0,by-bh/2,W*sl,bh);c.fillStyle=col;c.fillRect(0,by-bh/2,W*sl,2);c.fillRect(W*(1-sl),by+bh/2-2,W*sl,2);c.restore();c.font='900 '+Math.round(fs)+'px "Noto Serif TC",serif';const tw=c.measureText(B.banner.txt).width,tx=W/2+bh*.55;if(gi)c.drawImage(gi,tx-tw/2-bh*1.25,by-bh*.6,bh*1.15,bh*1.15);txt(B.banner.txt,tx,by+fs*.36,fs,'#ffe08a',1)}c.globalAlpha=1}}
function bindCanvas(){const cv=$('cv');if(!cv)return;const r=cv.getBoundingClientRect(),d=Math.min(LITE?1:1.5,window.devicePixelRatio||1);cv.width=Math.max(1,Math.round(r.width*d));cv.height=Math.max(1,Math.round(r.height*d));draw()}

export {draw, bindCanvas, ATK_T};
