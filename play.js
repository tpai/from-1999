/* 「開始大逃亡」與牆上的錦旗。
   錦旗書法字形取自 LXGW WenKai TC（霞鶩文楷 TC），SIL Open Font License 1.1。 */
(()=>{
'use strict';
if(!window.__G)return;
const{sfx,sfxStop,WI,R,ico,S,esc,tick,clack,tone,nz,viaSpk,calInfo,zoom,tbu,clk,scrZ,$,T2,sm,prop,grp,BACKD,scene,cam,rc,setNdc,scrPos,V,PI,cv,CAL,MODALS,setM,curN}=window.__G||{};
/* ---------- 五關（pspec6 §4）：關卡編號是唯一難度索引；30/60/120 只作為錦旗收藏鍵 ---------- */
const LEVELS=[30,45,60,75,90],LAST_STAGE=LEVELS.length,BEFORE=LEVELS.map((_,i)=>LEVELS.slice(0,i).reduce((a,b)=>a+b,0));
const AWARD_BY_STAGE={3:30,4:60,5:120},AWARD_KEYS=[30,60,120];
// cap：同場類別上限；str：連續上限（未列＝無限制）；min5：前五秒最低生成間隔；rgap：兩個 rogue 最小到達時間差；rprio：[教學結束秒, 距上次 rogue 秒]
const DIFF={1:{i0:1.42,i1:.78,max:3,cap:{window:3,exe:0,rogue:0},sz:[.60,.32,.08],aim:{window:.25,exe:0,rogue:0},min5:1.35,str:{}},
 2:{i0:1.20,i1:.68,max:4,cap:{window:3,exe:2,rogue:0},sz:[.48,.40,.12],aim:{window:.35,exe:.35,rogue:0},min5:1.20,str:{window:3,exe:2}},
 3:{i0:.96,i1:.56,max:5,cap:{window:2,exe:4,rogue:2},sz:[.50,.38,.12],aim:{window:.35,exe:.40,rogue:.28},min5:1.05,str:{window:2,exe:3,rogue:2},rgap:.65,rprio:[18,7]},
 4:{i0:.84,i1:.45,max:6,cap:{window:2,exe:4,rogue:3},sz:[.45,.40,.15],aim:{window:.35,exe:.45,rogue:.34},min5:.95,str:{window:2,exe:3,rogue:3},rgap:.48,rprio:[13,5]},
 5:{i0:.63,i1:.40,max:6,cap:{window:0,exe:0,rogue:6},sz:[1,0,0],aim:{window:0,exe:0,rogue:.42},min5:.90,str:{},rgap:.34}};
const SNAME={1:['天降視窗','Window Rain','WINDOW RAIN'],2:['點錯檔案','Wrong Click','WRONG CLICK'],3:['免費的最貴','The Price of Free','THE PRICE OF FREE'],4:['全面入侵','Full Invasion','FULL INVASION'],5:['強制安裝','Forced Install','FORCED INSTALL']};
const GRAV=360;
/* ---------- 收藏紀錄 ---------- */
const OLD_AK='1999-awards-v1',AK='1999-awards-v2',MIGRATE={60:30,120:60,180:120};
const MDAYS=[31,28,31,30,31,30,31,31,30,31,30,31],okDate=e=>!!e&&Number.isInteger(e.month)&&Number.isInteger(e.day)&&e.month>=1&&e.month<=12&&e.day>=1&&e.day<=MDAYS[e.month-1];
// g：原始 play 物件；map：舊鍵→新鍵（v2 為恆等）。lastDifficulty 僅相容保留，不影響開始關卡
function awNorm(g,map){const E={};if(g&&g.earned&&typeof g.earned==='object')for(const k in map){const e=g.earned[k];if(okDate(e))E[String(map[k])]={month:e.month|0,day:e.day|0}}
 const key=v=>{const n=typeof v==='number'?v:typeof v==='string'&&/^\d+$/.test(v)?Number(v):NaN;return Object.prototype.hasOwnProperty.call(map,n)?map[n]:undefined};
 const ks=Object.keys(E).map(Number);let sel=key(g&&g.selected);if(!E[sel])sel=ks.length?Math.max(...ks):null;
 const ld=key(g&&g.lastDifficulty);return{v:2,games:{play:{selected:sel,lastDifficulty:AWARD_KEYS.includes(ld)?ld:30,earned:E}}}}
let awMig=false;
const MINI={calc:[4,7,10],sol:[1,2,3,4]};
function awMini(a,games){for(const k in MINI){const g=games&&games[k],E={};for(const T of MINI[k]){const e=g&&g.earned&&g.earned[T];if(okDate(e))E[T]={month:e.month,day:e.day}}
 const ks=Object.keys(E).map(Number);a.games[k]={selected:ks.includes(g&&g.selected)?g.selected:ks.length?Math.max(...ks):null,earned:E}}return a}
function awGrant(k,v){const g=AW.games[k],C=calInfo();let top=null;for(const T of MINI[k])if(T<=v&&!g.earned[T]){g.earned[T]={month:C.month,day:C.day};top=T}
 if(top){g.selected=top;awSave();try{window.PEN&&PEN.refresh()}catch(_){}}return top}
function awLoad(){const rd=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(_){return null}};
 const v2=rd(AK);if(v2&&v2.v===2&&v2.games&&v2.games.play&&typeof v2.games.play==='object'){awMig=false;return awMini(awNorm(v2.games.play,{30:30,60:60,120:120}),v2.games)}
 const v1=rd(OLD_AK);if(v1&&v1.v===1&&v1.games&&v1.games.play&&typeof v1.games.play==='object'){awMig=true;return awMini(awNorm(v1.games.play,MIGRATE))}
 awMig=false;return awMini(awNorm(null,{}))}
let AW=awLoad(),awOK=true;
function awSave(){try{localStorage.setItem(AK,JSON.stringify(AW));awOK=true}catch(_){awOK=false}return awOK}
if(awMig)awSave();
const G=()=>AW.games.play;
/* ---------- 本工作階段的關卡檢查點（只存在記憶體） ---------- */
let retryStage=1;
const retryReset=()=>{retryStage=1};
/* ---------- 亂數（開發模式可固定種子） ---------- */
const mul32=seed=>{let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
let RNG=Math.random;
const rnd=(a,b)=>a+RNG()*(b-a);
/* ---------- 像素圖示（任意寬度） ---------- */
const px=(rows,pal)=>{let o='<g shape-rendering="crispEdges">';rows.forEach((r,y)=>{let x=0;const n=r.length;while(x<n){const c=r[x];if(c==='.'){x++;continue}let e=x;while(e<n&&r[e]===c)e++;o+=R(x,y,e-x,1,pal[c]);x=e}});return o+'</g>'};
WI.play=`<image href="${(window.NIGHT||{}).play||''}" width="16" height="16"/>`;
const EICO={err:px(['.....DDDDDD.....','...DDRRRRRRDD...','..DRRRRRRRRRRD..','.DRRRRRRRRRRRRD.','.DRRWWRRRRWWRRD.','DRRRWWWRRWWWRRRD','DRRRRWWWWWWRRRRD','DRRRRRWWWWRRRRRD','DRRRRRWWWWRRRRRD','DRRRRWWWWWWRRRRD','DRRRWWWRRWWWRRRD','.DRRWWRRRRWWRRD.','.DRRRRRRRRRRRRD.','..DRRRRRRRRRRD..','...DDRRRRRRDD...','.....DDDDDD.....'],{D:'#750000',R:'#D40000',W:'#FFFFFF'}),
 warn:px(['.......DD.......','......DYYD......','......DYYD......','.....DYYYYD.....','.....DYKKYD.....','....DYYKKYYD....','....DYYKKYYD....','...DYYYKKYYYD...','...DYYYKKYYYD...','..DYYYYKKYYYYD..','..DYYYYYYYYYYD..','.DYYYYYKKYYYYYD.','.DYYYYYKKYYYYYD.','DYYYYYYYYYYYYYYD','DDDDDDDDDDDDDDDD','................'],{D:'#805600',Y:'#FFDA00',K:'#191919'}),
 info:px(['.....DDDDDD.....','...DDBBBBBBDD...','..DBBBBBBBBBBD..','.DBBBBBWWBBBBBD.','.DBBBBBWWBBBBBD.','DBBBBBBBBBBBBBBD','DBBBBBWWWBBBBBBD','DBBBBBBWWBBBBBBD','DBBBBBBWWBBBBBBD','DBBBBBBWWBBBBBBD','DBBBBBBWWBBBBBBD','.DBBBBWWWWBBBBD.','.DBBBBBBBBBBBBD.','..DBBBBBBBBBBD..','...DDBBBBBBDD...','.....DDDDDD.....'],{D:'#001C67',B:'#003EBA',W:'#FFFFFF'})};
const esvg=k=>`<svg viewBox="0 0 16 16" class="pe-i">${EICO[k]}</svg>`;
/* ---------- 錯誤視窗文字池 ---------- */
const SZ={S:{w:148,h:82,th:20,ic:22,fs:12,bw:50,bh:19},M:{w:196,h:96,th:22,ic:26,fs:12,bw:58,bh:21},L:{w:244,h:110,th:22,ic:30,fs:13,bw:64,bh:22}};
const TT={錯誤:'Error',程式錯誤:'Program Error',系統錯誤:'System Error',嚴重錯誤:'Fatal Error'};
const POOL=[[1,'S','err','錯誤','找不到檔案。','File not found.'],[2,'S','err','錯誤','存取被拒。','Access denied.'],[3,'S','err','錯誤','讀取失敗。','Read error.'],[4,'S','err','錯誤','記憶體不足。','Out of memory.'],[5,'S','err','錯誤','磁碟已滿。','Disk full.'],[6,'S','err','錯誤','寫入失敗。','Write error.'],[7,'M','err','系統錯誤','發生不明的錯誤。','Unknown system error.'],[8,'M','err','程式錯誤','此程式沒有回應。','Program not responding.'],[9,'M','err','錯誤','找不到指定的路徑。','Path not found.'],[10,'M','err','系統錯誤','無法讀取磁片。','Cannot read floppy disk.'],[11,'M','err','系統錯誤','系統資源已耗盡。','System resources exhausted.'],[12,'M','err','程式錯誤','滑鼠驅動程式失效。','Mouse driver failure.'],[13,'L','err','嚴重錯誤','此程式執行了非法的操作，即將關閉。','Illegal operation. This program will close.'],[14,'L','err','程式錯誤','找不到執行此程式所需的檔案。','A required program file is missing.'],[15,'L','err','系統錯誤','發生一般保護錯誤。','General protection fault.'],[16,'L','err','嚴重錯誤','桌面管理程式已停止運作。','The desktop manager has stopped.'],[17,'L','err','系統錯誤','無法建立新的錯誤視窗。','Cannot create another error window.'],[18,'L','err','嚴重錯誤','找不到「開始」按鈕。','The Start button could not be found.']];
/* ---------- 一般執行檔（pspec6 §2）：白色摺角文件，等速斜線 ---------- */
const XPAL={K:'#202020',W:'#FFFFFF',S:'#C0C0C0',G:'#808080',R:'#CC2038',D:'#720018',Y:'#FFE66A',B:'#80502C',H:'#482818',T:'#DCA66A',P:'#7638A8',V:'#402060'};
const XROWS={virus:['................','..KKKKKKKKK.....','..KWWWWWWWKWK...','..KWWWWWWWKSSK..','..KWWWWWWWKKKK..','..KWWWDRDRWWWK..','..KWWDRRRRDWWK..','..KWDRYRRYRDWK..','..KWRRRRRRRRWK..','..KWDRRKKRRDWK..','..KWWDRRRRDWWK..','..KWWWDRDRWWWK..','..KWWWWWWWWWWK..','..KSSSSSSSSSSK..','..KKKKKKKKKKKK..','................'],
 trojan:['................','..KKKKKKKKK.....','..KWWWWWWWKWK...','..KWWWWWWWKSSK..','..KWWWHWHWKKKK..','..KWWWHBHHWWWK..','..KWWHBTBHHWWK..','..KWHBTKBBHWWK..','..KWHBBBBBHWWK..','..KWWWHBBHHWWK..','..KWWWHBHHWWWK..','..KWWHBTBBHWWK..','..KWWHHHHHHWWK..','..KSSSSSSSSSSK..','..KKKKKKKKKKKK..','................'],
 fake:['................','..KKKKKKKKK.....','..KWWWWWWWKWK...','..KWWWWWWWKSSK..','..KWWVVVVWKKKK..','..KWVPPPPVWWWK..','..KWVPWWVPWWWK..','..KWWWWWVPWWWK..','..KWWWWVPVWWWK..','..KWWWVPVWWWWK..','..KWWWPVWWWWWK..','..KWWWWWWWWWWK..','..KWWWPVWWWWWK..','..KSSSSSSSSSSK..','..KKKKKKKKKKKK..','................']};
const XICO={};for(const k in XROWS)XICO[k]=px(XROWS[k],XPAL);
const XSUB={virus:['病毒','Virus'],trojan:['木馬','Trojan'],fake:['偽裝執行檔','Disguised executable']};
const EXE_POOL=[[1,'virus','病毒.exe','virus.exe'],[2,'virus','Foxxy.exe','Foxxy.exe'],[3,'virus','系統最佳化.exe','optimize.exe'],[4,'virus','怪怪的.exe','weird.exe'],[5,'virus','超級吐吐.exe','SuperPuke.exe'],
 [6,'trojan','木馬.exe','trojan.exe'],[7,'trojan','疾風迅雷.exe','Thunder.exe'],[8,'trojan','綠色免安裝.exe','portable.exe'],[9,'trojan','好康的.exe','goodies.exe'],
 [10,'fake','免費遊戲.exe','freegame.exe'],[11,'fake','網路加速.exe','netboost.exe'],[12,'fake','比特幣.exe','bitcoin.exe']];
const ALL12=[1,2,3,4,5,6,7,8,9,10,11,12],EXE_STAGE={2:[1,2,5,6,9,10],3:ALL12,4:ALL12};
// [水平速度絕對值, 垂直速度]（邏輯 px/s）
const EXV={2:{virus:[125,300],trojan:[105,280],fake:[140,310]},3:{virus:[150,330],trojan:[125,310],fake:[160,340]},4:{virus:[175,360],trojan:[145,340],fake:[190,370]}};
const EXW={2:{virus:.45,trojan:.35,fake:.20},3:{virus:.40,trojan:.35,fake:.25},4:{virus:.35,trojan:.35,fake:.30}};
const EXE_HB=[[31,6,65,46],[5,56,91,72]],XPRE=36;// 出生前 0.30 秒斜線預告
// 斜線預告箭頭（↘；↙ 為水平鏡像）：白色 2px 外緣、深藍箭身
const ARW=['WWWW............','WNNWW...........','WNNNWW..........','WWNNNWW.........','.WWNNNWW..WWWW..','..WWNNNWW.WNNW..','...WWNNNWWWNNW..','....WWNNNWWNNW..','.....WWNNNWNNW..','......WWNNNNNW..','..WWWWWWNNNNNW..','..WNNNNNNNNNNW..','..WNNNNNNNNNNW..','..WWWWWWWWWWWW..','................','................'];
const ARWP={W:'#FFFFFF',N:'#000080'},ARR={1:px(ARW,ARWP),[-1]:px(ARW.map(r=>[...r].reverse().join('')),ARWP)};
/* ---------- 流氓軟體（pspec6 §3）：惡搞執行檔圖示，垂直變速；圖稿為原創像素圖 ---------- */
const RPAL={K:'#202020',W:'#FFFFFF',S:'#C0C0C0',G:'#686878',R:'#E83246',D:'#8B1734',O:'#FF9028',Y:'#FFE260',T:'#FFCF95',H:'#763D26',A:'#21C768',B:'#087C46',L:'#9BEA68',C:'#47D9F5',U:'#2871D7',N:'#183B87',P:'#A25EE8',V:'#58378C',M:'#F379B8'};
const RROWS={
 1:['................','......KKKK......','...KKKUCCUKKK...','..KUCCCCCCCCUK..','..KCUUUUUUUUCK..','..KCUKYYYYKUCK..','..KUKTTTTTTKUK..','..KUKTKTTKTKUK..','..KUKTTTTTTKUK..','...KKHHKKHHKK...','...KUTHHHHTUK...','....KUTTTTUK....','.....KUURRUK....','......KRRK......','.......KK.......','................'],
 2:['................','....KKKKKKKK....','...KAAAAAAAAK...','...KAAAYYAAAK...','....KBBBBBBK....','..KKKKKKKKKKKK..','..KLLTTTTTTLLK..','.KLATKTTTTKTALK.','.KLATTTTTTTTALK.','.KBATTTKKTTTABK.','.KBATTTSSSKTABK.','..KBATTTTTTABK..','...KBAAYYAABK...','....KKBBBBKK....','......KKKK......','................'],
 3:['................','......KKKK......','.....KCCCCK.....','...KKKKKKKKKK...','..KUCCCCCCCCUK..','..KCUUUUUUUUCK..','..KCUWKUUKWUCK..','..KCUUUUUUUUCK..','...KCCCKKCCCK...','..KKKKKKKKKKKK..','..KSSPPKKPPSSK..','...KGKSPPSKGK...','...KGKSSSSKGK...','...KGKSSSSKGK...','....KKKKKKKK....','................'],
 4:['................','......R..R......','...R.RO..OR.R...','..RO.RO..OR.OR..','..OY.KK..KK.YO..','..KKKUCKKCUKKK..','..KCUUK..KUUCK..','...KKK....KKK...','......KKKK......','....KKOOOOKK....','...KORYYYYROK...','..KORYHHHHYROK..','..KORYHYYHYROK..','...KORYYYYROK...','....KKHHHHKK....','................'],
 5:['................','......KKKK......','.....KPPPPKK....','....KPPPPPPPK...','...KWWWWWWWWKK..','..KOOOOOOOOOKWK.','.KOOYYYYYYOO.KK.','.KOYYYYYYYYOK...','.KOYKKYYKKYOK...','.KOYYYYYYYYOK...','.KOYYTHHTYYOK...','..KOOYTTYOOK....','...KOOYYOOK.YK..','....KKKKKK.KYK..','...........KK...','................'],
 6:['................','.......KK.......','......KAAK......','.....KALLAK..RR.','....KALLLLAKRRD.','...KALLLLLARRD..','..KAAAAAAARRDK..','.KKKKKKKKRRDKKK.','...KWWWWRRDWK...','...KWUWRRDWWK...','...KWWRRDKWWK...','...KWRRDAKWWK...','...KRRDKAKWWK...','..RRRKKKKKKKK...','..RD............','................']};
if(location.hash==='#dev')for(const[id,rows]of Object.entries(RROWS)){console.assert(rows.length===16,'RROWS '+id);console.assert(rows.every(r=>r.length===16),'RROWS '+id);console.assert(rows.every(r=>[...r].every(c=>c==='.'||Object.hasOwn(RPAL,c))),'RROWS '+id)}
const RICO={};for(const k in RROWS)RICO[k]=px(RROWS[k],RPAL);
const rsvg=(id,sz,cls)=>`<svg viewBox="0 0 16 16" width="${sz}" height="${sz}" class="${cls}" shape-rendering="crispEdges" aria-hidden="true">${RICO[id]}</svg>`;
const ROGUE=[null,{id:1,zh:'銀山毒爸',en:'KingDad Antivirus'},{id:2,zh:'365 安全將軍',en:'365 General Security'},{id:3,zh:'宜訊電腦管家',en:'TenScent PC Mangler'},{id:4,zh:'千度殺毒',en:'BakeDu Antivirus'},{id:5,zh:'瑞月',en:'Resting Antivirus'},{id:6,zh:'buhao123',en:'NotHao123'}];
const exeName=n=>n+'.exe';
const ROGUE_HB=[[56,4,112,60],[5,70,163,88]],ROGUE_STAGE={3:[1,2,5],4:[1,2,3,4,5,6],5:[1,2,3,4,5,6]};
// 變速：[圖示中心 cy 門檻, 速度]；'acc'＝持續加速；'pause'＝停頓（第三關基準，第四、五關乘倍率）
const RMOVE={1:[[260,230],[1/0,470]],2:[[170,240],[340,330],[1/0,450]],3:[[180,410],[330,190],[1/0,460]],4:'acc',5:[[250,300],'pause',[1/0,480]],6:[[130,360],[240,190],[335,400],[400,230],[1/0,430]]};
const RMUL={3:[1,.48],4:[1.08,.44],5:[1.16,.40]};
// 流氓軟體後段追蹤：落到碰撞帶所需時間的 TRK[0]～TRK[1] 之間水平追向「開始」，之後直落；速度上限低於玩家移動速度
const TRK=[.5,.8],TRKV={3:120,4:150,5:170};
// 變速預告符號 12×14：加速（雙下箭頭）／減速（兩條橫線）／停頓（暫停）／睡眠（zZ）
const SYM={up:px(['.KK......KK.','KYYK....KYYK','.KYYK..KYYK.','..KYYKKYYK..','...KYYYYK...','....KYYK....','.....KK.....','.KK......KK.','KYYK....KYYK','.KYYK..KYYK.','..KYYKKYYK..','...KYYYYK...','....KYYK....','.....KK.....'],{K:'#202020',Y:'#FFE260'}),
 down:px(['............','............','............','KKKKKKKKKKKK','KBBBBBBBBBBK','KBBBBBBBBBBK','KKKKKKKKKKKK','............','KKKKKKKKKKKK','KBBBBBBBBBBK','KBBBBBBBBBBK','KKKKKKKKKKKK','............','............'],{K:'#202020',B:'#9DEBFF'}),
 stop:px(['............','.KKKK..KKKK.','.KWWK..KWWK.','.KWWK..KWWK.','.KWWK..KWWK.','.KWWK..KWWK.','.KWWK..KWWK.','.KWWK..KWWK.','.KWWK..KWWK.','.KWWK..KWWK.','.KWWK..KWWK.','.KWWK..KWWK.','.KKKK..KKKK.','............'],{K:'#202020',W:'#FFFFFF'}),
 zz:px(['KKKKKK......','KZZZZK......','KKKZKK......','.KZKK.......','KZZZZK......','KKKKKK......','....KKKKKKKK','....KZZZZZZK','....KKKKKZZK','......KKZZKK','.....KZZKK..','....KZZKKKKK','....KZZZZZZK','....KKKKKKKK'],{K:'#202020',Z:'#DBB1FF'})};
const ssvg=k=>k?`<svg viewBox="0 0 12 14" width="12" height="14" aria-hidden="true">${SYM[k]}</svg>`:'';
/* 各關敵人類別權重：[起始秒, [錯誤視窗, 執行檔, 流氓軟體]]（左閉右開） */
const KINDS=['window','exe','rogue'];
const KW={1:[[0,[1,0,0]]],2:[[0,[1,0,0]],[5,[.75,.25,0]],[15,[.60,.40,0]],[30,[.48,.52,0]]],3:[[0,[.30,.70,0]],[6,[.25,.55,.20]],[20,[.20,.50,.30]],[40,[.18,.44,.38]]],
 4:[[0,[.25,.50,.25]],[15,[.20,.45,.35]],[35,[.18,.40,.42]],[55,[.15,.35,.50]]],5:[[0,[0,0,1]]]};
// 指定生成：[最早秒, 類別, ID]；RESERVE：指定前不進隨機池的 ID
const FORCED={1:[[.35,'window',1]],2:[[.35,'window',1],[5,'exe',1],[10,'exe',6],[15,'exe',10]],3:[[.35,'exe',3],[6,'rogue',1],[12,'rogue',2],[18,'rogue',5]],4:[[.35,'exe',7],[3,'rogue',3],[8,'rogue',4],[13,'rogue',6]],5:[[.35,'rogue',1]]};
const RESERVE={2:{exe:[6,10]},3:{rogue:[1,2,5]},4:{rogue:[3,4,6]}};
/* ---------- 常數 ---------- */
const DASH_SPEED=1200,DASH_STEPS=18,INV_STEPS=36;
// 選單技能（第 4、5 關）：「開始」選單從開始鈕往上展開，碰到選單的敵人都會被消滅；冷卻制，發動後 15 秒（MENU_CD 步）才能再用
const MENU_STAGE=4,MENU_CD=1800,MENU_W=150,MENU_H=172,MENU_STEPS=96,MENU_OPEN=12,MENU_IT=[['程式集','Programs'],['文件','Documents'],['設定','Settings'],['尋找','Find'],['說明','Help'],['執行…','Run…'],['關機…','Shut Down…']];
const STEP=1/120,PSPD=340,PW=64,PH=26,PY=571,PXMIN=4,PXMAX=732,HB={l:5,r:59,t:574,b:594};
const snd=f=>{try{viaSpk(f)}catch(_){}},psfx=(id,a)=>{try{return sfx&&sfx(id,a)}catch(_){return null}},psfxStop=(t,ms)=>{try{sfxStop&&sfxStop(t,ms)}catch(_){}},PLT=['pintro','count','go','last','pop','hit','clear','dash','dashEnd'];
const rmo=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const isTouch=()=>matchMedia('(pointer:coarse)').matches;
const f2=n=>String(n).padStart(2,'0'),mmss=s=>`${f2(Math.floor(s/60))}:${f2(s%60)}`;
/* ---------- 狀態 ---------- */
const P={dashUsed:false,dashPending:0,dashDir:0,dashMoveSteps:0,invSteps:0,dashTrail:[],lastTap:null,kc:new Set(),dashT:[],st:'idle',stage:1,T:30,stepCount:0,L:null,raf:0,last:0,acc:0,gt:0,px:368,drops:[],next:.35,recent:[],firstHint:true,keys:{l:false,r:false},tp:new Map(),cdT:0,cdResume:false,cdMode:'fresh',orig:null,introDone:false,hidden:[],tbo:false,timers:[],nid:0,beepS:-1,pauseDlg:null,stats:null};
const PL={refit:()=>refit(),active:()=>P.st!=='idle',open:openPlay,busy:()=>['intro','countdown','running','crashing','paused','stageclear','scfrozen','win','exitask'].includes(P.st),askExit,resetRetry:retryReset,AW:()=>AW,_P:P,crashText:(sn,en)=>crashText(sn,en)};
window.PL=PL;
const later=(ms,f)=>{const t=setTimeout(()=>{P.timers=P.timers.filter(x=>x!==t);f()},ms);P.timers.push(t);return t};
const clearTimers=()=>{P.timers.forEach(clearTimeout);P.timers=[]};
const setStage=n=>{P.stage=Math.max(1,Math.min(LAST_STAGE,n|0||1));P.T=LEVELS[P.stage-1]};
/* ---------- 圖層 ---------- */
function dtEl(){return document.getElementById('dt')}
function scaleOf(){const d=dtEl();return d?d.clientWidth/800:1}
function ensureLayer(){if(P.L&&P.L.isConnected)return P.L;const d=dtEl();if(!d)return null;
 const L=document.createElement('div');L.className='pl';L.innerHTML=`<div class="pl-fx"></div><div class="pl-tb" hidden><div class="pl-ghs"></div><button class="bv st pl-me" type="button" tabindex="-1" aria-hidden="true">${ico('logo')}<span>${LZ('開始','Start')}</span></button></div><div class="pl-drops"></div><div class="pl-sm" hidden aria-hidden="true"><div class="side">Windoms 95</div><div class="its">${MENU_IT.map(t=>`<div>${LZ(...t)}</div>`).join('')}</div></div><div class="pl-pad" hidden></div><div class="pl-hud" hidden><div class="pl-ds rdy"${LANG==='en'?' data-en':''}><svg class="pl-dsi" viewBox="0 0 16 14" aria-hidden="true"><path d="M1 2h2v2h2v2h2v2H5v2H3v2H1v-2h2V8h2V6H3V4H1zM8 2h2v2h2v2h2v2h-2v2h-2v2H8v-2h2V8h2V6h-2V4H8z" fill="currentColor"/></svg><span class="pl-dsl">${LZ('衝刺','DASH')}</span><b class="pl-dsn">×1</b></div><div class="pl-mn rdy"${LANG==='en'?' data-en':''} hidden><svg class="pl-mni" viewBox="0 0 14 14" aria-hidden="true"><path d="M1 1h12v12H1z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 4h6v2H4zM4 8h6v2H4z" fill="currentColor"/></svg><span class="pl-dsl">${LZ('選單','MENU')}</span><b class="pl-dsn">×1</b></div><div class="pl-tm" role="timer" aria-label="${LZ('剩餘時間','Time remaining')}">00:30</div><button class="bv pl-pz" type="button" aria-label="${LZ('暫停遊戲','Pause game')}"><i></i><i></i></button></div><div class="pl-si${LANG==='en'?' en':''}" hidden><b class="pl-si-t"></b><div class="pl-si-h h1"></div><div class="pl-si-h h2"></div><div class="pl-si-h h3"></div><div class="pl-si-h h4"></div></div><div class="pl-tch" hidden><i class="l"></i><i class="r"></i><span class="l">${LZ('連點衝刺','Double-tap to dash')}</span><span class="r">${LZ('連點衝刺','Double-tap to dash')}</span></div><div class="pl-cd" hidden><b></b></div><div class="pl-sc${LANG==='en'?' en':''}" hidden><div><b></b><span></span></div></div><div class="pl-mask" hidden></div><div class="pl-dlgs"></div>`;
 d.appendChild(L);P.L=L;['pointerdown','click','dblclick'].forEach(t=>L.addEventListener(t,e=>{if(e.target.closest('.pl-dlg,.pl-pad,.pl-pz'))e.stopPropagation()}));
 L.querySelector('.pl-pz').addEventListener('click',e=>{e.stopPropagation();if(P.st==='running'||P.st==='countdown')pause()});
 setupPad(L.querySelector('.pl-pad'));fitLayer();return L}
function fitLayer(){if(!P.L)return;const s=scaleOf();P.L.style.transform=`scale(${s})`;P.L.style.setProperty('--ps',s);const z=(typeof scrZ==='function'?scrZ():1)*s,hz=Math.max(46,44/Math.max(.01,z));P.L.style.setProperty('--pzh',hz+'px');const m=isTouch()?Math.max(25,27/Math.max(.01,z)):25;/* 觸控：44×44 命中區中心距螢幕邊 27 CSS px，避開 #scr 圓角 */P.L.style.setProperty('--pzx',(800-m-15)+'px');P.L.style.setProperty('--pzy',(m-15)+'px')}
const $L=q=>P.L&&P.L.querySelector(q);
/* ---------- 對話框（遊戲圖層內，800×600 邏輯座標） ---------- */
function dlg(title,body,w,opt={}){const box=$L('.pl-dlgs');box.innerHTML='';const d=document.createElement('div');d.className='w dlg pl-dlg'+(opt.cls?' '+opt.cls:'');d.setAttribute('role','dialog');d.setAttribute('aria-label',title);d.style.width=w+'px';
 d.innerHTML=`<div class="wt"><b>${title}</b><span class="wbs"><button class="bv wx" data-x aria-label="${LZ('關閉','Close')}" type="button"><span class="pl-hit" aria-hidden="true"></span></button></span></div><div class="wb">${body}</div>`;box.appendChild(d);
 d.querySelector('[data-x]').addEventListener('click',e=>{e.stopPropagation();(opt.onX||(()=>{}))()});
 d.dataset.w=w;requestAnimationFrame(()=>fitDialog(d));
 return d}
// 對話框尺寸：觸控時放大到按鈕實際高度 ≥44 CSS px（按鈕本身加高，不只靠透明熱區）；放不下時內容捲動
function fitDialog(d){if(!d||!d.isConnected)return;const w=+d.dataset.w,z=Math.max(.01,scaleOf()*(typeof scrZ==='function'?scrZ():1)),T=isTouch();
 d.style.transform='none';{const wb=d.querySelector('.wb');if(wb){wb.style.maxHeight='';wb.style.overflowX='';wb.style.overflowY=''}}d.classList.toggle('tch',T);d.classList.remove('cmp','cmp2');
 const k=T?Math.max(1,Math.min(44/(28*z),800*.96/w)):1,u=44/(z*k);
 if(T){d.style.setProperty('--rowh',u+'px');d.style.setProperty('--bth',u+'px')}else{d.style.removeProperty('--rowh');d.style.removeProperty('--bth')}
 d.style.setProperty('--tap',u+'px');
 let h=d.offsetHeight;const mh=568*.96/k;if(T&&h>mh){d.classList.add('cmp');h=d.offsetHeight;if(h>mh&&d.classList.contains('pl-pd')){d.classList.add('cmp2');h=d.offsetHeight}}if(h>mh){const wb=d.querySelector('.wb'),th=d.offsetHeight-wb.offsetHeight;wb.style.maxHeight=Math.max(40,mh-th)+'px';wb.style.overflowY='auto';wb.style.overflowX='hidden';h=d.offsetHeight}const hh=Math.min(h,mh);
 d.style.left=Math.round((800-w)/2)+'px';d.style.top=Math.max(4,Math.round((568-hh)/2))+'px';d.style.transformOrigin='50% 50%';d.style.transform=k>1?`scale(${k})`:'none'}
function refit(){if(!P.L)return;fitLayer();const d=$L('.pl-dlg');if(d)fitDialog(d)}
function closeDlg(){const b=$L('.pl-dlgs');if(b)b.innerHTML=''}
function openPlay(){if(P.st!=='idle'||!S.on||!S.zoom||S.mode!=='desk'||!dtEl())return;$('#sm')?.remove();if(!ensureLayer())return;
 setStage(retryStage);clearTimers();P.kc.clear();P.tp.clear();P.lastTap=null;P.dashPending=0;P.cdMode='fresh';intro()}
/* ---------- 開場：桌面被吸進資源回收筒 ---------- */
function toLogical(el){const d=dtEl().getBoundingClientRect(),r=el.getBoundingClientRect(),k=800/d.width;return{x:(r.left-d.left)*k,y:(r.top-d.top)*k,w:r.width*k,h:r.height*k}}
function cloneAt(el,fx){const r=toLogical(el),c=el.cloneNode(true);c.removeAttribute('id');c.removeAttribute('data-o');c.classList.add('pl-cl');c.setAttribute('aria-hidden','true');
 const w=document.createElement('div');w.className='pl-fly';w.style.cssText=`left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px`;const inner=document.createElement('div');inner.className='pl-in';inner.style.cssText=`width:${r.w*scaleOf()}px;height:${r.h*scaleOf()}px;transform:scale(${1/scaleOf()});transform-origin:0 0`;inner.appendChild(c);w.appendChild(inner);fx.appendChild(w);return{w,r,c:{x:r.x+r.w/2,y:r.y+r.h/2}}}
function hideDesk(){const d=dtEl();d.classList.add('pl-on');try{const t=__G.tbo;t&&t.disconnect()}catch(_){}P.tbo=true}
/* 敵人跳出音（pspec4 §1）：以遊戲時間節流，避開最後五秒提示音與衝刺；所有敵人共用 */
function popFx(size,k=1){psfx('pop',{size,k});if(P.stats){const s=P.stats;s.pop=s.pop||{};s.pop[size]=(s.pop[size]||0)+1}}
function popTry(size){if(P.st!=='running'||P.invSteps>0)return;const g=P.gt,T=P.T,now=performance.now();
 const E=1e-9;if(P.invEndGt!=null&&g-P.invEndGt<.1-E)return;for(let k=1;k<=5;k++)if(Math.abs(g-(T-k))<=.08+E)return;
 if(now-P.popRt<120)return;const dt=P.popGt==null?Infinity:g-P.popGt;let m=dt>=.8-E?1:dt>=.55-E?.8:dt>=.35-E?.6:0;if(!m)return;
 if(T-g<=5)m*=.65;P.popGt=g;P.popRt=now;popFx(size,m)}
/* ---------- 開場 */
function intro(){P.st='intro';const L=P.L,fx=$L('.pl-fx'),d=dtEl();fx.innerHTML='';hideDesk();
 const q=s=>d.querySelector(s),ic={comp:q('.ics [data-o="comp"]'),docs:q('.ics [data-o="docs"]'),bin:q('.ics [data-o="bin"]'),play:q('.ics [data-o="play"]')},ck=q('#clk'),st=q('.tb .st');
 const C={};for(const k in ic)if(ic[k])C[k]=cloneAt(ic[k],fx);const CK=ck?cloneAt(ck,fx):null;const binSvg=ic.bin&&ic.bin.querySelector('svg');const bR=binSvg?toLogical(binSvg):{x:40,y:200,w:32,h:32},P3={x:bR.x+bR.w/2,y:bR.y+bR.h/2};
 P.orig={st:st?toLogical(st):{x:4,y:571,w:64,h:26}};
 d.classList.add('pl-hide');
 const tb=$L('.pl-tb');tb.hidden=false;const me=$L('.pl-me');P.px=Math.max(PXMIN,Math.min(PXMAX,P.orig.st.x));me.style.left=P.px+'px';
 const fly=[['comp',300,920,[84,-26],[92,-62],300],['docs',500,1120,[-22,18],[62,-48],-250],['clk',650,1500,[-90,-165],[210,80],-480]];
 const bez=(a,b,c,d2,t)=>{const u=1-t;return u*u*u*a+3*u*u*t*b+3*u*t*t*c+t*t*t*d2};
 const rm=rmo(),t0=performance.now();P.introDone=false;P.introPause=false;P.introT0=t0;
 if(!rm){psfxStop(['startup'],100);psfx('pintro')}
 const binHit=t=>{for(const h of[920,1120,1500]){const u=t-h;if(u>=0&&u<190){const k=u<55?[1+.17*u/55,1-.12*u/55]:u<125?[1.17-.21*(u-55)/70,.88+.21*(u-55)/70]:[.96+.04*(u-125)/65,1.09-.09*(u-125)/65];return k}}return[1,1]};
 const tot=rm?500:2400;
 const step=()=>{if(P.st!=='intro'){psfxStop(['pintro'],20);return}const t=P.fixT!=null?P.fixT:performance.now()-t0;
  if(rm){const seq=[C.play,C.comp,C.docs,CK,C.bin];seq.forEach((o,i)=>{if(o)o.w.style.opacity=String(Math.max(0,Math.min(1,1-(t-i*90)/90)))})}
  else{
   if(C.play){const u=Math.max(0,Math.min(1,(t-100)/160));C.play.w.style.transform=`scale(${1-u})`;C.play.w.style.opacity=u>=1?0:1}
   for(const[k,a,b,p1,p2,rot]of fly){const o=k==='clk'?CK:C[k];if(!o)continue;const u=Math.max(0,Math.min(1,(t-a)/(b-a)));if(u<=0)continue;const p=Math.pow(u,1.65),P0=o.c,
     x=bez(P0.x,P0.x+p1[0],P3.x+p2[0],P3.x,p),y=bez(P0.y,P0.y+p1[1],P3.y+p2[1],P3.y,p),sc=1-.97*Math.pow(u,2.2),r=rot*u*u,op=u<.78?1:1-(u-.78)/.22;
    o.w.style.transform=`translate(${x-P0.x}px,${y-P0.y}px) rotate(${r}deg) scale(${sc})`;o.w.style.opacity=u>=1?0:op;o.w.style.zIndex=5}
   if(C.bin){let sx=1,sy=1,rot=0;if(t>=180&&t<420){rot=Math.sin((t-180)/240*PI*4)*8}const[hx,hy]=binHit(t);sx*=hx;sy*=hy;
    if(t>=1530&&t<1750){const u=(t-1530)/220;sx=sy=1+.18*u}
    if(t>=1750){const u=t-1750,K=[[0,1.18,0],[100,.95,45],[220,.32,240],[300,0,420]];let a=K[K.length-1];for(let i=1;i<K.length;i++)if(u<K[i][0]){const f=(u-K[i-1][0])/(K[i][0]-K[i-1][0]);a=[u,K[i-1][1]+(K[i][1]-K[i-1][1])*f,K[i-1][2]+(K[i][2]-K[i-1][2])*f];break}sx=sy=a[1];rot=a[2]}
    C.bin.w.style.transform=`rotate(${rot}deg) scale(${sx},${sy})`;C.bin.w.style.opacity=t>=2050?0:1;
    if(t>=2050&&!P.spark){P.spark=1;for(let i=0;i<4;i++){const s=document.createElement('i');s.className='pl-spk';s.style.left=(P3.x-1)+'px';s.style.top=(P3.y-1)+'px';fx.appendChild(s);const[dx,dy]=[[9,0],[-9,0],[0,9],[0,-9]][i];s.animate([{transform:'translate(0,0)',opacity:1},{transform:`translate(${dx}px,${dy}px)`,opacity:0}],{duration:120,fill:'forwards'})}}}
  }
  // 開始鈕滑到中央
  const a=rm?400:2050,b=rm?500:2400,u=Math.max(0,Math.min(1,(t-a)/(b-a))),e=1-Math.pow(1-u,3);P.px=P.orig.st.x+(368-P.orig.st.x)*e;drawPlayer();
  if(t<tot||P.fixT!=null)P.raf=requestAnimationFrame(step);else{P.spark=0;fx.innerHTML='';P.introDone=true;P.introMs=performance.now()-t0;startCountdown('fresh');if(P.introPause){P.introPause=false;pause(true)}}};
 P.raf=requestAnimationFrame(step);startLoopGuard()}
/* ---------- 倒數：fresh＝完整教學／next＝自動進入下一關／resume＝暫停後繼續 ---------- */
const HINTS={key:[['← → 或 A / D 移動「開始」','Move the Start button with ← → or A / D.'],['按住方向再按 Shift，無敵衝刺','Hold a direction and press Shift to dash.'],['每關限用一次','One invincible dash per stage.']],
 tch:[['按住螢幕左側或右側移動','Hold the left or right side to move.'],['快速連點同一側兩下，無敵衝刺','Double-tap either side to dash.'],['每關限用一次','One invincible dash per stage.']]};
const MHINT={key:['按空白鍵開啟「開始」選單，消滅碰到選單的敵人','Press Space to open the Start menu. It destroys any enemy it touches.'],tch:['點「開始」開啟選單，消滅碰到選單的敵人','Tap the Start button to open its menu. It destroys any enemy it touches.']};
function showStageIntro(mode){const si=$L('.pl-si');if(!si)return;if(mode==='resume'){si.hidden=true;return}
 si.querySelector('.pl-si-t').textContent=isTouch()?LZ('點一下畫面開始','Tap to start'):LZ('按任意鍵開始','Press any key to start');
 const H=isTouch()?HINTS.tch:HINTS.key,hs=[...si.querySelectorAll('.pl-si-h')];
 const MH=isTouch()?MHINT.tch:MHINT.key,set=(i,t,em)=>{hs[i].textContent=t?LZ(...t):'';hs[i].classList.toggle('em',!!em)};
 if(mode==='next'){if(P.stage===MENU_STAGE){set(0);set(1,['獲得新技能：「開始」選單！','New skill: the Start menu!'],1);set(2,MH);set(3,['衝刺已恢復，可再使用一次。','Dash restored. One use available.'],1)}
  else if(P.stage>MENU_STAGE){set(0);set(1);set(2,['衝刺已恢復，可再使用一次。','Dash restored. One use available.'],1);set(3)}
  else{set(0);set(1);set(2,['衝刺已恢復，可再使用一次。','Dash restored. One use available.'],1);set(3)}}
 else if(P.stage>=MENU_STAGE){set(0,H[0]);set(1,H[1]);set(2,MH);set(3,['衝刺每關限用一次；選單每 15 秒可用一次','Dash: once per stage. Menu: once every 15 seconds.'],1)}
 else{set(0,H[0]);set(1,H[1]);set(2,H[2],1);set(3)}
 si.hidden=false}
function startCountdown(mode){if(mode===true)mode='resume';else if(!mode)mode='fresh';cancelAnimationFrame(P.raf);P.st='countdown';P.cdT=0;P.cdResume=mode==='resume';P.cdWait=mode!=='resume';if(mode!=='resume'){P.cdMode=mode;resetRun()}
 $L('.pl-tb').hidden=false;$L('.pl-hud').hidden=false;$L('.pl-pad').hidden=false;$L('.pl-mask').hidden=true;$L('.pl-sc').hidden=true;closeDlg();$L('.pl-cd').hidden=P.cdWait;$L('.pl-cd b').textContent='';
 showStageIntro(mode);
 if(isTouch()&&P.firstHint&&mode==='fresh'){$L('.pl-tch').hidden=false;$L('.pl-tch').className='pl-tch hint'}
 P.cdShown=0;P.cdT0=performance.now();P.last=performance.now();P.acc=0;drawAll();P.raf=requestAnimationFrame(loop)}
// 玩家按下任意鍵／點畫面：結束等待，開始 3 秒倒數
function cdGo(){if(P.st!=='countdown'||!P.cdWait)return;P.cdWait=false;P.cdT=0;P.cdShown=0;P.cdT0=performance.now();P.last=performance.now();$L('.pl-si-t').textContent='';$L('.pl-cd').hidden=false}
function newStats(){return{stage:P.stage,seconds:P.T,steps:0,spawn:{window:0,exe:0,rogue:0},ids:{},maxN:0,maxWindow:0,maxExe:0,maxRogue:0,maxStreak:{window:0,exe:0,rogue:0},maxSameDirection:0,
 firstWindowGt:null,firstExeGt:null,firstRogueGt:null,forcedEvents:[],maxRogueGap:0,posReject:0,reachFail:0,capWait:0,unsafe:0,forbiddenKind:0,forbiddenId:0,streakViolation:0,bagViolation:0,trajectoryError:0,hits:0,
 minReactionTime:1/0,minReachableWidth:1/0,sumN:0,nSamples:0,spawnLog:[],rogueSeq:[],sched:0,cands:0,posTries:0,rgapId:0,delays:0,delaySec:0,bagFull:0,co:{hit:false,runs:[],cur:0},branch:[]}}
function resetRun(){dashReset();P.popPending=null;P.popGt=null;P.popRt=-1e9;P.invEndGt=null;P.drops.forEach(d=>d.el&&d.el.remove());P.drops=[];P.hitD=null;P.stepCount=0;P.gt=0;P.px=368;P.next=.35;P.recent=[];P.exeRecent=[];P.nid=0;P.beepS=-1;P.keys.l=P.keys.r=false;P.tp.clear();P.kc.clear();P.lastTap=null;
 P.bag=[];P.lastRogueId=0;P.lastRogueGt=null;P.lastExeId=0;P.lastKind=null;P.streak=0;P.mixed=false;P.xd=0;P.xdn=0;P.rogueN=0;P.firstRogue=false;
 P.fq=(FORCED[P.stage]||[]).map(([t,kind,id])=>({t,kind,id,done:false}));
 P.stats=newStats();menuReset();
 const me=$L('.pl-me');if(me)me.classList.remove('dis','dn');P.lastDir=0}
/* ---------- 主迴圈 ---------- */
function dirNow(){let l=P.kc.has('ArrowLeft')||P.kc.has('KeyA'),r=P.kc.has('ArrowRight')||P.kc.has('KeyD');for(const s of P.tp.values()){if(s<0)l=true;else r=true}return(r?1:0)-(l?1:0)}
/* 高更新率螢幕也只畫 60 格：略過的那格不更新 P.last，時間會累積到下一格（物理仍是固定 1/120 秒步） */
const FMS=1000/60;
function loop(now){P.raf=requestAnimationFrame(loop);if(!alive()){hardStop();return}const fel=now-(P.ft||0);if(fel<FMS-2)return;P.ft=now-(fel>FMS*2?0:fel%FMS);fitLayer();const dms=now-P.last;P.last=now;
 if(P.st==='countdown'){if(P.cdWait){drawAll();return}if(dms>250){pause(true);return}const dt=dms/1000;P.cdT+=dt;
  if(!P.cdResume){const d=dirNow();if(d){P.px=Math.max(PXMIN,Math.min(PXMAX,P.px+d*PSPD*dt))}}
  const n=3-Math.floor(P.cdT);if(n!==P.cdShown&&n>=1){P.cdShown=n;$L('.pl-cd b').textContent=n;psfx('count')}
  if(P.cdT>=3){$L('.pl-cd').hidden=true;$L('.pl-si').hidden=true;P.st='running';P.acc=0;P.cdMs=performance.now()-P.cdT0;if(!P.cdResume)psfx('go');if(P.firstHint&&isTouch()&&!$L('.pl-tch').hidden){P.firstHint=false;const t=$L('.pl-tch');t.classList.add('fade');later(1500,()=>{t.hidden=true;t.className='pl-tch'})}}
  drawAll();return}
 if(P.st!=='running'){return}
 if(dms>250){pause(true);return}
 P.acc+=dms/1000;while(P.acc>=STEP-1e-9&&P.st==='running'){P.acc-=STEP;physStep()}drawAll()}
/* 固定 1/120 s 物理步；P.stepCount 為關卡時間真值。敵人位置一律由 poseAt() 的封閉解決定（與預測、生成檢查完全相同） */
function physStep(){const T=P.T,NS=T*120;if(P.stepCount>=NS)return;
 if(P.dashPending&&!P.dashUsed&&P.stepCount+1<NS){P.dashUsed=true;P.dashDir=P.dashPending;P.dashMoveSteps=DASH_STEPS;P.invSteps=INV_STEPS;P.dashTrail=[P.px];if(!P.sim)dashFx()}P.dashPending=0;
 if(P.menuPending&&!P.menuCd&&P.stepCount+1<NS){P.menuCd=MENU_CD;P.menuSteps=MENU_STEPS;if(!P.sim)menuFx()}P.menuPending=false;
 const inv=P.invSteps>0,h=STEP,s0=P.stepCount,px0=P.px;P.stepCount++;P.gt=P.stepCount/120;const s1=P.stepCount;
 const md=P.dashMoveSteps>0,d=md?P.dashDir:dirNow();P.lastDir=md?0:d;if(d)P.px=Math.max(PXMIN,Math.min(PXMAX,P.px+d*(md?DASH_SPEED:PSPD)*h));
 if(inv){P.dashTrail.push(P.px);if(P.dashTrail.length>12)P.dashTrail.shift()}
 for(const o of P.drops){if(o.kind!=='rogue'||o.tv==null)continue;const t=(s0-o.bs)/120;if(t<o.ts-1e-9||t>=o.te)continue;
  const x=poseAt(o,s0)[0],dx=cx()-(x+o.w/2);o.trk=true;o.tx=x;o.tt=t;o.tvx=Math.max(-o.tv,Math.min(o.tv,dx*4))}
 for(const o of P.drops){const p=poseAt(o,s1);o.px_=o.x;o.py_=o.y;o.x=p[0];o.y=p[1];if(o.kind==='exe'&&!o.born&&s1>=o.bs){o.born=true;if(o.el){o.el.classList.add('born');const a=o.el.querySelector('.pl-xw');if(a)a.remove()}P.popPending=o.soundSize}}
 for(let i=P.drops.length-1;i>=0;i--){const o=P.drops[i];if(o.y>600||o.kind==='exe'&&o.born&&(o.x+o.w<0||o.x>800)){o.el&&o.el.remove();P.drops.splice(i,1)}}
 if(P.stats&&P.sim){const s=P.stats;s.sumN+=P.drops.length;s.nSamples++;
  // 完整進入 y=48…568 的同場統計：第 4 關 2 exe＋2 rogue、第 5 關 ≥4 rogue
  if(P.stage>=4){let e=0,r=0;for(const o of P.drops)if(o.born&&o.y>=48&&o.y+o.h<=568){if(o.kind==='exe')e++;else if(o.kind==='rogue')r++}const on=P.stage===4?e>=2&&r>=2:r>=4,c=s.co;if(on){c.hit=true;c.cur++}else if(c.cur){c.runs.push(c.cur/120);c.cur=0}}}
 if(P.menuSteps>0)menuKill(s1);
 if(P.stepCount>=NS){if(P.sim){P.simDone=true;return}win();return}
 if(P.gt>=P.next&&!inv)spawn();
 // 掃掠碰撞：相鄰物理步之間以相對位移做 swept AABB；同步多個命中取最早接觸，同時則取生成序號小者
 if(!P.devNoHit&&!inv){let hit=null,ht=2;for(const o of P.drops){if(s1<=o.bs)continue;const c=sweepHit(o,px0,P.px,s0,s1);if(c<ht||c===ht&&hit&&o.seq<hit.seq){ht=c;hit=o}}
  if(hit){if(P.sim){P.simHit=(P.simHit||0)+1;P.stats.hits++}else{fail(hit);return}}}
 if(P.menuSteps>0)P.menuSteps--;if(P.menuCd>0)P.menuCd--;
 if(P.dashMoveSteps>0)P.dashMoveSteps--;if(P.invSteps>0){P.invSteps--;if(!P.invSteps&&!P.sim)dashEndFx()}
 if(P.sim)return;
 const rs=Math.ceil((NS-P.stepCount)/120-1e-9);if(rs<=5&&rs>=1&&rs!==P.beepS){P.beepS=rs;psfx('last')}
 if(P.popPending){const z=P.popPending;P.popPending=null;popTry(z)}}
/* ---------- 落物資料：hb 為相對左上角的碰撞矩形 [l,t,r,b]，bd 為其外接框 ---------- */
const bbox=hb=>({l:Math.min(...hb.map(r=>r[0])),t:Math.min(...hb.map(r=>r[1])),r:Math.max(...hb.map(r=>r[2])),b:Math.max(...hb.map(r=>r[3]))});
function dropOf(kind,id){
 if(kind==='window'){const t=POOL.find(e=>e[0]===id);if(!t)return null;const Z=SZ[t[1]],hb=[[3,2,Z.w-3,Z.h-3]];return{kind,id,subtype:null,w:Z.w,h:Z.h,hb,bd:bbox(hb),soundSize:t[1],size:t[1],t,titleZh:t[3],titleEn:TT[t[3]],msgZh:t[4],msgEn:t[5]}}
 if(kind==='exe'){const e=EXE_POOL.find(e=>e[0]===id);if(!e)return null;return{kind,id,subtype:e[1],w:96,h:76,hb:EXE_HB,bd:bbox(EXE_HB),soundSize:'S',titleZh:e[2],titleEn:e[3],msgZh:e[2],msgEn:e[3]}}
 if(kind==='rogue'){const r=ROGUE[id];if(!r)return null;return{kind,id,subtype:null,w:168,h:92,hb:ROGUE_HB,bd:bbox(ROGUE_HB),soundSize:'M',titleZh:exeName(r.zh),titleEn:exeName(r.en),msgZh:exeName(r.zh),msgEn:exeName(r.en)}}
 return null}
/* ---------- 軌跡（pspec6 §5–7）：分段等加速度。窗＝重力；執行檔＝等速斜線；流氓軟體＝依圖示中心高度分段變速／停頓 ---------- */
function buildTraj(o,stage){const y0=o.y0;
 if(o.kind==='window')return[{t0:0,y0,v:0,a:GRAV,d:1/0}];
 if(o.kind==='exe')return[{t0:0,y0,v:o.vy,a:0,d:1/0}];
 const[m,pz]=RMUL[stage]||RMUL[3],M=RMOVE[o.id],ph=[];let t=0,y=y0;
 if(M==='acc'){const v0=190*m,a=220*m*m,vm=510*m,d=(vm-v0)/a;ph.push({t0:0,y0,v:v0,a,d,acc:1});ph.push({t0:d,y0:y0+v0*d+.5*a*d*d,v:vm,a:0,d:1/0});return ph}
 for(const s of M){if(s==='pause'){ph.push({t0:t,y0:y,v:0,a:0,d:pz,pause:1});t+=pz;continue}
  const v=s[1]*m;if(s[0]===1/0){ph.push({t0:t,y0:y,v,a:0,d:1/0});break}const yl=s[0]-32;if(yl<=y)continue;const d=(yl-y)/v;ph.push({t0:t,y0:y,v,a:0,d});t+=d;y=yl}
 return ph}
// 相對出生的秒數 t 時的 y（純函式）
function yAtT(o,t){if(t<=0)return o.y0;const ph=o.ph;let p=ph[0];for(let i=1;i<ph.length;i++){if(ph[i].t0<=t)p=ph[i];else break}const q=t-p.t0;return p.y0+p.v*q+.5*p.a*q*q}
// 絕對物理步 step 的位置 [x,y]：不修改物件、不消耗亂數、不碰 DOM
// 相對出生 t 秒的 x：追蹤中的流氓軟體以目前追蹤段（起點 tt、速度 tvx、到 te 為止）外插，並限制在畫面內
function xAt(o,t){if(o.trk){const x=o.tx+o.tvx*Math.max(0,Math.min(t,o.te)-o.tt);return Math.max(4,Math.min(796-o.w,x))}return o.x0+(t>0?o.vx*t:0)}
function poseAt(o,step){const t=(step-o.bs)/120;return[xAt(o,t),yAtT(o,t)]}
// y 第一次達到 Y 的相對時間（秒）
function tAtY(o,Y){if(Y<=o.y0)return 0;for(const p of o.ph){const ye=p.d===1/0?1/0:p.y0+p.v*p.d+.5*p.a*p.d*p.d;if(Y<=ye){if(!p.v&&!p.a)continue;const dy=Y-p.y0;if(dy<=0)return p.t0;return p.t0+(p.a?(-p.v+Math.sqrt(p.v*p.v+2*p.a*dy))/p.a:dy/p.v)}}return 1/0}
// 進入／離開玩家碰撞帶的絕對時間（秒）
function bandTimes(o){const b=o.bs/120;return[b+tAtY(o,HB.t-o.bd.b),b+tAtY(o,HB.b-o.bd.t)]}
const xAtAbs=(o,ta)=>xAt(o,ta-o.bs/120);
// 變速事件（相對秒）與預告符號
function rgEvents(o){const E=[],ph=o.ph;for(let i=1;i<ph.length;i++){const a=ph[i-1],b=ph[i];if(a.acc)continue;if(b.pause)E.push([b.t0,'stop']);else if(a.pause)E.push([b.t0,'up']);else E.push([b.t0,b.v>a.v?'up':'down'])}return E}
function rgSym(o,t){if(t<0)return null;for(const p of o.ph){if(p.acc&&t<p.t0+p.d)return'up';if(p.pause&&t>=p.t0&&t<p.t0+p.d)return t>=p.t0+p.d-.22-1e-9?'up':'zz'}
 for(const[te,k]of o.ev)if(t>=te-.22-1e-9&&t<te+.10)return k;return null}
// 依軌跡建立完整落物（x0：出生左緣；dir：執行檔斜線方向）
function mkTraj(base,x0,dir,bs,stage){const o={...base,x0,y0:-base.h,vx:0,vy:0,bs};
 if(o.kind==='exe'){const st=Math.max(2,Math.min(4,stage)),[ax,vy]=EXV[st][o.subtype];o.vx=dir*ax;o.vy=vy;o.dir=dir}
 o.ph=buildTraj(o,stage);o.ev=o.kind==='rogue'?rgEvents(o):[];
 if(o.kind==='rogue'){const tc=tAtY(o,HB.t-o.bd.b);if(Number.isFinite(tc)){o.ts=tc*TRK[0];o.te=tc*TRK[1];o.tv=TRKV[stage]||TRKV[5]}}
 o.x=x0;o.y=o.y0;return o}
/* ---------- 掃掠碰撞：回傳 [0,1] 內第一次嚴格重疊的時間，無則 2 ---------- */
function sweepHit(o,px0,px1,s0,s1){const A=poseAt(o,s0),B=poseAt(o,s1),k0x=A[0]-px0,k1x=(B[0]-A[0])-(px1-px0),k1y=B[1]-A[1];let best=2;
 for(const[a,b,c,d]of o.hb){let L=-1/0,H=1/0;
  const lin=(k0,k1,K,less)=>{if(k1===0){if(!(less?k0<K:k0>K))L=1/0;return}const r=(K-k0)/k1;if(less===(k1>0)){if(r<H)H=r}else if(r>L)L=r};
  lin(k0x+a,k1x,HB.r,true);lin(k0x+c,k1x,HB.l,false);lin(A[1]+b,k1y,HB.b,true);lin(A[1]+d,k1y,HB.t,false);
  if(L<H&&L<1&&H>0){const t=Math.max(L,0);if(t<best)best=t}}
 return best}
function collide(o){const l=P.px+HB.l,r=P.px+HB.r;for(const[a,b,c,d]of o.hb){if(l<o.x+c&&r>o.x+a&&HB.t<o.y+d&&HB.b>o.y+b)return true}return false}
/* ---------- 生成與公平性 ---------- */
function prm(){const D=DIFF[P.stage],p=Math.max(0,Math.min(1,P.gt/P.T)),q=.7*p+.3*p*p;return{iv:D.i0+(D.i1-D.i0)*q,D}}
const cx=()=>P.px+PW/2;
/* 未來可達性（§7.3）：1/120 秒切片，與正式物理一致。每片取敵人在切片兩端的位置做掃掠；只納入穿過玩家碰撞高度的矩形；
   阻擋區＝掃掠範圍左右各擴 35（碰撞半寬 27＋安全 8）；完整外框間距 <88 合併。可達區間先限制在同一安全連通區，再以 300 px/s 擴張並裁切。
   前 0.20 秒：靜止不假設立即逃跑、移動中只可維持原方向或停止。不假設衝刺。 */
function reachable(list,log){const S0=P.stepCount,NS=P.T*120,lo0=36,hi0=764,E=300/120,dir=P.lastDir;let sEnd=S0;
 for(const o of list){const ex=bandTimes(o)[1];if(ex===1/0){sEnd=NS;break}const xs=Math.ceil(ex*120)+1;if(xs>sEnd)sEnd=xs}sEnd=Math.min(sEnd,NS);
 let R=[[cx(),cx()]],minW=1/0;const n=list.length;
 for(let s=S0;s<sEnd;s++){const react=(s+1-S0)/120<=.2+1e-9,F=[];
  for(let i=0;i<n;i++){const o=list[i];if(s+1<=o.bs)continue;const A=poseAt(o,s),B=poseAt(o,s+1);let l=1/0,r=-1/0;
   for(const[a,b,c,d]of o.hb){const yT=Math.min(A[1],B[1])+b,yB=Math.max(A[1],B[1])+d;if(yT<HB.b&&yB>HB.t){const x0=Math.min(A[0],B[0]),x1=Math.max(A[0],B[0]);if(x0+a<l)l=x0+a;if(x1+c>r)r=x1+c}}
   if(r>l)F.push([Math.min(A[0],B[0]),Math.max(A[0],B[0])+o.w,l,r])}
  let blocks=[];if(F.length){F.sort((a,b)=>a[0]-b[0]);const M=[];for(const f of F){const q=M[M.length-1];if(q&&f[0]-q[1]<88){q[1]=Math.max(q[1],f[1]);q[2]=Math.min(q[2],f[2]);q[3]=Math.max(q[3],f[3])}else M.push([...f])}
   blocks=M.map(f=>[f[2]-35,f[3]+35]).sort((a,b)=>a[0]-b[0])}
  // 安全區間（補集）
  const safe=[];let x=lo0;for(const[a,b]of blocks){if(a>x)safe.push([x,Math.min(a,hi0)]);if(b>x)x=b;if(x>=hi0)break}if(x<hi0)safe.push([x,hi0]);
  // 每個可達分支各自與安全區取交集、各自擴張、裁切回該安全區；只合併真正重疊或相接的分支（pspec6 驗收 r1）
  const N=[];let w=0,wb=0;for(const[sl,sh]of safe){if(sh<sl)continue;const M=[];
   for(const[a,b]of R){const p=Math.max(a,sl),q=Math.min(b,sh);if(p<=q){const x=react?(dir<0?p-E:p):p-E,y=react?(dir>0?q+E:q):q+E;M.push([Math.max(sl,x),Math.min(sh,y)])}}
   M.sort((u,v)=>u[0]-v[0]);for(const m of M){const l=N[N.length-1];if(l&&l[2]===sl&&m[0]<=l[1]){if(m[1]>l[1])l[1]=m[1]}else N.push([m[0],m[1],sl])}}
  R=N.map(r=>[r[0],r[1]]);for(const r of R){w+=r[1]-r[0];if(r[1]-r[0]>wb)wb=r[1]-r[0]}if(!R.length){P._rw=0;return false}if(!react&&w<minW)minW=w;
  if(log&&F.length&&(s+1-S0)/120>=.3-1e-9)log.push(wb)}
 P._rw=minW;return true}
const cnt=k=>P.drops.filter(o=>o.kind===k).length;
function kindWeights(stage,gt){const B=KW[stage];let w=B[0][1];for(const[t,ww]of B)if(gt>=t-1e-9)w=ww;return w}
function drawW(w){const s=w.reduce((a,b)=>a+b,0);if(s<=0)return-1;let r=RNG()*s;for(let i=0;i<w.length;i++){if(r<w[i])return i;r-=w[i]}for(let i=w.length-1;i>=0;i--)if(w[i]>0)return i;return-1}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(RNG()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const reserved=(kind,id)=>{const r=RESERVE[P.stage]&&RESERVE[P.stage][kind];return!!r&&r.includes(id)&&P.fq.some(f=>!f.done&&f.kind===kind&&f.id===id)};
// 有效敵人池（權重 >0 且目前有合法 ID 的類別）只有一種時，不套用連續上限（§4.8）
const hasId=k=>k==='window'?true:k==='exe'?(EXE_STAGE[P.stage]||[]).some(id=>!reserved('exe',id)&&id!==P.lastExeId)||P.fq.some(f=>!f.done&&f.kind==='exe'&&P.gt>=f.t-1e-9):
 (P.stage===3||P.stage===4)&&!P.firstRogue?P.fq.some(f=>!f.done&&f.kind==='rogue'&&P.gt>=f.t-1e-9):pickRogue()!=null||P.fq.some(f=>!f.done&&f.kind==='rogue'&&P.gt>=f.t-1e-9);
const mixedNow=()=>{const w=kindWeights(P.stage,P.gt);let n=0;for(let i=0;i<3;i++)if(w[i]>0&&hasId(KINDS[i]))n++;return n>=2};
function kindOK(kind){const D=DIFF[P.stage];if(!(D.cap[kind]>0)||cnt(kind)>=D.cap[kind]||P.drops.length>=D.max)return false;const lim=D.str[kind];if(lim&&mixedNow()&&P.lastKind===kind&&P.streak>=lim)return false;return true}
function pickWindow(){const D=DIFF[P.stage],ok=e=>(e[0]<17||P.gt>=15-1e-9)&&!P.recent.includes(e[0]);let w=[...D.sz];if(P.gt<5)w[2]=0;
 const ks=['S','M','L'];w=w.map((x,i)=>POOL.some(e=>e[1]===ks[i]&&ok(e))?x:0);const i=drawW(w);if(i<0)return null;const A=POOL.filter(e=>e[1]===ks[i]&&ok(e));return A[Math.floor(RNG()*A.length)][0]}
function pickExe(){const ids=(EXE_STAGE[P.stage]||ALL12).filter(id=>!reserved('exe',id)&&id!==P.lastExeId),W=EXW[Math.max(2,Math.min(4,P.stage))],ks=['virus','trojan','fake'];
 const ww=ks.map(k=>ids.some(id=>EXE_POOL[id-1][1]===k)?W[k]:0),i=drawW(ww);if(i<0)return null;const sub=ks[i],pool=ids.filter(id=>EXE_POOL[id-1][1]===sub);
 const ex=P.exeRecent.slice();let A=pool.filter(id=>!ex.includes(id));while(!A.length&&ex.length){ex.shift();A=pool.filter(id=>!ex.includes(id))}return A.length?A[Math.floor(RNG()*A.length)]:null}
function rogueBag(){if(!P.bag.length){const ids=ROGUE_STAGE[P.stage]||[1,2,3,4,5,6];P.bag=shuffle(ids.slice());if(P.bag.length>1&&P.bag[0]===P.lastRogueId){const j=1+Math.floor(RNG()*(P.bag.length-1));[P.bag[0],P.bag[j]]=[P.bag[j],P.bag[0]]}}return P.bag}
function pickRogue(){if((P.stage===3||P.stage===4)&&!P.firstRogue)return null;const bag=rogueBag();for(const id of bag)if(!reserved('rogue',id)&&id!==P.lastRogueId)return id;return null}
const pickId=k=>k==='window'?pickWindow():k==='exe'?pickExe():pickRogue();
// 本次生成的候選（依優先序）：到期指定項目 → rogue 間隔保底 → 依權重隨機（不合法類別重新正規化）
function spawnOption(){const g=P.gt,E=1e-9,D=DIFF[P.stage];
 const f=P.fq.find(f=>!f.done&&g>=f.t-E);if(f&&kindOK(f.kind)&&!(f.kind==='exe'&&f.id===P.lastExeId)&&!(f.kind==='rogue'&&f.id===P.lastRogueId))return{kind:f.kind,id:f.id,forced:f};
 if(D.rprio&&g>=D.rprio[0]-E&&P.fq.every(f=>f.done)&&(P.lastRogueGt==null||g-P.lastRogueGt>D.rprio[1])&&kindOK('rogue')){const id=pickRogue();if(id!=null)return{kind:'rogue',id}}
 const base=kindWeights(P.stage,g),ids=[null,null,null],w=base.map((x,i)=>{if(!(x>0)||!kindOK(KINDS[i]))return 0;return x});
 for(let n=0;n<3;n++){const i=drawW(w);if(i<0)return null;const id=pickId(KINDS[i]);if(id!=null)return{kind:KINDS[i],id};w[i]=0}
 return null}
const icoR=(o,ta)=>{const t=ta-o.bs/120,x=xAt(o,t),y=yAtT(o,t);return o.kind==='exe'?[x+24,y+2,48,48]:o.kind==='rogue'?[x+52,y,64,64]:null};
// 候選位置檢查：到達時間差＋外框重疊、rogue 間隔、圖示遮蔽、可達性
function candOK(o){const S0=P.stats,D=DIFF[P.stage],tc=bandTimes(o)[0],why=k=>{if(S0){S0.why=S0.why||{};S0.why[k]=(S0.why[k]||0)+1}return false};
 for(const e of P.drops){const te=bandTimes(e)[0];if(Math.abs(tc-te)<.38){let ov=-1/0;for(const t of[tc,te]){const xa=xAtAbs(o,t),xb=xAtAbs(e,t);ov=Math.max(ov,Math.min(xa+o.w,xb+e.w)-Math.max(xa,xb))}if(ov>.55*Math.min(o.w,e.w))return why('ov')}
  if(o.kind==='rogue'&&e.kind==='rogue'&&Math.abs(te-tc)<(D.rgap||.65))return why('rgap')}
 if(o.kind!=='window'){const t0=Math.max(P.gt,o.bs/120);for(const e of P.drops){if(e.kind==='window')continue;let run=null;
  for(let k=0;k<=18;k++){const t=t0+k/30,a=icoR(o,t),b=icoR(e,t),iw=Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0]),ih=Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1]);
   if(iw>0&&ih>0&&iw*ih>.65*Math.min(a[2]*a[3],b[2]*b[3])){if(run==null)run=t;if(t-run>=.15-1e-9)return why('occ')}else run=null}}}
 return reachable(P.drops.concat([o]))||why('reach')}
