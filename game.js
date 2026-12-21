(function(){
'use strict';
var $=function(id){return document.getElementById(id);};
var LW=window.LEVEL_WORDS||[];

/* ---------- 指法資料 ---------- */
var FINGER_NAME=['左手小指','左手無名指','左手中指','左手食指','右手食指','右手中指','右手無名指','右手小指'];
var KEY_FINGER={q:0,a:0,z:0,w:1,s:1,x:1,e:2,d:2,c:2,r:3,f:3,v:3,t:3,g:3,b:3,y:4,h:4,n:4,u:4,j:4,m:4,i:5,k:5,o:6,l:6,p:7};
var KEY_MOVE={q:'往上',a:'不用移動',z:'往下',w:'往上',s:'不用移動',x:'往下',e:'往上',d:'不用移動',c:'往下',r:'往上',f:'不用移動',v:'往下',t:'往右上',g:'往右',b:'往右下',y:'往左上',h:'往左',n:'往左下',u:'往上',j:'不用移動',m:'往下',i:'往上',k:'不用移動',o:'往上',l:'不用移動',p:'往上'};
var HOME_KEY=['A','S','D','F','J','K','L',';'];
var ROWS=['qwertyuiop','asdfghjkl','zxcvbnm'];
function fingerText(ch){
  var f=KEY_FINGER[ch]; if(f===undefined) return '';
  var mv=KEY_MOVE[ch];
  return ch.toUpperCase()+'：'+FINGER_NAME[f]+(mv==='不用移動'?'（放在 '+HOME_KEY[f]+' 上不用動）':'（從 '+HOME_KEY[f]+' '+mv+'一格）');
}

/* ---------- 關卡 ---------- */
var LEVELS=[];
(function(){
  for(var i=0;i<LW.length;i++){
    var d=LW[i], title, desc;
    if(i===0){title='E T A O I N';desc='最常出現的 6 個字母';}
    else if(d.new.length===4){title='+ J X Q Z';desc='最少見的 4 個字母';}
    else if(d.new===''&&i===LW.length-2){title='全部字母';desc='常用單字';}
    else if(d.new===''){title='長單字';desc='7～10 個字母的挑戰';}
    else {title='+ '+d.new.toUpperCase();desc='新字母 '+d.new.toUpperCase();}
    LEVELS.push({n:i+1,letters:d.letters,newL:d.new,newWords:d.newWords,oldWords:d.oldWords,title:title,desc:desc});
  }
})();

/* ---------- 存檔 ---------- */
var SAVE_KEY='tg.progress.v1';
var save={levels:{},speed:'normal',mute:false};
try{var s=JSON.parse(localStorage.getItem(SAVE_KEY)||'null'); if(s&&s.levels){save=s;}}catch(e){}
function store(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(save));}catch(e){}}

/* ---------- 聲音 ---------- */
var AC=null, unlocked=false;
var SILENT='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
function unlockAudio(){
  if(unlocked) return; unlocked=true;
  try{var a=new Audio(SILENT); a.setAttribute('playsinline',''); var p=a.play(); if(p&&p.catch)p.catch(function(){});}catch(e){}
  try{var C=window.AudioContext||window.webkitAudioContext; if(C){AC=new C(); if(AC.resume)AC.resume();}}catch(e){AC=null;}
}
function tone(freq,dur,type,vol,when,slide){
  if(!AC||save.mute) return;
  try{
    var t=AC.currentTime+(when||0)+0.01;
    var o=AC.createOscillator(), g=AC.createGain();
    o.type=type||'square'; o.frequency.setValueAtTime(freq,t);
    if(slide) o.frequency.exponentialRampToValueAtTime(slide,t+dur);
    g.gain.setValueAtTime(vol||0.08,t); g.gain.exponentialRampToValueAtTime(0.0008,t+dur);
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t+dur+0.02);
  }catch(e){}
}
var SFX={
  key:function(){tone(880,0.05,'square',0.04);},
  kill:function(){tone(520,0.08,'triangle',0.12);tone(780,0.08,'triangle',0.12,0.07);tone(1040,0.12,'triangle',0.1,0.14);},
  wrong:function(){tone(150,0.12,'sawtooth',0.06);},
  hurt:function(){tone(220,0.3,'sawtooth',0.12,0,70);},
  win:function(){var n=[523,659,784,1047];for(var i=0;i<4;i++)tone(n[i],0.18,'triangle',0.12,i*0.13);},
  lose:function(){tone(392,0.25,'triangle',0.1);tone(330,0.25,'triangle',0.1,0.22);tone(262,0.45,'triangle',0.1,0.44);},
  tick:function(){tone(660,0.08,'triangle',0.08);}
};

