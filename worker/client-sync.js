// 暫停中：遊戲端的雲端同步程式（原本放在 index.html 的 loadSave() 之後），設定選單另需
// <button class="b game-button srow" id="bacct" type="button" hidden data-noi18n></button>（放在 #bclr 前）
/* ---------- 雲端存檔：登入 Google 後，把存檔同步到 Cloudflare D1（/api/*；本機開發沒有 API，按鈕就不出現） ---------- */
const CLOUD=(()=>{const KEYS=['1999-save-v1','1999-awards-v1','1999-awards-v2'],MK='1999-sync',btn=$('#bacct');let user=null,ready=false,busy=false,hold=false;
 const hsh=t=>{let h=2166136261;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)};
 const snapL=()=>{const d={};KEYS.forEach(k=>{let v=null;try{v=localStorage.getItem(k)}catch(_){}d[k]=v});return d};
 const meta=()=>{try{return JSON.parse(localStorage.getItem(MK)||'null')||{}}catch(_){return{}}},setMeta=m=>{try{localStorage.setItem(MK,JSON.stringify(m))}catch(_){}};
 // 本機變更偵測：內容雜湊（lh）變了就記下變更時間（ts）；sh＝最後一次和雲端一致的雜湊
 function poll(){const d=snapL(),h=hsh(JSON.stringify(d)),m=meta();if(m.lh!==h){m.lh=h;m.ts=Date.now();setMeta(m)}return{d,h,m}}
 function label(){if(!btn)return;btn.hidden=!ready;btn.textContent=user?LZ(`登出（${user.name||'Google'}）`,`Sign out (${user.name||'Google'})`):LZ('用 Google 登入，雲端存檔','Sign in with Google to save online')}
 async function push(keep){if(!user||hold||busy)return;const{d,h,m}=poll();if(m.sh===h)return;busy=true;
  try{const r=await fetch('/api/save',{method:'PUT',credentials:'same-origin',keepalive:!!keep,headers:{'content-type':'application/json'},body:JSON.stringify({data:d,ts:m.ts})});
   if(r.ok){const q=meta();if(q.lh===h){q.sh=h;setMeta(q)}}else if(r.status===409)hold=true;else if(r.status===401){user=null;label()}}catch(_){}finally{busy=false}}
 function apply(data,ts){KEYS.forEach(k=>{const v=data[k];try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(_){}});const h=hsh(JSON.stringify(snapL()));setMeta({lh:h,sh:h,ts})}
 async function init(){if(/[?&]login=/.test(location.search))history.replaceState(null,'',location.pathname+location.hash);
  let j=null;try{const r=await fetch('/api/me',{credentials:'same-origin'});if(r.ok&&/json/.test(r.headers.get('content-type')||''))j=await r.json()}catch(_){}
  if(!j||!j.login)return;ready=true;user=j.user;label();if(!user)return;
  const{h,m}=poll();let sv=null;try{const r=await fetch('/api/save',{credentials:'same-origin'});if(r.ok)sv=await r.json()}catch(_){}if(!sv)return;
  if(sv.data&&sv.ts>(m.ts||0)){const sh=hsh(JSON.stringify(Object.fromEntries(KEYS.map(k=>[k,sv.data[k]??null]))));
   // 雲端比較新：還在標題畫面就套用並重新載入；已經進遊戲就暫停同步，不拿舊進度覆蓋雲端
   if(sh!==h){if(S.title===1){noSave=true;apply(sv.data,sv.ts);location.reload()}else hold=true;return}
   setMeta({...m,sh:h,ts:sv.ts});return}
  push()}
 if(btn)btn.onclick=async()=>{tick();if(user){try{await fetch('/api/auth/logout',{method:'POST',credentials:'same-origin'})}catch(_){}user=null;label()}else{save();location.href='/api/auth/login'}};
 setInterval(()=>{poll();push()},15000);addEventListener('pagehide',()=>push(true));document.addEventListener('visibilitychange',()=>{if(document.hidden)push(true)});
 init();return{state:()=>({user,ready,hold,meta:meta()})}})();

