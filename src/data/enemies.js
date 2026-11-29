// 妖怪資料：屬性、關卡主題、BOSS 輪替
import {LVS, LV_} from './levels.js';

const EN={殭:{n:'殭屍',hp:2,atk:1.2,spd:60,col:'#3a4a6a',hop:1},蛇:{n:'蛇妖',hp:1.1,atk:.8,spd:38,col:'#4a8a3a',psn:1},虎:{n:'虎姑婆',hp:16,atk:2.4,spd:26,col:'#e08a2a',boss:1,o:{rears:1,stripes:1,bun:1}},魔:{n:'魔神仔',hp:16,atk:2,spd:24,col:'#2a3a2a',boss:1,o:{leaf:1}},年:{n:'年獸',hp:24,atk:3,spd:16,col:'#c8302a',boss:1,o:{horns:1,mane:1}},妖:{n:'小妖',hp:1,atk:1,spd:42,col:'#3f6b5c'},狐:{n:'狐精',hp:.7,atk:.9,spd:78,col:'#c8742a',o:{ears:1}},水:{n:'水鬼',hp:2.8,atk:1.5,spd:24,col:'#2f5f8a'},飛:{n:'飛頭',hp:.8,atk:.8,spd:48,col:'#7a3fa0',fly:1,o:{wings:1}},魈:{n:'山魈頭目',hp:10,atk:2,spd:20,col:'#5b2a7a',boss:1,o:{horns:1}},王:{n:'千年妖王',hp:14,atk:2.4,spd:17,col:'#2a1a3a',boss:1,o:{horns:1,crown:1}}};
const THEMES=[{t:'小妖成群',w:{妖:1},tip:'小妖數量多但很脆，法師的範圍攻擊最有效',rec:['法']},
{t:'狐精夜襲',w:{妖:.45,狐:.55},tip:'狐精跑得快，要靠射程遠的射手提早攔截，前排多放擋怪的',rec:['射','坦']},
{t:'水鬼上岸',w:{妖:.4,水:.6},tip:'水鬼血厚走得慢，戰士近戰輸出，再用坦克拖住',rec:['戰','坦']},
{t:'殭屍出巡',w:{妖:.4,殭:.6},tip:'殭屍血厚、一跳一跳衝很快，用坦克擋住，法師集中火力',rec:['坦','法']},
{t:'飛頭來襲',w:{妖:.45,飛:.55},tip:'飛頭會飛，近戰打不到，一定要帶射手或法師',rec:['射','法']},
{t:'蛇妖盤踞',w:{妖:.45,蛇:.55},tip:'蛇妖的攻擊會讓兵將中毒，帶廟公補血，或用射手在遠處解決',rec:['輔','射']},
{t:'百鬼夜行',w:{妖:.24,狐:.16,水:.16,飛:.16,殭:.14,蛇:.14},tip:'各種妖怪都有，前排、遠程、範圍都要顧到',rec:['坦','射','法']}];
const FINALS=[['虎','王','魔'],['魔','虎','王']],bossOf=k=>{const L=LV_[k]||LVS[0];return L.i===10?'年':(FINALS[L.c]||FINALS[0])[(L.i-1)%3]},midOf=k=>{const L=LV_[k]||LVS[0],f=bossOf(k),ms=['魈','王','虎','魔'].filter(x=>x!==f);return ms[(Math.floor((L.i-1)/3)+L.c)%ms.length]};

export {EN, THEMES, bossOf, midOf};