/* ---------- 怪物圖（原創簡單造型） ---------- */
var MON_SVG=[
 // 小幽靈
 '<svg viewBox="0 0 100 110"><path d="M50 6C26 6 14 26 14 50v52l12-10 12 10 12-10 12 10 12-10 12 10V50C86 26 74 6 50 6z" fill="#eef3f0" stroke="#b9c9c4" stroke-width="3"/><ellipse cx="38" cy="46" rx="7" ry="10" fill="#22343a"/><ellipse cx="62" cy="46" rx="7" ry="10" fill="#22343a"/><ellipse cx="50" cy="68" rx="8" ry="6" fill="#22343a"/><circle cx="30" cy="60" r="5" fill="#f4b4a8" opacity=".7"/><circle cx="70" cy="60" r="5" fill="#f4b4a8" opacity=".7"/></svg>',
 // 南瓜頭
 '<svg viewBox="0 0 100 110"><rect x="45" y="2" width="9" height="16" rx="3" fill="#4d7a3d"/><ellipse cx="50" cy="60" rx="44" ry="40" fill="#f0954a" stroke="#c96a26" stroke-width="3"/><path d="M50 22v76M30 26c-8 20-8 50 0 70M70 26c8 20 8 50 0 70" stroke="#d47a35" stroke-width="3" fill="none"/><path d="M28 50l10-10 10 10z M52 50l10-10 10 10z" fill="#3a2010"/><path d="M28 70q22 18 44 0l-6 8-6-6-5 7-5-7-5 7-5-7-6 6z" fill="#3a2010"/></svg>',
 // 綠色縫線怪
 '<svg viewBox="0 0 100 110"><rect x="16" y="12" width="68" height="92" rx="22" fill="#8fc98a" stroke="#5e9a5a" stroke-width="3"/><path d="M22 30h56" stroke="#4d6b4a" stroke-width="4"/><path d="M30 24v12M42 24v12M54 24v12M66 24v12" stroke="#4d6b4a" stroke-width="3"/><circle cx="38" cy="54" r="9" fill="#fff"/><circle cx="64" cy="54" r="6" fill="#fff"/><circle cx="39" cy="55" r="4" fill="#22343a"/><circle cx="64" cy="55" r="3" fill="#22343a"/><path d="M34 80q16 8 32 0" stroke="#22343a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M44 82v6M56 82v6" stroke="#fff" stroke-width="4"/></svg>',
 // 紫色蝙蝠
 '<svg viewBox="0 0 120 90"><path d="M60 30c-6-10-14-14-22-12 2 4-8 8-14 4-6 6-14 8-22 6 10 8 14 20 12 30 8-6 18-6 24 0 4-8 12-12 22-10z" fill="#8a6fb3"/><path d="M60 30c6-10 14-14 22-12-2 4 8 8 14 4 6 6 14 8 22 6-10 8-14 20-12 30-8-6-18-6-24 0-4-8-12-12-22-10z" fill="#8a6fb3"/><ellipse cx="60" cy="48" rx="20" ry="24" fill="#6b5196"/><path d="M46 28l4-14 6 12M74 28l-4-14-6 12" fill="#6b5196"/><circle cx="52" cy="44" r="5" fill="#ffe3a8"/><circle cx="68" cy="44" r="5" fill="#ffe3a8"/><path d="M54 60l3 5 3-5 3 5 3-5" stroke="#fff" stroke-width="2" fill="none"/></svg>',
 // 黑貓影子
 '<svg viewBox="0 0 100 110"><path d="M22 36L18 6l22 18h20l22-18-4 30c8 10 10 22 10 32 0 24-18 38-38 38S12 92 12 68c0-10 2-22 10-32z" fill="#2c2f45" stroke="#4c5078" stroke-width="3"/><ellipse cx="36" cy="58" rx="8" ry="10" fill="#f6d36b"/><ellipse cx="64" cy="58" rx="8" ry="10" fill="#f6d36b"/><ellipse cx="36" cy="59" rx="3" ry="8" fill="#22243a"/><ellipse cx="64" cy="59" rx="3" ry="8" fill="#22243a"/><path d="M46 74l4 4 4-4z" fill="#f4a3b8"/></svg>'
];
var BOSS_SVG='<svg viewBox="0 0 120 120"><path d="M60 4C30 4 12 28 12 58v58l16-12 16 12 16-12 16 12 16-12 16 12V58C108 28 90 4 60 4z" fill="#5b4a78" stroke="#a48ad0" stroke-width="3"/><path d="M30 22l10 14M90 22l-10 14" stroke="#f0954a" stroke-width="6" stroke-linecap="round"/><ellipse cx="42" cy="54" rx="10" ry="12" fill="#f0954a"/><ellipse cx="78" cy="54" rx="10" ry="12" fill="#f0954a"/><circle cx="42" cy="56" r="4" fill="#2a1606"/><circle cx="78" cy="56" r="4" fill="#2a1606"/><path d="M36 82q24 16 48 0" stroke="#f6ecd9" stroke-width="5" fill="none" stroke-linecap="round"/></svg>';

