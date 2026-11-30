// 局外進度：收集、組籤筒、升星／升階條件
import {META, S, TL, gst} from '../core/state.js';
import {ccost, CCOST, CNEED, DSZ, POOL, POOL_N} from '../data/cards.js';
import {GCOST, GODS, NEED} from '../data/gods.js';
import {LTH} from './run.js';

const glk=g=>TL()<(g.req||0);
const cst=n=>(META.cards[n]||{}).lv||1,owned=()=>POOL.filter(p=>META.cards[p.n]).map(p=>p.n);
function validDeck(){const own=owned(),d=[...new Set((META.deck||[]).filter(n=>own.includes(n)))];for(const n of own){if(d.length>=DSZ)break;if(!d.includes(n))d.push(n)}return d.slice(0,DSZ)}
function autoDeck(){const own=owned().sort(()=>Math.random()-.5).sort((a,b)=>cst(b)-cst(a)),d=[],take=(f,n)=>{for(const k of own){if(n<=0||d.length>=DSZ)break;if(!d.includes(k)&&f(POOL_N[k])){d.push(k);n--}}};
LTH(S.lvl).rec.forEach(r=>take(q=>q.t===r,1));take(q=>q.t==='坦',1);take(q=>q.t==='戰',2);take(q=>q.t==='射',2);take(q=>q.t==='法',1);take(q=>q.t==='輔',1);take(()=>true,DSZ);return d}
const canUp=n=>{const c=META.cards[n];return !!(c&&CNEED[c.lv]&&c.sh>=CNEED[c.lv]&&META.gold>=ccost(n,c.lv))};
const gOwn=g=>!!META.gods[g.n],gAv=g=>gOwn(g)&&!glk(g),PITY=40,GODP=.025;
const godUp=()=>GODS.some(g=>{if(!gAv(g))return false;const s=gst(g.n);return NEED[s]&&(META.sh[g.n]||0)>=NEED[s]&&META.gold>=GCOST[s]});

export {glk, cst, owned, validDeck, autoDeck, canUp, gOwn, gAv, PITY, GODP, godUp};