// rogue 垂直落下，到達時間只取決於 ID 與生成時刻：位置迴圈前先檢查到達時間差
function rgapOK(id){const D=DIFF[P.stage],o=mkTraj(dropOf('rogue',id),4,0,P.stepCount,P.stage),tc=bandTimes(o)[0];for(const e of P.drops)if(e.kind==='rogue'&&Math.abs(bandTimes(e)[0]-tc)<(D.rgap||.65))return false;return true}
function place(K){const D=DIFF[P.stage],S0=P.stats,base=dropOf(K.kind,K.id);if(!base)return null;const first=P.nid===0,aim=D.aim[K.kind]||0,bs=P.stepCount+(K.kind==='exe'?XPRE:0);
 if(S0)S0.cands++;
 for(let tr=0;tr<12;tr++){let o=null;if(S0)S0.posTries++;
  if(K.kind==='exe'){const w=base.w,homing=base.subtype!=='fake',tc=first||homing&&tr<4?Math.max(w/2+4,Math.min(796-w/2,cx())):homing||RNG()<aim?cx()+rnd(-48,48):rnd(w/2+4,796-w/2);if(tc<w/2+4||tc>796-w/2){S0&&S0.posReject++;continue}
   const st=Math.max(2,Math.min(4,P.stage)),[ax,vy]=EXV[st][base.subtype],tHit=(HB.t+base.h-base.bd.b)/vy;
   let d0=RNG()<.5?-1:1;if(P.xdn>=4)d0=-P.xd;const dirs=P.xdn>=4?[d0]:[d0,-d0];
   for(const dir of dirs){const x0=tc-w/2-dir*ax*tHit;if(x0<4||x0>796-w)continue;o=mkTraj(base,x0,dir,bs,P.stage);break}
   if(!o){S0&&S0.posReject++;continue}}
  else{const w=base.w;let x=first?cx()-w/2:RNG()<aim?cx()+rnd(-48,48)-w/2:rnd(4,796-w);x=Math.max(4,Math.min(796-w,x));o=mkTraj(base,x,0,bs,P.stage)}
  if(!candOK(o)){S0&&S0.posReject++;continue}return o}
 return null}
