/* ═══════════════════════════════════════════
   數字測運程 — Core Engine
   ═══════════════════════════════════════════ */

// ── Starfield ──
(function(){
  const sf=document.getElementById('starfield');
  for(let i=0;i<80;i++){
    const s=document.createElement('i');
    s.style.left=Math.random()*100+'%';
    s.style.top=Math.random()*100+'%';
    s.style.setProperty('--d',(2+Math.random()*4)+'s');
    s.style.setProperty('--delay',(Math.random()*4)+'s');
    s.style.setProperty('--o',(.3+Math.random()*.5).toString());
    sf.appendChild(s);
  }
})();

// ── Init date ──
document.getElementById('dateInput').valueAsDate=new Date();

// ── PRNG: Mulberry32 ──
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

// ── Deterministic hash ──
function hashNum(n,d,r){let h=0;const s=n+'|'+d+'|'+r;for(let i=0;i<s.length;i++){h=((h<<5)-h)+s.charCodeAt(i);h|=0}return h}

// ── Data ──
const ELEMENTS=[
  {key:'fire',name:'火',emoji:'🔥',color:'#e84393',desc:'熱情奔放，行動力超強'},
  {key:'water',name:'水',emoji:'💧',color:'#00cec9',desc:'靈活變通，智慧如海'},
  {key:'wood',name:'木',emoji:'🌿',color:'#00b894',desc:'堅韌向上，生機勃發'},
  {key:'metal',name:'金',emoji:'✨',color:'#fdcb6e',desc:'果斷堅毅，銳不可擋'},
  {key:'earth',name:'土',emoji:'🏔️',color:'#e17055',desc:'穩重踏實，厚德載物'}
];

const DIMS=[
  {key:'love',name:'桃花',icon:'💕',color:'#e84393',tags:['暗戀對象主動接觸你','有望脫單','感情穩定升溫','小心爛桃花','獨處時光亦美好','舊情人回頭','桃花處處開','感情需要耐心']},
  {key:'wealth',name:'財運',icon:'💰',color:'#fdcb6e',tags:['正財平穩','偏財有意想不到收穫','投資宜保守','有貴人送財','小心漏財','破財消災','收入增長','量入為出']},
  {key:'career',name:'事業',icon:'💼',color:'#6c5ce7',tags:['貴人相助','升職有望','宜低調蟄伏','有新機遇','小心小人','穩中求進','創意爆棚','團隊合作佳']},
  {key:'health',name:'健康',icon:'💪',color:'#00b894',tags:['精力充沛','注意休息','宜做運動','腸胃要注意','身心舒暢','早睡早起','壓力需釋放','狀態極佳']},
  {key:'mood',name:'心情',icon:'🎭',color:'#fd79a8',tags:['心情靚爆','小有波折但能化解','宜放鬆減壓','靈感爆發','社交運旺','適合獨處充電','有意外驚喜','保持平常心']},
  {key:'study',name:'學業',icon:'📚',color:'#74b9ff',tags:['專注力超強','宜溫故知新','新領域有突破','考試運旺','需要更多耐心','靈感湧現','宜請教前輩','效率極高']}
];

const LUCKY_COLORS=['珊瑚紅','湖水藍','翡翠綠','琥珀金','薄荷綠','深紫','暖橙','象牙白','煙灰','櫻花粉','寶石藍','焦糖棕','薰衣草紫','松石綠','落日橘'];
const LUCKY_DIRS=['正東','正南','正西','正北','東南','東北','西南','西北'];
const LUCKY_TIMES=['辰時 7-9am','午時 11-1pm','申時 3-5pm','酉時 5-7pm','子時 11-1am','卯時 5-7am','巳時 9-11am','戌時 7-9pm','亥時 9-11pm'];

