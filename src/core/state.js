// 存檔（localStorage）與全域狀態：META 是永久進度，S 是目前畫面／這一局的狀態
import {STARTER, POOL} from '../data/cards.js';
import {TEST} from './flags.js';
import {GODS} from '../data/gods.js';
import {render} from '../ui/render.js';

let META=null;try{META=JSON.parse(localStorage.getItem('jiao-meta'))}catch(e){}
if(!META||typeof META!=='object'||!META.sh)META={v:2,inc:500,incx:1,sh:{},st:{}};
function norm(){const n=x=>Number.isFinite(+x)?+x:0;META.v=2;META.sh=META.sh||{};META.st=META.st||{};META.inc=n(META.inc);if(!META.incx){META.inc*=10;META.incx=1}/* 求籤改成 100 香火一抽時，舊存檔的香火一次性 ×10，手上的抽數不變 */if(META.gold===undefined)META.gold=200;META.gold=n(META.gold);META.tl=Math.max(1,n(META.tl));META.xp=n(META.xp);META.hist=Array.isArray(META.hist)?META.hist:[];META.best=n(META.best);META.bestDmg=n(META.bestDmg);if(!META.cards||typeof META.cards!=='object')META.cards={};STARTER.forEach(k=>{if(!META.cards[k])META.cards[k]={lv:1,sh:0}});META.deck=Array.isArray(META.deck)?META.deck:[];META.lv=META.lv&&typeof META.lv==='object'?META.lv:{};if(!META.gods||typeof META.gods!=='object'){META.gods={'土地公':1};GODS.forEach(g=>{if((META.st[g.n]||1)>1||(META.sh[g.n]||0)>0)META.gods[g.n]=1})}META.pity=n(META.pity);if(TEST){POOL.forEach(p=>{if(!META.cards[p.n])META.cards[p.n]={lv:1,sh:0}});GODS.forEach(g=>{META.gods[g.n]=1})}}
norm();
let CDOC=null,cloud='local',wq=Promise.resolve(),wt=null;
function save(){META.at=Date.now();try{localStorage.setItem('jiao-meta',JSON.stringify(META))}catch(e){}if(CDOC){clearTimeout(wt);wt=setTimeout(push,600)}}
function push(){const body=JSON.parse(JSON.stringify(META));wq=wq.then(()=>CDOC.set(body)).then(()=>{cloud='ok';rs()},()=>{cloud='fail';rs()})}
function rs(){if(S&&['home','end','shrine','records'].includes(S.phase))render()}
const TL=()=>META.tl||1,XPN=l=>100+50*(l-1),MAXTL=10;
const gst=n=>META.st[n]||1;
const G=()=>GODS.find(g=>g.n===S.god);
const gs=()=>S.god?gst(S.god):1;
let S,LPH=null;
let LITE=false;try{LITE=localStorage.getItem('jiao-lite')==='1'}catch(e){}

export const setS=v=>(S=v);
export const setLPH=v=>(LPH=v);
export const setCDOC=v=>(CDOC=v);
export const setLITE=v=>(LITE=v);
export const setMETA=v=>(META=v);
export const setcloud=v=>(cloud=v);
export {META, norm, CDOC, cloud, save, push, rs, TL, XPN, MAXTL, gst, G, gs, S, LPH, LITE};