function spawn(){const{iv,D}=prm(),S0=P.stats,g=P.gt,later_=d=>{P.next=g+d;if(S0){S0.delays++;S0.delaySec+=d}};
 if(S0)S0.sched++;
 const mx=mixedNow();if(mx&&!P.mixed)P.streak=0;P.mixed=mx;
 if(P.drops.length>=D.max){later_(.05);S0&&S0.capWait++;return}
 if(!reachable(P.drops)){later_(.2);S0&&S0.reachFail++;return}
 let K=spawnOption();if(!K){later_(.05);S0&&S0.capWait++;return}
 // rogue：先判定到達時間差。違反時（非指定生成）依原袋順序改試下一個合法 ID，不消耗、不重洗、不跨袋；指定生成不換 ID
 if(K.kind==='rogue'&&!rgapOK(K.id)){if(S0)S0.rgapId++;let alt=null;
  if(!K.forced)for(const id of P.bag){if(id===K.id||reserved('rogue',id)||id===P.lastRogueId)continue;if(rgapOK(id)){alt=id;break}if(S0)S0.rgapId++}
  if(alt==null){later_(.15);return}K={kind:'rogue',id:alt}}
 const o=place(K);
 if(!o){later_(.15);return}
 commit(o,K);let nv=iv*rnd(.9,1.1);if(g<5)nv=Math.max(D.min5,nv);nv=Math.max(.4,nv);P.next=g+nv}
