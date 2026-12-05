// 兵將籤資料：籤池、職業、稀有度、升星需求
import {BAL} from '../core/flags.js';
const POOL=[
{n:'天兵',r:'上上',t:'戰',a:10,h:19,rg:110,ss:'pierce'},{n:'雷公',r:'上上',t:'法',a:9,h:4,rg:360,ss:'thunder'},{n:'金甲神將',r:'上上',t:'坦',a:4,h:38,tt:1,ss:'bell'},{n:'招財童子',r:'上上',t:'輔',a:2,h:4,g:20,ss:'fortune'},{n:'千里眼',r:'上',t:'射',a:9,h:5,rg:560,ss:'crit'},{n:'后羿',r:'上上',t:'射',a:10,h:5,rg:480,ss:'sun'},
{n:'小鬼兵',r:'中',t:'戰',a:4,h:8},{n:'鄉勇',r:'中',t:'戰',a:4,h:9},{n:'八家將',r:'上',t:'戰',a:6.7,h:12.3,rg:100,ss:'exorc'},{n:'順風耳',r:'上',t:'射',a:5.6,h:4.5,rg:400,ss:'pair'},{n:'八卦鏡',r:'中',t:'法',a:5,h:3,rg:340,mg:{n:3,m:'beam'}},{n:'風獅爺',r:'上',t:'坦',a:2.2,h:24.6,tt:1,ss:'wind'},{n:'石獅',r:'中',t:'戰',a:5,h:10},{n:'弓兵',r:'中',t:'射',a:4,h:4,rg:400},{n:'符咒',r:'中',t:'法',a:4,h:2,rg:320,mg:{n:3,m:'blast'}},{n:'鞭炮',r:'中',t:'法',a:6,h:1,rg:260,mg:{n:4,m:'blast',r:140}},
{n:'石敢當',r:'中',t:'坦',a:1,h:18},{n:'門神',r:'上',t:'坦',a:2.2,h:22.4,ss:'gate'},{n:'竹籬',r:'中',t:'坦',a:0,h:16},
{n:'香爐',r:'中',t:'輔',a:0,h:3,g:4},{n:'廟公',r:'中',t:'輔',a:1,h:5,g:2,sp:'heal'},{n:'燈籠',r:'中',t:'輔',a:1,h:2,sp:'atk10'},{n:'平安符',r:'中',t:'輔',a:0,h:3,sp:'hp15'},
{n:'破釜沉舟',r:'下下',t:'戰',a:16,h:8,ss:'berserk'},{n:'瘋道士',r:'下',t:'法',a:9,h:3,rg:300,ss:'talis'},{n:'枯井',r:'下',t:'坦',a:0,h:40,ss:'well'},
{n:'借運',r:'下下',t:'輔',a:0,h:1,sp:'grudge',ss:'luck'},{n:'黑貓',r:'下下',t:'射',a:3,h:3,sp:'laugh',rg:380,ss:'curse'},
{n:'虎爺',r:'上',t:'戰',a:6.7,h:15.7,req:5,rg:100,ss:'claw'}];
const POOL_N=Object.fromEntries(POOL.map(p=>[p.n,p])),STARTER=['小鬼兵','鄉勇','竹籬','石敢當','弓兵','符咒','香爐','廟公'],CSM={1:1,2:1.2,3:1.45,4:1.75,5:2.1},CNEED={1:5,2:10,3:20,4:40},CCOST={1:300,2:800,3:1500,4:3000};
// 品質倍率（q）與合成階級倍率（lv）：v2 讓一隻二階比兩隻一階弱一點，合成的好處是省格子
const BALS={v1:{q:{weak:.5,norm:1,mut:1.5,gold:1.6,god:2.5},lv:{1:1,2:2.2,3:5}},v2:{q:{weak:.75,norm:1,mut:1.2,gold:1.3,god:1.6},lv:{1:1,2:1.7,3:3}}},BV=BALS[BAL];
const TIERS={weak:{l:'弱化',m:BV.q.weak},norm:{l:'普通',m:BV.q.norm},mut:{l:'變異強化',m:BV.q.mut},gold:{l:'金籤',m:BV.q.gold},god:{l:'神籤',m:BV.q.god}};
const LV=BV.lv,LVN={1:'一階',2:'二階',3:'三階'};
const SP={heal:'每 3 秒治療最虛弱的兵將（不補神明）',atk10:'全陣容攻擊 +10%',hp15:'全陣容血量 +15%',rand:'每場攻擊隨機 0–18',grudge:'拿到時怨氣 +1',laugh:'笑筊機率提高'};
const DSZ=4;
const IC={千里眼:'👁️',后羿:'🏹',順風耳:'👂',鄉勇:'🧑‍🌾',八家將:'🎭',風獅爺:'🌬️',八卦鏡:'☯️',弓兵:'🎯',天兵:'⚔️',雷公:'⚡',金甲神將:'🛡️',招財童子:'💰',小鬼兵:'👺',符咒:'📜',石獅:'🦁',鞭炮:'🧨',石敢當:'🪨',門神:'🚪',竹籬:'🎋',香爐:'🏺',廟公:'👴',燈籠:'🏮',平安符:'🧧',破釜沉舟:'🔥',瘋道士:'🌀',枯井:'🕳️',借運:'🎲',黑貓:'🐈‍⬛',三太子:'🔱',虎爺:'🐯'};
const ico=n=>IC[n]||'✦',TN={戰:'戰士',坦:'坦克',射:'射手',法:'法師',輔:'輔助'};
const TC={戰:'#d8452f',坦:'#3f78c4',射:'#2f9a5b',法:'#8a55c9',輔:'#d9a21b'};
const rgOf=p=>p.rg||ROLE[p.t].rng,mgOf=p=>p.mg||(p.t==='法'?{n:3,m:'blast'}:null),RL=r=>r<150?'近':r<=350?'中':r<=450?'遠':'超遠',MGT={blast:'爆炸',chain:'連鎖',beam:'貫穿'};
const aDesc=p=>p.ss==='talis'?'隨機符咒':p.ss==='thunder'?'落雷・小範圍':p.ss==='pierce'?'貫穿・最多 '+SSV.pierce.n[(p.lv||1)-1]+' 隻':p.ss==='claw'?'橫掃・最多 '+SSV.claw.n[(p.lv||1)-1]+' 隻':p.sp==='heal'?'治療隊友':mgOf(p)?'最多 '+(mgOf(p).n||'1–5')+' 隻・'+MGT[mgOf(p).m]:'單體';
const ROLE={戰:{n:'戰士',pos:'f',mel:1,cd:1,blk:2,rng:90},坦:{n:'坦克',pos:'f',mel:1,cd:1.3,blk:3,rng:80},射:{n:'射手',pos:'b',cd:1.1,rng:430,proj:'arrow',blk:1},法:{n:'法師',pos:'b',cd:1.8,rng:330,proj:'orb',aoe:75,blk:1},輔:{n:'輔助',pos:'b',cd:1.5,rng:260,proj:'arrow',blk:1}};

