// 안쌤의 줄기과학 Advisor · 단원테스트
(() => {
'use strict';
const el=document.getElementById('unitTest'), tests=window.JulgiTests;
const $=s=>el.querySelector(s), $$=s=>[...el.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=i=>String(i+1).padStart(2,'0'), circ='①②③④', sum=(a,f)=>a.filter(f).length;
const proc=['개념 이해','자료 해석','탐구 설계','적용·추론'];
const cache={}, title=document.title;
let u,s,writing,main,rows,extra,graded,kind='',lost=false;
const blank=()=>({mode:'paper',answers:{},wrong:{},submitted:false});
const clean=v=>String(v??'').normalize('NFKC').toUpperCase().replace(/\s/g,'').replace(/[.!?。]+$/,'');
const storage=()=> 'julgi41-unit-test-v2-'+u.n;
function load(){
 if(cache[u.n])return cache[u.n];
 try {
  const saved=JSON.parse(localStorage.getItem(storage()));
  if(saved?.base?.answers&&saved?.retry?.answers)return saved
 } catch {lost=true}
 return {base:blank(),retry:blank()}
}
function save(){
 cache[u.n]=s;
 try{localStorage.setItem(storage(),JSON.stringify(s))}catch{lost=true}
 if(lost&&$('.utWarn'))$('.utWarn').hidden=false
}
function evaluate(i,retry=false){
 const m=u.items[i], q=retry?m.pair:m, state=retry?s.retry:s.base, a=state.answers[i];
 const filled=q.opts?Number.isInteger(a)&&a>=0&&a<4:typeof a==='string'&&!!a.trim();
 const manual=state.mode==='mark'&&!filled;
 const correct=manual?!state.wrong[i]:filled&&(q.opts?a===q.key:q.accept.some(v=>clean(v)===clean(a)));
 const mine=manual?(correct?'자가 정답':'오답 표시'):!filled?'미응답':q.opts?circ[a]:a.trim();
 return {m,q,i,a,manual,filled,correct,miss:!manual&&!filled,mine,key:q.opts?circ[q.key]:q.accept[0]}
}
function calculate(){
 main=u.items.map((_,i)=>evaluate(i));
 rows=extra?main.filter(r=>!r.correct).map(r=>evaluate(r.i,true)):main;
 writing=extra?s.retry:s.base;
 graded=writing.submitted
}
const route=()=> '#test/'+u.n;
const label=()=>extra?(main.some(r=>r.miss)?'복습 유사문제':'오답 유사문제'):'단원테스트';
const concept=m=>'#'+(m.link[0]==='1'?'':m.link[0]+'/')+'concept/'+m.link.slice(2);
const stats=a=>({good:sum(a,r=>r.correct),skip:sum(a,r=>r.miss),bad:sum(a,r=>!r.correct&&!r.miss)});
const ratio=a=>a.length?sum(a,r=>r.correct)+' / '+a.length:'–';
const button=(act,txt,cls='')=>`<button type="button" class="utBtn ${cls}" data-action="${act}">${txt}</button>`;
const sourceNote=q=>q.ref?`${q.ref.lesson}강 · ${q.ref.page}쪽 · ${q.ref.type} ${q.ref.no}번`:'';
const reviewLink=q=>q.ref?`<a class="utBookLink" href="${q.ref.href}"><span>교재 풀이</span> ${sourceNote(q)} →</a>`:'';
const photoUrl=x=>'media/observation/'+x+'.jpg';
function diagram(q,printing=false){
 let pics=q.photos?`<div class="utPhotos count${q.photos.length}">${q.photos.map(([x,cap,alt])=>`<figure class="${x===2936?'longMag':''}"><button class="utSee" type="button" aria-label="${esc(cap||'관찰 자료')} 사진 확대" data-xref="${x}"><img src="${photoUrl(x)}" alt="${esc(alt||cap||'관찰 자료')}"></button>${cap?`<figcaption>${esc(cap)}</figcaption>`:''}</figure>`).join('')}</div>`:'';
 if(printing)pics=pics.replace(/<button [^>]+>|<\/button>/g,'');
 return pics+otherData(q)
}
let graphics=0;
function otherData(q){
 if(q.svg)graphics++;
 if(q.svg)return `<div class="utFig" role="img" aria-label="${esc(q.alt)}">${q.svg.replace(/#mt|id="mt/g,match=>match+graphics)}</div>`;
 if(!q.table)return '';
 return `<div class="utTable"><table>${q.table.map((line,j)=>'<tr>'+line.map((v,k)=>{const t=j&&k?'td':'th';return '<'+t+'>'+esc(v)+'</'+t+'>'}).join('')+'</tr>').join('')}</table></div>`
}
function field(r,quick=false){
 const {q,i,a}=r;
 if(!q.opts)return `<label class="utText"><span>답</span><input data-answer="${i}" aria-label="${i+1}번 단답" autocomplete="off" maxlength="32" value="${esc(a)}" placeholder="낱말·기호 또는 수"></label>`;
 return `<div class="utOptions" role="group" aria-label="${i+1}번 보기">${q.opts.map((o,j)=>`<button type="button" data-i="${i}" data-choice="${j}" aria-pressed="${a===j}" aria-label="${i+1}번 문제의 ${j+1}번 보기 ${quick?'':esc(o)}"><b>${circ[j]}</b>${quick?'':esc(o)}</button>`).join('')}</div>`
}
function number(i){return `<b class="utNo">${num(i)}</b>`}
function question(r){
 const {q,i}=r;
 return `<article class="utQ" id="uq${i}">${number(i)}<div><h3>${esc(q.q)}</h3>${diagram(q)}${field(r)}</div></article>`
}
function badge(r){return r.correct?'정답':r.miss?'미응답':'오답'}
function mark(r){
 const desc=r.filled?(r.q.opts?r.mine:'단답 입력'):writing.wrong[r.i]?'오답':'맞음';
 return `<button type="button" data-mark="${r.i}" class="${r.filled?'entered':''}" aria-pressed="${!!writing.wrong[r.i]&&!r.filled}"><b>${num(r.i)}</b><span>${desc}</span></button>`
}
function markedFields(){
 const listed=rows.filter(r=>writing.wrong[r.i]||r.filled);
 if(!listed.length)return '';
 return '<h3>실제로 쓴 답 <small>선택 사항</small></h3><p>답을 적으면 그 답으로 채점합니다. 고른 보기에서 어떤 점을 놓쳤는지 확인할 수 있습니다.</p>'+listed.map(r=>`<div class="utEntry">${number(r.i)}${field(r,true)}</div>`).join('')
}
function panel(){
 const mode=writing.mode;
 const modes=[['paper','화면에서 풀기'],['quick','전체 답안 입력'],['mark','틀린 번호만 표시']];
 const tabs=modes.map(([key,t])=>`<button data-mode="${key}" aria-pressed="${mode===key}">${t}</button>`).join('');
 const text=mode==='mark'?'틀린 번호를 누르세요. 표시하지 않은 번호는 맞은 것으로 계산합니다.':mode==='quick'?'종이에 쓴 답을 입력하세요. 선택한 보기에 맞춰 틀린 이유를 짚어 줍니다.':extra?'번호는 원래 시험지와 같습니다. 유사문제 결과는 따로 저장됩니다.':'한 문제에 5점입니다. 1~15번은 보기 하나를 고르고, 16~20번은 답을 쓰세요.';
 const grid=mode==='mark'?`<div class="utMarks">${rows.map(mark).join('')}</div><div class="utMarkedFields">${markedFields()}</div>`:
  mode==='quick'?`<section class="utQuick">${rows.map(r=>`<div class="utEntry" id="uq${r.i}">${number(r.i)}${field(r,true)}</div>`).join('')}</section>`:rows.map(question).join('');
 return `<div class="utTabs">${tabs}</div><div class="utBody"><section class="utPaper"><div class="utStrip utGrid"><strong>${label()}</strong><b>4-1　·　${u.n}단원</b></div><p class="utIntro">${text}</p>${grid}</section>
 <aside class="utIndex"><div class="utCount" aria-live="polite"></div><div class="utTrack"><div></div></div><div class="utJump">${rows.map(r=>`<button data-jump="${r.i}">${num(r.i)}</button>`).join('')}</div>
 <p>${mode==='mark'?'번호 아래에서 실제로 쓴 답을 추가할 수 있습니다.':'입력한 답은 이 브라우저에 저장됩니다.'}</p>
 ${button('grade',extra?'유사문제 채점':'채점하고 진단지 보기','utPrimary')}</aside></div>`
}
function progress(){
 if(writing.mode==='mark'){
  $$('.utMarks button').forEach((b,j)=>{
   const r=rows[j];
   b.setAttribute('aria-pressed',!r.correct);
   b.className=r.filled?'entered':'';
   b.querySelector('span').textContent=r.filled?(r.q.opts?r.mine:'단답 입력'):r.correct?'맞음':'오답'
  })
 }
 const manual=writing.mode==='mark', done=sum(rows,r=>manual?!r.correct:r.filled);
 $('.utCount').innerHTML=manual?`<b>오답 ${done}개</b> · ${rows.length-done}개 맞음`:`<b>${done}</b> / ${rows.length}문항 입력`;
 $('.utTrack div').style.width=done*100/rows.length+'%';
 $$('.utJump button').forEach((b,j)=>b.className=manual?(!rows[j].correct?'flag':''):rows[j].filled?'entered':'')
}
function open(path){
 u=tests.find(d=>String(d.n)===path[1])||tests[0];s=load();
 extra=path[2]==='practice'&&s.base.submitted&&u.items.some((_,i)=>!evaluate(i).correct);
 el.hidden=false;document.body.classList.add('inTest');el.dataset.unit=u.n;
 draw();
 const id=Number(path[3])-1;
 if(extra&&Number.isInteger(id)){
  if(!graded)jump(id);
  else{
   const target=$('#ur'+id);
   if(target?.closest('details'))target.closest('details').open=true;
   target?.scrollIntoView({block:'start'})
  }
 }
}
function draw(){
 calculate();kind='';
 document.title=u.title+' · '+(graded?(extra?'유사문제 결과':'단원 진단지'):label())+' | 안쌤의 줄기과학 Advisor';
 el.innerHTML=`<div class="utScreen">
 <header class="utTop"><a href="#home"><img src="design/anssaem.png" alt="">안쌤의 줄기과학 <b>Advisor</b></a><a href="${extra?route():'#'+(u.n===1?'':(2*u.n-1)+'/')+'start'}">← ${extra?'단원 진단지':'스스로 공부하기'}</a></header>
 <nav aria-label="단원 선택">${tests.map(t=>`<a href="#test/${t.n}" ${t.n===u.n?'aria-current="page"':''}><b>${t.n}단원</b><span>${t.title}</span></a>`).join('')}</nav>
 <div class="utHead"><div><p>초등 4-1　/　${u.n}단원　·　${graded?(extra?'유사문제 결과':'단원 진단지'):label()}</p><h1>${u.title}</h1>
 <p>${extra?'오답과 미응답 '+rows.length+'문항':'교재 '+(2*u.n-1)+'·'+(2*u.n)+'강　·　객관식 15문항　·　단답형 5문항'}</p></div>
 <div class="utActions">${button('paper','시험지 인쇄')+button('key','정답·풀이 인쇄')+(graded?button('report','진단지 인쇄 · PDF','utPrimary'):'')}</div></div>
 <p class="utWarn" ${lost?'':'hidden'}>브라우저 저장 공간을 사용할 수 없습니다. 창을 닫기 전에 결과를 인쇄하세요.</p>
 ${graded?report():panel()}</div><div class="utPrint"></div><dialog class="utZoom"><form method="dialog"><button aria-label="닫기">닫기 ×</button></form><img alt="확대 관찰 사진"><p></p></dialog>`;
 if(!graded)progress();
 const urls=new Set(rows.flatMap(r=>(r.q.photos||[]).map(([x])=>photoUrl(x))));
 for(const src of urls){const img=new Image();img.src=src}
 window.scrollTo(0,0)
}
function close(){
 if(el.hidden)return;
 kind='';el.hidden=true;el.replaceChildren();document.body.classList.remove('inTest');document.title=title
}
function jump(i){
 const target=$('#uq'+i)||$('[data-mark="'+i+'"]');
 target?.scrollIntoView({block:'center'});if(target){target.classList.remove('utFlash');void target.offsetWidth;target.classList.add('utFlash')}
}
function weakness(){
 const bad=rows.filter(r=>!r.correct&&!r.miss);
 if(!bad.length)return rows.some(r=>r.miss)?'아직 틀린 유형을 판단하기 어렵습니다. 비워 둔 문제부터 풀어 보세요.':'모든 문제를 맞혔습니다. 풀이의 근거도 스스로 설명할 수 있나요?';
 const groups={};
 for(const r of bad)(groups[r.m.area+' · '+r.m.proc]??=[]).push(r);
 const top=Object.entries(groups).sort((a,b)=>b[1].length-a[1].length);
 return top.slice(0,2).map(([name,rs])=>`<strong>${name}</strong>　${rs.map(r=>(r.i+1)+'번').join(', ')} · ${rs.map(r=>r.m.skill).join(', ')}`).join('<br>')
}
function summary(){
 const {good,skip,bad}=stats(rows);
 const score=extra?good+'/'+rows.length:good*5;
 return `<div class="utSummary"><div class="utMetric"><p>${extra?'유사문제 정답':'나의 점수'}</p><strong>${score}<small>${extra?'문항':'점'}</small></strong><span>정답 ${good}　오답 ${bad}　미응답 ${skip}</span></div>
 <div class="utLevel"><h3>난이도별 정답 <small>출제 기준</small></h3>${['하','중','상'].map(l=>{
 const set=rows.filter(r=>r.m.level===l);
 return `<div><b>${l}</b><div class="utTrack"><div style="width:${set.length?100*stats(set).good/set.length:0}%"></div></div><b>${ratio(set)}</b></div>`
 }).join('')}</div></div>
 <div class="utWeak"><h3>${bad?'우선 복습할 유형':'학습 결과'}</h3><div>${weakness()}</div></div>`
}
function matrix(){
 const areas=[...new Set(rows.map(r=>r.m.area))];
 function cell(rs){
  const {good,bad,skip}=stats(rs);
  return `<td class="${!rs.length?'':bad?'utBad':skip?'utSkip':'utGood'}"><b>${ratio(rs)}</b>${rs.length?`<small>${rs.map(r=>`<span title="${r.i+1}번 ${badge(r)}">${r.i+1}${r.correct?'○':r.miss?'△':'×'}</span>`).join(' ')}</small>`:''}</td>`
 }
 return `<section class="utMatrix"><h2>이원목적분류표 <small>정답 수 / 문항 수</small></h2>
 <table><thead><tr><th>내용 영역</th>${proc.map(t=>`<th>${t}</th>`).join('')}<th>전체</th></tr></thead><tbody>${areas.map(a=>{
 const set=rows.filter(r=>r.m.area===a);
 return `<tr><th>${a}</th>${proc.map(t=>cell(set.filter(r=>r.m.proc===t))).join('')}<th>${ratio(set)}</th></tr>`
 }).join('')}</tbody><tfoot><tr><th>전체</th>${proc.map(t=>`<th>${ratio(rows.filter(r=>r.m.proc===t))}</th>`).join('')}<th>${ratio(rows)}</th></tr></tfoot></table>
 <p><span class="utSymbols">○ 정답　× 오답　△ 미응답　·　</span>출제 문항이 없으면 – 로 표시합니다.${writing.mode==='mark'?'　·　답을 적지 않은 문항은 자가 채점':''}</p></section>`
}
function table(){
 return `<section class="utResults"><h2>문항별 결과 <small>유사문제는 원래 문항과 번호가 같습니다.</small></h2><table><thead><tr><th>번호</th><th>세부 유형</th><th>사고 과정</th><th>난이도</th><th>내 답</th><th>정답</th><th>결과</th><th>${extra?'원문항':'유사문제'}</th></tr></thead><tbody>${rows.map(r=>{
 const {i,m,correct,mine,key}=r;
 return `<tr><th>${num(i)}</th><td>${m.skill}</td><td>${m.proc}</td><td>${m.level}</td><td>${esc(mine.length>9?mine.slice(0,8)+'…':mine)}</td><td>${esc(key)}</td><td class="${correct?'utGood':r.miss?'utSkip':'utBad'}">${badge(r)}</td><td>${extra?num(i)+'번':correct?'–':`<a href="${route()}/practice/${i+1}">${num(i)}번</a>`}</td></tr>`
 }).join('')}</tbody></table></section>`
}
function coaching(r){
 const {a,q,i}=r;
 if(!r.filled||r.correct)return '';
 let text=q.feedback?.[a];
 if(!q.opts){
  const z=clean(a);
  const opposite={'S':'N','N':'S','북':'남','남':'북'};
  const key=q.accept[0];
  if(key==='나침반'&&z==='나침판')text='마지막 글자는 ‘판’ 대신 ‘반’입니다. 도구의 이름은 나침반입니다.';
  else if(opposite[key[0]]&&z.startsWith(opposite[key[0]]))text='서로 반대인 두 방향이나 극이 바뀌었습니다. 문제에서 기준이 되는 극이나 방향을 먼저 짚어 보세요.';
  else if(['고체','액체','기체'].includes(key)&&['고체','액체','기체'].includes(z))text='어느 순간의 상태를 묻는지 확인하세요. 얼음은 고체, 물방울은 액체, 수증기는 기체입니다.';
  else if(/^\d+$/.test(key))text='용기를 포함한 값인지 확인하세요. 전체 무게에서 빈 용기의 무게를 한 번 뺍니다.';
  else if(/^[가나다라]$/.test(key))text='자료에서 문제의 조건과 맞는 줄을 먼저 찾고, 그 줄의 기호를 답으로 적습니다.';
  else if(z.includes(clean(key))&&!/아니|아닌|않|없|말고|아님/.test(z))text='답에 다른 말이 함께 들어갔습니다. 문제에서 요구한 낱말만 적습니다.';
  else text=`‘${esc(r.mine)}’ 대신 ‘${esc(key)}’${/[가-힣]/.test(key)?((key.charCodeAt(key.length-1)-44032)%28?'을':'를'):'을'} 쓰는 이유를 풀이에서 확인하세요.`
 }
 return text?`<div class="utCoach"><b>${q.opts?circ[a]+'번 보기를 고른 경우':'단답 확인'}</b> ${text}</div>`:''
}
function correction(r){
 const {q,i,m,a,correct}=r;
 const text=v=>esc(v)+(q.opts&&r.filled&&v===r.mine?' '+esc(q.opts[a]):'');
 const url=route()+'/practice/'+(i+1);
 return `<article class="utReview" id="ur${i}"><div class="utMeta"><b class="${r.correct?'utGood':r.miss?'utSkip':'utBad'}">${i+1}번　${badge(r)}</b><span>${m.skill}　·　${m.proc}　·　난이도 ${m.level}</span></div>
 <h3>${esc(q.q)}</h3>${diagram(q)}
 <p class="utMine">내 답　${text(r.mine)}</p><p class="utRight">정답　${esc(r.key)} ${q.opts?esc(q.opts[q.key]):''}</p>
 ${coaching(r)}<p class="utWhy"><b>풀이</b> ${esc(q.why)}</p>
 <div class="utRecall"><a class="utConcept" href="${concept(m)}">개념 복습　${esc(m.topic)} →</a>${reviewLink(q)}</div>
 ${extra||correct?'':`<a class="utPair" href="${url}"><b>유사문제 ${num(i)}　·　${m.skill}　→</b><p>${esc(m.pair.q)}</p>${diagram(m.pair,true)}</a>`}</article>`
}
function report(){
 const missed=rows.filter(r=>!r.correct), right=rows.filter(r=>r.correct);
 const retry=`<a class="utBtn utPrimary" href="${route()}/practice">${s.retry.submitted?'유사문제 결과 보기':(missed.every(r=>r.miss)?'미응답':missed.some(r=>r.miss)?'오답·미응답':'오답')+' 유사문제 '+missed.length+'개 풀기'} →</a>`;
 return `<section class="utReport">${summary()}
 <div class="utActions">${!extra&&missed.length?retry:''}${extra?`<a class="utBtn" href="${route()}">원래 진단지로</a>`:''}${button('edit','답안 수정')+button('reset','다시 풀기')}</div>
 ${matrix()}<details class="utDetails"><summary>전체 문항별 결과표</summary>${table()}</details>
 ${missed.length?`<div class="utReviewHead"><h2>${extra?'오답 풀이':'오답 풀이와 유사문제'}</h2><div>${missed.map(r=>`<button data-review="${r.i}">${num(r.i)}</button>`).join('')}</div></div>${missed.map(correction).join('')}${extra?'':retry}`:''}
 ${right.length?`<details class="utDetails"><summary>맞힌 문제 정답과 풀이 · ${right.length}문항</summary>${right.map(correction).join('')}</details>`:''}</section>`
}
const logo='<img src="design/anssaem.png" alt="안쌤 영재교육연구소">';
function cover(){
 const mc=sum(rows,r=>r.q.opts);
 return `<section class="utSheet utGrid utCover"><div><h3>안쌤의 줄기과학 Advisor</h3>
 <div class="utHero"><div>${logo}</div><h4>초등 4학년 1학기　·　${u.title}</h4><h1>${label()}</h1><b>${u.n}단원</b></div>
 <div class="utInfo"><div><strong>${rows.length}문항</strong>　객관식 ${mc}문항　단답형 ${rows.length-mc}문항<b>${extra?'다시 도전':'교재 '+(2*u.n-1)+'·'+(2*u.n)+'강'}</b></div>
 <div class="utName"><b>이름</b><span></span><b>날짜</b><span></span></div><h4>시작하기 전에</h4>
 <p><b>01</b>　${extra?'원래 시험지와 문항 번호가 같습니다.':'각 5점, 모두 100점입니다. 사진과 표를 꼼꼼히 살펴보세요.'}</p>
 <p><b>02</b>　객관식은 답을 하나만 고르고, 단답형은 답란에 또박또박 쓰세요.</p>
 <p><b>03</b>　다 푼 뒤 전체 답안을 입력하거나, 채점 후 틀린 번호만 표시하세요.</p></div>${logo}</div></section>`
}
function printed(r,solution){
 const {i,q,key,m}=r;
 const choices=q.opts?`<div class="utChoices ${q.opts.some(v=>v.length>21)?'wide':''}">${q.opts.map((v,j)=>`<div><b>${circ[j]}</b>${esc(v)}</div>`).join('')}</div>`:'<div class="utLine">답</div>';
 const solutionText=`<div class="utAnswer">정답　${esc(key)} ${q.opts?esc(q.opts[q.key]):''}</div><p class="utReason">${esc(q.why)}</p><div class="utOrigin">교재 연계　${sourceNote(q)}</div>`;
 return `<article class="utPQ">${number(i)}<div><h3>${esc(q.q)}</h3>${diagram(q,true)}${solution?solutionText:choices}</div></article>`
}
function pageHead(t){return `<div class="utGrid utStrip"><strong>${t}</strong><b>4-1　·　${u.n}단원　${u.title}</b></div>`}
function foot(txt,i,n){return `<footer>${logo}<span>${txt}</span><b>${num(i)} / ${n}</b></footer>`}
function prepare(which){
 kind=which;
 const out=$('.utPrint');
 if(which==='report'&&graded){
  out.innerHTML=`<section class="utSheet utDiag">${pageHead(extra?'유사문제 진단지':'단원 진단지')}${summary()}${matrix()}${table()}${foot(extra?'원점수는 그대로 유지됩니다.':'번호별 유사문제와 선택한 보기의 풀이는 온라인 진단지에서 확인하세요.',0,1)}</section>`;
  return
 }
 const key=which==='key', header=pageHead(label()+(key?' 정답과 풀이':''));
 out.innerHTML=key?'':cover();
 // Measure the same physical layout used by the print stylesheet, including the diagrams.
 const pages=[];
 let page,box;
 function newPage(){
  page=document.createElement('section');page.className='utSheet';
  page.innerHTML=header+'<div class="utList"></div>';
  out.append(page);box=page.lastElementChild;pages.push({page,ids:[]})
 }
 for(const r of rows){
  if(!box||box.childElementCount===3)newPage();
  box.insertAdjacentHTML('beforeend',printed(r,key));
  const last=box.lastElementChild;
  if(box.childElementCount>1&&box.scrollHeight>box.clientHeight+1){newPage();box.append(last)}
  pages.at(-1).ids.push(r.i+1)
 }
 pages.forEach(({page,ids},i)=>{
  const range=ids.length===1?ids[0]:extra?ids.join(' · '):ids[0]+'–'+ids.at(-1);
  page.insertAdjacentHTML('beforeend',foot(range+'번　 /　 총 '+rows.length+'문항',i,pages.length))
 })
}
window.addEventListener('beforeprint',()=>{if(!el.hidden)prepare(kind||(graded?'report':'paper'))});
window.addEventListener('afterprint',()=>{if(!el.hidden){kind='';$('.utPrint').replaceChildren()}});
el.addEventListener('input',e=>{
 const i=e.target.dataset.answer;
 if(i===undefined||graded)return;
 writing.answers[i]=e.target.value;calculate();save();progress()
});
el.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(d.xref){
  const dlg=$('.utZoom'),pic=b.querySelector('img');
  dlg.querySelector('img').src=pic.src;dlg.querySelector('img').alt=pic.alt;
  dlg.querySelector('p').textContent=b.parentElement.querySelector('figcaption')?.textContent||'';
  dlg.showModal();return
 }
 if(d.action&&['key','paper','report'].includes(d.action)){
  await document.fonts.ready;
  if(el.hidden||!b.isConnected)return;
  prepare(d.action);
  const images=$$('.utPrint img');
  await Promise.allSettled(images.map(im=>im.decode()));
  if(!b.isConnected||el.hidden)return;
  if(images.some(im=>!im.naturalWidth)){
   kind='';$('.utPrint').replaceChildren();
   alert('일부 관찰 사진을 불러오지 못했습니다. 인터넷 연결을 확인한 뒤 인쇄를 다시 눌러 주세요.');return
  }
  window.print();return
 }
 if(d.review!==undefined){$('#ur'+d.review).scrollIntoView({block:'start'});return}
 if(d.action==='edit'||d.action==='reset'){
  if(!extra&&(s.retry.submitted||Object.keys(s.retry.answers).length||Object.values(s.retry.wrong).some(Boolean))&&!confirm('원래 시험을 수정하면 유사문제 답안과 채점 결과가 초기화됩니다. 계속할까요?'))return;
  if(d.action==='reset'){
   if(!confirm('현재 '+label()+' 기록을 지우고 처음부터 다시 풀까요?'))return;
   if(extra)s.retry=blank();else s.base=blank()
  }else writing.submitted=false;
  if(!extra)s.retry=blank();
  save();draw();return
 }
 if(graded)return;
 if(d.mode){
  if(d.mode!=='mark'&&writing.mode==='mark'&&Object.values(writing.wrong).some(Boolean)&&!confirm('입력한 답은 유지됩니다. 틀린 번호 표시는 ‘틀린 번호만 표시’ 화면에서 채점할 때만 사용됩니다. 전환할까요?'))return;
  writing.mode=d.mode;save();draw();return
 }
 if(d.jump!==undefined){jump(Number(d.jump));return}
 if(d.mark!==undefined){
  const i=+d.mark,r=rows.find(x=>x.i===i);
  if(r.filled&&!confirm((i+1)+'번에 입력한 답을 지우고 오답으로 표시할까요?'))return;
  delete writing.answers[i];writing.wrong[i]=r.filled||!writing.wrong[i];
  calculate();$('.utMarkedFields').innerHTML=markedFields();save();progress();return
 }
 if(d.choice!==undefined){
  const i=+d.i,j=+d.choice;
  if(writing.answers[i]===j)delete writing.answers[i];else writing.answers[i]=j;
  b.parentElement.querySelectorAll('button').forEach(t=>t.setAttribute('aria-pressed',writing.answers[i]===+t.dataset.choice));
  calculate();save();progress();return
 }
 if(d.action==='grade'){
  const {bad,skip,good}=stats(rows);
  if(writing.mode==='mark'){
   if(!confirm(`오답 ${bad}개, 맞은 문제 ${good}개입니다. 답을 입력하지 않고 표시도 하지 않은 번호는 모두 정답으로 채점할까요?`))return
  }else if(skip&&!confirm(`${skip}문항이 비어 있습니다. 미응답은 점수에 포함되지 않습니다. 채점할까요?`))return;
  writing.submitted=true;save();draw()
 }
});
window.UnitExam={open,close};
})();