function commit(o,K){const S0=P.stats,D=DIFF[P.stage];o.seq=P.nid++;o.born=o.kind!=='exe';makeDrop(o);if(o.kind!=='exe')P.popPending=o.soundSize;
 const viol=D.str[o.kind]&&mixedNow()&&P.lastKind===o.kind&&P.streak>=D.str[o.kind];
 if(o.kind===P.lastKind)P.streak++;else{P.lastKind=o.kind;P.streak=1}
 if(K.forced){K.forced.done=true;if(S0)S0.forcedEvents.push([o.kind,o.id,+P.gt.toFixed(3)])}
 if(o.kind==='window'){P.recent.push(o.id);if(P.recent.length>4)P.recent.shift()}
 if(o.kind==='exe'){const bad=o.id===P.lastExeId;P.exeRecent.push(o.id);if(P.exeRecent.length>3)P.exeRecent.shift();P.lastExeId=o.id;if(o.dir===P.xd)P.xdn++;else{P.xd=o.dir;P.xdn=1}if(S0&&bad)S0.bagViolation++}
 if(o.kind==='rogue'){rogueBag();const i=P.bag.indexOf(o.id);if(i>=0)P.bag.splice(i,1);if(S0&&o.id===P.lastRogueId)S0.bagViolation++;P.lastRogueId=o.id;P.firstRogue=true;P.rogueN++;if(P.lastRogueGt!=null&&S0)S0.maxRogueGap=Math.max(S0.maxRogueGap,P.gt-P.lastRogueGt);P.lastRogueGt=P.gt}
 if(!S0)return;
 S0.spawn[o.kind]++;const k=o.kind+'-'+o.id;S0.ids[k]=(S0.ids[k]||0)+1;S0.maxN=Math.max(S0.maxN,P.drops.length);S0.maxWindow=Math.max(S0.maxWindow,cnt('window'));S0.maxExe=Math.max(S0.maxExe,cnt('exe'));S0.maxRogue=Math.max(S0.maxRogue,cnt('rogue'));
 if(P.mixed||P.stage===5)S0.maxStreak[o.kind]=Math.max(S0.maxStreak[o.kind],P.streak);if(o.kind==='exe')S0.maxSameDirection=Math.max(S0.maxSameDirection,P.xdn);
 const fk={window:'firstWindowGt',exe:'firstExeGt',rogue:'firstRogueGt'}[o.kind];if(S0[fk]==null)S0[fk]=+P.gt.toFixed(3);
 if(!(D.cap[o.kind]>0))S0.forbiddenKind++;
 if(o.kind==='exe'&&!(EXE_STAGE[P.stage]||[]).includes(o.id)||o.kind==='rogue'&&!(ROGUE_STAGE[P.stage]||[]).includes(o.id)||!K.forced&&reserved(o.kind,o.id))S0.forbiddenId++;
 if(viol)S0.streakViolation++;
 if(o.kind==='rogue'){const Q=S0.rogueSeq,full=ROGUE_STAGE[P.stage]||[],n=full.length;Q.push(o.id);if(P.stage===5&&Q.length===6&&new Set(Q).size!==6)S0.bagViolation++;
  // 完整袋集合驗證：每 n 個為一袋，袋內不重複；袋滿時須等於該關完整集合
  const st=Math.floor((Q.length-1)/n)*n,chunk=Q.slice(st);if(new Set(chunk).size!==chunk.length)S0.bagViolation++;if(chunk.length===n){S0.bagFull++;if(!full.every(id=>chunk.includes(id)))S0.bagViolation++}}
 for(const p of o.ph)if(!Number.isFinite(p.v)||p.v<0||!Number.isFinite(p.a)||p.a<0||!Number.isFinite(p.y0))S0.trajectoryError++;
 if(!Number.isFinite(o.x0)||!Number.isFinite(o.vx))S0.trajectoryError++;
 const te=bandTimes(o)[0];S0.minReactionTime=Math.min(S0.minReactionTime,te-P.gt);
 const bl=[];if(!reachable(P.drops,bl))S0.unsafe++;else{S0.minReachableWidth=Math.min(S0.minReachableWidth,P._rw);if(S0.branch.length<20000)for(const x of bl)S0.branch.push(x)}
 if(S0.spawnLog.length<400)S0.spawnLog.push([+P.gt.toFixed(3),o.kind,o.id,Math.round(o.x0),o.dir||0])}
/* ---------- 落物 DOM ---------- */
// 檔名完整顯示：超出時先縮 1px，再水平壓縮（不截字、不換行）
function fitName(el,max,fs,minS){const s=el.querySelector('span');if(!s)return;let w=s.scrollWidth;if(w>max){s.style.fontSize=(fs-1)+'px';w=s.scrollWidth}if(w>max)s.style.transform=`scaleX(${Math.max(minS,max/w).toFixed(3)})`}
function makeDrop(o){if(P.sim){o.el=null;P.drops.push(o);return o}
 const el=document.createElement('div');el.setAttribute('aria-hidden','true');el.style.cssText=`width:${o.w}px;height:${o.h}px`;
 if(o.kind==='window'){const Z=SZ[o.size],[id,,ik,ttl,zh,en]=o.t;el.className='pl-err sz-'+o.size+(id===13||id===14?' long':'');
  el.innerHTML=`<div class="pe-t" style="height:${Z.th}px"><b>${LZ(ttl,TT[ttl])}</b><span class="pe-x"></span></div><div class="pe-b">${esvg('err')}<p style="font-size:${LANG==='en'&&(id===13||id===14)?12:Z.fs}px">${LZ(zh,en)}</p></div><div class="pe-ok" style="width:${Z.bw}px;height:${Z.bh}px">${LZ('確定','OK')}</div>`;
  el.querySelector('.pe-i').style.cssText=`width:${Z.ic}px;height:${Z.ic}px`}
 else if(o.kind==='exe'){el.className='pl-exe x-'+o.subtype+(LANG==='en'?' en':'')+(o.born?' born':'');el.innerHTML=`<svg class="px-i" viewBox="0 0 16 16" width="48" height="48">${XICO[o.subtype]}</svg><div class="px-n"><span>${esc(LZ(o.titleZh,o.titleEn))}</span></div>${o.born?'':`<svg class="pl-xw" viewBox="0 0 16 16" width="16" height="16" style="left:${o.w/2-8}px;top:${48-o.y0}px" aria-hidden="true">${ARR[o.dir||1]}</svg>`}`}
 else{el.className='pl-rg rg-'+o.id+(LANG==='en'?' en':'');el.innerHTML=`${rsvg(o.id,64,'rg-i')}<div class="rg-n"><span>${esc(LZ(o.titleZh,o.titleEn))}</span></div><div class="rg-s"></div>`;o.symK=null}
 el.style.transform=`translate(${rp(o.x)}px,${rp(o.y)}px)`;
 $L('.pl-drops').appendChild(el);o.el=el;P.drops.push(o);
 if(o.kind==='exe')fitName(el,88,12,.90);else if(o.kind==='rogue')fitName(el,158,LANG==='en'?12:13,.92);
 return o}
