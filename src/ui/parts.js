// 各畫面共用的 HTML 片段
import {foeArt} from '../art/foes.js';
import {godSvg} from '../art/gods.js';
import {TONG, templeSvg} from '../art/scene.js';
import {UART, uart, uicon} from '../art/units.js';
import {BGM} from '../audio/music.js';
import {MUTE} from '../audio/sfx.js';
import {G, LITE, META, S, TL, gs} from '../core/state.js';
import {fmt, nf, stars} from '../core/util.js';
import {CNEED, LVN, POOL, POOL_N, RL, ROLE, SP, TC, TIERS, TN, aDesc, ico, rgOf} from '../data/cards.js';
import {EN} from '../data/enemies.js';
import {SKN} from '../game/battle.js';
import {PITY, canUp, godUp, owned} from '../game/meta.js';
import {byId, cap, hasMate, mult, sellV, units} from '../game/run.js';

function tile(n,o){const p=POOL_N[n],c=META.cards[n],lk=TL()<(p.req||0);
if(!c)return '<button class="ctile lock r-'+p.r+'" data-act="card" data-k="'+n+'" style="--tc:'+TC[p.t]+'"><span class="cap2">'+p.r+'</span><span class="cic">'+uicon(n)+'</span><b>'+n+'</b><span class="cnt">'+(lk?'🔒 廟埕 Lv'+p.req:'未收集')+'</span></button>';
const need=CNEED[c.lv];return '<button class="ctile r-'+p.r+(o.sel?' sel':'')+'" data-act="'+o.act+'" data-k="'+n+'" style="--tc:'+TC[p.t]+'"><span class="cap2">'+p.r+'</span><span class="cic">'+uicon(n)+'</span><b>'+n+'</b><span class="rtag">'+TN[p.t]+'・'+RL(rgOf(p))+'</span><span class="stars">'+stars(c.lv)+'</span>'+
(o.prog?(need?'<span class="cbar"><i style="width:'+Math.min(100,c.sh/need*100)+'%"></i></span><span class="cnt">碎片 '+c.sh+' / '+need+'</span>':'<span class="cnt">已滿星</span>')+(canUp(n)?'<i class="dot"></i>':''):'')+(o.sel?'<i class="ck">✓</i>':'')+(o.info?'<span class="cinfo" data-act="card" data-k="'+n+'">詳情</span>':'')+'</button>'}
const STOP=()=>'<div class="topbar"><button class="b alt sm" data-act="home">← 廟埕</button><h2>求籤</h2><span class="chip">🪔 '+META.inc+'　🪙 '+META.gold+'</span></div><div class="tabs"><button class="tab'+(S.tab!=='god'?' on':'')+'" data-act="tab" data-k="card">🎋 兵將籤'+(owned().some(canUp)?'<i class="dot"></i>':'')+'</button><button class="tab'+(S.tab==='god'?' on':'')+'" data-act="tab" data-k="god">🏯 神明'+(godUp()?'<i class="dot"></i>':'')+'</button></div>';
const CTAB=()=>{const av=POOL.filter(q=>TL()>=(q.req||0)),r=S.drawRes;return '<div class="gacha">'+TONG+'<div class="btns"><button class="b gold" data-act="draw" data-i="1"'+(META.inc<10?' disabled':'')+'>🎋 求一支（🪔10）</button><button class="b gold" data-act="draw" data-i="5"'+(META.inc<45?' disabled':'')+'>🎋 求五支（🪔45）</button></div><p class="hint">🏯 神明 2.5%｜上上籤 15%・中籤 65%・下下籤 20%（兵將籤）｜重複的會變成碎片</p><div class="pity"><span>🙏 誠心值 '+META.pity+' / '+PITY+'</span><span class="pbar"><i style="width:'+META.pity/PITY*100+'%"></i></span><span class="pnote">滿了必請到神明</span></div></div>'+
(r?'<div class="dres">'+r.map((x,i)=>x.god?'<div class="dr2 godr" style="--i:'+i+'">'+godSvg(x.god)+'<b>'+x.god+'</b><i>'+(x.nw?'神明降臨！':x.rf?'已滿階 🪔+20':'神明碎片 +5')+'</i></div>':'<div class="dr2 r-'+POOL_N[x.n].r+'" style="--i:'+i+';--tc:'+TC[POOL_N[x.n].t]+'"><span class="cic">'+uicon(x.n)+'</span><b>'+x.n+'</b><i>'+(x.nw?'NEW!':x.rf?'已滿星 🪔+3':'碎片 +1')+'</i></div>').join('')+'</div>':'')+
'<h3 class="h3">籤譜 '+av.filter(q=>META.cards[q.n]).length+' / '+av.length+'</h3><div class="cgrid">'+POOL.map(q=>tile(q.n,{act:'card',prog:1})).join('')+'</div>'};
function eff(p,m){m=m||1;const s=[];if(p.a)s.push('攻 '+fmt(p.a*m));if(p.h)s.push('血 '+fmt(p.h*m));if(p.g)s.push('每波 +'+Math.round(p.g*m)+' 香油錢');if(p.sp)s.push(p.sp==='rand'?'每場攻擊隨機 0–'+Math.round(18*m):SP[p.sp]);return s.join('・')}
function short(u){const m=mult(u),s=[];if(u.a||u.sp==='rand')s.push('攻'+(u.sp==='rand'?'?':fmt(u.a*m)));if(u.h)s.push('血'+fmt(u.h*m));if(u.g)s.push('財+'+Math.round(u.g*m));return s.join(' ')}
const HOW={weak:'第一擲陰筊／連擲中陰筊',norm:'聖筊後收手',mut:'第一擲笑筊（一半機率）',gold:'連兩聖筊',god:'連三聖筊／怨氣保底'};
function ladder(c){const cur=S.tstate==='ready'?null:c.tier;return '<div class="ladder">'+['weak','norm','mut','gold','god'].map(k=>'<div class="'+(k===cur?'cur':'')+'"><span class="tier t-'+k+'">'+TIERS[k].l+' ×'+TIERS[k].m+'</span><span>'+eff(c,TIERS[k].m)+'</span><span class="how">'+HOW[k]+'</span></div>').join('')+'</div>'}
function dmgList(n){const D=S.rd,ks=Object.keys(D).filter(k=>D[k]>0).sort((a,b)=>D[b]-D[a]).slice(0,n||8);if(!ks.length)return '';const mx=D[ks[0]];
return '<div class="dl">'+ks.map(k=>'<div class="dr"><div class="dn"><span>'+(k==='god'?S.god+'（廟）':k)+'</span><span class="dv">'+nf(D[k])+'</span></div><div class="bar thin"><div style="width:'+(D[k]/mx*100)+'%;background:var(--gold)"></div></div></div>').join('')+'</div>'}
const dmgBody=()=>'<p class="dtot">本局累積傷害 <b>'+nf(S.rdT||0)+'</b></p>'+(dmgList(12)||'<p class="note">這局還沒有輸出紀錄</p>');
function prep(){const g={};S.army.forEach(u=>{const l=u.lv||1;if(l<3)(g[u.n+'|'+l]=g[u.n+'|'+l]||[]).push(u)});const ms=Object.values(g).filter(a=>a.length>=2).map(a=>{const k=a[0],o=a[1],l=k.lv||1;return '<button class="b sm" data-act="mergeArmy" data-k="'+k.id+','+o.id+'">合成 '+k.n+'（'+LVN[l]+'＋'+LVN[l]+' → '+LVN[l+1]+'）</button>'});
return '<div class="prep"><div class="side-l"><b>整備</b><span>兵將 '+S.army.length+' / '+cap()+(S.wave<7?'・第 '+(S.wave<4?4:7)+' 波上限 +1':'')+'</span></div>'+(ms.length?'<div class="btns">'+ms.join('')+'</div><p class="note">合成會讓兵將變強，但上場人數變少；也可以保留分開上場撐數量。</p>':'<p class="note">沒有可以合成的兵將（需要兩支同名、同階的籤：一階＋一階＝二階，二階＋二階＝三階）。</p>')+'<div class="side-l"><b>移除兵將</b><span class="note">騰出位子，退還香油錢</span></div><div class="btns">'+S.army.map(u=>'<button class="b alt sm" data-act="sellArmy" data-k="'+u.id+'">✕ '+u.n+((u.lv||1)>1?' '+LVN[u.lv]:'')+'（+'+sellV(u)+'）</button>').join('')+'</div></div>'}
const art=(p,c)=>'<div class="art'+(c?' '+c:'')+'" style="--tc:'+TC[p.t]+'"><span class="em">'+ico(p.n)+'</span></div>';
// 兵將數值表格：ps 可以放一或多組數值（例如目前、升星後），heads 是欄位標題，pre 是放在最上面的額外列 [[標題, 值或 p=>值]]
function effT(ps,heads,pre){const r1=x=>Math.round(x*10)/10,p0=ps[0],rows=(pre||[]).slice();
if(p0.a)rows.push(['攻擊',p=>r1(p.a)]);if(p0.h)rows.push(['生命',p=>r1(p.h)]);if(p0.g)rows.push(['收入',p=>'+'+Math.round(p.g)+' / 波']);
if(p0.sp)rows.push(['能力',p=>p.sp==='rand'?'攻擊隨機 0–18':SP[p.sp]]);if(p0.t&&ROLE[p0.t])rows.push(['攻擊範圍',p=>aDesc(p)+' / '+RL(rgOf(p))]);if(p0.tt)rows.push(['嘲諷','附近的妖怪會改打它']);
const cell=(f,p)=>typeof f==='function'?f(p):f;
return '<table class="stbl">'+(heads?'<thead><tr><th></th>'+heads.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead>':'')+'<tbody>'+rows.map(([l,f])=>'<tr><th>'+l+'</th>'+ps.map((p,i)=>'<td'+(i&&cell(f,p)!==cell(f,ps[0])?' class="up"':'')+'>'+cell(f,p)+'</td>').join('')+'</tr>').join('')+'</tbody></table>'}
function effH(p,m){m=m||1;const s=[];if(p.a)s.push('攻擊 '+fmt(p.a*m));if(p.h)s.push('生命 '+fmt(p.h*m));if(p.g)s.push('收入 +'+Math.round(p.g*m)+' / 波');if(p.sp)s.push('能力：'+(p.sp==='rand'?'攻擊隨機 0–'+Math.round(18*m):SP[p.sp]));if(p.t&&ROLE[p.t]){s.push('攻擊範圍：'+aDesc(p)+' / '+RL(rgOf(p)));if(p.tt)s.push('嘲諷：附近的妖怪會改打它')}return '<span class="svs">'+s.map(x=>'<span class="sv">'+x+'</span>').join('')+'</span>'}
const OPEN={},det=(id,sum,body)=>'<details class="prep" data-d="'+id+'"'+(OPEN[id]?' open':'')+'><summary>'+sum+'</summary>'+body+'</details>';
function troops(){const us=units();let ai=0;
const tok=u=>{const a=byId(u.k),m=hasMate(a);return '<button class="u t-'+a.tier+(S.flash===u.k?' lvup':'')+(m?' canm':'')+'" style="--d:'+((ai++%8)*45)+'ms" data-act="pos" data-k="'+u.k+'" title="點一下換排・拖到同名兵將上合成"><span class="bob">'+uart(a.n,a.t)+(UART[a.n]?'':'<span class="emo">'+ico(a.n)+'</span>')+'</span><b>'+a.n+'</b><span class="rtag" style="--tc:'+TC[a.t]+'">'+ROLE[a.t].n+'・'+RL(rgOf(a))+'</span>'+((a.lv||1)>1?'<i class="lvb" title="'+LVN[a.lv]+'">'+['','','Ⅱ','Ⅲ'][a.lv]+'</i>':'')+'<span class="st">⚔'+Math.round(u.atk)+' ❤'+u.mh+'</span>'+(m?'<i class="mbadge">合</i>':'')+(ROLE[a.t].blk>1?'<i class="blkb'+(a.tt?' tt':'')+'" title="能擋 '+ROLE[a.t].blk+' 隻妖怪'+(a.tt?'・嘲諷':'')+'">擋'+ROLE[a.t].blk+(a.tt?'・嘲':'')+'</i>':'')+'</button>'};
const col=(pos,name)=>'<div class="col c-'+pos+'"><span class="rl">'+name+'</span><div class="cu">'+(us.filter(u=>u.pos===pos).map(tok).join('')||'<span class="empty">（空）</span>')+'</div></div>';
const god=us.find(u=>u.k==='god'),cnt={};S.foe.list.forEach(k=>cnt[k]=(cnt[k]||0)+1);
const temple='<div class="col c-t"><span class="rl">廟</span><div class="temple" title="'+G().sk[gs()-1]+'"><span class="tw">'+templeSvg()+godSvg(S.god)+'<span class="plq">'+S.god+'</span></span><span class="st">'+S.god+stars(gs())+'・⚔'+Math.round(god.atk)+'</span><span class="st">❤ '+god.mh+'</span><span class="sk">神威「'+SKN[S.god]+'」每 8 秒</span></div></div>';
const wave='<div class="wavebox"><span class="wvt">來襲</span>'+Object.keys(cnt).map(k=>'<span class="wv'+(EN[k].boss?' boss':'')+'">'+foeArt(k)+'<b>'+EN[k].n+'</b><i>×'+cnt[k]+'</i></span>').join('')+'</div>';
return '<div class="arena">'+temple+col('b','後排・遠程')+col('f','前排・擋怪')+wave+'</div>'}
const blessBtn=()=>S.bless?'<span class="tier t-gold">加持筊生效中</span>':'<button class="b gold" data-act="bless"'+(S.gold<15?' disabled':'')+'>加持筊（15 香油錢）</button>';
const sndBtns=()=>'<button class="b alt" data-act="mute">'+(MUTE?'🔇 音效：關':'🔊 音效：開')+'</button><button class="b alt" data-act="bgm">'+(BGM?'🎵 音樂：開':'🎵 音樂：關')+'</button><button class="b alt" data-act="lite">'+(LITE?'🔋 省電模式：開':'🔋 省電模式：關')+'</button><p class="note">省電模式會降低戰鬥畫質與幀數、關掉裝飾動畫，手機比較不會燙。背景音樂也很耗電，可以一起關掉。</p>';

export {tile, STOP, CTAB, eff, short, ladder, dmgList, dmgBody, prep, art, effH, effT, OPEN, det, troops, blessBtn, sndBtns};
