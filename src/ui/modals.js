// 彈出視窗
import {MAXTL, META, S, TL, XPN} from '../core/state.js';
import {stars} from '../core/util.js';
import {CCOST, CNEED, CSM, LVN, POOL_N, ROLE, TC, TIERS, TN} from '../data/cards.js';
import {LTH, odds, rcost} from '../game/run.js';
import {EN, bossOf, foesOf, tipsOf} from '../data/enemies.js';
import {CH, LV_, lvName, lvOpen, lvRec, lvXp, perkTxt} from '../data/levels.js';
import {GCOST, GODS} from '../data/gods.js';
import {SKN} from '../game/battle.js';
import {canUp} from '../game/meta.js';
import {dmgBody, effT, prep, sndBtns} from './parts.js';

const M={
lvl:()=>{const L=LV_[S.mlv],r=lvRec(L.k),op=lvOpen(L.k),th=LTH(L.k);return '<h3>'+CH[L.c].ic+' '+lvName(L.k)+'</h3><div class="lvinfo"><p>👹 <b>'+th.t+'</b>：'+foesOf(L.k).map(k=>EN[k].n).join('、')+'</p><p>👑 BOSS '+EN[bossOf(L.k)].n+'（第 5 波弱化版、第 10 波完整版）</p><div class="tips"><b>💡 打法</b><ul>'+tipsOf(L.k).map(x=>'<li>'+x+'</li>').join('')+'</ul></div><p>⭐ 推薦帶 '+th.rec.map(x=>'<span class="rtag" style="--tc:'+TC[x]+'">'+TN[x]+'</span>').join(' ')+'</p><p>🎁 通關獎勵：廟埕經驗 +'+lvXp(L)+'・香火約 '+Math.round(150*L.m)+'</p>'+(r?'<p>🏆 最佳紀錄：'+(r.w?'已通關':'守住 '+r.b+' / 10 波')+'</p>':'')+'</div>'+(op?'<div class="mcol"><button class="b gold big-b" data-act="start" data-k="'+L.k+'">出征 ▶</button></div>':'<p class="note" style="text-align:center">🔒 先打通前一關才能挑戰</p>')},
card:()=>{const n=S.mcard,p=POOL_N[n],c=META.cards[n];const base=[['籤',p.r+'籤'],['職業',TN[p.t]],['站位',ROLE[p.t].pos==='f'?'前排':'後排']];if(!c)return '<h3>'+n+'</h3><p class="note" style="text-align:center">'+(TL()<(p.req||0)?'🔒 廟埕 Lv'+p.req+' 才求得到':'還沒收集，去求籤吧')+'</p>'+effT([p],null,base);
const need=CNEED[c.lv],at=s=>({...p,a:p.a*CSM[s],h:p.h*CSM[s],g:p.g?p.g*CSM[s]:p.g});const two=S.phase!=='deck'&&need,st=[['星級',two?q=>stars(q.lv):stars(c.lv)]].concat(base);return '<h3>'+n+'</h3>'+(two?effT([{...at(c.lv),lv:c.lv},{...at(c.lv+1),lv:c.lv+1}],['目前','升星後'],st):effT([at(c.lv)],null,st))+(S.phase==='deck'?'':need?'<div class="mcol" style="margin-top:14px"><button class="b gold" data-act="cup" data-k="'+n+'"'+(canUp(n)?'':' disabled')+'>升星（碎片 '+c.sh+' / '+need+'・🪙'+CCOST[c.lv]+'）</button>'+(c.sh>=need&&META.gold<CCOST[c.lv]?'<p class="note">金幣不夠（目前 🪙'+META.gold+'），出征打妖怪可以賺金幣</p>':'')+'</div>':'<p class="note" style="margin-top:12px">已滿星</p>')},
pause:()=>'<h3>⏸ 暫停</h3><div class="mcol"><button class="b" data-act="modal">▶ 繼續遊戲</button><button class="b alt" data-act="quit">'+(S.confirmQuit?'再按一次確定結束'+(S.phase==='god'||S.phase==='deck'?'':'（守住 '+(S.wave-1)+' 波，依此結算香火和金幣）'):'結束這局，回廟埕')+'</button>'+sndBtns()+'</div>',
sound:()=>'<h3>🔊 聲音</h3><div class="mcol">'+sndBtns()+'</div>',
prep:()=>'<h3>🧰 整備</h3>'+prep(),
tl:()=>{const l=TL(),mx=l>=MAXTL;let ps='';for(let k=2;k<=MAXTL;k++)ps+='<li class="'+(k<=l?'got':k===l+1?'nx':'')+'"><b>Lv'+k+'</b>'+(k<=l?' ✓ ':' ')+perkTxt(k)+'</li>';return '<h3>🏮 廟埕 Lv'+l+'</h3><div class="tlline">經驗<span class="tlbar"><i style="width:'+(mx?100:META.xp/XPN(l)*100)+'%"></i></span>'+(mx?'MAX':META.xp+' / '+XPN(l))+'</div><p class="note">廟埕是你的大本營。<b>過關</b>就會拿到廟埕經驗（沒過關不算），經驗滿了廟埕升級，廟會變得更耐打，還會解鎖新東西。</p><ul class="perks">'+ps+'</ul>'},
inc:()=>'<h3>🪔 香火</h3><p class="note">用來<b>求籤</b>：抽兵將籤，也有機會請到神明。求一次 10、五連抽 45。</p><p class="note">怎麼拿：每局結束時依守住的波數結算，每波 10，通關再 +50，關卡越難給越多。</p><div class="mcol"><button class="b gold" data-act="shrine">🏮 去求籤</button></div>',
gold:()=>'<h3>🪙 金幣</h3><p class="note">用來<b>升級</b>：兵將籤升星（★2 要 '+CCOST[1]+'、★3 要 '+CCOST[2]+'），神明升階（二階 '+GCOST[1]+'、三階 '+GCOST[2]+'）。碎片湊滿後再花金幣升級。</p><p class="note">怎麼拿：戰鬥中打倒妖怪 +1、BOSS +20、每守住一波 +（5＋波數），通關再 +50，關卡越難給越多。局結束一起帶回。</p><p class="note">戰鬥中的 🧧 香油錢只在那一局用，和金幣不同。</p><div class="mcol"><button class="b gold" data-act="shrine">⬆️ 去升級</button></div>',
money:()=>'<h3>🧧 香油錢 '+S.gold+'</h3><p class="note">只在<b>這一局</b>裡用，局結束就歸零，和帶回廟埕的 🪙 金幣不同。</p><p class="note">用途：<br>・重抽這次的三支籤（'+rcost()+'）<br>・🛡️ 免陰筊（20）：下次擲出陰筊時抵掉一次<br>・加持筊（15）：下一次擲筊比較容易擲出好結果</p><p class="note">怎麼拿：開局就有一些；每守住一波都會給（波數越後面越多，兵將的「收入」也會加上去）；放棄或移除兵將會退一點；土地公的神威也會撒錢。</p>',
grudge:()=>'<h3>怨氣 '+S.grudge+' / 3</h3><p class="note">擲出陰筊、或拿到某些下下籤時，怨氣會 +1。</p><p class="note">怨氣滿 3 格時會歸零，<b>下一支籤保底是「神籤」</b>（最好的結果）。所以運氣差的時候也不是全無好處。</p>',
offer:()=>{const p=S.offer&&S.offer[S.moff];if(!p)return '';const n=S.army.filter(u=>u.n===p.n).length;return '<h3>'+p.n+'</h3>'+effT([p],null,[['星級',stars(p.star||1)],['籤',p.r+'籤'],['職業',TN[p.t]],['站位',ROLE[p.t].pos==='f'?'前排':'後排']])+(n?'<p class="note" style="text-align:center">陣容裡已有 '+n+' 支，選它可以合成</p>':'')+'<div class="mcol" style="margin-top:12px"><button class="b gold" data-act="pick" data-i="'+S.moff+'">選這支籤</button></div>'},
odds:()=>{const o=odds(),pc=x=>Math.round(x*100)+'%',ex=[];if(S.bless)ex.push('加持筊生效中，聖筊機率提高');if(S.god==='媽祖')ex.push('媽祖三階會讓聖筊再高一點');if(S.army.some(u=>u.sp==='laugh'))ex.push('陣容裡的黑貓會讓笑筊變多');return '<h3>這一擲的機率</h3><div class="odds"><span class="o-s" style="flex:'+o.s+'">聖 '+pc(o.s)+'</span><span class="o-l" style="flex:'+o.l+'">笑 '+pc(o.l)+'</span><span class="o-y" style="flex:'+o.y+'">陰 '+pc(o.y)+'</span></div><table class="stbl"><tbody><tr><th>聖筊</th><td>一平一凸：籤升級，可以收手或再擲拚更好</td></tr><tr><th>笑筊</th><td>兩面都平：第一擲時籤會變異或換成別支，之後維持現狀</td></tr><tr><th>陰筊</th><td>兩面都凸：籤被減弱，怨氣 +1</td></tr></tbody></table>'+(ex.length?'<p class="note">'+ex.join('<br>')+'</p>':'')},
unit:()=>'<div id="unitbox">'+unitBody()+'</div>',
godfx:()=>{const g=GODS.find(x=>x.n===S.mgod);if(!g)return '';const s=META.st[g.n]||1;return '<h3>'+g.n+'・神威「'+SKN[g.n]+'」</h3><div class="demo"><canvas id="demo"></canvas></div><p class="note" style="text-align:center">'+g.sk[Math.min(2,s-1)]+'</p>'},
dmg:()=>'<h3>📊 傷害統計</h3><div id="dmgbox">'+dmgBody()+'</div>',
help:()=>'<h3>❓ 玩法</h3><p class="note">廟埕中間由左到右是一關一關的關卡（◀ ▶ 可以翻頁），每關 10 波，打通才會解鎖下一關；每關有 4 種小怪和 1 隻 BOSS，BOSS 第 5 波先出弱化版、第 10 波出完整版。</p><p class="note">在「求籤」花香火抽兵將籤，收集越多、組合越多。出征前從籤譜挑 4 支籤放進籤筒，這一局只會抽到籤筒裡的籤。重複抽到的籤會變成碎片，碎片湊滿再花金幣就能升星，數值永久提升。</p><p class="note">🧧 香油錢：只在這一局裡用（重抽、免陰筊、加持筊），局結束就歸零。🪔 香火：局結束依守住的波數給，用來求籤。🪙 金幣：戰鬥中打倒妖怪（BOSS 給更多）、守住每一波都會累積，局結束帶回，用來幫籤升星（★2 要 100、★3 要 300）和神明升階（二階 500、三階 1500）。</p>'+'<p class="note">打完一局帶回香火，在這裡開神明包、湊碎片、幫神明升階，準備好再出發。升階會提高神明本身的攻擊和血量（二階 ×1.3、三階 ×1.7），也會強化祂的規則。</p><p class="note">只有過關才拿得到廟埕經驗（第一關 +100、第二關 +200）。打不過時，靠香火升階神明再來。每升一級廟的血量 +10%。</p><p class="note">神明和兵將籤在同一個「求籤」裡：神明只有 2.5% 的機率，但誠心值每求一次 +1，滿 40 必定請到神明。一開始只有土地公坐鎮。</p>'};

// 戰鬥中兵將的即時數據
function unitBody(){const B=S.B,u=B&&B.us.find(x=>x.k===S.mu);if(!u)return '<p class="note">這位兵將已經不在場上</p>';const a=u.a;return '<h3>'+a.n+'</h3>'+effT([{...a,a:0,h:0,g:0}],null,[['階級',LVN[a.lv||1]],['品質',TIERS[a.tier].l+(a.tm&&a.tm!==TIERS[a.tier].m?'（×'+Math.round(a.tm*100)/100+'）':'')],['職業',TN[a.t]],['站位',u.pos==='f'?'前排':'後排'],['攻擊',String(Math.round(u.atk*10)/10)],['生命',Math.max(0,Math.ceil(u.hp))+' / '+u.mh]])}
export {M, unitBody};