/* ---------- 繪製 ---------- */
const rp=v=>{const s=scaleOf()*(typeof scrZ==='function'?scrZ():1);return Math.round(v*s)/s};
function drawDash(){const me=$L('.pl-me'),gh=$L('.pl-ghs'),hud=$L('.pl-ds');if(!me)return;const on=P.invSteps>0,s=INV_STEPS-P.invSteps;
 me.classList.toggle('dash',on);me.classList.toggle('dash2',on&&P.invSteps<=9);
 if(gh){if(!on||rmo()){if(gh.childElementCount)gh.innerHTML=''}else{while(gh.childElementCount<3){const c=me.cloneNode(true);c.className='bv st pl-me pl-gh';c.removeAttribute('aria-hidden');c.setAttribute('aria-hidden','true');gh.appendChild(c)}
  const T=P.dashTrail,L=T.length,last=T[L-1];let prev=last;[...gh.children].forEach((c,k)=>{const i=k+1,x=T[L-1-3*i],vis=x!=null&&s<=DASH_STEPS+(4-i)*3&&Math.abs(x-prev)>.5&&Math.abs(x-last)>.5;c.style.display=vis?'':'none';if(vis){c.style.left=rp(x)+'px';c.style.opacity=[.45,.25,.12][k];prev=x}})}}
 if(hud){const st=on?'use':P.dashUsed?'out':'rdy';if(hud.dataset.st!==st||hud.dataset.d!==String(P.dashDir)){hud.dataset.st=st;hud.dataset.d=String(P.dashDir);hud.className='pl-ds '+st+(on?(P.dashDir<0?' L':' R'):'');hud.querySelector('.pl-dsn').textContent=P.dashUsed?'×0':'×1'}}}
function drawPlayer(){const me=$L('.pl-me');if(me){me.style.left=rp(P.px)+'px';drawDash();drawMenu();drawMenuHud();if(['crashing','stageclear','scfrozen','win'].includes(P.st))return;me.classList.toggle('dn',P.st==='running'&&(!!dirNow()||P.dashMoveSteps>0)||P.st==='countdown'&&!P.cdResume&&!!dirNow())}}
function drawAll(){drawPlayer();for(const o of P.drops){if(!o.el)continue;o.el.style.transform=`translate(${rp(o.x)}px,${rp(o.y)}px)`;if(o!==P.hitD)o.el.style.zIndex=String(1000+Math.round(Math.max(0,o.y)));
  if(o.kind==='rogue'){const k=rgSym(o,(P.stepCount-o.bs)/120);if(k!==o.symK){o.symK=k;const s=o.el.querySelector('.rg-s');if(s)s.innerHTML=ssvg(k)}}}
 const rs=Math.max(0,Math.ceil((P.T*120-P.stepCount)/120-1e-9)),tm=$L('.pl-tm');if(tm){tm.textContent=mmss(rs);tm.classList.toggle('lo',rs<=10&&P.st!=='countdown'||rs<=10&&P.gt>0)}}
/* ---------- 撞擊：凍結 80ms 後交給主機顯示藍白畫面 ---------- */
function snapshotDrop(o){const NS=P.T*120,ss=Math.max(0,Math.min(NS-1,P.stepCount|0));
 return{stage:P.stage,T:P.T,stageSteps:ss,totalSteps:BEFORE[P.stage-1]*120+ss,gt:ss/120,kind:o.kind,id:o.id,subtype:o.subtype||null,titleZh:o.titleZh,titleEn:o.titleEn,msgZh:o.msgZh,msgEn:o.msgEn}}
function fail(o){if(P.st!=='running')return;P.menuSteps=0;P.menuPending=false;P.st='crashing';{const m=$L('.pl-sm');if(m)m.hidden=true}cancelAnimationFrame(P.raf);clearTimers();P.keys.l=P.keys.r=false;P.kc.clear();P.dashPending=0;P.lastTap=null;releasePads();closeDlg();
 P.hitD=o;const me=$L('.pl-me');me.classList.add('dn');if(o.el)o.el.style.zIndex='5000';drawAll();retryStage=P.stage;
 P.popPending=null;psfxStop(['pop','count','dash','last','dashEnd'],15);psfx('hit');const snap=Object.freeze(snapshotDrop(o));dashTimersClear();P.lastSnap=snap;
 setTimeout(()=>{if(P.st!=='crashing')return;crashCleanup();try{__G.playCrash(snap)}catch(e){console.error(e)}},P.devCrashMs||80)}
function releasePads(){const pad=P.L&&P.L.querySelector('.pl-pad');if(pad)for(const id of[...P.tp.keys()])try{pad.releasePointerCapture(id)}catch(_){}P.tp.clear()}
function crashCleanup(){releasePads();hardStop();
 P.drops=[];P.hitD=null;P.resKeys=null;P.pauseDlg=null;if(P.L){P.L.remove();P.L=null}clearInterval(guard);P.introDone=false;P.tbo=false;P.orig=null;P.st='idle'}
/* ---------- 過關：第 1–4 關自動進入下一關；第 5 關結算（pspec6 §8.3、§9.24） ---------- */
function grantStageAward(){if(P.devNoAW)return;const award=AWARD_BY_STAGE[P.stage];if(award==null)return;const k=String(award),g=G();if(g.earned[k])return;
 const C=calInfo();g.earned[k]={month:C.month,day:C.day};g.selected=award;awSave();try{window.PEN&&PEN.refresh(true)}catch(_){}}
function win(){P.menuSteps=0;P.menuPending=false;P.st='stageclear';cancelAnimationFrame(P.raf);dashTimersClear();P.popPending=null;P.stepCount=P.T*120;P.gt=P.T;releasePads();P.kc.clear();P.lastTap=null;P.dashPending=0;P.invSteps=0;P.dashMoveSteps=0;drawAll();
 const st=P.stage;grantStageAward();retryStage=st<LAST_STAGE?st+1:1;P.scT0=performance.now();
 psfxStop(['pop','count','dash','last','dashEnd'],15);psfx('clear');
 const rm=rmo(),ord=[...P.drops].filter(o=>o.el).sort((a,b)=>b.y-a.y);
 if(rm)ord.forEach(o=>o.el.animate([{opacity:1},{opacity:0}],{duration:150,fill:'forwards'}));
 else ord.forEach((o,i)=>later(Math.round(i*300/Math.max(1,ord.length)),()=>{o.el.animate([{transform:o.el.style.transform+' scale(1)',opacity:1},{transform:o.el.style.transform+' scale(.2)',opacity:0}],{duration:120,fill:'forwards'})}));
 const me=$L('.pl-me');
 if(!rm){const x0=P.px,t0=performance.now()+300;const sl=()=>{if(P.st!=='stageclear')return;const u=Math.max(0,Math.min(1,(performance.now()-t0)/250)),e=1-Math.pow(1-u,3);P.px=x0+(368-x0)*e;drawPlayer();if(u<1)P.raf=requestAnimationFrame(sl)};later(300,()=>{P.raf=requestAnimationFrame(sl)});
  [550,625,700,775].forEach((t,i)=>later(t,()=>me.classList.toggle('dn',i%2===0)))}
 later(850,()=>{clearStageField();if(st<LAST_STAGE)stageMsg(st);else finishGame()})}
function clearStageField(){cancelAnimationFrame(P.raf);P.drops.forEach(o=>o.el&&o.el.remove());P.drops=[];P.px=368;const me=$L('.pl-me');if(me)me.classList.remove('dn');drawPlayer();$L('.pl-ghs')&&($L('.pl-ghs').innerHTML='')}
function stageMsg(st){if(st>=LAST_STAGE){finishGame();return}P.st='stageclear';P.scStage=st;advanceStage()}
function advanceStage(){if(P.scStage>=LAST_STAGE){finishGame();return}setStage(P.scStage+1);startCountdown('next')}
// 關間凍結：清掉關間計時器，畫面停在已完成狀態（離開詢問或失焦用）
function freezeStage(){clearTimers();clearStageField();$L('.pl-sc').hidden=true;P.st='scfrozen'}
function finishGame(){P.st='win';retryStage=1;$L('.pl-mask').hidden=false;$L('.pl-mask').className='pl-mask m16';
 const tot=LEVELS.reduce((a,b)=>a+b,0);
 const d=dlg(LZ('開始大逃亡.exe','Start Button Panic.exe'),`<div class="pl-fin"><svg viewBox="0 0 16 16" class="pl-fi" aria-hidden="true">${WI.play}</svg><div class="pl-ft"><b class="pl-h">${LZ('全部通關！','All Stages Clear!')}</b><p>${LZ('「開始」成功撐過了五關。','The Start button survived all five stages.')}</p><p class="pl-tt2"><span>${LZ('生存總時長：','Total survival time:')}</span><b>${mmss(tot)}</b></p><p>${LZ('桌面終於清靜了。','The desktop is finally quiet.')}</p>${awOK?'':`<p class="pl-warn">${LZ('無法儲存遊戲紀錄。','Game records could not be saved.')}</p>`}</div>
  <div class="pl-btns"><button class="bv pl-a" type="button">${LZ('再玩一次','Play Again')}</button><button class="bv pl-c" type="button">${LZ('回到桌面','Back to Desktop')}</button></div></div>`,432,{cls:'pl-wd',onX:()=>restore(true)});
 d.querySelector('.pl-a').onclick=()=>{setStage(1);retryStage=1;startCountdown('fresh')};d.querySelector('.pl-c').onclick=()=>restore(true);P.resKeys={enter:null,esc:()=>restore(true)};d.querySelector('.pl-c').focus({preventScroll:true})}
/* ---------- 暫停／離開 ---------- */
function pause(auto){if(P.st!=='running'&&P.st!=='countdown')return;const wasCd=P.st==='countdown';P.st='paused';cancelAnimationFrame(P.raf);P.keys.l=P.keys.r=false;P.kc.clear();P.dashPending=0;P.lastTap=null;dashTimersClear();P.popPending=null;releasePads();drawPlayer();P.pausedCd=wasCd&&!P.cdResume?P.cdMode:wasCd?'resume':null;showPause()}
// 關間失焦：凍結於已完成狀態並切換到下一關資料，等玩家按繼續才開始倒數
function blurStage(){if(P.st!=='stageclear')return;const st=P.stage;freezeStage();if(st>=LAST_STAGE){finishGame();return}setStage(st+1);resetRun();$L('.pl-si').hidden=true;$L('.pl-cd').hidden=true;drawAll();P.st='paused';P.pausedCd='next';showPause()}
function showPause(){$L('.pl-mask').hidden=false;$L('.pl-mask').className='pl-mask m22';$L('.pl-cd').hidden=true;$L('.pl-si').hidden=true;const rs=Math.max(0,Math.ceil((P.T*120-P.stepCount)/120-1e-9));
 const d=dlg(LZ('開始大逃亡.exe','Start Button Panic.exe'),`<div class="pl-pause"><b>${LZ('遊戲暫停','Game Paused')}</b><div class="pl-pst">${LZ(`第 ${P.stage} 關`,`Stage ${P.stage}`)}</div><div class="pl-pnm">${LZ(SNAME[P.stage][0],SNAME[P.stage][1])}</div><div class="pl-psn">${LZ(`第 ${P.stage} 關・${SNAME[P.stage][0]}`,`Stage ${P.stage} · ${SNAME[P.stage][1]}`)}</div><div class="pl-ptm">${mmss(rs)}</div><button class="bv pl-a" type="button">${LZ('繼續遊戲','Resume')}</button><button class="bv pl-b" type="button">${LZ('重新開始本關','Restart Stage')}</button><button class="bv pl-d" type="button">${LZ('回到桌面','Back to Desktop')}</button></div>`,308,{cls:'pl-pd',onX:resume});{const tb=d.querySelector('.wt b');if(tb){const sp=document.createElement('span');sp.className='pl-tsub';sp.textContent=LZ('－遊戲暫停',' – Game Paused');tb.appendChild(sp)}}
 d.querySelector('.pl-a').onclick=resume;d.querySelector('.pl-b').onclick=()=>{retryStage=P.stage;startCountdown('fresh')};d.querySelector('.pl-d').onclick=askEnd;P.resKeys={enter:null,esc:resume};d.querySelector('.pl-a').focus({preventScroll:true})}
function resume(){if(P.st!=='paused')return;closeDlg();$L('.pl-mask').hidden=true;if(P.pausedCd&&P.pausedCd!=='resume'){startCountdown(P.pausedCd);return}startCountdown('resume')}
function askEnd(){if(P.st!=='paused')return;const d=dlg(LZ('開始大逃亡.exe','Start Button Panic.exe'),`<div class="pl-res"><div class="pl-msg">${esvg('warn')}<div><b>${LZ('要結束這次遊戲嗎？','End this run?')}</b><p>${LZ('下次將從第 1 關重新開始。','Your next run will start at Stage 1.')}</p></div></div><div class="pl-btns"><button class="bv pl-a" type="button">${LZ('回到桌面','Back to Desktop')}</button><button class="bv pl-b" type="button">${LZ('取消','Cancel')}</button></div></div>`,320,{onX:()=>back()});
 const back=()=>{closeDlg();P.st='paused';showPause()};
 d.querySelector('.pl-a').onclick=()=>{retryReset();restore(true)};d.querySelector('.pl-b').onclick=back;P.resKeys={enter:null,esc:back};P.st='exitask';d.querySelector('.pl-b').focus({preventScroll:true})}
function askExit(){const s=P.st;if(s==='crashing'||s==='exitask'||s==='restore'||s==='idle')return;
 if(s==='intro'){retryReset();hardStop();restoreNow();zoom(false);return}
 if(s==='win'){hardStop();restoreNow();zoom(false);return}
 if(s==='running'||s==='countdown')pause();
 let scSt=0;if(s==='stageclear'||s==='scfrozen'){scSt=P.st==='scfrozen'?P.scStage||P.stage:P.stage;freezeStage()}
 if(P.st!=='paused'&&P.st!=='scfrozen'){hardStop();restoreNow();zoom(false);return}
 const from=P.st;if(from==='scfrozen'){$L('.pl-mask').hidden=false;$L('.pl-mask').className='pl-mask m22'}
 const d=dlg(LZ('開始大逃亡.exe','Start Button Panic.exe'),`<div class="pl-res"><div class="pl-msg">${esvg('warn')}<div><b>${LZ('要離開「開始大逃亡.exe」嗎？','Exit Start Button Panic.exe?')}</b><p>${LZ('下次將從第 1 關重新開始。','Your next run will start at Stage 1.')}</p></div></div><div class="pl-btns"><button class="bv pl-a" type="button">${LZ('離開','Exit')}</button><button class="bv pl-b" type="button">${LZ('取消','Cancel')}</button></div></div>`,320,{onX:()=>cancelX()});
 const cancelX=()=>{closeDlg();if(from==='paused'){P.st='paused';showPause();return}
  $L('.pl-mask').hidden=true;if(scSt>=LAST_STAGE)finishGame();else stageMsg(scSt)};
 d.querySelector('.pl-a').onclick=()=>{retryReset();hardStop();restoreNow();zoom(false)};d.querySelector('.pl-b').onclick=cancelX;P.resKeys={enter:null,esc:cancelX};P.st='exitask';d.querySelector('.pl-b').focus({preventScroll:true})}
/* ---------- 復原桌面 ---------- */
function abort(){hardStop();if(P.L){P.L.remove();P.L=null}P.st='idle'}
function restore(anim){closeDlg();cancelAnimationFrame(P.raf);clearTimers();P.drops.forEach(o=>o.el&&o.el.remove());P.drops=[];['.pl-mask','.pl-hud','.pl-pad','.pl-cd','.pl-tch','.pl-si','.pl-sc'].forEach(q=>{const e=$L(q);if(e)e.hidden=true});P.st='restore';
 if(!anim||rmo()){restoreNow();return}
 const x0=P.px,x1=P.orig?P.orig.st.x:4,t0=performance.now();const me=$L('.pl-me');me.classList.remove('dis','dn');
 let fd=false;const st=()=>{const t=performance.now()-t0,u=Math.max(0,Math.min(1,(t-120)/260)),e=1-Math.pow(1-u,3);P.px=x0+(x1-x0)*e;drawPlayer();if(t>=240&&!fd){fd=true;fadeBack()}if(t<480)P.raf=requestAnimationFrame(st);else restoreNow(false)};P.raf=requestAnimationFrame(st)}
function fadeBack(){const d=dtEl();if(!d)return;d.classList.remove('pl-hide');try{clk()}catch(_){}
 ['bin','comp','docs','play'].forEach((k,i)=>{const el=d.querySelector(`.ics [data-o="${k}"]`);if(el)el.animate([{opacity:0},{opacity:1}],{duration:120,delay:i*30,fill:'backwards'})});
 const ck=d.querySelector('#clk'),fx=$L('.pl-fx');if(ck&&fx){const c=cloneAt(ck,fx);c.w.animate([{opacity:0},{opacity:1}],{duration:120,delay:120,fill:'backwards'})}}
