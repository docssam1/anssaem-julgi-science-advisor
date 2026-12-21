window.startBench=function(lab,host,root,id,act){
 const [question,options,answers]=FIELD[id],tower=id==='C08',dial=id==='C09',again=id==='P04';
 const $=s=>root.querySelector(s), memo=window.studyBench??={},soft=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const blank=()=>({rings:['N','N','N','N'],turn:1,tries:0,seen:[],choice:-1,summary:''});
 let s=memo[id]??=blank(),raf=0;
 root.innerHTML=`<div class="benchHead row between"><h2>${question}</h2><button class="small" data-reset>처음부터</button></div>
 <div class="choose" role="group" aria-label="실험 조건">${options.map((o,i)=>`<button data-pick="${i}">${o}</button>`).join('')}</div>
 <div class="discovery" aria-live="polite"></div>
 <div class="benchTail"><button data-back>문제로 돌아가기</button><button data-movie>관련 영상</button><button data-more>유사문제 풀기 ›</button></div>`;
 const buttons=[...root.querySelectorAll('[data-pick]')];
 if(id==='C05'){
  const group=$('.choose');group.classList.add('twoSet');
  for(const [k,title] of [[0,'종이컵'],[3,'풍선 그림']]){
   const tag=document.createElement('span');tag.textContent=title;
   group.insertBefore(tag,buttons[k]);
   for(let i=k;i<k+3;i++)buttons[i].setAttribute('aria-label',title+' · '+options[i])
  }
 }
 if(lab)lab.load('do:'+id);
 const initial=tower?'아래에서부터 1~4번입니다. 고리를 뒤집어서 세 곳을 모두 띄워 보세요.':dial?'바늘은 그대로 두고, 방향판의 ‘북’을 빨간 바늘 끝에 맞추세요.':again?'클립을 떼었다가 다시 가져가면 어떻게 될까요?':'결과를 예상한 다음 실험 조건을 하나 선택하세요.';
 function draw(t=1,config={}){
  const {i=s.choice,turn=s.turn,rings=s.rings}=config;
  if(lab)lab.frame(i===-1?0:t,{...config,i:i<0?undefined:i,rings,turn,start:config.start??turn});
  else{
   let a=i===-1?'initial':tower?rings.join(''):dial?(turn%4+4)%4:again&&t<.78?'apart':i;
   const key=id+'-'+a;
   if(host.firstElementChild?.dataset.still!==key)host.innerHTML=`<img src="${DATA.observations[key]}" alt="${question} · ${i<0?'시작':options[i]}" data-still="${key}">`;
  }
 }
 function explain(){
  let d=$('.discovery');
  d.innerHTML=`<p>${s.summary?'<b>관찰</b> '+s.summary:initial}</p>`;
  if(s.seen.length>1&&!again&&!dial)d.innerHTML+=`<div class="compared">${s.seen.slice(-3).map(m=>`<span>${m}</span>`).join('')}</div>`;
  if(s.voice){
   d.insertAdjacentHTML('beforeend',`<button class="listen" data-listen="${s.voice}" data-label="다시 듣기">다시 듣기</button>`);
   d.querySelector('button').onclick=()=>narration.talk(s.voice);
   narration.refresh()
  }
  buttons.forEach((btn,k)=>{
   btn.setAttribute('aria-pressed',s.choice===k);
   if(tower)btn.innerHTML=`${options[k]} <i class="face-${s.rings[k]}">${s.rings[k]}</i>`
  })
 }
 function run(i){
  cancelAnimationFrame(raf);
  const start=s.turn,before=s.rings.slice(),rings=before.slice();
  if(tower)rings[i]=rings[i]==='N'?'S':'N';
  const turn=start+(dial?(i?1:-1):0);
  let msg=answers[i],item='';
  if(tower){
   let {floating}=towerModel(rings),hits=rings.slice(1).map((x,k)=>x!==rings[k]?`${k+1}·${k+2}번`:'').filter(Boolean);
   msg=floating===3?'세 곳이 모두 떴습니다! 마주 보는 면끼리 같은 극이라 밀어냅니다.':floating?`${hits.join(', ')} 사이가 떴습니다. 고리의 윗면과 아랫면은 서로 다른 극입니다.`:'마주 보는 두 면이 서로 다른 극이라 모든 고리가 붙었습니다.';
   item=rings.join(' ')+'  ·  '+floating+'곳'
  }else if(dial){
   let at=(turn%4+4)%4;
   msg=at?`지금은 빨간 바늘이 ‘${['북','서','남','동'][at]}’을 가리킵니다. ‘북’이 오도록 방향판을 더 돌리세요.`:'방향을 맞췄습니다! 북쪽을 바라보면 오른쪽이 동쪽, 왼쪽이 서쪽입니다.'
  }else if(again)msg=(s.tries+1)+'회 · '+msg;
  else{
   const take={C01:[0],C02:[0],C03:[1],P01:[0,1],F01:[0],F02:[0],F03:[0]};
   if(take[id])item=options[i]+' · '+(take[id].includes(i)?'붙음':'안 붙음');
   if(id==='C04'||id==='C05')item=options[i]+' · '+(i%3===2?'내려옴':'떠 있음');
   if(id==='C06'||id==='C07')item=options[i]+' · '+(i===1?'거의 없음':'많이 붙음');
   if(id==='P02')item=(i===0?'가 끝 · 강함':'나 끝 · 약함')
  }
  const voice='do-'+id+'-'+(tower?towerModel(rings).floating:dial?(turn%4===0?0:1):i);
  narration.talk(voice,true);
  let begin=performance.now();
  $('.discovery').innerHTML='<p><b>관찰 중</b> '+options[i]+'</p>';
  buttons.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
  const ms=soft?0:dial?370:tower?1250:lab?1400:again?800:0;
  function tick(now){
   const t=ms?Math.max(0,Math.min((now-begin)/ms,1)):1;
   draw(t,{i,rings,turn,before,start});
   if(t<1)raf=requestAnimationFrame(tick);
   else{
    if(item)s.seen=s.seen.filter(x=>x!==item).concat(item).slice(-4);
    Object.assign(s,{voice,rings,turn,choice:i,summary:msg,tries:s.tries+1});explain()
   }
  }
  tick(begin)
 }
 buttons.forEach((b,i)=>b.onclick=()=>run(i));
 $('[data-reset]').onclick=()=>{narration.hush();cancelAnimationFrame(raf);memo[id]=s=blank();lab?.reset();draw();explain()};
 $('[data-movie]').onclick=()=>act('clip');$('[data-back]').onclick=()=>act('solo');$('[data-more]').onclick=()=>act('practice');
 explain();draw();return ()=>{cancelAnimationFrame(raf);root.replaceChildren()}
};