/* ---------- 鍵盤圖 ---------- */
function buildKbd(el){
  var html='';
  for(var r=0;r<ROWS.length;r++){
    html+='<div class="row">';
    for(var i=0;i<ROWS[r].length;i++){
      var c=ROWS[r][i];
      html+='<div class="k f'+KEY_FINGER[c]+((c==='f'||c==='j')?' home':'')+'" data-k="'+c+'">'+c+'</div>';
    }
    html+='</div>';
  }
  html+='<div class="fingerTxt"></div>';
  el.innerHTML=html;
}
function paintKbd(el,letters,newL,target){
  var ks=el.querySelectorAll('.k');
  for(var i=0;i<ks.length;i++){
    var c=ks[i].getAttribute('data-k');
    var cls='k f'+KEY_FINGER[c]+((c==='f'||c==='j')?' home':'');
    if(letters.indexOf(c)>=0) cls+=' on';
    if(newL&&newL.indexOf(c)>=0) cls+=' new';
    if(target===c) cls+=' target';
    ks[i].className=cls;
  }
  var ft=el.querySelector('.fingerTxt');
  if(ft) ft.textContent=target?('下一鍵 '+fingerText(target)):'';
}

/* ---------- 畫面切換 ---------- */
function show(id){
  var all=['menu','intro','play','result'];
  for(var i=0;i<all.length;i++) $(all[i]).classList.toggle('hidden',all[i]!==id);
  window.scrollTo(0,0);
}

/* ---------- 選關 ---------- */
function nextRecommended(){
  for(var i=0;i<LEVELS.length;i++){var r=save.levels[i+1]; if(!r||!r.stars) return i+1;}
  return LEVELS.length;
}
function renderMenu(){
  var g=$('levelGrid'), html='', rec=nextRecommended();
  for(var i=0;i<LEVELS.length;i++){
    var L=LEVELS[i], r=save.levels[L.n]||{};
    var stars=r.stars?('★★★'.slice(0,r.stars)+'<span style="color:#3b5559">'+'★★★'.slice(0,3-r.stars)+'</span>'):'';
    html+='<button class="lvl'+(r.stars?' done':'')+(L.n===rec?' next':'')+'" data-n="'+L.n+'" type="button"><span class="n">第 '+L.n+' 關</span><span class="ch">'+L.title+'</span><span class="st">'+stars+(r.bestWpm?' '+r.bestWpm+' WPM':'')+'</span></button>';
  }
  g.innerHTML=html;
  var sp=document.querySelectorAll('.speed');
  for(var j=0;j<sp.length;j++) sp[j].classList.toggle('on',sp[j].getAttribute('data-speed')===save.speed);
  $('btnMute').textContent=save.mute?'🔇':'🔊';
}
$('levelGrid').addEventListener('click',function(e){
  var b=e.target.closest?e.target.closest('.lvl'):null; if(!b) return;
  unlockAudio(); openIntro(+b.getAttribute('data-n'));
});
var spBtns=document.querySelectorAll('.speed');
for(var si=0;si<spBtns.length;si++) spBtns[si].addEventListener('click',function(){save.speed=this.getAttribute('data-speed');store();renderMenu();});
$('btnMute').addEventListener('click',function(){unlockAudio();save.mute=!save.mute;store();renderMenu();});

