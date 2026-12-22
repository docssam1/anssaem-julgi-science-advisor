// Short answers are matched as a whole, never by substring.
window.checkJulgiWord=(q,answer)=>{
 const clean=t=>String(t||'').normalize('NFKC').toLowerCase().trim().replace(/\s+/g,'').replace(/[.!。]+$/,'').replace(/(?:입니다|이다)$/,'');
 const given=clean(answer);
 if(!given)return false;
 if(q.pole){
   const signs=given.replace(/엔/g,'n').replace(/에스/g,'s').replace(/극/g,'').replace(/[,·→、/]/g,'');
   if(!/^(?:n|s)(?:극)?(?:[,·→、/]?(?:n|s)(?:극)?)?$/.test(given.replace(/엔/g,'n').replace(/에스/g,'s')))return false;
   return signs===clean(q.model).replace(/[,극]/g,'');
 }
 return [q.model,...(q.accept||[])].some(t=>given===clean(t));
};
(()=>{
  'use strict';
  let key = 'julgi41practice_v1';
  const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const circled = n => String.fromCharCode(9312+n);
  const icons = {
    print:'<path d="M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6zM17 11.5h1"/>',
    prev:'<path d="m14.5 5-7 7 7 7"/>',next:'<path d="m9 5 7 7-7 7"/>',
    new:'<path d="M4 7h11a5 5 0 0 1 0 10H7m4-4-4 4 4 4M4 7l4-4M4 7l4 4"/>',
    zoom:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6M10 7v6"/>',
    close:'<path d="m6 6 12 12M18 6 6 18"/>',check:'<path d="m4 12 5 5L20 6"/>',
    retry:'<path d="M4 10V4m0 6h6m-6 0a8.5 8.5 0 1 1 1 7"/>'
  };
  const icon = id => `<svg class="pr-icon" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${icons[id]}</svg>`;
  const action = (id,label,style='',disabled=false) => `<button type="button" data-go="${id}" class="pr-action ${style}"${disabled?' disabled':''}>${icons[id]&&id!=='next'?icon(id):''}${label}${id==='next'?icon(id):''}</button>`;
  let root,lesson,set,state,cached={},localOK=true;
  const node = sel => root.querySelector(sel);
  const voiceKey=()=>`pr-${lesson.id}-${state.at}`;
  const entry = () => state.responses[state.at];
  const item = () => set[state.at];
  const ready = () => item().opts ? entry().pick.length>0 : !!entry().draft.trim();
  const indices = (a,n) => Array.isArray(a) ? [...new Set(a.filter(i=>Number.isInteger(i)&&i>=0&&i<n))].sort((a,b)=>a-b) : [];
  function restore(q,r){
    const pick=indices(r?.pick,q.opts?.length||0);
    if(q.key?.length===1)pick.splice(1);
    const draft=typeof r?.draft==='string'?r.draft.slice(0,2000):'';
    const revealed=!!(r?.revealed&&(q.opts?pick.length:draft.trim()));
    const done=revealed&&!!(q.opts||q.short||r.done);
    return {pick,draft,checks:indices(r?.checks,q.rubric?.length||0),revealed,done,solved:done||!!r?.solved};
  }
  function read(){
    if(!localOK)return cached;
    try{
      const v=JSON.parse(localStorage.getItem(key)||'{}');
      if(v&&typeof v==='object'&&!Array.isArray(v))cached=v;
    }catch{localOK=false}
    return cached;
  }
  function save(){
    const db=read();db[lesson.id]=state;
    if(localOK)try{localStorage.setItem(key,JSON.stringify(db))}catch{localOK=false}
    const note=node('.pr-storage');
    if(note)note.hidden=localOK;
  }
  function match(q,r){
    if(q.short)return window.checkJulgiWord(q,r.draft);
    return r.pick.length===q.key.length&&q.key.every(i=>r.pick.includes(i));
  }
  function status(q,r){
    if(r.done)return (q.opts||q.short)?(match(q,r)?'정답':'다시 보기'):'점검 완료';
    if(r.revealed)return '점검 중';
    if(r.solved)return '재도전 중';
    return r.pick.length||r.draft?'푸는 중':'풀기 전';
  }
  function fresh(){
    for(let n=1;n<set.length;n++){
      const i=(state.at+n)%set.length;
      if(!state.responses[i].solved&&!state.responses[i].revealed)return i;
    }
    return -1;
  }
  // Give print and enlarged copies independent references to SVG gradients and masks.
  function artwork(q,scope=''){
    const svg=scope?q.svg.replace(/\bid="([^"]+)"/g,`id="${scope}$1"`).replace(/url\(#/g,`url(#${scope}`).replace(/href="#/g,`href="#${scope}`):q.svg;
    return `<div class="pr-figure" role="img" aria-label="${esc(q.alt)}">${svg}</div>`;
  }
  function paper(){
    let html='';
    for(let k=0;k<set.length;k+=2){
      html+=`<div class="pr-page"><div class="pr-letterhead"><div>안쌤의 줄기과학 4-1 Advisor　·　${VOLUMES[document.documentElement.dataset.unit].title}<br><b>${esc(lesson.page)}쪽 유사문제　${esc(lesson.label || lesson.id)}</b></div><span>이름 __________________</span></div>`;
      set.slice(k,k+2).forEach((q,j)=>{
        const answer=q.opts?`<ol>${q.opts.map((o,i)=>`<li><b>${circled(i)}</b>${esc(o)}</li>`).join('')}</ol>`:'<div class="pr-lines"><b>'+(q.short?'내 답':'내 생각')+'</b>'+'<i></i>'.repeat(q.short?2:6)+'</div>';
        html+=`<div class="pr-print-item"><div class="pr-prompt"><b>${k+j+1}</b><span>${esc(q.q)}</span></div><div class="pr-print-body">${artwork(q,'pjpaper_'+(k+j)+'_')}${answer}</div></div>`;
      });
      if(k===set.length-1)html+='<div class="pr-lines pr-memo"><b>그림과 글로 풀이를 정리해 보세요.</b>'+'<i></i>'.repeat(7)+'</div>';
      html+=`<div class="pr-folio">${k/2+1} / ${Math.ceil(set.length/2)}</div></div>`;
    }
    return html;
  }
  function choices(q,r){
    const multiple=q.key.length>1;
    return `<fieldset class="pr-choices"><legend>${multiple?'해당하는 보기를 모두 고르세요':'보기 하나를 고르세요'}</legend>`+q.opts.map((s,i)=>{
      const picked=r.pick.includes(i),hit=r.revealed&&q.key.includes(i);
      const result=hit?(picked?'정답':'빠뜨림'):r.revealed&&picked?'오답':'';
      return `<label class="pr-option${hit?' pr-right':result?' pr-wrong':''}">
        <input type="${multiple?'checkbox':'radio'}" name="pr-options" data-opt="${i}" ${picked?'checked':''} ${r.revealed?'disabled':''}>
        <span class="pr-marker">${i+1}</span><span>${esc(s)}</span>${result?`<small>${result}</small>`:''}</label>`;
    }).join('')+'</fieldset>';
  }
  function feedback(q,r){
    if(!r.revealed)return '';
    let body='',ok=true;
    if(q.opts){
      ok=match(q,r);
      const extra=r.pick.filter(i=>!q.key.includes(i)),missed=q.key.filter(i=>!r.pick.includes(i));
      body=`<h4>${ok?'정답입니다!':'다시 짚어 볼 부분'}</h4><p class="pr-key">정답　${q.key.map(circled).join(' · ')}</p>`;
      if(!ok)body+=`<p>${extra.length?'잘못 고른 보기　'+extra.map(circled).join(' · '):''}${extra.length&&missed.length?'<br>':''}${missed.length?'빠뜨린 보기　'+missed.map(circled).join(' · '):''}</p>`;
    }else if(q.short){
      ok=match(q,r);
      body=`<h4>${ok?'정답입니다!':'다시 짚어 볼 부분'}</h4><p class="pr-key">정답　${esc(q.model)}</p>`;
    }else{
      body=`<h4>예시 답안</h4><p>${esc(q.model)}</p><fieldset class="pr-rubric"><legend>내 답에 담은 내용을 체크하세요</legend>`+
        q.rubric.map((s,i)=>`<label><input type="checkbox" data-check="${i}" ${r.checks.includes(i)?'checked':''} ${r.done?'disabled':''}><span>${esc(s)}</span></label>`).join('')+
        '</fieldset>'+(r.done?`<p class="pr-key">스스로 점검 완료　${r.checks.length} / ${q.rubric.length}개 충족</p>`:action('finish','점검 완료','pr-primary'));
    }
    return `<div class="pr-feedback${ok?'':' pr-review'}" tabindex="-1">${body}<div class="pr-what"><h5>풀이</h5>${window.narration?`<button type="button" class="listen" data-go="speak" data-listen="${voiceKey()}" data-label="풀이 듣기">풀이 듣기</button>`:''}</div><p>${esc(q.why)}</p></div>`;
  }
  function render(focus=''){
    const q=item(),r=entry(),count=state.responses.filter(t=>t.solved).length;
    const index=set.map((other,i)=>{
      const record=state.responses[i],result=status(other,record);
      const style=!record.done?'':(other.opts||other.short)&&!match(other,record)?' pr-revisit':' pr-done';
      return `<button type="button" data-num="${i+1}" aria-label="유사문제 ${i+1}번 ${result}" title="유사문제 ${i+1}번 · ${result}" class="pr-number${style}"${i===state.at?' aria-current="step"':''}>${i+1}</button>`;
    }).join('');
    const currentNew=fresh()===-1;
    const response=q.opts?choices(q,r):`<label class="pr-writing">내 답안<textarea rows="${q.short?2:6}" maxlength="2000" placeholder="${q.short?(q.pole&&q.model.includes(',')?'두 극을 순서대로 쓰세요.':'정답 낱말만 쓰세요.'):'생각한 이유도 함께 써 보세요.'}" ${r.revealed?'readonly':''}>${esc(r.draft)}</textarea></label>`;
    node('.pr-screen').innerHTML=`
      <div class="pr-toolbar">
        <div class="pr-index" role="group" aria-label="유사문제 번호">${index}</div>
        <span class="pr-progress" aria-live="polite">${count===set.length?set.length+'개 모두 완료':`${count} / ${set.length}개 완료`}</span>
        <div class="pr-tools">${action('new','새 문제','',currentNew)}${action('print','시험지 인쇄')}</div>
      </div>
      <div class="pr-grid">
        <div class="pr-panel pr-left">
          <div class="pr-topline"><span>${esc(lesson.label||'')} 연계 · 유사문제 ${state.at+1} / ${set.length} · 난이도 ${q.level}</span>${action('zoom','그림 확대')}</div>
          <h3 class="pr-question" tabindex="-1">${esc(q.q)}</h3>
          ${artwork(q)}
        </div>
        <div class="pr-panel pr-right-panel">${response}
          ${r.revealed?'':action('grade',(q.opts||q.short)?'채점하기':'예시와 비교하기','pr-primary',!ready())}
          ${feedback(q,r)}
          ${r.revealed?action('retry','다시 풀기','pr-retry'):''}
        </div>
      </div>
      <div class="pr-nav">${action('prev','이전 문제','',state.at===0)}${action('next','다음 문제','',state.at===set.length-1)}</div>
      <p class="pr-storage" role="status" ${localOK?'hidden':''}>이 기기에서는 창을 닫으면 풀이 기록이 사라질 수 있습니다.</p>`;
    window.narration?.refresh();
    if(focus){
      const target=node(focus);
      target?.focus({preventScroll:true});
      if(target){
        const b=target.getBoundingClientRect();
        if(b.top<0||b.top>innerHeight-120)target.scrollIntoView({block:'start'});
      }
    }
  }
  function jump(i){
    if(!set[i]||state.at===i)return;
    state.at=i;save();render('.pr-question');
  }
  function input(e){
    const el=e.target,r=entry();
    if(el.matches('textarea')&&!r.revealed)r.draft=el.value;
    else if(el.matches('[data-opt]')&&!r.revealed)r.pick=[...root.querySelectorAll('[data-opt]:checked')].map(v=>+v.dataset.opt);
    else if(el.matches('[data-check]')&&!r.done)r.checks=[...root.querySelectorAll('[data-check]:checked')].map(v=>+v.dataset.check);
    else return;
    const grade=node('[data-go="grade"]');
    if(grade)grade.disabled=!ready();
    save();
  }
  function click(e){
    const button=e.target.closest('button');
    if(!button||button.disabled||!root.contains(button))return;
    e.stopPropagation();
    if(button.dataset.go==='speak'){if(entry().revealed)window.narration?.talk(voiceKey());return}
    window.narration?.hush();
    if(button.dataset.num)return jump(+button.dataset.num-1);
    const r=entry(),q=item();
    switch(button.dataset.go){
      case 'prev':return jump(state.at-1);
      case 'next':return jump(state.at+1);
      case 'new':return jump(fresh());
      case 'grade':
        if(!ready()||r.revealed)return;
        r.revealed=true;
        if(q.opts||q.short)r.done=r.solved=true;
        save();render('.pr-feedback');return;
      case 'finish':
        if(!r.revealed||q.opts)return;
        r.done=r.solved=true;save();render('.pr-feedback');return;
      case 'retry':
        state.responses[state.at]=restore(q,{solved:r.solved});
        save();render('.pr-question');return;
      case 'zoom':{
        const dlg=node('dialog');
        dlg.innerHTML=`<div class="pr-dialog-head">그림 자세히 보기${action('close','닫기')}</div><div class="pr-pan" tabindex="0">${artwork(q,'pjzoom_')}</div>`;
        dlg.showModal();return;
      }
      case 'close':return node('dialog').close();
      case 'print':{
        const urls=[...new Set([...root.querySelectorAll('.pr-paper image')].map(el=>el.href.baseVal))];
        Promise.all([document.fonts.ready,...urls.map(src=>{const img=new Image();img.src=src;return img.decode()})])
          .then(()=>{if(root.contains(button)&&!root.hidden)window.print()})
          .catch(()=>window.alert('그림을 불러오지 못했습니다. 연결을 확인한 뒤 다시 인쇄해 주세요.'));
        return;
      }
    }
  }
  window.showPractice=function(nextLesson){
    const active=VOLUMES[document.documentElement.dataset.unit];
    if(active.practice!==key){key=active.practice;cached={};localOK=true}
    root=document.getElementById('practice');
    lesson=nextLesson;set=window.practiceSet?practiceSet(lesson.id):window.BANK?.[lesson.id];
    if(!set?.length){root.textContent='아직 준비된 유사문제가 없어요.';return}
    const raw=read()[lesson.id];
    state={at:Number.isInteger(raw?.at)&&set[raw.at]?raw.at:0,responses:set.map((q,i)=>restore(q,raw?.responses?.[i]))};
    root.innerHTML=`<div class="pr-screen"></div><div class="pr-paper">${paper()}</div><dialog class="pr-zoom" aria-label="문제 그림 확대"></dialog>`;
    root.oninput=input;root.onclick=click;
    render();
  };
})();