function restoreNow(fade){cancelAnimationFrame(P.raf);clearTimers();const d=dtEl();if(P.L){P.L.remove();P.L=null}
 if(d){d.classList.remove('pl-on','pl-hide');if(fade){const items=[...d.querySelectorAll('.ics .ic'),d.querySelector('#clk')].filter(Boolean);items.forEach((el,i)=>el.animate([{opacity:0},{opacity:1}],{duration:120,delay:Math.round(i*120/Math.max(1,items.length-1)),fill:'backwards'}))}
  try{const tbo=__G.tbo;if(P.tbo&&tbo){tbo.observe(d,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style']})}}catch(_){}P.tbo=false;try{tbu()}catch(_){}clk()}
 P.st='idle';P.introDone=false;P.keys.l=P.keys.r=false;P.kc.clear();P.tp.clear();dashReset();const ic=d&&d.querySelector('.ics [data-o="play"]');if(ic&&S.zoom)ic.focus({preventScroll:true})}
function hardStop(){psfxStop(PLT,20);cancelAnimationFrame(P.raf);clearTimers();dashTimersClear();P.popPending=null;P.keys.l=P.keys.r=false;P.kc.clear();P.dashPending=0;P.lastTap=null;releasePads()}
/* ---------- 無敵衝刺 ---------- */
function dashReset(){P.dashUsed=false;P.dashPending=0;P.dashDir=0;P.dashMoveSteps=0;P.invSteps=0;P.dashTrail=[];P.lastTap=null;dashTimersClear();const g=$L('.pl-ghs');if(g)g.innerHTML='';const h=$L('.pl-ds');if(h){h.className='pl-ds rdy';h.dataset.st='rdy';h.querySelector('.pl-dsn').textContent='×1'}}
function dashTimersClear(){P.dashT.forEach(clearTimeout);P.dashT=[]}
function dashAt(ms,f){const t=setTimeout(()=>{P.dashT=P.dashT.filter(x=>x!==t);f()},ms);P.dashT.push(t)}
function dashFx(){psfx('dash')}
/* ---------- 選單技能 ---------- */
const menuX=()=>Math.max(2,Math.min(800-MENU_W-2,P.px));
// 目前選單的碰撞矩形（展開中只算已露出的高度）
function menuRect(){const k=Math.min(1,(MENU_STEPS-P.menuSteps+1)/MENU_OPEN),h=MENU_H*k,l=menuX();return[l,568-h,l+MENU_W,568]}
function menuReset(){P.menuCd=0;P.menuPending=false;P.menuSteps=0;const m=$L('.pl-sm');if(m)m.hidden=true;drawMenuHud()}
function menuReq(){if(P.st!=='running'||P.stage<MENU_STAGE||P.menuCd>0||P.menuPending)return false;P.menuPending=true;return true}
function menuFx(){snd(clack)}
function menuKill(s){const[l,t,r,b]=menuRect();for(let i=P.drops.length-1;i>=0;i--){const o=P.drops[i];if(s<=o.bs||!o.born)continue;
  if(!o.hb.some(([a,c,d,e])=>o.x+a<r&&o.x+d>l&&o.y+c<b&&o.y+e>t))continue;
  P.drops.splice(i,1);if(P.stats)P.stats.menuKills=(P.stats.menuKills||0)+1;
  if(o.el){const el=o.el,tf=el.style.transform;el.animate([{transform:tf+' scale(1)',opacity:1},{transform:tf+' scale(.2)',opacity:0}],{duration:140,fill:'forwards'}).onfinish=()=>el.remove()}
  if(!P.sim)psfx('pop',{size:'S',k:.8})}}
function drawMenu(){const m=$L('.pl-sm');if(!m)return;const on=P.menuSteps>0&&['running','paused'].includes(P.st);if(m.hidden===on)m.hidden=!on;if(!on)return;
 const k=Math.min(1,(MENU_STEPS-P.menuSteps)/MENU_OPEN);m.style.left=rp(menuX())+'px';m.style.clipPath=`inset(${Math.round((1-k)*100)}% 0 0 0)`}
function drawMenuHud(){const h=$L('.pl-mn');if(!h)return;const show=P.stage>=MENU_STAGE;if(h.hidden===show)h.hidden=!show;if(!show)return;
 // 冷卻中顯示剩餘秒數（無條件進位），可用時顯示 ×1
 const st=P.menuSteps>0?'use':P.menuCd>0?'out':'rdy',tx=P.menuCd>0?Math.ceil(P.menuCd/120)+'s':'×1';if(h.dataset.st!==st){h.dataset.st=st;h.className='pl-mn '+st}const n=h.querySelector('.pl-dsn');if(n.textContent!==tx)n.textContent=tx}
function dashEndFx(){P.invEndGt=P.gt;psfx('dashEnd')}
function dashReq(d){if(P.st!=='running'||P.dashUsed||P.dashPending||(d!==1&&d!==-1))return false;P.dashPending=d;return true}
function alive(){return P.L&&P.L.isConnected&&S.on&&S.zoom&&S.mode==='desk'}
let guard=0;function startLoopGuard(){clearInterval(guard);guard=setInterval(()=>{if(P.st==='idle'){clearInterval(guard);return}if(!P.L||!P.L.isConnected||!S.on||S.mode!=='desk'){hardStop();P.L=null;P.st='idle';P.tbo=false;retryReset();clearInterval(guard)}else if(!S.zoom){hardStop();retryReset();restoreNow()}},250)}
/* ---------- 輸入 ---------- */
addEventListener('keydown',e=>{if(P.st==='idle'||!S.zoom)return;const k=e.key,K=k.length===1?k.toLowerCase():k;
 const inDlg=e.target.closest&&e.target.closest('.pl-dlg');
 if(P.st==='running'||P.st==='countdown'){const C=e.code;
  if(P.cdWait&&!e.repeat&&K!=='Escape'&&K!=='p'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!['Shift','Control','Alt','Meta','CapsLock','NumLock','ScrollLock','Fn','OS','Dead','Unidentified','Process','Tab'].includes(k))cdGo();
  if(['ArrowLeft','KeyA','ArrowRight','KeyD','ShiftLeft','ShiftRight'].includes(C)){e.preventDefault();
   // 自動重複且先前未登記的按鍵（例如關間或對話框期間按住）不帶入本關
   if(e.repeat&&!P.kc.has(C)){e.stopImmediatePropagation();return}P.kc.add(C);
   if(!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&P.st==='running'&&(P.kc.has('ShiftLeft')||P.kc.has('ShiftRight')||e.shiftKey)){const d=dirNow();if(d)dashReq(d)}}
  else if(K==='Escape'||K==='p'){e.preventDefault();if(!e.repeat)pause()}
  else if(k===' '){e.preventDefault();if(!e.repeat)menuReq()}e.stopImmediatePropagation();return}
 if(P.st==='stageclear'||P.st==='scfrozen'||P.st==='intro'){if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(k))e.preventDefault();e.stopImmediatePropagation();return}
 if(['paused','win','exitask'].includes(P.st)){if(K==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;P.resKeys&&P.resKeys.esc&&P.resKeys.esc();return}
  if((K==='Enter'||K===' ')&&!inDlg&&P.st==='paused'){e.preventDefault();e.stopImmediatePropagation();resume();return}
  if(K==='Enter'&&!inDlg&&P.resKeys&&P.resKeys.enter){e.preventDefault();e.stopImmediatePropagation();P.resKeys.enter();return}
  if(!inDlg)e.stopImmediatePropagation();return}
 e.stopImmediatePropagation()},true);
addEventListener('keyup',e=>{if(P.st==='idle')return;P.kc.delete(e.code)},true);
function setupPad(pad){const side=e=>{const r=P.L.getBoundingClientRect();return(e.clientX-r.left)/r.width*800<400?-1:1};
 const show=()=>{const t=$L('.pl-tch');if(!t)return;let l=false,r=false;for(const s of P.tp.values()){if(s<0)l=true;else r=true}if(P.tp.size){t.hidden=false;t.className='pl-tch press'+(l?' L':'')+(r?' R':'')}else if(t.classList.contains('press')){t.classList.add('out');later(120,()=>{if(!P.tp.size&&t.classList.contains('press')){t.hidden=true;t.className='pl-tch'}})}};
 pad.addEventListener('pointerdown',e=>{if(P.st!=='running'&&!(P.st==='countdown'&&!P.cdResume))return;e.preventDefault();if(P.cdWait)cdGo();
  if(P.st==='running'&&P.stage>=MENU_STAGE){const r=P.L.getBoundingClientRect(),k=800/r.width,x=(e.clientX-r.left)*k,y=(e.clientY-r.top)*k;if(y>=548&&x>=P.px-10&&x<=P.px+PW+10){menuReq();return}}const sd=side(e),now=performance.now(),q=P.lastTap,others=P.tp.size>0;
  if(e.pointerType!=='mouse'&&P.st==='running'){if(q&&q.up&&!others&&now-q.upT<=240&&q.side===sd&&Math.hypot(e.clientX-q.x,e.clientY-q.y)<=64){P.lastTap=null;dashReq(sd)}else P.lastTap=others?null:{id:e.pointerId,side:sd,x:e.clientX,y:e.clientY,downT:now,up:false}}else P.lastTap=null;
  try{pad.setPointerCapture(e.pointerId)}catch(_){}P.tp.set(e.pointerId,sd);show()});
 pad.addEventListener('pointermove',e=>{if(P.tp.has(e.pointerId)){const sd=side(e);const q=P.lastTap;if(q&&q.id===e.pointerId&&!q.up&&(sd!==q.side||Math.hypot(e.clientX-q.x,e.clientY-q.y)>16))P.lastTap=null;P.tp.set(e.pointerId,sd);show()}});
 const end=e=>{const q=P.lastTap;if(q&&q.id===e.pointerId&&!q.up){if(e.type==='pointerup'&&performance.now()-q.downT<=160&&side(e)===q.side&&Math.hypot(e.clientX-q.x,e.clientY-q.y)<=16){q.up=true;q.upT=performance.now()}else P.lastTap=null}P.tp.delete(e.pointerId);show()};['pointerup','pointercancel','lostpointercapture'].forEach(t=>pad.addEventListener(t,end));pad.addEventListener('contextmenu',e=>e.preventDefault())}
const autoPause=()=>{P.keys.l=P.keys.r=false;P.kc.clear();P.lastTap=null;if(P.st==='intro')P.introPause=true;else if(P.st==='running'||P.st==='countdown')pause(true);else if(P.st==='stageclear')blurStage()};
addEventListener('blur',autoPause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)autoPause()});
addEventListener('orientationchange',()=>{if(P.st==='running'||P.st==='countdown')pause(true);requestAnimationFrame(refit)});addEventListener('resize',()=>requestAnimationFrame(refit));
addEventListener('pagehide',()=>{hardStop()});
/* ---------- BSOD 童話《桌面王國與開始小騎士》（pspec6 §9）：37 種結局 × 4 種旅程 ---------- */
const STORY={
 fix:{1:['Windoms 95 已停止，因為桌面上發生了一場意外。','Windoms 95 has stopped due to an accident on the desktop.'],3:['很久很久以前，有一個住在螢幕裡的桌面王國。','Once upon a time, a desktop kingdom lived inside a screen.'],
  5:['王國裡有位小騎士，名字叫做「開始」。','A little knight named Start lived in the kingdom.'],6:['它沿著工作列出發，要去城堡喚醒沉睡的公主。','It set off along the taskbar to wake a sleeping princess.'],
  17:['皇家書記官留下了這段紀錄。','The royal scribe left the following record.'],22:['小精靈正在撿回散落的書頁……','The elves are gathering the scattered pages...'],23:['月光仙子正在擦掉最後一行……','The moon fairy is erasing the last line...'],
  25:['好了，這次讓小騎士再試一次吧。','There. Let the little knight try again.'],27:['按任意鍵或點一下畫面，重新開機，再說一次故事。','Press any key or click or tap to reboot and tell the tale again.']},
 cat:{window:['這時，一扇會說話的錯誤視窗從天而降。','Just then, a talking error window fell from the sky.'],virus:['這時，一隻病毒從森林裡斜斜地飛了出來。','Just then, a virus swooped out of the enchanted forest.'],
  trojan:['這時，一匹木馬載著禮物奔向小騎士。','Just then, a Trojan horse came galloping up with a gift.'],fake:['這時，一個偽裝執行檔攔住了小騎士。','Just then, a disguised executable blocked the path.'],
  rogue:['這時，一位自稱來保護王國的流氓軟體出現了。','Just then, a rogue program arrived to protect the kingdom.'],unknown:['這時，故事書裡爬出了一團沒有名字的黑影。','Just then, a nameless shadow crawled out of the book.']},
 moral:{window:['寓意：窗戶可以打開，也可以把人打扁。','Moral: A window can open, and it can flatten you.'],virus:['寓意：來路不明的蘋果，連一口也別咬。','Moral: Never take a bite of an unfamiliar apple.'],
  trojan:['寓意：收到木馬，記得先看看裡面。','Moral: Always look inside a gift horse.'],fake:['寓意：免費的東西，有時候最貴。','Moral: Free things sometimes cost the most.'],
  rogue:['寓意：有些守護者，比惡龍還可怕。','Moral: Some guardians are scarier than dragons.'],unknown:['寓意：故事沒寫完，就還有下一次。','Moral: An unfinished tale can always be told again.']},
 trip:[['它才剛走出村口，連午餐都還沒吃。','It had barely left the village and still had its lunch.'],['它走過了小溪，還替一隻青蛙指了路。','It had crossed a brook and given directions to a frog.'],
  ['它翻過了三座山，已經看得見城堡了。','It had crossed three hills and could see the castle.'],['它已經伸出小手，準備敲響城堡的大門。','Its little hand was already reaching for the castle door.']],
 end:{"WINDOW-01":[["小騎士答應幫忙找檔案。","後來，大家連小騎士也找不到了。"],["The knight offered to help find the missing file.","Soon nobody could find the knight, either."]],"WINDOW-02":[["小騎士拿出了國王親筆簽名的通行證。","守門人看了一眼，拒絕了國王的簽名。"],["The knight showed a pass signed by the king himself.","The gatekeeper denied the king's signature."]],"WINDOW-03":[["小騎士照著魔法書，念出了復活咒語。","可惜最後一頁怎麼也讀不出來。"],["The knight began reading a spell of resurrection.","Sadly, the last page refused to be read."]],"WINDOW-04":[["小騎士努力記住仙女交代的每一句話。","最後，它忘了自己正在躲視窗。"],["The knight remembered every word the fairy had said.","It forgot to dodge the window."]],"WINDOW-05":[["小騎士的口袋裡裝滿了沿路撿來的金幣。","一枚小小的銅板，讓它再也走不動了。"],["The knight had filled its pockets with gold.","One little copper coin stopped it in its tracks."]],"WINDOW-06":[["小騎士想在命運之書寫下幸福的結局。","羽毛筆斷了，墨水全灑在它身上。"],["The knight tried to write a happy ending in the book of fate.","The quill broke and spilled ink all over it."]],"WINDOW-07":[["國王派了七位最聰明的巫師調查這件事。","七位巫師一致認為，事情非常不明。"],["The king sent seven wise wizards to investigate.","All seven agreed that the matter was quite unknown."]],"WINDOW-08":[["公主隔著窗戶，向小騎士揮了揮手。","小騎士從此保持著揮手的姿勢。"],["The princess waved to the knight from her window.","The knight was still waving a hundred years later."]],"WINDOW-09":[["小騎士照著地圖，向左走了三步。","地圖上的路也跟著向左走了三步。"],["The knight took three steps to the left.","The path on the map took three steps to the left, too."]],"WINDOW-10":[["湖中女神送給小騎士一張神奇的磁片。","可惜她忘了先把磁片擦乾。"],["The lady of the lake gave the knight a magic floppy disk.","She had forgotten to dry it first."]],"WINDOW-11":[["小騎士許願，想要一支無敵的軍隊。","光是替士兵準備早餐，王國就破產了。"],["The knight wished for an invincible army.","Buying breakfast for the soldiers bankrupted the kingdom."]],"WINDOW-12":[["一隻白老鼠自告奮勇，要替小騎士帶路。","看見乳酪以後，牠就忘了這回事。"],["A white mouse volunteered to guide the knight.","Then it saw some cheese."]],"WINDOW-13":[["小騎士拔出了石中劍。","國王說，這把劍只能用滑鼠右鍵拔出來。"],["The knight pulled the sword from the stone.","The king said it was a right-click-only sword."]],"WINDOW-14":[["仙女送來了南瓜馬車、玻璃鞋和漂亮禮服。","她把小騎士留在家裡了。"],["The fairy brought a coach, glass slippers and a fine gown.","She had left the knight at home."]],"WINDOW-15":[["小騎士穿上了王國最堅固的盔甲。","盔甲非常安全，裡面的小騎士就不一定了。"],["The knight put on the strongest armor in the kingdom.","The armor survived in perfect condition."]],"WINDOW-16":[["管理王國的老巫師宣布，今天提早下班。","他走的時候，順手把整個王國關掉了。"],["The old wizard decided to finish work early.","On his way out, he switched off the entire kingdom."]],"WINDOW-17":[["國王命令工匠，再造一扇窗戶警告大家。","工匠只好把小騎士裱起來，掛在牆上。"],["The king ordered another window to warn his subjects.","The carpenter framed the knight and hung it on the wall."]],"WINDOW-18":[["小騎士舉起手，大聲喊著：「我就在這裡！」","那扇窗戶循著聲音，準確地砸了下去。"],["The knight raised a hand and shouted, \"I'm right here!\"","The window followed the sound and landed right on target."]],"EXE-01":[["小騎士打了一個噴嚏。","隔天，整座城堡都開始打噴嚏了。"],["The knight sneezed.","By morning, the whole castle was sneezing."]],"EXE-02":[["狐狸說，牠知道一條通往城堡的捷徑。","小騎士跟著牠，走進了狐狸的晚餐裡。"],["The fox promised a shortcut to the castle.","The knight took a shortcut to the fox's supper."]],"EXE-03":[["巫師說，王國裡有個多餘的按鈕。","小騎士還沒問是哪一個，就被最佳化了。"],["The wizard found an unnecessary button in the kingdom.","Before the knight could ask which one, it was optimized away."]],"EXE-04":[["小騎士覺得這顆蘋果好像怪怪的。","咬了一口以後，連小騎士也怪怪的了。"],["The knight thought the apple looked a little weird.","After one bite, so did the knight."]],"EXE-05":[["小騎士喝下了能讓人飛起來的魔法藥水。","飛起來的只有它剛剛吃的早餐。"],["The knight drank a potion that promised to make it fly.","Only its breakfast took flight."]],"EXE-06":[["小騎士把漂亮的木馬牽進了城堡。","半夜，木馬裡又走出了一百匹木馬。"],["The knight led the lovely wooden horse into the castle.","At midnight, a hundred more horses climbed out."]],"EXE-07":[["小騎士騎上了全世界最快的馬。","馬到了城堡，小騎士還留在原地。"],["The knight mounted the fastest horse in the world.","The horse reached the castle. The knight stayed behind."]],"EXE-08":[["森林精靈保證，這匹木馬不需要馬廄。","於是牠直接住進了小騎士的肚子裡。"],["A forest sprite promised that the horse needed no stable.","It moved straight into the knight's stomach."]],"EXE-09":[["寶箱裡有一張紙條，寫著「再打開一個」。","小騎士打開了最後一個寶箱，換自己被關在裡面。"],["A note in the chest said, \"Open one more.\"","The last chest opened wide and swallowed the knight."]],"EXE-10":[["小騎士找到了一座免費入場的遊樂園。","出口的門票，剛好要一整條命。"],["The knight found a fair with free admission.","The price of leaving was exactly one life."]],"EXE-11":[["蜘蛛答應替小騎士把網路拉快一點。","網子果然收得很快。"],["A spider promised the knight a faster web.","The web closed around it very quickly indeed."]],"EXE-12":[["地精說，只要不停挖礦就能成為國王。","小騎士挖得太深，成了地下王國的國王。"],["A goblin promised the knight a crown if it kept mining.","It dug too deep and became king of the underworld."]],"ROGUE-01":[["毒爸說：「這麼晚了，還在外面玩？」","小騎士被帶回家，直到童話結束都不能出門。"],["KingDad asked, \"What are you doing out this late?\"","The knight was grounded for the rest of the fairy tale."]],"ROGUE-02":[["將軍一聲令下，所有按鈕立正站好。","小騎士站得很直，連視窗掉下來都沒有動。"],["The general ordered every button to stand at attention.","The knight did not move, even as the window fell."]],"ROGUE-03":[["管家把城堡打掃得一塵不染。","連門口那顆名叫「開始」的小灰塵也掃掉了。"],["The butler swept the castle until it sparkled.","He even swept away a little speck of dust called Start."]],"ROGUE-04":[["烘焙師保證，一千度能消滅所有病毒。","出爐的小騎士外酥內嫩，完全沒有病毒。"],["The baker promised to kill every virus at a thousand degrees.","The knight came out crispy, tender and completely virus-free."]],"ROGUE-05":[["睡獅說：「公主在睡覺，你也睡一下吧。」","一百年後，公主醒來，開始等小騎士起床。"],["The sleepy lion said, \"The princess is asleep. Join her.\"","A century later, she woke up and waited for the knight."]],"ROGUE-06":[["小騎士終於找到了回家的路。","從此以後，王國裡的每一扇門都通往同一個首頁。"],["The knight finally found the way home.","Ever after, every door in the kingdom led to one homepage."]],"UNKNOWN-00":[["黑影偷偷撕掉了故事的最後一頁。","就連說故事的人，也不知道後來怎麼了。"],["The shadow slipped away with the last page of the book.","Even the storyteller never learned what happened next."]]}};
const LATE=[23,24,25,27];
// 回傳 BSOD 各列純文字（不含 HTML）；肇事資料一律查正式資料表，不信任 snapshot 內的字串
function crashText(sn,en){const L=en?1:0,f2=n=>String(n).padStart(2,'0'),fmt=cs=>`${f2(Math.floor(cs/6000))}:${f2(Math.floor(cs/100)%60)}.${f2(cs%100)}`;
 // 整份 snapshot 視為單一驗證單位：關卡、步數、類別、ID、subtype 任一不合法即完整回退（第 1 關、0 秒、UNKNOWN-00）
 sn=sn&&typeof sn==='object'?sn:{};const id=sn.id,okId=Number.isInteger(id);
 let N=Number.isInteger(sn.stage)&&sn.stage>=1&&sn.stage<=LAST_STAGE?sn.stage:0,ss=sn.stageSteps;
 const okT=N>0&&Number.isInteger(ss)&&ss>=0&&ss<=LEVELS[N-1]*120-1,
  kd=okId&&sn.kind==='window'&&id>=1&&id<=18?'window':okId&&sn.kind==='exe'&&id>=1&&id<=12&&EXE_POOL[id-1][1]===sn.subtype?'exe':okId&&sn.kind==='rogue'&&id>=1&&id<=6?'rogue':null,
  valid=okT&&!!kd;
 if(!valid){N=1;ss=0}
 const T1=LEVELS[N-1],NS1=T1*120,tot=BEFORE[N-1]*120+ss,SV=fmt(Math.floor(ss*100/120+1e-9)),TOTAL=fmt(Math.floor(tot*100/120+1e-9)),LEFT=fmt(Math.ceil((NS1-ss)*100/120-1e-9));
 let K='unknown',cat='unknown',CODE='UNKNOWN-00',who=null;
 if(valid&&kd==='window'){K='window';cat='window';CODE='WINDOW-'+f2(id);const w=POOL[id-1];who=en?w[5]:w[4]}
 else if(valid&&kd==='exe'){K='exe';cat=sn.subtype;CODE='EXE-'+f2(id);const e=EXE_POOL[id-1];who=en?e[3]:e[2]}
 else if(valid&&kd==='rogue'){K='rogue';cat='rogue';CODE='ROGUE-'+f2(id);who=exeName(en?ROGUE[id].en:ROGUE[id].zh)}
 const r9=K==='window'?(en?`It cried, "${who}"`:`它大聲喊著：「${who}」`):K==='exe'?(en?`Its cloak bore the name "${who}".`:`它的斗篷上繡著「${who}」。`):K==='rogue'?(en?`Its calling card read "${who}".`:`它遞來一張名片，上面寫著「${who}」。`):(en?'It had forgotten its own name.':'它連自己的名字都忘記了。');
 const br=ss*5<NS1?0:ss*2<NS1?1:ss*10<NS1*9?2:3,X=STORY,end=X.end[CODE][L],rows={};
 for(const k in X.fix)rows[k]=X.fix[k][L];
 Object.assign(rows,{8:X.cat[K==='exe'?cat:K][L],9:r9,11:X.trip[br][L],12:en?`The little knight survived for ${TOTAL} in all.`:`小騎士一路上總共活了 ${TOTAL}。`,14:end[0],15:end[1],
  18:`*** PLAY STOP / WD95-BUTTON-FLAT / ${CODE}`,19:en?`Chapter ${N}    Traveled ${SV}    Still to go ${LEFT}`:`第 ${N} 章　走了 ${SV}　離城堡還有 ${LEFT}`,20:X.moral[cat][L]});
 const l24=p=>(en?'Binding the storybook again... ':'正在重新裝訂這本童話書…… ')+String(p).padStart(3,' ')+'%';rows[24]=l24(0);
 return{rows,l24,late:LATE,code:CODE,N,SV,TOTAL,LEFT}}
/* ---------- 開發模式（#dev）：選關、指定敵人、固定種子、模擬 ---------- */
if(location.hash==='#dev'){P.devNoAW=true;
 // 完整第 N 關模擬（無 DOM、不會因擊中結束）：mode＝random／still／wallL／wallR
 const simStage=(stage,seed,opt={})=>{if(P.st!=='idle')return null;const keep={RNG,stage:P.stage,T:P.T,px:P.px,st:P.st,lastDir:P.lastDir},bot=mul32((seed^0x9E3779B9)>>>0),mode=opt.mode||(opt.still?'still':'random');RNG=mul32(seed);setStage(stage);P.st='running';P.sim=true;P.simDone=false;P.simHit=0;resetRun();
  if(mode==='wallL')P.px=PXMIN;else if(mode==='wallR')P.px=PXMAX;
  let dir=0,hold=0;const kc=P.kc;try{while(!P.simDone){if(hold<=0){const r=bot();dir=mode==='still'?0:mode==='wallL'?-1:mode==='wallR'?1:r<.4?0:r<.7?-1:1;hold=Math.floor(30+bot()*90)}hold--;kc.clear();if(dir<0)kc.add('KeyA');else if(dir>0)kc.add('KeyD');physStep()}}
  finally{kc.clear();const s=P.stats;s.steps=P.stepCount;s.hits=P.simHit;s.meanN=s.nSamples?s.sumN/s.nSamples:0;P.sim=false;P.drops=[];RNG=keep.RNG;P.stage=keep.stage;P.T=keep.T;P.px=keep.px;P.st=keep.st;P.lastDir=keep.lastDir}return P.stats};
 const sampleKind=(stage,gt,n=1e5)=>{const c=[0,0,0],keep=RNG;RNG=Math.random;for(let i=0;i<n;i++)c[drawW(kindWeights(stage,gt))]++;RNG=keep;return c.map(x=>x/n)};
 const sampleSub=(stage,n=1e5)=>{const W=EXW[stage],ks=['virus','trojan','fake'],c=[0,0,0],keep=RNG;RNG=Math.random;for(let i=0;i<n;i++)c[drawW(ks.map(k=>W[k]))]++;RNG=keep;return c.map(x=>x/n)};
 // 立即生成指定敵人（opt.x＝出生左緣、opt.cx＝落點中心、opt.dir＝斜線方向、opt.y＝起始高度）
 const spawnKind=(kind,id,opt={})=>{const b=dropOf(kind,id);if(!b)return null;let x0=opt.x,dir=opt.dir||(kind==='exe'?1:0);
  if(x0==null){const tcx=opt.cx!=null?opt.cx:cx();if(kind==='exe'){const st=Math.max(2,Math.min(4,P.stage)),[ax,vy]=EXV[st][b.subtype],tHit=(HB.t+b.h-b.bd.b)/vy;x0=tcx-b.w/2-dir*ax*tHit}else x0=Math.max(4,Math.min(796-b.w,tcx-b.w/2))}
  const o=mkTraj(b,x0,dir,P.stepCount+(kind==='exe'&&!opt.now?XPRE:0),opt.stage||P.stage);if(opt.y!=null){o.y0=opt.y;o.ph=buildTraj(o,opt.stage||P.stage);o.ev=o.kind==='rogue'?rgEvents(o):[]}
  const p=poseAt(o,P.stepCount);o.x=p[0];o.y=p[1];o.seq=P.nid++;o.born=kind!=='exe'||!!opt.now;makeDrop(o);drawAll();return o};
 const failKind=(kind,id)=>{const o=spawnKind(dropOf(kind,id)?kind:'window',dropOf(kind,id)?id:1,{now:1})||{};if(!dropOf(kind,id)){o.kind=kind;o.id=id}if(P.st!=='running')P.st='running';fail(o);return o};
 // 正式物理與 poseAt 比對（§10.6）：回傳最大誤差及進入碰撞帶時間差（步）
 // §10.6：以 1/12000 秒細分、直接依速度規則積分的獨立模擬，比對正式物理所用的 poseAt()
 const trajCheck=(kind,id,stage,dir=1)=>{const b=dropOf(kind,id),st=Math.max(2,Math.min(4,stage));let x0=300;if(kind==='exe'){const[ax,vy]=EXV[st][b.subtype];x0=400-b.w/2-dir*ax*(HB.t+b.h-b.bd.b)/vy}
  const o=mkTraj(b,x0,dir,0,stage),[tin,tout]=bandTimes(o),[m,pz]=RMUL[stage]||RMUL[3],M=kind==='rogue'?RMOVE[id]:null,K=100,h=1/(120*K);
  let y=o.y0,x=o.x0,v=kind==='window'?0:kind==='exe'?o.vy:M==='acc'?190*m:0,t=0,pause=-1,paused=false,err=0,sIn=null,sOut=null,sGone=null;const sw=[];
  const vRule=cy=>{for(const s of M){if(s==='pause')continue;if(cy<s[0])return s[1]*m}return 0};
  for(let s=1;s<=12000&&sGone==null;s++){for(let k=0;k<K;k++){
    if(kind==='window'){y+=v*h+.5*GRAV*h*h;v+=GRAV*h}else if(kind==='exe'){y+=o.vy*h;x+=o.vx*h}
    else if(M==='acc'){const a=220*m*m,vm=510*m;if(v<vm){const nv=Math.min(vm,v+a*h);y+=(v+nv)/2*h;v=nv}else y+=v*h}
    else{const iP=M.indexOf('pause');if(iP>=0&&!paused&&pause<0&&y+32>=M[iP-1][0]-1e-9){pause=pz;paused=true;sw.push(['pause',+(t).toFixed(4)])}
     if(pause>0){pause-=h;if(pause<=1e-12){pause=0;sw.push(['wake',+(t+h).toFixed(4)])}}else{const nv=vRule(y+32);if(nv!==v){sw.push([nv,+t.toFixed(4)]);v=nv}y+=v*h}}
    t+=h}
   const p=poseAt(o,s);err=Math.max(err,Math.abs(y-p[1]),Math.abs(x-p[0]));
   if(sIn==null&&p[1]+o.bd.b>HB.t)sIn=s;if(sOut==null&&p[1]+o.bd.t>=HB.b)sOut=s;if(p[1]>600)sGone=s}
  return{err:+err.toFixed(4),enterStep:sIn,predictedEnter:Math.ceil(tin*120-1e-9),exitStep:sOut,predictedExit:Math.ceil(tout*120-1e-9),removeStep:sGone,switches:sw,
   phases:o.ph.map(p=>({t0:+p.t0.toFixed(4),y0:+p.y0.toFixed(2),cy0:+(p.y0+32).toFixed(2),v:p.v,a:p.a,d:+p.d.toFixed(4)})),events:o.ev.map(e=>[+e[0].toFixed(4),e[1]])}};
 // §10.3／10.4：多種子統計（N 組種子 0…N-1）
 const batch=(N=1000,mode='random',stages=[1,2,3,4,5])=>{const out={};
  for(const st of stages){const n=[],z={unsafe:0,forbiddenKind:0,forbiddenId:0,streakViolation:0,bagViolation:0,trajectoryError:0},A={reachFail:0,posReject:0,capWait:0,sched:0,cands:0,posTries:0,rgapId:0,delays:0,delaySec:0,bagFull:0},coRuns=[],br=[],why={},ms={};let mrt=1/0,mw=1/0,mN=0,maxN=0,md=0,steps=new Set(),gap=0,cap={maxWindow:0,maxExe:0,maxRogue:0};
   let coSeeds=0;for(let sd=0;sd<N;sd++){const s=simStage(st,sd,{mode});n.push(s.spawn.window+s.spawn.exe+s.spawn.rogue);steps.add(s.steps);for(const k in z)z[k]+=s[k];for(const k in A)A[k]+=s[k];for(const k in s.why||{})why[k]=(why[k]||0)+s.why[k];
    for(const k in s.maxStreak)ms[k]=Math.max(ms[k]||0,s.maxStreak[k]);for(const k in cap)cap[k]=Math.max(cap[k],s[k]);mrt=Math.min(mrt,s.minReactionTime);mw=Math.min(mw,s.minReachableWidth);mN+=s.meanN;maxN=Math.max(maxN,s.maxN);md=Math.max(md,s.maxSameDirection);gap=Math.max(gap,s.maxRogueGap);if(s.co.cur)s.co.runs.push(s.co.cur/120);if(s.co.hit)coSeeds++;coRuns.push(...s.co.runs);if(br.length<200000)br.push(...s.branch)}
   n.sort((a,b)=>a-b);const q=p=>n[Math.min(n.length-1,Math.floor(p*n.length))];for(const k in A)A[k]=+(A[k]/N).toFixed(2);const qs=(a,p)=>{if(!a.length)return null;const b=[...a].sort((x,y)=>x-y);return+b[Math.min(b.length-1,Math.floor(p*b.length))].toFixed(2)};
   out[st]={seeds:N,mode,steps:[...steps],mean:+(n.reduce((a,b)=>a+b,0)/N).toFixed(2),min:n[0],p5:q(.05),p50:q(.5),p95:q(.95),max:n[N-1],zero:z,avg:A,rejectWhy:why,minReactionTime:+mrt.toFixed(3),minReachableWidth:+mw.toFixed(1),meanOnField:+(mN/N).toFixed(2),maxN,...cap,maxStreak:ms,maxSameDirection:md,maxRogueGap:+gap.toFixed(2),coPresence:st>=4?{seedRatio:+(coSeeds/N).toFixed(3),runs:coRuns.length,durP50:qs(coRuns,.5),durP95:qs(coRuns,.95),durMax:coRuns.length?+Math.max(...coRuns).toFixed(2):null}:null,branchWidth:{n:br.length,p1:qs(br,.01),p5:qs(br,.05),p50:qs(br,.5)}}}
  return out};
 window.__pl={P,batch,DIFF,KW,EXW,EXE_POOL,ROGUE,RROWS,RICO,POOL,SZ,GRAV,HB,LEVELS,FORCED,spawn,bandTimes,poseAt,reachable,sweepHit,collide,physStep,drawAll,popTry,dropOf,makeDrop,mkTraj,dashReq,kindWeights,sampleKind,sampleSub,simStage,trajCheck,crashText,
  retry:()=>retryStage,setRetry:n=>{retryStage=n},
  setStage:n=>{setStage(n);retryStage=P.stage;if(['running','countdown','paused'].includes(P.st))startCountdown('fresh');return P.stage},
  spawnKind,failKind,
  setTime:s=>{P.stepCount=Math.max(0,Math.min(P.T*120-1,Math.round(s*120)));P.gt=P.stepCount/120;P.next=Math.max(P.next,P.gt);P.fq&&P.fq.forEach(f=>{if(f.t<P.gt)f.done=true});drawAll();return P.gt},
  win:()=>{if(P.st!=='running')return;P.stepCount=P.T*120;P.gt=P.T;win()},
  stats:()=>P.stats,setSeed:s=>{RNG=s==null?Math.random:mul32(s)},
  allowAW:on=>{P.devNoAW=!on},noHit:on=>{P.devNoHit=!!on},
  stop:()=>{cancelAnimationFrame(P.raf);P.st='devshot'},
  AW:()=>AW,awSave,awLoad:()=>{AW=awLoad();return AW}}}
PL._aw={grant:awGrant,get:()=>AW,save:awSave,reload:()=>{AW=awLoad()},G};
})();
/* ---------- 牆上的錦旗 ----------
   書法字形：LXGW WenKai TC（霞鶩文楷 TC）v1.530，Copyright 2024 LXGW，
   SIL Open Font License 1.1（https://openfontlicense.org）。字形輪廓預先轉為 SVG 路徑，存於 pen-glyphs.js。 */