/* ---------- 關卡說明 ---------- */
var curLevel=1;
function openIntro(n){
  curLevel=n; var L=LEVELS[n-1];
  $('introTitle').textContent='第 '+n+' 關：'+L.desc;
  var txt='';
  if(n===1){
    $('introNew').textContent='ETAOIN';
    txt='英文裡最常出現的字母是 E、T、A、O、I、N。<br>先把手指放回基本位置，再伸出去打，打完就回到原位。<br>';
    for(var i=0;i<6;i++) txt+=fingerText('etaoin'[i])+'<br>';
  }else if(L.newL&&L.newL.length===1){
    $('introNew').textContent=L.newL.toUpperCase();
    txt='這關新加入字母 <b>'+L.newL.toUpperCase()+'</b>。<br>'+fingerText(L.newL)+'<br>其他字母都是前面練過的。';
  }else if(L.newL&&L.newL.length>1){
    $('introNew').textContent=L.newL.toUpperCase();
    txt='最後加入比較少見的 J、X、Q、Z。<br>';
    for(var k=0;k<L.newL.length;k++) txt+=fingerText(L.newL[k])+'<br>';
  }else{
    $('introNew').textContent='A–Z';
    txt=(n===LEVELS.length?'全部字母都會出現，而且都是 7 個字母以上的長單字。':'全部 26 個字母都出現，打常用的英文單字。');
  }
  $('introText').innerHTML=txt;
  buildKbd($('introKbd'));
  paintKbd($('introKbd'),L.letters,L.newL||'',null);
  show('intro');
}
$('introBack').addEventListener('click',function(){renderMenu();show('menu');});
$('btnStart').addEventListener('click',function(){unlockAudio();startLevel(curLevel);});

/* ---------- 遊戲狀態 ---------- */
var G=null;
var stage=$('stage'), monsEl=$('mons'), input=$('kbdInput');
var SW=0, SH=0;
function measure(){SW=stage.clientWidth;SH=stage.clientHeight;}
var SPEED={slow:1.45,normal:1,fast:0.72};
var isTouch=('ontouchstart' in window)||(navigator.maxTouchPoints>0);
function finePointer(){try{return !!(window.matchMedia&&window.matchMedia('(hover:hover) and (pointer:fine)').matches);}catch(e){return false;}}

function pick(arr,topN){
  var n=Math.min(arr.length,topN||arr.length);
  // 前面的字（較常用）比較常出現
  var r=Math.pow(Math.random(),1.6);
  return arr[Math.floor(r*n)];
}
function makeWord(L,idx,total){
  var newL=L.newL;
  // 每關開頭先單獨練新字母
  if(newL&&newL.length===1&&idx<3) return idx===2?newL+newL:newL;
  if(newL&&newL.length>1&&idx<4) return newL[idx];
  if(L.n===1&&idx<3) return 'etaoin'[Math.floor(Math.random()*6)];
  var early=idx<total*0.45;
  var maxLen=early?5:8, w=null, tries=0;
  if(L.n===LEVELS.length) maxLen=10;
  while(tries++<30){
    var useNew=!L.oldWords.length||Math.random()<0.6;
    var src=useNew?L.newWords:L.oldWords;
    if(!src.length) src=L.newWords;
    w=pick(src,early?80:250);
    if(w&&w.length<=maxLen&&G.recent.indexOf(w)<0&&!startsTaken(w)) break;
  }
  return w||'a';
}
function startsTaken(w){
  for(var i=0;i<G.mons.length;i++){var m=G.mons[i]; if(!m.dead&&m.word[0]===w[0]) return true;}
  return false;
}