const ADV={
  day:['今日宜大膽行動，你嘅直覺特別靈！把握每個機會，好運自然來。','今日適合放慢腳步，觀察周圍嘅變化。等待就係最好嘅策略。','社交運超旺！多出去見人，意想不到嘅好事會發生。','今日適合專注做好一件事，深度比廣度更重要。','保持開放心態，今天會有出乎意料嘅驚喜等緊你！','宜整理思緒，為下一步做準備。靜中求進，積蓄力量。','今日靈感爆棚！無論工作定創作都會有突破。','照顧好自己嘅身體，早啲休息。養好精神，明日更精彩。'],
  week:['本週整體運勢向上！前半週宜規劃，後半週收成。','本週充滿變數，但每次變化都暗藏機會。靈活應對就係制勝之道。','本週人際關係係關鍵！多溝通、多合作，成效遠超獨行。','本週財運有波動，大額開支宜謹慎。','本週適合學習新事物！吸收新知識會為你打開新嘅大門。','本週情緒起伏較大，記得給自己安靜嘅時間。'],
  month:['本月係蓄勢待發嘅好時機！打下穩固基礎，下月就會見到豐碩成果。','本月貴人運超旺！遇到困難別硬扛，身邊總有人願意伸援手。','本月財運穩步上升，但切忌貪心。穩紮穩打最實際。','本月適合拓展人脈！新朋友會帶嚟新機遇。','本月健康運需要注意，別過度消耗自己。勞逸結合最重要。'],
  year:['今年係你嘅蛻變之年！把握每個成長機會，年底你會發現自己完全唔同。','今年穩中求進，大方向正確就夠。不必急於求成。','今年收穫豐富！前半年播下嘅種子，後半年會逐步開花結果。','今年學習運超旺！無論進修定自學，都會為你嘅未來增色不少。']
};

const SCORE_LABELS=[[0,15,'⚠️ 大凶','事事小心，低調為上'],[15,30,'🌑 凶','暗流湧動，謹慎前行'],[30,45,'🌤️ 小凶','稍有波折，耐心應對'],[45,55,'☁️ 平','平平安安，穩步前行'],[55,70,'⛅ 小吉','運勢向好，值得一搏'],[70,85,'☀️ 吉','好運來臨，大步向前'],[85,101,'🌟 大吉','諸事皆順，放手去做！']];

function getScoreLabel(s){
  for(const[m,l,lbl,d]of SCORE_LABELS)if(s>=m&&s<l)return{label:lbl,desc:d};
  return{label:'🌟 大吉',desc:'滿分好運！'}
}

// ═══ Calculate Fortune ═══
function calcFortune(numStr,dateStr,range){
  const h=hashNum(numStr,dateStr,range);
  const rng=mulberry32(h);
  const raw=rng();
  const overall=Math.floor(20+raw*60+Math.sin(raw*Math.PI*2)*12);
  const score=Math.max(10,Math.min(98,overall));
  const elIdx=Math.floor(rng()*5);
  const element=ELEMENTS[elIdx];
  const dims=DIMS.map(d=>{
    const dr=rng();
    const ds=Math.floor(10+dr*85);
    const ti=Math.floor(rng()*d.tags.length);
    return{...d,score:Math.min(98,Math.max(10,ds)),tag:d.tags[ti]}
  });
  const luckyColor=LUCKY_COLORS[Math.floor(rng()*LUCKY_COLORS.length)];
  const luckyDir=LUCKY_DIRS[Math.floor(rng()*LUCKY_DIRS.length)];
  const ln1=Math.floor(rng()*9)+1;
  const ln2=(ln1+Math.floor(rng()*8)+1)%9+1;
  const luckyTime=LUCKY_TIMES[Math.floor(rng()*LUCKY_TIMES.length)];
  const advPool=ADV[range]||ADV.day;
  const advice=advPool[Math.floor(rng()*advPool.length)];
  const{label,desc}=getScoreLabel(score);
  return{score,label,desc,element,dims,luckyColor,luckyDir,luckyNums:[ln1,ln2],luckyTime,advice,numStr,dateStr,range}
}

const RANGE_LABELS={day:'今日',week:'本週',month:'本月',year:'今年'};