(()=>{
'use strict';
if(typeof THREE==='undefined'||typeof PEN_G==='undefined'||!window.__G)return;
const{WI,R,ico,S,esc,tick,clack,tone,nz,viaSpk,calInfo,zoom,tbu,clk,scrZ,$,T2,sm,prop,grp,BACKD,scene,cam,rc,setNdc,scrPos,V,PI,cv,CAL,ZF,zfEnter,zfExit,zfCam,uiModal,MODALS,setM,curN}=window.__G||{};
const START='開始按鈕在工作列閃躲惡意程式',SNAKE='由小到大吃齊花色化為龍',ABACUS=n=>`三十秒內撥珠答對${n}題`;
const flag=(b,l,d,big,side,seed,name,how)=>({b,l,d,big,side,seed,name,how});
const FLAGS={
 play:{title:['開始大逃亡','Start Button Panic'],about:'The Start button dodges malicious programs on the taskbar.',tiers:{
  30:flag('#008343','#13A05A','#005D31','季軍',START,60,['季軍','Third Place'],['第 3 關','Stage 3']),
  60:flag('#282CC7','#4248E8','#151A91','亞軍',START,120,['亞軍','Second Place'],['第 4 關','Stage 4']),
  120:flag('#D92B28','#F34235','#A5191D','冠軍',START,180,['冠軍','First Place'],['第 5 關','Stage 5'])}},
 calc:{title:['小算盤','Abacus'],about:'Move the beads to answer within 30 seconds.',tiers:{
  4:flag('#007C7C','#149A98','#00565A','巧算',ABACUS('四'),204,['巧算','Quick Fingers'],['答對 4 題','4 correct']),
  7:flag('#6A2A9A','#8644B8','#47186C','妙算',ABACUS('七'),207,['妙算','Sharp Mind'],['答對 7 題','7 correct']),
  10:flag('#8E1B3A','#AE3152','#5F0E24','神算',ABACUS('十'),210,['神算','Abacus Master'],['答對 10 題','10 correct'])}},
 sol:{title:['接龍','Solitaire'],about:'Eat a suit from low to high and become a dragon.',tiers:{
  1:flag('#1C8F1C','#35AD30','#0F6412','潛龍',SNAKE,301,['潛龍','Hidden Dragon'],['完成 1 條龍','1 dragon']),
  2:flag('#E06A00','#F58A20','#A84B00','見龍',SNAKE,302,['見龍','Rising Dragon'],['完成 2 條龍','2 dragons']),
  3:flag('#D3161A','#EE3A34','#9A0C12','躍龍',SNAKE,303,['躍龍','Leaping Dragon'],['完成 3 條龍','3 dragons']),
  4:flag('#345B80','#4A769F','#22405C','飛龍',SNAKE,304,['飛龍','Flying Dragon'],['完成 4 條龍','4 dragons'])}}};
const INK='#FFFDF2';
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mul=seed=>{let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
const P2={};const path=ch=>P2[ch]||(P2[ch]=new Path2D(PEN_G[ch]));
function glyph(x,ch,cx,cy,sz,al,dil){if(!PEN_G[ch])return;x.save();x.globalAlpha=al;x.translate(cx,cy);x.scale(sz/1000,sz/1000);x.fillStyle=INK;x.fill(path(ch));if(dil){x.strokeStyle=INK;x.lineJoin='round';x.lineWidth=1.4*1000/sz;x.stroke(path(ch))}x.restore()}
function group(x,s,cx,cy,sz,al){const n=s.length,adv=.6*sz;[...s].forEach((c,i)=>glyph(x,c,cx+(i-(n-1)/2)*adv,cy,sz,al))}
const outline=x=>{x.beginPath();x.moveTo(0,0);x.lineTo(360,0);x.lineTo(360,480);x.lineTo(180,535);x.lineTo(0,480);x.closePath()};
/* 旗面圖稿：360×540 邏輯座標 */
function drawCloth(x,C,date){const R=mul(0x1999+C.seed);
 x.save();outline(x);x.clip();
 x.fillStyle=C.b;x.fillRect(0,0,360,540);
 // 自然垂褶
 for(let i=0;i<7;i++){const cx=20+i*52+R()*20,w=18+R()*26,g=x.createLinearGradient(cx-w,0,cx+w,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.5,i%2?C.l:C.d);g.addColorStop(1,'rgba(0,0,0,0)');x.globalAlpha=.10+R()*.06;x.fillStyle=g;x.fillRect(cx-w,15,w*2,525)}
 x.globalAlpha=1;
 // 布紋纖維
 x.fillStyle='rgba(255,255,255,.02)';for(let y=15;y<540;y+=1.5)x.fillRect(0,y,360,.5);x.fillStyle='rgba(0,0,0,.02)';for(let a=0;a<360;a+=1.5)x.fillRect(a,15,.5,525);
 // 上緣摺痕
 x.strokeStyle='rgba(0,0,0,.07)';x.lineWidth=.8;for(let i=0;i<9;i++){const a=R()*360;x.beginPath();x.moveTo(a,16);x.lineTo(a+(R()-.5)*14,16+8+R()*12);x.stroke()}
 glyph(x,C.big[0],182,158,145,1,true);glyph(x,C.big[1],182,368,151,1,true);
 const gap=Math.min(40,390/(C.side.length-1));[...C.side].forEach((c,i)=>glyph(x,c,326,49+i*gap,gap*22/30,.98));
 [...'製作人'].forEach((c,i)=>glyph(x,c,72,248+i*34,30,1));[...'托尼白'].forEach((c,i)=>glyph(x,c,72,370+i*36,32,1));
 ['中','華','民','國','88','年',String(date.month),'月',String(date.day),'日'].forEach((s,i)=>{const y=292+i*19;if(s.length>1||/\d/.test(s))group(x,s,29,y,18,.96);else glyph(x,s,29,y,18,.96)});
 // 上方白色縫帶
 x.fillStyle='#F0ECE0';x.fillRect(0,0,360,15);x.fillStyle='#FFFAEF';x.fillRect(0,1,360,1.2);x.fillStyle='#C8C0AA';x.fillRect(0,14,360,1);
 x.setLineDash([2,2]);x.lineWidth=1;x.strokeStyle='rgba(140,130,110,.25)';x.beginPath();x.moveTo(0,8.5);x.lineTo(360,8.5);x.stroke();x.strokeStyle=hexA(C.d,.25);x.beginPath();x.moveTo(0,18.5);x.lineTo(360,18.5);x.stroke();
 // 下緣金色編帶（V 型，寬 8）
 x.setLineDash([]);x.beginPath();x.moveTo(-2,480.6);x.lineTo(180,535.6);x.lineTo(362,480.6);x.lineWidth=16;x.strokeStyle='#EDB51F';x.stroke();
 x.lineWidth=1.2;x.strokeStyle='#A96A08';x.beginPath();x.moveTo(-2,472.5);x.lineTo(180,527.5);x.lineTo(362,472.5);x.stroke();
 x.strokeStyle='rgba(255,226,106,.9)';x.lineWidth=.8;x.beginPath();x.moveTo(-2,475.5);x.lineTo(180,530.5);x.lineTo(362,475.5);x.stroke();
 x.strokeStyle='rgba(169,106,8,.55)';x.lineWidth=.7;for(let a=0;a<=360;a+=3.2){const yb=a<=180?480+55*a/180:480+55*(360-a)/180;x.beginPath();x.moveTo(a-1.6,yb-7);x.lineTo(a+1.2,yb-1);x.stroke()}
 x.setLineDash([2,2]);x.lineWidth=1;x.strokeStyle=hexA(C.d,.25);x.beginPath();x.moveTo(0,469);x.lineTo(180,524);x.lineTo(360,469);x.stroke();x.setLineDash([]);
 x.restore()}
function hexA(h,a){const[r,g,b]=hex(h);return`rgba(${r},${g},${b},${a})`}
/* 布面光照：每個邏輯像素一個亮度係數（含 ±2.5% 雜訊、左右 4px 變暗 7%），白字一起受影響 */
function shade(x,TSs,seed){const c=x.canvas,W=c.width,H=c.height,id=x.getImageData(0,0,W,H),d=id.data,R=mul(seed),LW=360,LH=540,k=new Float32Array(LW*LH);
 for(let y=0;y<LH;y++)for(let a=0;a<LW;a++){let b=1+.024*Math.sin(a*.085+y*.009)+.018*Math.sin(a*.173-y*.012)+.014*Math.sin(y*.062+a*.021);b*=1+(R()*2-1)*.025;if(a<4||a>=LW-4)b*=.93;k[y*LW+a]=b}
 for(let py=0;py<H;py++){const ly=Math.min(LH-1,(py/TSs)|0);for(let px=0;px<W;px++){const i=(py*W+px)*4;if(!d[i+3])continue;const f=k[ly*LW+Math.min(LW-1,(px/TSs)|0)];d[i]=Math.min(255,d[i]*f);d[i+1]=Math.min(255,d[i+1]*f);d[i+2]=Math.min(255,d[i+2]*f)}}
 x.putImageData(id,0,0)}
const TEX={};
function clothTex(g,T,date){const k=g+T+':'+date.month+'/'+date.day,C=FLAGS[g].tiers[T];if(TEX[k])return TEX[k];const t=T2(360,540,x=>drawCloth(x,C,date));const cx=t.image.getContext('2d');shade(cx,t.image.width/360,0xA11+C.seed);t.needsUpdate=true;TEX[k]=t;return t}
/* ---------- 幾何 ---------- */
// 合併多個幾何（套用矩陣、可選頂點色）
function merge(list){let n=0;const L=list.map(([g,m,c])=>{g=g.index?g.toNonIndexed():g;if(m)g.applyMatrix4(m);n+=g.attributes.position.count;return[g,c]});
 const P=new Float32Array(n*3),N=new Float32Array(n*3),Cc=new Float32Array(n*3);let o=0;
 for(const[g,c]of L){const p=g.attributes.position,nn=g.attributes.normal,col=new THREE.Color(c||'#ffffff').convertSRGBToLinear();for(let i=0;i<p.count;i++){P.set([p.getX(i),p.getY(i),p.getZ(i)],(o+i)*3);N.set([nn.getX(i),nn.getY(i),nn.getZ(i)],(o+i)*3);Cc.set([col.r,col.g,col.b],(o+i)*3)}o+=p.count}
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));G.setAttribute('color',new THREE.BufferAttribute(Cc,3));return G}
const M4=()=>new THREE.Matrix4();
function strand(x0,y0,z0,x1,y1,z1,r){const a=new THREE.Vector3(x0,y0,z0),b=new THREE.Vector3(x1,y1,z1),len=a.distanceTo(b),g=new THREE.CylinderGeometry(r,r*.8,len,3,1,true),m=M4(),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize());m.compose(a.clone().add(b).multiplyScalar(.5),q,new THREE.Vector3(1,1,1));return[g,m]}
const zAt=(u,v)=>.055+.009*Math.sin(6*Math.PI*u+1.6*v)+.005*Math.sin(13*Math.PI*u-3.2*v)+.006*v*v;
const botY=u=>480+55*(1-Math.abs(2*u-1));
function clothGeo(){const SX=32,SY=48,P=[],U=[],I=[];for(let j=0;j<=SY;j++)for(let i=0;i<=SX;i++){const u=i/SX,v=j/SY,by=botY(u),py=v*by;P.push((u-.5)*1.12,-.47-py*1.12/360+.46,zAt(u,v)-.071);U.push(u,1-py/540)}
 for(let j=0;j<SY;j++)for(let i=0;i<SX;i++){const a=j*(SX+1)+i,b=a+1,c=a+SX+1,d=c+1;I.push(a,c,b,b,c,d)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g}
// 旗面邊緣上的點（局部座標，相對於橫桿樞紐）
const edgePt=u=>{const by=botY(u);return[(u-.5)*1.12,-.47-by*1.12/360+.46,zAt(u,1)-.071]};
function build(g){const root=prop(-2.9,3.63,-3.2,0);root.name='pennant-'+g;root.visible=false;
 const pivot=grp(0,-.46,.071,root);
 const front=new THREE.Mesh(clothGeo(),sm({roughness:.91,envMapIntensity:.12,side:THREE.FrontSide}));
 const back=new THREE.Mesh(front.geometry,sm({roughness:.91,envMapIntensity:.12,side:THREE.BackSide,color:'#555'}));
 pivot.add(front,back);
 // 下方流蘇＋金色編帶（跟著布面動）
 const GL=['#F1B516','#FFDF4B','#AB7008'],R=mul(0x7A55E1),fr=[];
 for(let k=0;k<64;k++){const u=(k+.5)/64,[x,y,z]=edgePt(u),len=.14+(R()*2-1)*.015,sw=(R()*2-1)*.009,c=GL[k%3];fr.push([...strand(x-.003,y,z+.004,x-.002+sw,y-len,z+.006,.0022),c],[...strand(x+.003,y,z+.004,x+.002+sw,y-len+.004,z+.006,.0022),c])}
 {const pts=[0,.25,.5,.75,1].map(u=>new THREE.Vector3(...edgePt(u)).add(new THREE.Vector3(0,.012,.006)));fr.push([new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,false,'catmullrom',0),24,.014,5,false),null,'#EDB51F'])}
 const gm=sm({roughness:.65,metalness:.04,envMapIntensity:.2,vertexColors:true});
 const fringe=new THREE.Mesh(merge(fr),gm);pivot.add(fringe);
 // 白色布帶包住橫桿中段＋象牙白橫桿＋梭形端頭
 const iv=[];{const c=new THREE.CylinderGeometry(.025,.025,1.30,12),m=M4().makeRotationZ(Math.PI/2);iv.push([c,m,'#EEE6D0'])}
 {const c=new THREE.CylinderGeometry(.031,.031,1.12,12,1,true),m=M4().makeRotationZ(Math.PI/2);iv.push([c,m,'#F0ECE0'])}
 for(const s of[-1,1]){const g=new THREE.SphereGeometry(.034,12,8),m=M4().compose(new THREE.Vector3(s*.675,0,0),new THREE.Quaternion(),new THREE.Vector3(.025/.034,1,1));iv.push([g,m,'#EEE6D0'])}
 const bar=new THREE.Mesh(merge(iv),sm({roughness:.73,envMapIntensity:.15,vertexColors:true}));bar.position.set(0,-.46,.071);root.add(bar);
 // 吊繩、左右繩結與流蘇（不動）
 const gs=[];const rope=pts=>gs.push([new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),16,.009,6,false),null,'#F1B516']);
 rope([[0,0,.085],[-.16,-.07,.089],[-.40,-.252,.082],[-.60,-.455,.075]]);rope([[0,0,.085],[.17,-.08,.089],[.42,-.262,.082],[.60,-.455,.075]]);
 const R2=mul(0x5EED);for(const s of[-1,1]){const kx=s*.70,ky=-.50,kz=.075,spread=s<0?.07:.12;gs.push([new THREE.SphereGeometry(.026,10,8),M4().makeTranslation(kx,ky,kz),'#EDB51F']);
  for(let i=0;i<12;i++){const t=i/11,len=.18+R2()*.07,ex=kx+s*spread*t+(R2()-.5)*.02;gs.push([...strand(kx,ky-.015,kz,ex,ky-.015-len,kz+(R2()-.5)*.02,.0045),GL[i%3]])}}
 const ropeM=new THREE.Mesh(merge(gs),gm);root.add(ropeM);
 const nail=new THREE.Mesh(new THREE.SphereGeometry(.022,12,8,0,Math.PI*2,0,Math.PI/2),sm({color:'#4A4A48',roughness:.52,metalness:.45,envMapIntensity:.18}));nail.rotation.x=Math.PI/2;nail.position.z=.085;root.add(nail);
 root.traverse(o=>{if(o.isMesh){o.userData.noPick=1;o.userData.noFix=1;o.castShadow=true;o.receiveShadow=true}});
 return{g,root,pivot,front,back,cur:null}}
