// 妖怪資料：屬性、關卡主題、BOSS 輪替
import {LVS, LV_} from './levels.js';

const EN={殭:{n:'殭屍',f:'跳著衝、血厚',tp:'殭屍一跳一跳衝很快，前排放坦克擋住',hp:2,atk:1.2,spd:60,col:'#3a4a6a',hop:1},蛇:{n:'蛇妖',f:'攻擊會中毒',tp:'蛇妖會讓兵將中毒，帶輔助補血，或在遠處先解決',hp:1.1,atk:.8,spd:38,col:'#4a8a3a',psn:1},虎:{n:'虎姑婆',f:'會撲向後排',tp:'虎姑婆會撲向後排，帶輔助幫後排補血',hp:16,atk:2.4,spd:26,col:'#e08a2a',boss:1,o:{rears:1,stripes:1,bun:1}},魔:{n:'魔神仔',f:'會迷惑兵將',tp:'魔神仔會迷惑兵將讓他們停手，帶輔助撐住、速戰速決',hp:16,atk:2,spd:24,col:'#2a3a2a',boss:1,o:{leaf:1}},年:{n:'年獸',f:'怒吼嚇呆前排，怕鞭炮',tp:'年獸會怒吼嚇呆前排，但很怕鞭炮，鞭炮打牠傷害 ×3',hp:24,atk:3,spd:16,col:'#c8302a',boss:1,o:{horns:1,mane:1}},妖:{n:'小妖',f:'數量多、很脆',tp:'小妖數量多但很脆，用法師的範圍攻擊一次清掉',hp:1,atk:1,spd:42,col:'#3f6b5c'},狐:{n:'狐精',f:'跑得很快',tp:'狐精跑得快，靠射程遠的射手提早攔下',hp:.7,atk:.9,spd:78,col:'#c8742a',o:{ears:1}},水:{n:'水鬼',f:'血厚、走得慢',tp:'水鬼血厚走得慢，交給戰士近身輸出',hp:2.8,atk:1.5,spd:24,col:'#2f5f8a'},飛:{n:'飛頭',f:'會飛，近戰打不到',tp:'飛頭會飛，近戰打不到，要靠射手或法師',hp:.8,atk:.8,spd:48,col:'#7a3fa0',fly:1,o:{wings:1}},魈:{n:'山魈頭目',f:'重擊整排前排',tp:'山魈頭目會重擊整排前排，前排要放耐打的坦克',hp:10,atk:2,spd:20,col:'#5b2a7a',boss:1,o:{horns:1}},王:{n:'千年妖王',f:'會召喚小妖',tp:'千年妖王會召喚小妖，用法師清小妖、集中火力打王',hp:14,atk:2.4,spd:17,col:'#2a1a3a',boss:1,o:{horns:1,crown:1}}};
// 每關固定 4 種小怪（主角那種最常出現）＋1 隻 BOSS；w0 是 1-1～1-3 用的基本版（只有小妖、狐精、水鬼、飛頭），蛇妖和殭屍從 1-4 起才出現
const THEMES=[{t:'小妖成群',w:{妖:.55,狐:.15,蛇:.15,殭:.15},w0:{妖:.55,狐:.15,水:.15,飛:.15}},
{t:'狐精夜襲',w:{狐:.45,妖:.25,飛:.15,蛇:.15},w0:{狐:.45,妖:.25,飛:.15,水:.15}},
{t:'水鬼上岸',w:{水:.45,妖:.25,殭:.15,蛇:.15},w0:{水:.45,妖:.25,狐:.15,飛:.15}},
{t:'殭屍出巡',w:{殭:.45,妖:.25,水:.15,狐:.15}},
{t:'飛頭來襲',w:{飛:.45,妖:.25,狐:.15,蛇:.15}},
{t:'蛇妖盤踞',w:{蛇:.45,妖:.25,飛:.15,殭:.15}},
{t:'百鬼夜行',w:{狐:.25,水:.25,飛:.25,殭:.25}}];
// 每關一隻 BOSS：第 5 波先出弱化版，第 10 波出完整版；每章第 10 關固定年獸
const BOSSES=['魈','虎','王','魔'],bossOf=k=>{const L=LV_[k]||LVS[0];return L.i===10?'年':BOSSES[(L.i-1+L.c)%BOSSES.length]};
// 推薦職業依這關實際出現的怪物算：每種怪有剋它的職業，依出現比例加分（BOSS 算 0.35），取前 3 名
const CTR={妖:['法'],狐:['射'],水:['戰'],飛:['射','法'],殭:['坦'],蛇:['輔'],魈:['坦'],虎:['輔'],王:['法'],魔:['輔'],年:['戰']};
const recOf=(w,b)=>{const sc={};const add=(k,v)=>CTR[k].forEach(r=>sc[r]=(sc[r]||0)+v/CTR[k].length);Object.keys(w).forEach(k=>add(k,w[k]));add(b,.35);return Object.keys(sc).sort((a,b)=>sc[b]-sc[a]).slice(0,3)};
const themeOf=k=>{const L=LV_[k]||LVS[0],t0=THEMES[(L.i-1+L.c*3)%THEMES.length],th=L.c===0&&L.i<=3&&t0.w0?{...t0,w:t0.w0}:t0;return {...th,rec:recOf(th.w,bossOf(k))}};
const foesOf=k=>{const w=themeOf(k).w;return Object.keys(w).sort((a,b)=>w[b]-w[a])};
// 打法提示：這關每隻小怪和 BOSS 各一句
// 章節版本：第二章（夜市）的妖怪戴上夜市小吃配件，名稱也跟著換
const CHN=[{},{妖:'臭豆腐小妖',狐:'香腸狐精',水:'珍奶水鬼',飛:'雞排飛頭',殭:'蚵仔煎殭屍',蛇:'糖葫蘆蛇妖',虎:'雞排虎姑婆',魈:'派對山魈',王:'棉花糖妖王',魔:'氣球魔神仔',年:'面具年獸'},
 {妖:'機車小妖',狐:'飆車狐精',水:'洗車水鬼',飛:'空拍飛頭',殭:'收費殭屍',蛇:'三角錐蛇妖',虎:'貨車虎姑婆',魈:'舉車山魈',王:'跑車妖王',魔:'拖吊魔神仔',年:'塞車年獸'}];
// 停車場（第三章）騎車的小怪：跑比較快，第一次被打中會摔車變慢（RIDE 是速度倍率）
const RIDE={2:{妖:1.6,狐:1.5}},rideOf=(x,ch)=>(RIDE[ch]||{})[x]||0;
const enFeat=(x,ch)=>rideOf(x,ch)?'騎車很快，打中就摔車':EN[x].f;
const chOf=k=>(LV_[k]||LVS[0]).c,enName=(x,ch)=>(CHN[ch]||{})[x]||EN[x].n;
const tipsOf=k=>[...foesOf(k),bossOf(k)].map(x=>EN[x].tp.replace(EN[x].n,enName(x,chOf(k)))+(rideOf(x,chOf(k))?'；騎機車衝很快，第一次被打中就會摔車變慢，射程遠的兵將最好用':''));

export {EN, THEMES, bossOf, foesOf, themeOf, tipsOf, chOf, enName, rideOf, enFeat};