// ═══ Render Result ═══
function renderResult(f){
  const area=document.getElementById('resultArea');
  const elClass='element-'+f.element.key;
  const gradMap={fire:'linear-gradient(135deg,#e8439320,#fd79a815)',water:'linear-gradient(135deg,#00cec920,#74b9ff15)',wood:'linear-gradient(135deg,#00b89420,#55efc415)',metal:'linear-gradient(135deg,#fdcb6e20,#ffeaa715)',earth:'linear-gradient(135deg,#e1705520,#fab1a015)'};

  let spk='';
  for(let i=0;i<12;i++){
    const x=(Math.random()*100).toFixed(1),y=(Math.random()*100).toFixed(1);
    const d=(1.5+Math.random()*2).toFixed(1),dl=(Math.random()*3).toFixed(1);
    spk+=`<div class="sparkle" style="left:${x}%;top:${y}%;--d:${d}s;--delay:${dl}s;background:${f.element.color}"></div>`;
  }

  const circ=2*Math.PI*70;
  const offset=circ-(f.score/100)*circ;

  let dimsHTML='';
  f.dims.forEach(d=>{
    const w=Math.min(98,d.score);
    dimsHTML+=`<div class="dim-row">
      <div class="dim-icon" style="background:${d.color}18;color:${d.color}">${d.icon}</div>
      <div class="dim-info">
        <div class="dim-name"><span>${d.name}</span><span style="color:${d.color}">${d.score}分</span></div>
        <div class="dim-bar"><div class="dim-fill" data-w="${w}" style="background:linear-gradient(90deg,${d.color},${d.color}88)"></div></div>
        <div class="dim-tag">${d.tag}</div>
      </div></div>`;
  });

  area.innerHTML=`
  <div class="fortune-card comic-border" id="fortuneCard">
    <div class="card-bg" style="background:${gradMap[f.element.key]}"></div>
    <div class="manga-lines"></div>
    <div class="sparkles">${spk}</div>
    <svg class="manga-burst top-right" viewBox="0 0 100 100"><polygon points="50,0 58,38 100,50 58,62 50,100 42,62 0,50 42,38" fill="${f.element.color}"/></svg>
    <svg class="manga-burst bottom-left" viewBox="0 0 100 100"><polygon points="50,0 58,38 100,50 58,62 50,100 42,62 0,50 42,38" fill="${f.element.color}"/></svg>
    <div class="card-content">
      <div class="fortune-badge ${elClass}">${f.element.emoji} 五行${f.element.name} · ${f.element.desc}</div>
      <div style="font-size:.75rem;color:var(--sub);margin-bottom:4px">🔢 ${f.numStr} · ${f.dateStr} · ${RANGE_LABELS[f.range]}</div>
      <div class="score-ring-wrap">
        <div class="score-ring">
          <svg width="160" height="160" viewBox="0 0 160 160">
            <circle class="track" cx="80" cy="80" r="70"/>
            <circle class="progress" cx="80" cy="80" r="70" stroke="${f.element.color}" stroke-dashoffset="${offset}"/>
          </svg>
          <div class="score-num"><div class="big" style="color:${f.element.color}">${f.score}</div><div class="lbl">運程指數</div></div>
        </div>
        <div class="score-label">${f.label}</div>
        <div class="score-desc">${f.desc}</div>
      </div>
      <div class="dimensions">${dimsHTML}</div>
      <div class="lucky-grid">
        <div class="lucky-item"><div class="lucky-label">🎨 幸運顏色</div><div class="lucky-val" style="color:${f.element.color}">${f.luckyColor}</div></div>
        <div class="lucky-item"><div class="lucky-label">🧭 幸運方位</div><div class="lucky-val">${f.luckyDir}</div></div>
        <div class="lucky-item"><div class="lucky-label">🔢 幸運數字</div><div class="lucky-val">${f.luckyNums.join(' · ')}</div></div>
        <div class="lucky-item"><div class="lucky-label">⏰ 吉時</div><div class="lucky-val">${f.luckyTime}</div></div>
      </div>
      <div class="advice-box">
        <div class="adv-title">🔮 運程指點</div>
        <div class="adv-text">${f.advice}</div>
      </div>
    </div>
  </div>
  <div class="action-bar">
    <button class="action-btn" onclick="saveCard()">📥 保存圖片</button>
    <button class="action-btn primary" onclick="shareCard()">📤 分享</button>
  </div>`;

  area.classList.add('show');

  // Animate dimension bars
  requestAnimationFrame(()=>{
    setTimeout(()=>{
      document.querySelectorAll('.dim-fill').forEach(el=>{el.style.width=el.dataset.w+'%'});
    },50);
  });

  area.scrollIntoView({behavior:'smooth',block:'start'});
  saveHistory(f);
}