function startLevel(n){
  curLevel=n;
  var L=LEVELS[n-1];
  var total=n===1?12:16;
  G={L:L,n:n,total:total,spawned:0,killed:0,hearts:5,score:0,combo:0,maxCombo:0,
     correct:0,wrong:0,miss:{},mons:[],target:null,lastSpawn:-9,time:0,playTime:0,
     running:false,paused:false,over:false,recent:[],bossDone:false,lanes:[]};
  G.maxAlive=n<=2?1:(n<=8?2:3);
  G.speedMul=SPEED[save.speed]||1;
  G.levelMul=Math.max(0.72,1.12-0.022*n);
  monsEl.innerHTML='';
  buildKbd($('playKbd'));
  show('play');
  fitViewport();
  measure();
  renderHud();
  updateHint();
  focusInput();
  countdown(3);
}
function countdown(k){
  var cd=$('countdown'); cd.classList.remove('hidden'); cd.textContent=k;
  SFX.tick();
  if(k>1){setTimeout(function(){if(G&&!G.over)countdown(k-1);},700);}
  else setTimeout(function(){cd.classList.add('hidden');if(!G||G.over)return;G.running=true;lastT=0;requestAnimationFrame(loop);},700);
}
function useInput(){try{return isTouch&&!(window.matchMedia&&window.matchMedia('(any-pointer:fine)').matches);}catch(e){return isTouch;}}
function focusInput(){
  // 電腦不把焦點放在文字欄位，避免中文輸入法（注音）把字母吃掉
  if(!useInput()){try{input.blur();}catch(e){} checkFocusHint(); return;}
  try{input.value='';input.focus({preventScroll:true});}catch(e){try{input.focus();}catch(e2){}}
  checkFocusHint();
}
function checkFocusHint(){
  var need=useInput()&&document.activeElement!==input&&G&&!G.over;
  $('tapToType').classList.toggle('hidden',!need);
}
stage.addEventListener('click',function(e){
  if(e.target.closest&&e.target.closest('button')) return;
  unlockAudio(); focusInput();
});
$('tapToType').addEventListener('click',function(e){e.stopPropagation();unlockAudio();focusInput();});
input.addEventListener('blur',function(){setTimeout(checkFocusHint,300);});
input.addEventListener('focus',function(){$('tapToType').classList.add('hidden');});

/* ---------- 視窗大小（手機鍵盤） ---------- */
function fitViewport(){
  var vv=window.visualViewport;
  var h=vv?vv.height:window.innerHeight;
  document.documentElement.style.setProperty('--vh',h+'px');
  var p=$('play'); p.style.transform=vv&&vv.offsetTop?('translateY('+vv.offsetTop+'px)'):'';
  measure();
}
if(window.visualViewport){
  window.visualViewport.addEventListener('resize',fitViewport);
  window.visualViewport.addEventListener('scroll',fitViewport);
}
window.addEventListener('resize',fitViewport);

/* ---------- 生怪 ---------- */
function freeLane(){
  var lanes=SW<600?[-0.72,0,0.72]:[-0.78,-0.4,0,0.4,0.78], used={};
  for(var i=0;i<G.mons.length;i++) if(!G.mons[i].dead) used[G.mons[i].lane]=1;
  var c=[]; for(var j=0;j<lanes.length;j++) if(!used[lanes[j]]) c.push(lanes[j]);
  if(!c.length) c=lanes;
  return c[Math.floor(Math.random()*c.length)];
}
function spawn(isBoss){
  var m={id:G.spawned,p:0,lane:freeLane(),dead:false,typed:0,boss:!!isBoss,kind:Math.floor(Math.random()*MON_SVG.length)};
  if(isBoss){
    m.words=[];
    for(var i=0;i<3;i++){var w=makeWord(G.L,G.total,G.total);m.words.push(w);G.recent.push(w);}
    m.word=m.words.shift();
  }else{
    m.word=makeWord(G.L,G.spawned,G.total);
  }
  G.recent.push(m.word); if(G.recent.length>10) G.recent.shift();
  m.dur=(2.6+1.05*m.word.length)*G.speedMul*G.levelMul*(isBoss?1.5:1);
  var el=document.createElement('div'); el.className='mon'+(isBoss?' boss':'');
  el.innerHTML='<div class="body">'+(isBoss?BOSS_SVG:MON_SVG[m.kind])+'</div><div class="lbl"></div>';
  monsEl.appendChild(el);
  m.el=el; m.bodyEl=el.firstChild; m.lblEl=el.lastChild;
  renderLabel(m);
  G.mons.push(m); G.spawned++; G.lastSpawn=G.time;
}
function renderLabel(m){
  var w=m.word, t=m.typed;
  m.lblEl.innerHTML='<span class="d">'+w.slice(0,t)+'</span>'+w.slice(t);
}
function monPos(m){
  var p=Math.max(0,Math.min(1,m.p));
  var e=p*p*0.35+p*0.65;            // 越近走得越快（透視感）
  var base=Math.max(70,Math.min(170,SH*0.34,SW*0.26))*(m.boss?1.35:1);
  var scale=0.32+0.78*e;
  var y=SH*0.22+e*(SH*0.86-SH*0.22);
  var spread=SW*0.5*(0.4+0.45*e);
  var x=SW/2+m.lane*spread;
  return {x:x,y:y,size:base*scale,e:e};
}
function drawMon(m){
  var q=monPos(m);
  var sz=q.size;
  m.el.style.transform='translate('+q.x.toFixed(1)+'px,'+q.y.toFixed(1)+'px)';
  m.el.style.zIndex=10+Math.round(q.e*30)+(m===G.target?20:0);
  var b=m.bodyEl.style; b.width=sz+'px'; b.height=sz+'px'; b.left=(-sz/2)+'px';
  var lb=m.lblEl.style; lb.bottom=(sz+6)+'px';
  m.lblEl.style.fontSize=Math.round((m.boss?24:19)+q.e*6)+'px';
  m.x=q.x; m.y=q.y; m.sz=sz;
}

