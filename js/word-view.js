(() => {
 'use strict';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const icon=path=>'<svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2" fill="none" aria-hidden="true"><path d="'+path+'"/></svg>';
 const speaker=icon('M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14');
 const start=icon('M6 4v16l13-8z'),pause=icon('M8 5v14 M16 5v14');
 function player(host){
  host.classList.add('jwPlayer');
  host.innerHTML='<div class="jwStage"><canvas width="800" height="500" role="img"></canvas><img hidden alt=""></div><div class="jwBar"><button type="button" class="jwVoice"></button><button type="button" class="jwMotion"></button></div><div class="jwStatus" role="status"></div>';
  const $=s=>host.querySelector(s),canvas=$('canvas'),image=$('img'),voice=$('.jwVoice'),motion=$('.jwMotion');
  const audio=new Audio();audio.preload='none';
  let term,draw,frame=0,prev=0,elapsed=0,visible=true,move=!reduced.matches,serial=0,still=false;
  function run(){
   cancelAnimationFrame(frame);frame=0;prev=0;
   if(draw&&visible&&move&&!still&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  function tick(now){
   if(!prev||now-prev>=33){
    if(prev)elapsed+=Math.min(now-prev,100)/1000;
    prev=now;draw(elapsed);
   }
   frame=requestAnimationFrame(tick);
  }
  function picture(photo){
   still=photo;
   canvas.hidden=photo;image.hidden=!photo;
   if(photo){image.src=term.src;image.alt=term.word+' 관찰 자료'}
   motion.hidden=!draw;
   motion.innerHTML=photo?start+'움직임 보기':move?pause+'그림 멈춤':start+'그림 재생';
   motion.setAttribute('aria-label',motion.textContent);
   run();
  }
  function controls(){
   const playing=!audio.paused&&!audio.ended;
   voice.innerHTML=playing?pause+'설명 멈춤':speaker+((audio.ended)?'다시 듣기':audio.currentTime?'이어서 듣기':'안쌤 설명 듣기');
   voice.classList.toggle('speaking',playing);
  }
  function progress(){
   voice.style.setProperty('--heard',audio.duration?(100*audio.currentTime/audio.duration)+'%':'0%');
  }
  function listen(auto=false){
   const id=++serial;
   $('.jwStatus').textContent='';
   if(audio.ended||auto)audio.currentTime=0;
   audio.play().catch(error=>{
    if(id!==serial)return;
    controls();
    if(!['NotAllowedError','AbortError'].includes(error.name))$('.jwStatus').textContent='음성을 불러오지 못했습니다. 다시 눌러 주세요.';
   });
  }
  function quiet(){++serial;audio.pause();controls()}
  voice.onclick=()=>audio.paused?listen():quiet();
  motion.onclick=()=>{move=still||!move;picture(false)};
  audio.onplay=audio.onpause=audio.onended=controls;
  audio.ontimeupdate=progress;
  const io=new IntersectionObserver(entries=>{visible=entries.at(-1).isIntersecting;run()});
  io.observe(host);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)quiet();run()});
  window.addEventListener('pagehide',quiet);
  reduced.addEventListener?.('change',()=>{move=!reduced.matches;if(term)picture(still)});
  function show(w,say=false){
   if(w!==term){
    quiet();term=w;draw=null;elapsed=0;run();
    $('.jwStatus').textContent='';
    if(!w){audio.removeAttribute('src');audio.load();return}
    audio.src=w.audio;voice.style.setProperty('--heard','0%');controls();
    canvas.width=800;canvas.height=500;
    canvas.setAttribute('aria-label',w.word+' 움직임 모형. '+w.meaning);
    const render=w.lesson<=4?window.JulgiMotionA:window.JulgiMotionB;
    draw=render?.(canvas,w);
    if(draw)draw(0);
    picture(!draw);
   }
   if(say&&w)listen(true);
  }
  return {show,quiet,picture,stop:()=>show(null)};
 }
 window.JulgiPlayer=player;
 if(document.querySelector('#detail #word'))return;
 const entries=new Map(window.JulgiWords.map(w=>[w.word,w]));
 const dialog=document.createElement('dialog');
 dialog.id='wordPopup';dialog.setAttribute('aria-labelledby','jwTitle');dialog.setAttribute('aria-describedby','jwMeaning');
 dialog.innerHTML=`<div class="jwShell"><div class="jwHeader"><div><small></small><h2 id="jwTitle"></h2></div>
  <button class="jwClose" type="button" autofocus aria-label="낱말 설명 닫기">${icon('M5 5l14 14 M5 19L19 5')}</button></div>
  <p id="jwMeaning"></p><div class="jwColumns"><div class="jwHost"></div>
  <div class="jwNotes"><button type="button" class="jwThumb"><img alt=""><span>${icon('M11 8v6 M8 11h6 M18 11a7 7 0 1 1-14 0a7 7 0 1 1 14 0 M16 16l5 5')}</span></button><p></p></div></div>
  <div class="jwLinks"></div></div>`;
 document.body.append(dialog);
 const $=s=>dialog.querySelector(s),viewer=player($('.jwHost'));
 let restore,returnTo,route,first;
 function open(name,source){
  const w=entries.get(name);if(!w)return;
  if(!dialog.open){
   first=name;route=location.href;returnTo=source||document.activeElement;
   restore=window.JulgiHoldLesson?.();
   dialog.showModal();
  }
  $('.jwHeader small').textContent='과학 사전　·　'+w.lesson+'강  '+w.title;
  $('#jwTitle').textContent=name;$('#jwMeaning').textContent=w.meaning;
  $('.jwNotes p').textContent=w.example;
  $('.jwThumb img').src=w.src;
  $('.jwThumb').setAttribute('aria-label',name+' 그림 크게 보기');
  $('.jwThumb').onclick=()=>{viewer.picture(true);$('.jwStage').scrollIntoView({block:'nearest'})};
  const links=$('.jwLinks');links.replaceChildren();
  for(const other of new Set([...(first!==name?[first]:[]),...w.related])){
   if(!entries.has(other)||other===name)continue;
   const b=document.createElement('button');b.type='button';b.textContent=(other===first?'↩ ':'')+other;
   b.onclick=()=>open(other);links.append(b);
  }
  dialog.scrollTop=0;$('.jwClose').focus({preventScroll:true});
  viewer.show(w,!restore?.muted);
 }
 function cleanup(resume){
  if(!first)return;
  first=null;viewer.stop();
  if(resume&&route===location.href){
   if(returnTo?.isConnected)returnTo.focus({preventScroll:true});
   restore?.resume?.();
  }
  returnTo=restore=null;
 }
 function close(resume=true){if(dialog.open){dialog.close();cleanup(resume)}}
 $('.jwClose').onclick=()=>close();
 dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
 dialog.addEventListener('close',()=>{if(!dialog.open)cleanup(true)});
 dialog.addEventListener('click',e=>{if(e.target===dialog)close()});
 window.addEventListener('pagehide',()=>close(false));
 for(const ev of ['popstate','hashchange'])window.addEventListener(ev,()=>close(false));
 window.JulgiPopup={open,close};
})();