// ═══ Main Action ═══
function divinate(){
  const num=document.getElementById('numInput').value.trim();
  const date=document.getElementById('dateInput').value;
  const range=document.getElementById('rangeSelect').value;
  if(!num){showToast('請輸入數字！');document.getElementById('numInput').focus();return}
  const loading=document.getElementById('loading');
  loading.classList.add('show');
  setTimeout(()=>{
    const fortune=calcFortune(num,date,range);
    renderResult(fortune);
    loading.classList.remove('show');
  },1200);
}

// ═══ Toast ═══
let toastTimer;
function showToast(msg){
  const t=document.getElementById('toast');
  t.textContent=msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>t.classList.remove('show'),2500);
}

// ═══ History ═══
function saveHistory(f){
  let hist=JSON.parse(localStorage.getItem('fortune_hist')||'[]');
  hist.unshift({num:f.numStr,date:f.dateStr,range:f.range,score:f.score,element:f.element.key,time:Date.now()});
  if(hist.length>20)hist=hist.slice(0,20);
  localStorage.setItem('fortune_hist',JSON.stringify(hist));
  renderHistory();
}

function renderHistory(){
  const hist=JSON.parse(localStorage.getItem('fortune_hist')||'[]');
  if(!hist.length){document.getElementById('historySection').style.display='none';return}
  document.getElementById('historySection').style.display='';
  const elColors={fire:'#e84393',water:'#00cec9',wood:'#00b894',metal:'#fdcb6e',earth:'#e17055'};
  document.getElementById('historyList').innerHTML=hist.map(h=>`
    <div class="history-item" onclick="replay('${h.num}','${h.date}','${h.range}')">
      <div class="history-score" style="background:${elColors[h.element]}18;color:${elColors[h.element]}">${h.score}</div>
      <div class="history-meta">
        <div class="hn">🔢 ${h.num}</div>
        <div class="hd">${h.date} · ${RANGE_LABELS[h.range]||h.range}</div>
      </div>
    </div>`).join('');
}

function replay(num,date,range){
  document.getElementById('numInput').value=num;
  document.getElementById('dateInput').value=date;
  document.getElementById('rangeSelect').value=range;
  divinate();
}

// ── Init history ──
renderHistory();

