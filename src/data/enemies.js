// 妖怪資料：屬性、關卡主題、BOSS 輪替
import {LVS, LV_} from './levels.js';

const EN={殭:{n:'殭屍',f:'跳著衝、血厚',hp:2,atk:1.2,spd:60,col:'#3a4a6a',hop:1},蛇:{n:'蛇妖',f:'攻擊會中毒',hp:1.1,atk:.8,spd:38,col:'#4a8a3a',psn:1},虎:{n:'虎姑婆',f:'會撲向後排',hp:16,atk:2.4,spd:26,col:'#e08a2a',boss:1,o:{rears:1,stripes:1,bun:1}},魔:{n:'魔神仔',f:'會迷惑兵將',hp:16,atk:2,spd:24,col:'#2a3a2a',boss:1,o:{leaf:1}},年:{n:'年獸',f:'怒吼嚇呆前排，怕鞭炮',hp:24,atk:3,spd:16,col:'#c8302a',boss:1,o:{horns:1,mane:1}},妖:{n:'小妖',f:'數量多、很脆',hp:1,atk:1,spd:42,col:'#3f6b5c'},狐:{n:'狐精',f:'跑得很快',hp:.7,atk:.9,spd:78,col:'#c8742a',o:{ears:1}},水:{n:'水鬼',f:'血厚、走得慢',hp:2.8,atk:1.5,spd:24,col:'#2f5f8a'},飛:{n:'飛頭',f:'會飛，近戰打不到',hp:.8,atk:.8,spd:48,col:'#7a3fa0',fly:1,o:{wings:1}},魈:{n:'山魈頭目',f:'重擊整排前排',hp:10,atk:2,spd:20,col:'#5b2a7a',boss:1,o:{horns:1}},王:{n:'千年妖王',f:'會召喚小妖',hp:14,atk:2.4,spd:17,col:'#2a1a3a',boss:1,o:{horns:1,crown:1}}};
// 每關固定 4 種小怪（主角那種最常出現）＋1 隻 BOSS；w0 是 1-1～1-3 用的基本版（只有小妖、狐精、水鬼、飛頭），蛇妖和殭屍從 1-4 起才出現
const THEMES=[{t:'小妖成群',w:{妖:.55,狐:.15,蛇:.15,殭:.15},w0:{妖:.55,狐:.15,水:.15,飛:.15},tip:'小妖數量多但很脆，法師的範圍攻擊最有效',rec:['法']},
{t:'狐精夜襲',w:{狐:.45,妖:.25,飛:.15,蛇:.15},w0:{狐:.45,妖:.25,飛:.15,水:.15},tip:'狐精跑得快，要靠射程遠的射手提早攔截，前排多放擋怪的',rec:['射','坦']},
{t:'水鬼上岸',w:{水:.45,妖:.25,殭:.15,蛇:.15},w0:{水:.45,妖:.25,狐:.15,飛:.15},tip:'水鬼血厚走得慢，戰士近戰輸出，再用坦克拖住',rec:['戰','坦']},
{t:'殭屍出巡',w:{殭:.45,妖:.25,水:.15,狐:.15},tip:'殭屍血厚、一跳一跳衝很快，用坦克擋住，法師集中火力',rec:['坦','法']},
{t:'飛頭來襲',w:{飛:.45,妖:.25,狐:.15,蛇:.15},tip:'飛頭會飛，近戰打不到，一定要帶射手或法師',rec:['射','法']},
{t:'蛇妖盤踞',w:{蛇:.45,妖:.25,飛:.15,殭:.15},tip:'蛇妖的攻擊會讓兵將中毒，帶廟公補血，或用射手在遠處解決',rec:['輔','射']},
{t:'百鬼夜行',w:{狐:.25,水:.25,飛:.25,殭:.25},tip:'各種妖怪都有，前排、遠程、範圍都要顧到',rec:['坦','射','法']}];
// 每關一隻 BOSS：第 5 波先出弱化版，第 10 波出完整版；每章第 10 關固定年獸
const BOSSES=['魈','虎','王','魔'],bossOf=k=>{const L=LV_[k]||LVS[0];return L.i===10?'年':BOSSES[(L.i-1+L.c)%BOSSES.length]};
// 推薦職業依這關實際出現的怪物算：每種怪有剋它的職業，依出現比例加分（BOSS 算 0.35），取前 3 名
const CTR={妖:['法'],狐:['射'],水:['戰'],飛:['射','法'],殭:['坦'],蛇:['輔'],魈:['坦'],虎:['輔'],王:['法'],魔:['輔'],年:['戰']};
const recOf=(w,b)=>{const sc={};const add=(k,v)=>CTR[k].forEach(r=>sc[r]=(sc[r]||0)+v/CTR[k].length);Object.keys(w).forEach(k=>add(k,w[k]));add(b,.35);return Object.keys(sc).sort((a,b)=>sc[b]-sc[a]).slice(0,3)};
const themeOf=k=>{const L=LV_[k]||LVS[0],t0=THEMES[(L.i-1+L.c*3)%THEMES.length],th=L.c===0&&L.i<=3&&t0.w0?{...t0,w:t0.w0}:t0;return {...th,rec:recOf(th.w,bossOf(k))}};
const foesOf=k=>{const w=themeOf(k).w;return Object.keys(w).sort((a,b)=>w[b]-w[a])};

export {EN, THEMES, bossOf, foesOf, themeOf};