const AWx=()=>window.PL&&PL._aw,WS={},MONTH=['January','February','March','April','May','June','July','August','September','October','November','December'];
let busy=0,hov=null;
const rec=g=>AWx().get().games[g],earned=g=>Object.keys(FLAGS[g].tiers).map(Number).filter(T=>rec(g).earned[T]);
function refresh(){if(!AWx())return;for(const g in FLAGS){const E=earned(g);if(!E.length){if(WS[g])WS[g].root.visible=false;continue}
 const w=WS[g]||(WS[g]=build(g)),sel=rec(g).selected;setTex(w,E.includes(sel)?sel:Math.max(...E));w.root.visible=true}
 const up=Object.keys(FLAGS).map(g=>WS[g]).filter(w=>w&&w.root.visible),[x,gap,k]=up.length>2?[-2.57,1.13,.78]:[-2.9,1.65,1];up.forEach((w,i)=>{w.root.position.x=x-i*gap;w.root.scale.setScalar(k)})}
function setTex(w,T){w.front.material.map=clothTex(w.g,T,rec(w.g).earned[T]);w.front.material.needsUpdate=true;w.back.material.color.set(FLAGS[w.g].tiers[T].d);w.cur=T}
function rect(w){if(!w||!w.root.visible)return null;w.root.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(w.pivot),xs=[],ys=[];
 for(const x of[b.min.x,b.max.x])for(const y of[b.min.y,b.max.y])for(const z of[b.min.z,b.max.z]){const p=scrPos(V(x,y,z));xs.push(p[0]);ys.push(p[1])}return{l:Math.min(...xs),r:Math.max(...xs),t:Math.min(...ys),b:Math.max(...ys)}}
function canUse(){return Object.values(WS).some(w=>w.root.visible)&&BACKD.visible&&!S.title&&!S.intro&&curN()==='root'&&!S.zoom&&!S.sel&&!S.cd&&!S.pdrag&&!(CAL.on||CAL.out||ZF.on||ZF.out)&&!$('#man').classList.contains('open')&&setM.hidden&&!MODALS.length}
const inside=(o,w)=>{while(o){if(o===w.pivot)return true;o=o.parent}return false};
function hit(x,y,touch){const L=[];let best=null;
 for(const w of Object.values(WS)){const r=rect(w);if(!r)continue;const pad=touch?Math.max(0,(44-(r.r-r.l))/2,(44-(r.b-r.t))/2,6):0;if(x<r.l-pad||x>r.r+pad||y<r.t-pad||y>r.b+pad)continue;const cx=(r.l+r.r)/2,d=Math.abs(x-cx);if(!best||d<best.d)best={w,d,cx,cy:(r.t+r.b)/2}}
 if(!best)return null;scene.traverseVisible(o=>{if(o.isMesh&&o.layers.test(cam.layers))L.push(o)});
 const first=(a,b)=>{setNdc(a,b);const h=rc.intersectObjects(L,false)[0];return h&&h.object},o=first(x,y);if(inside(o,best.w))return best.w;
 return touch&&o&&o.userData.isBackWall&&inside(first(best.cx,best.cy),best.w)?best.w:null}
const tip=document.createElement('div');tip.id='pen-tip';tip.setAttribute('aria-hidden','true');document.body.appendChild(tip);
function tipHTML(w,touch){const F=FLAGS[w.g],C=F.tiers[w.cur];let h=`<b>${LZ(...F.title)}</b><span>${LZ(`${C.name[0]} · ${C.how[0]}`,`${C.name[1]} · ${C.how[1]}`)}</span>`;h+=`<span>${touch?LZ('點按查看錦旗','Tap to view'):LZ('點擊查看錦旗','Click to view')}</span>`;return h}
let tipT=0,tipX=0,tipY=0,tipHideT=0;
function tipShow(p,x,y,touch,ms){tip.innerHTML=tipHTML(p,touch);tip.classList.add('on');const w=tip.offsetWidth,h=tip.offsetHeight;let l=x+12,t=y+12;if(l+w>innerWidth-8)l=x-12-w;if(t+h>innerHeight-8)t=y-12-h;tip.style.left=Math.max(8,l)+'px';tip.style.top=Math.max(8,t)+'px';clearTimeout(tipHideT);if(ms)tipHideT=setTimeout(tipHide,ms)}
function tipHide(){clearTimeout(tipT);tip.classList.remove('on')}
function setHov(on){if(on===hov)return;if(hov){hov.front.material.color.setScalar(1);tipHide()}hov=on;if(on)on.front.material.color.setScalar(1.06);cv.style.cursor=on?'pointer':(cv.style.cursor==='pointer'?'':cv.style.cursor);if(!on)tipHide()}
let mvQ=null;
cv.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;if(e.buttons){setHov(null);return}mvQ=[e.clientX,e.clientY];if(mvQ.raf)return;requestAnimationFrame(()=>{const q=mvQ;mvQ=null;if(!q)return;const on=canUse()?hit(q[0],q[1],false):null;setHov(on);if(on){tipX=q[0];tipY=q[1];if(tip.classList.contains('on'))tipShow(on,tipX,tipY,false);else{clearTimeout(tipT);tipT=setTimeout(()=>{if(hov)tipShow(hov,tipX,tipY,false)},150)}}})});
cv.addEventListener('pointerleave',()=>setHov(null));
let down=null;
cv.addEventListener('pointerdown',e=>{down=null;if(e.button!==0&&e.pointerType==='mouse')return;if(!canUse())return;const touch=e.pointerType!=='mouse';const w=hit(e.clientX,e.clientY,touch);if(w)down={w,x:e.clientX,y:e.clientY,t:performance.now(),touch,id:e.pointerId}},true);
function click(x,y){if(!down)return false;const d=down;down=null;if(Math.hypot(x-d.x,y-d.y)>=6||performance.now()-d.t>=450||!canUse())return false;fEnter(d.w);return true}
function anim(w,n,after){busy=1;try{nz(.12,2200,.7,.11)}catch(_){}const P=w.pivot,deg=Math.PI/180;
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){setTex(w,n);busy=0;after();return}
 const t0=performance.now(),K=[[0,0],[90,-5],[250,1.5],[380,0]];let swapped=false;
 const f=()=>{const t=performance.now()-t0;if(t>=90&&!swapped){swapped=true;setTex(w,n);after()}let a=0;for(let i=1;i<K.length;i++)if(t<K[i][0]){const u=(t-K[i-1][0])/(K[i][0]-K[i-1][0]),e=.5-.5*Math.cos(Math.PI*u);a=K[i-1][1]+(K[i][1]-K[i-1][1])*e;break}
  P.rotation.x=a*deg;if(t<380)requestAnimationFrame(f);else{P.rotation.x=0;busy=0}};requestAnimationFrame(f)}
const FU=document.createElement('div');FU.id='pen-ui';FU.setAttribute('role','dialog');FU.setAttribute('aria-modal','true');FU.hidden=true;
FU.innerHTML='<button id="pen-back" class="game-button" type="button"><svg viewBox="0 0 14 12" aria-hidden="true"><path d="M13 6H2M6.5 1.5 2 6l4.5 4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"/></svg><span class="lb"></span></button><div id="pen-pad"></div><div id="pen-nav"><button id="pen-next" class="game-button" type="button"></button></div><div id="pen-live" class="visually-hidden" aria-live="polite"></div>';
document.body.appendChild(FU);
const FB=FU.querySelector('#pen-back'),FP=FU.querySelector('#pen-pad'),FN=FU.querySelector('#pen-next'),FL=FU.querySelector('#pen-live'),fRM=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
let F=null,fRdy=false,fM=null,fRAF=0,fBG=null;
function fTexts(){const F0=FLAGS[F.g],C=F0.tiers[F.cur],many=earned(F.g).length>1;FU.setAttribute('aria-label',LZ(`${F0.title[0]}錦旗`,`${F0.title[1]} pennant`));FB.querySelector('.lb').textContent=LZ('返回','Back');FN.textContent=LZ('換一面','Next pennant');FN.parentElement.hidden=!many;FP.classList.toggle('sw',many);return LZ(`${C.name[0]}，${C.how[0]}`,`${C.name[1]}, ${C.how[1]}`)}
function fPad(){if(F&&!FU.hidden){const r=rect(F),st=FP.style;if(r){st.left=r.l+'px';st.top=r.t+'px';st.width=Math.max(0,r.r-r.l)+'px';st.height=Math.max(0,r.b-r.t)+'px'}fRAF=requestAnimationFrame(fPad)}else fRAF=0}
function fEnter(w){if(!zfEnter(w.root,()=>zfCam(w.root,[0,-1.14,.07],1.7,2.4)))return;setHov(null);F=w;fRdy=false;FL.textContent='';fTexts();FU.classList.remove('on');FU.hidden=false;if(!fRAF)fPad();
 fM=uiModal(FU,{ret:()=>$('#bset'),first:FB,onEsc:fExit});const rm=fRM();setTimeout(()=>{if(F)FU.classList.add('on')},rm?0:500);setTimeout(()=>{if(F)fRdy=true},rm?0:650)}
function fExit(){if(!F)return;F=null;fRdy=false;tipHide();FU.classList.remove('on');if(fM){const m=fM;fM=null;m.close()}setTimeout(()=>{if(!F)FU.hidden=true},fRM()?0:100);zfExit()}
function fNext(x,y){if(!F||!fRdy||busy)return;const w=F,E=earned(w.g);if(E.length<2)return;const n=E[(E.indexOf(w.cur)+1)%E.length];rec(w.g).selected=n;AWx().save();anim(w,n,()=>{if(F!==w)return;FL.textContent=fTexts();if(x!=null)tipShow(w,x,y,true,1600)})}
FB.onclick=fExit;FN.onclick=()=>fNext();
FP.addEventListener('click',e=>{if(e.detail)fNext(e.clientX,e.clientY)});
FU.addEventListener('pointerdown',e=>{fBG=e.target===FU?e.pointerId:null});FU.addEventListener('pointerup',e=>{if(fBG!==null&&e.pointerId===fBG&&e.target===FU&&fRdy)fExit();fBG=null});
FU.addEventListener('wheel',e=>e.preventDefault(),{passive:false});
function preview(g,T,w,h){const e=AWx()&&rec(g).earned[T];if(!e)return null;const F=FLAGS[g],C=F.tiers[T],t=clothTex(g,T,e),dpr=Math.max(2,devicePixelRatio||1),c=document.createElement('canvas');c.width=w*dpr;c.height=h*dpr;c.style.width=w+'px';c.style.height=h+'px';c.setAttribute('role','img');
 c.setAttribute('aria-label',LZ(`${C.name[0]}錦旗，${F.title[0]}，${C.how[0]}。${C.side}。製作人托尼白。中華民國88年${e.month}月${e.day}日。`,`${C.name[1]} pennant, ${F.title[1]}, ${C.how[1]}. ${F.about} Producer Tony Pai. ${MONTH[e.month-1]} ${e.day}, 1999.`));
 const x=c.getContext('2d');x.scale(dpr,dpr);const k=h/2.33,cx=w/2,top=4,S2=v=>v*k,fw=S2(1.12),fh=fw*540/360,fy=top+S2(.47),fx=cx-fw/2;
 x.strokeStyle='#C99512';x.lineWidth=Math.max(1,S2(.018));x.beginPath();x.moveTo(cx-S2(.6),top+S2(.455));x.quadraticCurveTo(cx-S2(.2),top+S2(.05),cx,top);x.quadraticCurveTo(cx+S2(.2),top+S2(.05),cx+S2(.6),top+S2(.455));x.stroke();
 x.fillStyle='#4A4A48';x.beginPath();x.arc(cx,top,Math.max(1.5,S2(.022)),0,7);x.fill();
 const GL=['#F1B516','#FFDF4B','#AB7008'];x.lineWidth=Math.max(.6,S2(.008));
 for(const s of[-1,1]){const kx=cx+s*S2(.70),ky=top+S2(.50);for(let i=0;i<12;i++){const tt=i/11;x.strokeStyle=GL[i%3];x.beginPath();x.moveTo(kx,ky);x.lineTo(kx+s*S2(s<0?.07:.12)*tt,ky+S2(.2+.03*Math.sin(i)));x.stroke()}x.fillStyle='#EDB51F';x.beginPath();x.arc(kx,ky,S2(.026),0,7);x.fill()}
 x.drawImage(t.image,fx,fy,fw,fh);
 for(let i=0;i<48;i++){const u=(i+.5)/48,by=botY(u)/540*fh;x.strokeStyle=GL[i%3];x.beginPath();x.moveTo(fx+u*fw,fy+by-1);x.lineTo(fx+u*fw,fy+by+S2(.14));x.stroke()}
 x.fillStyle='#EEE6D0';x.fillRect(cx-S2(.65),top+S2(.435),S2(1.3),Math.max(2,S2(.05)));x.fillStyle='#AA9C7B';x.fillRect(cx-S2(.65),top+S2(.435)+Math.max(2,S2(.05))-1,S2(1.3),1);
 return c}
window.PEN={refresh,preview,click,hit:(x,y,t)=>(hit(x,y,!!t)||{}).g,cur:g=>WS[g]&&WS[g].cur,rect:g=>rect(WS[g])};
refresh();
})();