// ═══ Export Card as Image ═══
async function saveCard(){
  const card=document.getElementById('fortuneCard');
  if(!card){showToast('請先測算運程！');return}
  showToast('正在生成圖片...');
  try{
    // Use html2canvas-like approach with Canvas
    const canvas=document.getElementById('exportCanvas');
    const W=480,H=900;
    canvas.width=W*2;canvas.height=H*2;
    const ctx=canvas.getContext('2d');
    ctx.scale(2,2);

    // Background
    const f=window._lastFortune;
    const grad=ctx.createLinearGradient(0,0,W,H);
    const bgColors={fire:['#2d0a1e','#1a0912'],water:['#0a1e2d','#091218'],wood:['#0a2d1e','#091a12'],metal:['#2d2a0a','#1a1809'],earth:['#2d1a0a','#1a0e09']};
    const[gc1,gc2]=bgColors[f.element.key]||['#1a1a2e','#0f0f1a'];
    grad.addColorStop(0,gc1);grad.addColorStop(1,gc2);
    ctx.fillStyle=grad;
    ctx.fillRect(0,0,W,H);

    //Comic border
    ctx.strokeStyle=f.element.color+'66';
    ctx.lineWidth=2;
    ctx.strokeRect(16,16,W-32,H-32);

    // Corner accents
    ctx.strokeStyle=f.element.color+'88';
    ctx.lineWidth=3;
    const cn=20;
    [[16,16,16+cn,16,16,16+cn],[W-16,16,W-16-cn,16,W-16,16+cn],[16,H-16,16+cn,H-16,16,H-16-cn],[W-16,H-16,W-16-cn,H-16,W-16,H-16-cn]].forEach(p=>{
      ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(p[2],p[3]);ctx.moveTo(p[0],p[1]);ctx.lineTo(p[4],p[5]);ctx.stroke();
    });

    // Title
    ctx.fillStyle=f.element.color;
    ctx.font='900 28px "Noto Sans HK",sans-serif';
    ctx.textAlign='center';
    ctx.fillText(`${f.element.emoji} 五行${f.element.name} · ${f.element.desc}`,W/2,60);

    // Number + date
    ctx.fillStyle='#ffffff88';
    ctx.font='500 13px "Noto Sans HK",sans-serif';
    ctx.fillText(`🔢 ${f.numStr} · ${f.dateStr} · ${RANGE_LABELS[f.range]}`,W/2,84);

    // Big score ring
    const cx=W/2,cy=160,r=55;
    // Track
    ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.strokeStyle='#ffffff0a';ctx.lineWidth=10;ctx.stroke();
    // Progress
    const pct=f.score/100;
    const startAngle=-Math.PI/2;
    const endAngle=startAngle+pct*Math.PI*2;
    ctx.beginPath();ctx.arc(cx,cy,r,startAngle,endAngle);ctx.strokeStyle=f.element.color;ctx.lineWidth=10;ctx.lineCap='round';ctx.stroke();
    // Score number
    ctx.fillStyle=f.element.color;ctx.font='900 40px "Noto Sans HK",sans-serif';ctx.textAlign='center';ctx.fillText(f.score,cx,cy+8);
    ctx.fillStyle='#ffffff77';ctx.font='400 12px "Noto Sans HK",sans-serif';ctx.fillText('運程指數',cx,cy+26);
    // Label
    ctx.fillStyle='#fff';ctx.font='700 18px "Noto Sans HK",sans-serif';ctx.fillText(f.label,cx,cy+56);
    ctx.fillStyle='#ffffff55';ctx.font='400 13px "Noto Sans HK",sans-serif';ctx.fillText(f.desc,cx,cy+74);

    // Dimensions
    let dy=cy+110;
    f.dims.forEach(d=>{
      // Icon + name
      ctx.fillStyle=d.color;ctx.font='700 13px "Noto Sans HK",sans-serif';ctx.textAlign='left';
      ctx.fillText(`${d.icon} ${d.name}`,30,dy);
      // Score
      ctx.textAlign='right';ctx.fillText(d.score+'分',W-30,dy);
      // Bar bg
      dy+=8;
      ctx.fillStyle='#ffffff0a';
      roundRect(ctx,30,dy,W-60,6,3);ctx.fill();
      // Bar fill
      ctx.fillStyle=d.color;
      const bw=(W-60)*d.score/100;
      roundRect(ctx,30,dy,bw,6,3);ctx.fill();
      // Tag
      dy+=14;
      ctx.fillStyle='#ffffff44';ctx.font='400 11px "Noto Sans HK",sans-serif';ctx.textAlign='left';
      ctx.fillText(d.tag,30,dy);
      dy+=22;
    });

    // Lucky grid
    dy+=8;
    const items=[
      ['🎨 幸運顏色',f.luckyColor,f.element.color],
      ['🧭 幸運方位',f.luckyDir,'#fff'],
      ['🔢 幸運數字',f.luckyNums.join(' · '),'#fff'],
      ['⏰ 吉時',f.luckyTime,'#fff']
    ];
    const gw=(W-70)/2;
    items.forEach((item,i)=>{
      const col=i%2,row=Math.floor(i/2);
      const lx=30+col*(gw+10),ly=dy+row*56;
      // Box
      ctx.fillStyle='#ffffff06';
      roundRect(ctx,lx,ly,gw,48,8);ctx.fill();
      ctx.strokeStyle='#ffffff0a';ctx.lineWidth=1;
      roundRect(ctx,lx,ly,gw,48,8);ctx.stroke();
      // Label
      ctx.fillStyle='#ffffff44';ctx.font='400 10px "Noto Sans HK",sans-serif';ctx.textAlign='center';
      ctx.fillText(item[0],lx+gw/2,ly+18);
      // Value
      ctx.fillStyle=item[2];ctx.font='700 14px "Noto Sans HK",sans-serif';
      ctx.fillText(item[1],lx+gw/2,ly+36);
    });

    // Advice
    const advY=dy+125;
    ctx.fillStyle='#ffffff06';
    roundRect(ctx,30,advY,W-60,80,10);ctx.fill();
    ctx.strokeStyle='#ffffff0a';ctx.lineWidth=1;
    roundRect(ctx,30,advY,W-60,80,10);ctx.stroke();
    ctx.fillStyle='#fff';ctx.font='700 12px "Noto Sans HK",sans-serif';ctx.textAlign='left';
    ctx.fillText('🔮 運程指點',40,advY+20);
    ctx.fillStyle='#ffffff77';ctx.font='400 12px "Noto Sans HK",sans-serif';
    wrapText(ctx,f.advice,40,advY+38,W-80,16);

    // Watermark
    ctx.fillStyle='#ffffff22';ctx.font='400 10px "Noto Sans HK",sans-serif';ctx.textAlign='center';
    ctx.fillText('fortune.vic999.com · 數字測運程',W/2,H-20);

    // Download
    canvas.toBlob(blob=>{
      const url=URL.createObjectURL(blob);
      const a=document.createElement('a');
      a.href=url;
      a.download=`fortune-${f.numStr}-${f.dateStr}.png`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('✅ 圖片已保存！');
    },'image/png');
  }catch(e){
    console.error(e);
    showToast('保存失敗，請截圖分享！');
  }
}