/* ---------- 主迴圈 ---------- */
var lastT=0;
function loop(t){
  if(!G||!G.running||G.paused||G.over) return;
  if(!lastT) lastT=t;
  var dt=Math.min(0.05,(t-lastT)/1000); lastT=t;
  G.time+=dt; G.playTime+=dt;
  var alive=0;
  for(var i=0;i<G.mons.length;i++) if(!G.mons[i].dead) alive++;
  var normalLeft=G.spawned<G.total;
  if(normalLeft){
    var gap=G.spawned===0?0.2:1.5*G.speedMul;
    if(alive<G.maxAlive&&G.time-G.lastSpawn>gap) spawn(false);
  }else if(!G.bossDone&&alive===0&&G.time-G.lastSpawn>1){
    G.bossDone=true; spawn(true); showPop(SW/2,SH*0.3,'大怪物來了！');
  }
  for(var j=0;j<G.mons.length;j++){
    var m=G.mons[j]; if(m.dead) continue;
    m.p+=dt/m.dur;
    if(m.p>=1){ reach(m); continue; }
    drawMon(m);
  }
  G.mons=G.mons.filter(function(m){return !m.gone;});
  if(G.bossDone&&G.mons.every(function(m){return m.dead;})&&G.killedBoss){ finish(true); return; }
  requestAnimationFrame(loop);
}
function reach(m){
  m.dead=true;
  if(G.target===m){G.target=null;}
  G.hearts--; G.combo=0;
  SFX.hurt();
  stage.classList.remove('hurt','shake'); void stage.offsetWidth; stage.classList.add('hurt','shake');
  if(m.boss){ m.p=0.35; m.dead=false; drawMon(m); }   // 大怪物退回去再來
  else removeMon(m,false);
  renderHud(); updateHint();
  if(G.hearts<=0) finish(false);
}
function removeMon(m,poof){
  m.dead=true;
  if(poof){
    m.el.classList.add('poof');
    m.bodyEl.style.transform='scale(1.4)';
    m.el.style.opacity='0';
    setTimeout(function(){if(m.el.parentNode)m.el.parentNode.removeChild(m.el);m.gone=true;},380);
  }else{ if(m.el.parentNode)m.el.parentNode.removeChild(m.el); m.gone=true; }
}