// 數值放大 10 倍（攻擊、血量），讓傷害數字比較可觀；妖怪、廟、補血也一起乘 SCALE
const SCALE=10;POOL.forEach(p=>{p.a*=SCALE;p.h*=SCALE});
// 上上籤專屬能力：每種能力的數值依階級（一階／二階／三階）變強，battle.js 讀 SSV、詳情顯示 SS
const SSV={thunder:{r:[90,120,120],bolts:[3,3,5],bm:.4},pierce:{n:[3,3,4],kb:[60,60,90]},bell:{dr:[.3,.3,.4],sh:[.4,.4,.6]},fortune:{p:[.15,.2,.25],cd:8,n:[1,2,3],c:3},exorc:{b:[.5,.6,.75],p:[.2,.25,.3],st:.5},wind:{cd:[6,5.5,5],r:280,fr:420,kb:70,slow:2,gr:3},crit:{p:[.25,.3,.35],m:2.5},pair:{hp:.5,b:.5},claw:{n:[3,4,5],r:110,sp:[.6,.7,.8]},sun:{every:3,n:[3,6,9],m:.4},berserk:{m:[2,2.5,3],burn:.04,heal:.1},luck:{p:[.1,.15,.2],c:[5,4,3]},curse:{v:[.2,.25,.3],t:4,jn:2,jr:170},well:{g:[10,20,30],dr:.2},gate:{dr:[0,.15,.3],doors:[1,2,2]},talis:{fail:[.15,.1,.05],dur:[1,1.3,1.6],w:{fire:.35,ice:.25,stun:.15,bolt:.10}}};
const pc=x=>Math.round(x*100)+'%';
const SS={thunder:{n:'天雷',d:l=>'攻擊改成從天而降的落雷，打中目標周圍一圈的所有妖怪；每第 3 次攻擊再隨機連劈 '+SSV.thunder.bolts[l-1]+' 道雷，每道 '+pc(SSV.thunder.bm)+' 傷害'},
 pierce:{n:'長槍貫穿',d:l=>'每次攻擊刺穿一直線，最多打到 '+SSV.pierce.n[l-1]+' 隻，並把妖怪往後推'},
 bell:{n:'金鐘罩',d:l=>'受到的傷害減少 '+pc(SSV.bell.dr[l-1])+'；每波第一次血量低於一半時，張開金色護罩吸收傷害'},
 fortune:{n:'招財進寶',d:l=>'有錢能使鬼推磨：每 '+SSV.fortune.cd+' 秒花 '+SSV.fortune.c+' 香油錢，把最靠近廟的 '+SSV.fortune.n[l-1]+' 隻小怪買走（優先買精英，BOSS 買不走；買走的怪不給金幣）；小怪被打倒時，有 '+pc(SSV.fortune.p[l-1])+' 機率掉落 1 香油錢'},
 exorc:{n:'押煞',d:l=>'八家將驅邪押煞：打精英怪和 BOSS 傷害 +'+pc(SSV.exorc.b[l-1])+'；每次攻擊有 '+pc(SSV.exorc.p[l-1])+' 機率把妖怪定住 '+SSV.exorc.st+' 秒'},
 wind:{n:'鎮風',d:l=>'每 '+SSV.wind.cd[l-1]+' 秒吹一陣強風：前方地面妖怪被往後推、減速 '+SSV.wind.slow+' 秒；會飛的妖怪被吹落地 '+SSV.wind.gr+' 秒，這段時間近戰也打得到、前排也擋得住'},
 claw:{n:'虎爪橫掃',d:l=>'每次攻擊用虎爪橫掃前方，抓到目標和周圍最多 '+SSV.claw.n[l-1]+' 隻地面妖怪；目標 100% 傷害，其他 '+pc(SSV.claw.sp[l-1])},
 pair:{n:'順風千里',fix:1,d:()=>'場上同時有千里眼時，攻擊範圍和千里眼一樣遠（超遠），而且打血量低於 '+pc(SSV.pair.hp)+' 的妖怪傷害 +'+pc(SSV.pair.b)},
 berserk:{n:'背水一戰',d:l=>'妖怪靠近後開始燃燒自己，每秒扣 '+pc(SSV.berserk.burn)+' 血；血越少攻擊越高，快見底時最高 ×'+SSV.berserk.m[l-1]+'；每打倒一隻妖怪回復 '+pc(SSV.berserk.heal)+' 血，殺得夠快就能一直維持殘血爆發，殺不到就會把自己燒完'},
 luck:{n:'借來的好運',d:l=>'每次擲筊，只要有香油錢就自動花 '+SSV.luck.c[l-1]+'，換這一擲聖筊機率 +'+pc(SSV.luck.p[l-1])},
 curse:{n:'厄運纏身',d:l=>'被黑貓打中的妖怪會被詛咒 '+SSV.curse.t+' 秒，期間受到的所有傷害 +'+pc(SSV.curse.v[l-1])+'；厄運會傳染：被詛咒的妖怪死掉時，詛咒跳到附近 '+SSV.curse.jn+' 隻妖怪身上，可以一直連鎖下去'},
 well:{n:'枯井見底',d:l=>'戰鬥中香油錢少於 '+SSV.well.g[l-1]+' 時，自動嘲諷附近的妖怪，受到的傷害 -'+pc(SSV.well.dr)+'；錢多了就自動關掉'},
 talis:{n:'亂畫符',d:l=>'每次攻擊隨機丟一種符：火符（範圍爆炸）、冰符（減速）、定身符（定住）、雷符（3 倍傷害）；有 '+pc(SSV.talis.fail[l-1])+' 機率畫壞炸到自己'},
 gate:{n:'門神鎮守',d:l=>'門神這一排擋怪沒有上限，連會飛的妖怪、BOSS 也過不去，全部被擋下來打門神'+(SSV.gate.dr[l-1]?'；受到的傷害 -'+pc(SSV.gate.dr[l-1]):'')+'；BOSS 的衝撞或撲擊撞上門會被擋下，門破了之後那隻 BOSS 就不能再衝撞；門可以擋 '+SSV.gate.doors[l-1]+' 隻 BOSS，每波會修好'},
 sun:{n:'射日',d:l=>'每攻擊 '+SSV.sun.every+' 下，以后羿為中心朝前方扇形射出 '+SSV.sun.n[l-1]+' 支金箭，一路飛到底，沿路穿透所有妖怪（會飛的也打得到），每支 '+pc(SSV.sun.m)+' 傷害'},
 crit:{n:'洞察弱點',d:l=>'優先瞄準 BOSS；每次攻擊有 '+pc(SSV.crit.p[l-1])+' 機率暴擊，造成 2.5 倍傷害'}};
// 籤等：五種，由好到壞；RATE 是求籤時抽到各籤等的機率，RCM 是升星金幣倍率（好籤升級比較貴）
// 求籤價格：單抽 100 香火、十抽 880 香火（88 折）
const DRAW1=100,DRAW10=880;
const RAR=['上上','上','中','下','下下'],RATE={上上:.06,上:.14,中:.52,下:.18,下下:.10},RCM={上上:2,上:1.5,中:1,下:1,下下:1.5},MAXST=5;
const ccost=(n,lv)=>Math.round(CCOST[lv]*(RCM[POOL_N[n].r]||1));
export {SS, SSV, DRAW1, DRAW10, RAR, RATE, RCM, MAXST, ccost, SCALE, POOL, POOL_N, STARTER, CSM, CNEED, CCOST, TIERS, LV, LVN, SP, DSZ, ico, TN, TC, rgOf, mgOf, RL, aDesc, ROLE};