function roundRect(ctx,x,y,w,h,r){
  ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);
  ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);
  ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath();
}

function wrapText(ctx,text,x,y,maxW,lineH){
  let line='';
  for(let i=0;i<text.length;i++){
    const test=line+text[i];
    if(ctx.measureText(test).width>maxW&&line){
      ctx.fillText(line,x,y);y+=lineH;line=text[i];
    }else{line=test}
  }
  if(line)ctx.fillText(line,x,y);
}

// ═══ Share ═══
async function shareCard(){
  const f=window._lastFortune;
  if(!f){showToast('請先測算運程！');return}
  const text=`🔢 數字測運程\n🔑 數字：${f.numStr}\n📅 ${f.dateStr} · ${RANGE_LABELS[f.range]}\n✨ 運程指數：${f.score} ${f.label}\n${f.element.emoji} 五行${f.element.name}\n\n👉 fortune.vic999.com`;
  if(navigator.share){
    try{
      await navigator.share({title:'數字測運程',text,url:'https://fortune.vic999.com'});
    }catch(e){/* user cancelled */}
  }else{
    navigator.clipboard.writeText(text).then(()=>showToast('✅ 已複製分享文字！'));
  }
}

// Override renderResult to also store fortune
const _origRender=renderResult;
renderResult=function(f){
  window._lastFortune=f;
  _origRender(f);
};

// Enter key support
document.getElementById('numInput').addEventListener('keydown',e=>{if(e.key==='Enter')divinate()});