/* ---------- 打字 ---------- */
function handleChar(ch){
  if(!G||!G.running||G.paused||G.over) return;
  ch=ch.toLowerCase();
  if(!/^[a-z]$/.test(ch)) return;
  var m=G.target;
  if(!m){
    var best=null;
    for(var i=0;i<G.mons.length;i++){var c=G.mons[i]; if(!c.dead&&c.word[c.typed]===ch&&(!best||c.p>best.p)) best=c;}
    if(best){ m=G.target=best; }
  }
  if(m&&m.word[m.typed]===ch){
    m.typed++; G.correct++; G.combo++; if(G.combo>G.maxCombo)G.maxCombo=G.combo;
    G.score+=10*(1+Math.floor(G.combo/10));
    m.p=Math.max(0,m.p-0.012);
    spark(m); SFX.key();
    m.el.classList.remove('hit'); void m.el.offsetWidth; m.el.classList.add('hit');
    if(m.typed>=m.word.length) wordDone(m); else renderLabel(m);
  }else{
    G.wrong++; G.combo=0;
    var exp=m?m.word[m.typed]:null;
    if(!exp){var nb=null;for(var q=0;q<G.mons.length;q++){var cm=G.mons[q];if(!cm.dead&&(!nb||cm.p>nb.p))nb=cm;} if(nb) exp=nb.word[nb.typed];}
    if(exp){G.miss[exp]=(G.miss[exp]||0)+1;}
    if(m){ m.p=Math.min(0.97,m.p+0.05); }
    SFX.wrong();
    stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake');
  }
  for(var k=0;k<G.mons.length;k++) G.mons[k].el.classList.toggle('tgt',G.mons[k]===G.target);
  renderHud(); updateHint();
}
function wordDone(m){
  var bonus=m.word.length*5;
  G.score+=bonus;
  if(m.boss&&m.words.length){
    m.word=m.words.shift(); m.typed=0; m.p=Math.max(0,m.p-0.3);
    m.dur=(2.6+1.05*m.word.length)*G.speedMul*G.levelMul*1.5;
    renderLabel(m); SFX.kill(); showPop(m.x,m.y-m.sz,'+'+bonus);
    return;
  }
  G.target=null; G.killed++;
  if(m.boss) G.killedBoss=true;
  SFX.kill(); showPop(m.x,m.y-m.sz,'+'+bonus);
  removeMon(m,true);
}
function spark(m){
  var s=document.createElement('div'); s.className='spark';
  s.style.transform='translate('+(SW/2)+'px,'+(SH-10)+'px)';
  stage.appendChild(s);
  void s.offsetWidth;
  s.style.transform='translate('+m.x+'px,'+(m.y-m.sz*0.5)+'px)';
  setTimeout(function(){s.style.opacity='0';},110);
  setTimeout(function(){if(s.parentNode)s.parentNode.removeChild(s);},260);
}
function showPop(x,y,txt){
  var p=document.createElement('div'); p.className='pop'; p.textContent=txt;
  p.style.left=x+'px'; p.style.top=y+'px';
  stage.appendChild(p);
  setTimeout(function(){if(p.parentNode)p.parentNode.removeChild(p);},750);
}

document.addEventListener('keydown',function(e){
  if(!G||$('play').classList.contains('hidden')) {
    if(e.key==='Enter'&&!$('intro').classList.contains('hidden')){e.preventDefault();unlockAudio();startLevel(curLevel);}
    return;
  }
  if(e.key==='Escape'){ e.preventDefault(); togglePause(); return; }
  if(e.ctrlKey||e.metaKey||e.altKey) return;
  var k=e.key;
  var ime=e.isComposing||e.keyCode===229||k==='Process';
  if(ime&&e.code&&/^Key[A-Z]$/.test(e.code)){
    // 中文輸入法開著時 key 會變成 Process，改看實體按鍵位置
    k=e.code.slice(3).toLowerCase();
    imeNotice();
  }else if(ime) return;
  if(k&&k.length===1){
    e.preventDefault();
    if(e.repeat) return;
    unlockAudio();
    if(G.paused&&k===' '){togglePause();return;}
    if(ime) skipInputUntil=Date.now()+150;
    handleChar(k);
  }
});
var skipInputUntil=0, imeShown=0;
function imeNotice(){
  var now=Date.now(); if(now-imeShown<8000) return; imeShown=now;
  if(G) showPop(SW/2,SH*0.45,'中文輸入法開著，建議切換成英文');
}
// 手機螢幕鍵盤（Android 的 keydown 常拿不到字母）
input.addEventListener('input',function(){
  var v=input.value; input.value='';
  if(Date.now()<skipInputUntil) return;
  if(/[\u3100-\u312f\u4e00-\u9fff]/.test(v)) imeNotice();
  for(var i=0;i<v.length;i++) handleChar(v[i]);
});

/* ---------- HUD ---------- */
function renderHud(){
  if(!G) return;
  var h=''; for(var i=0;i<5;i++) h+=i<G.hearts?'❤️':'🖤';
  $('hearts').textContent=h;
  $('score').textContent=G.score;
  var done=G.killed+(G.killedBoss?0:0);
  $('barFill').style.width=Math.min(100,done/(G.total+1)*100)+'%';
  $('hudLevel').textContent='第 '+G.n+' 關　'+G.killed+' / '+(G.total+1);
  $('combo').textContent=G.combo>=5?('連擊 '+G.combo):'';
}
function updateHint(){
  if(!G) return;
  var next=null;
  if(G.target) next=G.target.word[G.target.typed];
  else{
    var best=null;
    for(var i=0;i<G.mons.length;i++){var c=G.mons[i]; if(!c.dead&&(!best||c.p>best.p)) best=c;}
    if(best) next=best.word[0];
  }
  paintKbd($('playKbd'),G.L.letters,G.L.newL||'',next);
  $('hint').textContent=(next&&isTouch&&!finePointer())?('下一鍵 '+fingerText(next)):'';
}

