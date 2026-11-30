// 章節與關卡資料、廟埕等級獎勵
import {META} from '../core/state.js';

const CH=[{n:'廟口',ic:'🏮',m:1},{n:'夜市',ic:'🌃',m:1.6},{n:'停車場',ic:'🅿️',m:2.6},{n:'便利商店',ic:'🏪',m:4.2},{n:'普渡',ic:'👻',m:6.8}],LPC=10,LVS=[];CH.forEach((c,ci)=>{for(let i=1;i<=LPC;i++)LVS.push({k:(ci+1)+'-'+i,c:ci,i,m:+(c.m*(1+.06*(i-1))).toFixed(2)})});
const LV_=Object.fromEntries(LVS.map(L=>[L.k,L])),lvRec=k=>(META.lv||{})[k]||null,lvClr=k=>!!(lvRec(k)&&lvRec(k).w),lvOpen=k=>{const i=LVS.findIndex(L=>L.k===k);return i===0||(i>0&&lvClr(LVS[i-1].k))},
nextLv=()=>{for(const L of LVS)if(lvOpen(L.k)&&!lvClr(L.k))return L.k;return LVS[LVS.length-1].k},lvXp=L=>Math.round(100*L.m),lvName=k=>k+' '+CH[LV_[k].c].n;
const PERKS={2:'開局香油錢 +10',3:'每局結束香火 +10%',4:'開局附送 1 張免陰筊',5:'解鎖主神「三太子」、兵將籤「虎爺」'};
const perkTxt=l=>'廟的血量 +10%'+(PERKS[l]?'，'+PERKS[l]:'');

export {CH, LVS, LV_, lvRec, lvClr, lvOpen, nextLv, lvXp, lvName, perkTxt};