/* ---------- 暫停 ---------- */
function togglePause(force){
  if(!G||G.over||!G.running) return;
  G.paused=force===undefined?!G.paused:force;
  $('pauseBox').classList.toggle('hidden',!G.paused);
  if(!G.paused){ lastT=0; focusInput(); requestAnimationFrame(loop); }
}
$('btnPause').addEventListener('click',function(e){e.stopPropagation();togglePause();});
$('btnResume').addEventListener('click',function(e){e.stopPropagation();togglePause(false);});
$('btnQuit').addEventListener('click',function(e){e.stopPropagation();quitToMenu();});
document.addEventListener('visibilitychange',function(){ if(document.hidden) togglePause(true); });
window.addEventListener('blur',function(){ if(G&&G.running&&!isTouch) togglePause(true); });
function quitToMenu(){ if(G){G.over=true;} try{input.blur();}catch(e){} renderMenu(); show('menu'); }

/* ---------- 結算 ---------- */
function finish(win){
  if(G.over) return;
  G.over=true; G.running=false;
  try{input.blur();}catch(e){}
  var acc=G.correct+G.wrong?Math.round(G.correct/(G.correct+G.wrong)*100):0;
  var wpm=G.playTime>0?Math.round(G.correct/5/(G.playTime/60)):0;
  var stars=0;
  if(win){ stars=1; if(acc>=90&&G.hearts>=3) stars=2; if(acc>=97&&G.hearts>=4) stars=3; }
  var r=save.levels[G.n]||{};
  if(win){
    r.stars=Math.max(r.stars||0,stars);
    r.bestScore=Math.max(r.bestScore||0,G.score);
    r.bestWpm=Math.max(r.bestWpm||0,wpm);
    r.bestAcc=Math.max(r.bestAcc||0,acc);
    save.levels[G.n]=r; store();
  }
  setTimeout(function(){
    $('resTitle').textContent=win?'過關！':'被怪物趕出來了…';
    var s=''; for(var i=0;i<3;i++) s+=i<stars?'★':'<span class="off">★</span>';
    $('resStars').innerHTML=win?s:'';
    $('resScore').textContent=G.score;
    $('resAcc').textContent=acc+'%';
    $('resWpm').textContent=wpm;
    var miss=Object.keys(G.miss).sort(function(a,b){return G.miss[b]-G.miss[a];}).slice(0,4);
    $('resMiss').innerHTML=miss.length?('最常打錯：'+miss.map(function(c){return '<span class="lt">'+c.toUpperCase()+'</span>';}).join('')+'<br><small>'+fingerText(miss[0])+'</small>'):(win&&G.wrong===0?'一個字母都沒打錯，太厲害了！':'');
    var hasNext=G.n<LEVELS.length;
    $('btnNext').classList.toggle('hidden',!(win&&hasNext));
    $('btnRetry').classList.toggle('primary',!(win&&hasNext));
    show('result');
    if(win)SFX.win();else SFX.lose();
  },win?500:700);
}
$('btnNext').addEventListener('click',function(){openIntro(curLevel+1);});
$('btnRetry').addEventListener('click',function(){unlockAudio();startLevel(curLevel);});
$('btnMenu').addEventListener('click',function(){renderMenu();show('menu');});

/* ---------- 版本與 service worker ---------- */
function checkVersion(){
  if(!window.fetch) return;
  fetch('version.txt',{cache:'no-store'}).then(function(r){return r.ok?r.text():null;}).then(function(v){
    if(!v) return; v=v.trim();
    var old=null; try{old=localStorage.getItem('tg.ver');}catch(e){}
    try{localStorage.setItem('tg.ver',v);}catch(e){}
    if(old&&old!==v&&(!G||G.over)){
      if(window.caches&&caches.keys){caches.keys().then(function(ks){return Promise.all(ks.map(function(k){return caches.delete(k);}));}).then(function(){location.reload();});}
      else location.reload();
    }
  }).catch(function(){});
}
if('serviceWorker' in navigator){ window.addEventListener('load',function(){ navigator.serviceWorker.register('sw.js').catch(function(){}); }); }

renderMenu();
show('menu');
checkVersion();
document.addEventListener('visibilitychange',function(){ if(!document.hidden) checkVersion(); });
window.TG={levels:LEVELS,state:function(){return G;},handleChar:handleChar};
window.APP_READY=true;
})();
