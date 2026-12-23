(()=>{
'use strict';
const $=x=>document.querySelector(x), $$=x=>[...document.querySelectorAll(x)];
const ic={
 question:'<path d="M8 19H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6l-5 3z"/><path d="M9.6 8.3a2.5 2.5 0 1 1 3.5 2.3c-.9.4-1.1.8-1.1 1.7M12 15h.02"/>',
 sheets:'<rect x="6.5" y="3" width="14" height="15" rx="2"/><path d="M3 7v12a2 2 0 0 0 2 2h11M10 8h7m-7 4h5"/>',
 test:'<path d="M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2"/><rect x="8" y="2" width="8" height="5" rx="1.5"/><path d="m8 14 3 3 5-6"/>',
 video:'<rect x="2.7" y="4.7" width="18.6" height="14.6" rx="3.5"/><path d="m10 9 5 3-5 3z" fill="currentColor"/>',
 rotate:'<path d="M3 10A9 9 0 1 1 5 18M3 4v6h6"/>',
 pen:'<path d="m15 5 4 4M3 21l5-1L21 7a3 3 0 0 0-4-4L4 16zM13 21h8"/>',
 book:'<path d="M12 7C8 4 4 4 2 5v14q5-2 10 1 5-3 10-1V5Q17 4 12 7v13"/>',
 plus:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6M10 7v6"/>',
 on:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q6 7 0 14"/>',
 off:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
 play:'<path fill="currentColor" d="M6 4v16l13-8z"/>',pause:'<path fill="currentColor" d="M6 5h4v14H6zM15 5h4v14h-4z"/>'
};
const icon=k=>`<svg viewBox="0 0 24 24" class="ico" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic[k]}</svg>`;
$$('[data-icon]').forEach(e=>e.outerHTML=icon(e.dataset.icon));
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const levels={C:'개념 확인',P:'실력 향상',F:'융합 사고력'};
const checksOne=[
 ['클립과 용수철의 공통 재료가 철이라고 썼다.','자석과 철이 서로 끌어당기는 힘으로 설명했다.'],
 ['한 막대의 끝을 다른 막대의 가운데에 대고 바꾸어 비교했다.','끝의 힘이 더 세다는 성질로 어느 쪽이 자석인지 판단했다.'],
 ['두 자석의 서로 다른 극을 나란히 두었다.','두 자석의 양쪽 끝을 철 조각으로 이었다.','충격을 줄일 방법을 썼다.'],
 ['보통은 자석의 세기가 거의 달라지지 않는다고 예상했다.','클립을 떼는 데 필요한 힘은 손으로 준다는 근거를 썼다.'],
 ['물속 고철을 자석으로 건지는 활동의 이름을 썼다.'],
 ['줄에 매단 자석을 고철 가까이 내리는 과정이 있다.','자석이 철을 당기는 성질과 건지는 방법을 연결했다.'],
 ['환경을 보호하는 구체적인 방법을 제안했다.','자석의 성질과 환경에 주는 도움을 연결했다.']
];
const fmt=n=>String(n).padStart(2,'0'),name=l=>levels[l.id[0]]+' '+Number(l.id.slice(1))+'번';
// One book, separate answers, progress, worksheets and voice clips for each lesson.
let unitNo=1, unit=VOLUMES[1], DATA=unit.data, images=DATA.img, storage=unit.self, checks=checksOne;
const unitPath=(part,n=unitNo)=>'#'+(n===1?'':n+'/')+part.replace(/^#/,'');
const libraryTopic=id=>unit.course.find(ch=>ch.ids.includes(id));
const checksTwo=[
 ['움직인 자석이 더 약하다고 단정할 수 없는 이유를 썼다.','무게나 놓인 상태에 따라서도 움직임이 달라진다고 설명했다.'],
 ['지구가 커다란 자석처럼 작용한다고 설명했다.','지구 북쪽 근처의 S극과 비슷한 성질을 N극이 향하는 이유와 연결했다.'],
 ['자석과 철이 당기는 생활용품을 세 가지 들었다.','자석끼리 당기는 생활용품을 세 가지 들었다.'],
 ['붙이기 전에는 작은 자석들이 여러 방향을 향한다고 썼다.','막대자석을 대면 일정한 방향으로 정렬되어 자석의 성질을 띤다고 설명했다.'],
 ['몸속을 직접 살펴보는 도구인 내시경을 썼다.'],
 ['캡슐 안과 몸 밖의 자석을 모두 언급했다.','당기거나 밀어 내는 힘으로 움직임을 조절한다고 설명했다.'],
 ['장난감의 이름과 동작을 제시했다.','자석의 위치와 힘의 방향으로 장난감의 움직임을 설명했다.']
];
const chapterTitles=['두 자석이 마주 보는 곳','어떤 짝이 서로 밀어 낼까','고리의 윗면과 아랫면','높이가 다른 자석 탑','바늘의 빨간 끝','거리가 바뀌면 어떻게 될까','자석 주위의 나침반','철판과 자석 사이의 쪽지','충전선과 단자의 재료','붙는 물건의 두 가지 짝','움직임과 자석의 세기','자유롭게 도는 자석','생활용품 속 자석의 짝','철 클립 속 작은 자석 모형','몸속을 관찰하는 도구','몸 밖에서 움직이려면','자석을 이용한 장난감'];
const focusWords=['극','극','윗면','틈','빨간 끝','거리','방향','종이','철','마주','무게','지구','짝','방향','카메라','자석','움직임'];
const explainQ=['다른 현상이 나타나는 것을 하나 고르세요.','서로 밀어 내는 경우를 모두 고르세요.','고리 자석 아랫면의 극을 적으세요.','가장 높은 탑을 만드는 방법을 하나 고르세요.','바늘이 멈췄을 때의 모습을 고르세요.','옳지 않은 설명을 하나 고르세요.','옳은 설명을 모두 고르세요.','냉장고 자석에 이용된 두 가지 성질을 고르세요.','옳지 않은 설명을 모두 고르세요.','이용한 자석의 성질이 다른 한 가지를 고르세요.','잘못된 점을 찾고 그 이유를 쓰세요.','공통으로 북쪽을 향하는 이유를 설명하세요.','두 원리에 해당하는 생활용품을 각각 세 가지씩 쓰세요.','그림 (나)에서 작은 자석의 배열이 어떻게 변하는지 쓰세요.','지문에서 도구의 이름을 찾아 쓰세요.','안과 밖의 자석이 어떤 힘을 주고받는지 설명하세요.','상상한 장난감의 이름과 움직이는 원리를 쓰세요.'];
const groups2=['마주 보는 극, 나침반 바늘, 생활용품의 원리를 알아봅니다.','조건을 비교하고 그 이유를 내 말로 설명합니다.','캡슐 내시경에 관한 글을 읽고 자석으로 움직이는 장난감을 설계합니다.'];
const qr26=['Amil4n7lOiY','YTN','자석으로 움직이는 캡슐 내시경','몸속에서 사진을 찍는 부분과 방향을 바꾸는 부분은 각각 무엇일까요?',0,0,'교재 26쪽 QR'];
const clipList2=['flat ring','flat ring','ring flat','ring','dial north','dial north','north dial','barrier materials','materials barrier','materials ring','clips pole','north hang','barrier ring','clips pole','capsule','capsule barrier','ring flat'];
const numbers=Object.keys(VOLUMES).map(Number),latest=numbers.at(-1);
// Keep the first edition untouched. Carry forward completed answers only where
// the question and its answer contract are unchanged.
for(const volume of Object.values(VOLUMES)){
 const oldPractice=volume.practice, oldBank=volume.bankKey;
 volume.practice+='_illustrated2';
 volume.bankKey+='-illustrated2';
 const prior=(old,next,adapt)=>{
  try {
   if(localStorage.getItem(next)!==null)return;
   const saved=JSON.parse(localStorage.getItem(old)||'null');
   if(saved)localStorage.setItem(next,JSON.stringify(adapt(saved)));
  } catch { /* The regular storage warning is handled by the active view. */ }
 };
 prior(oldPractice,volume.practice,data=>{
   for (const [id,log] of Object.entries(data)){
     if(Array.isArray(log?.responses))log.responses=log.responses.map((r,i)=>volume.bank[id]?.[i]?.revised?null:r);
   }
   return data;
 });
 prior(oldBank,volume.bankKey,data=>{
   for(const sheet of data.history){
     const stale=sheet.rows.some(row=>{
       const [id,i]=row.k.split(':');
       return volume.bank[id]?.[i]?.revised;
     });
     if(stale){
       sheet.rows=sheet.rows.map(row=>{
        const [id,i]=row.k.split(':');
        return volume.bank[id]?.[i]?.revised?{k:row.k,pick:[],draft:'',checks:[],reviewed:false}:row;
       });
       if(sheet.graded)sheet.retained=sheet.rows.filter(row=>row.pick?.length||row.draft?.trim()).map(row=>row.k);
       sheet.graded=false;
       sheet.updated=true;
     }
   }
   return data;
 });
}
const mcCount=()=>LESSONS.filter(l=>l.id.startsWith('C')).length;
const readAt=()=>unit.info?.readingPage??(unitNo===2?26:16);
const hasQR=()=>unitNo<3||unit.info?.qrs?.length>0||false;
MOVIE.capsule=qr26;
for(const [i,row] of VOLUMES[2].lessons.entries())VOLUMES[2].field[row.id]=[...VOLUMES[2].data.field2[row.id],clipList2[i]];
for(const n of numbers.slice(2)){
 const v=VOLUMES[n];
 Object.assign(MOVIE,v.info.videos);
}
$('#classUnit').innerHTML=numbers.map(n=>`<option value="${n}">${n}강　${VOLUMES[n].title}</option>`).join('');
function unitTabs(where){
 return `<div class="unitTabs" data-place="${where}" role="group" aria-label="강 선택">${numbers.map(n=>`<button type="button" data-unit="${n}" aria-pressed="${unitNo===n}"><b>${n}강</b> ${VOLUMES[n].title}</button>`).join('')}</div>`
}
const stampUnit=()=>{
 renderNav();
 $('#courseReturn').textContent='‹　'+unitNo+'강 '+unit.title;
 $('#bookNotes').href='handouts/concepts-'+unitNo+'.pdf';
 $('#bookNotes').ariaLabel='개념 노트 PDF 열기';
 $('#landqr').hidden=!hasQR();$('#showQR').hidden=!hasQR();
 document.documentElement.dataset.unit=unitNo;
 document.title='안쌤의 줄기과학 4-1 Advisor · '+unit.title;
 $('#classUnit').value=String(unitNo);
 $('#selfNotes').href=$('#bookNotes').href;
 $('#classSite').title=unitNo+'강 '+unit.title+' · 안쌤 나의 강의실';
 $$('[data-test-link]').forEach(a=>a.href='#test/'+Math.ceil(unitNo/2));
 $('#heroBank').href=unitPath('bank');
 $('#homeWords').href='dictionary.html'+(unitNo===1?'':'?from='+unitNo);
 $('#studyWords').href='dictionary.html?lesson='+unitNo;
 $('#heroStudy').href=unitPath('start');
 $('#heroStudy').setAttribute('aria-label','스스로 공부하기 · 강의 선택');

};
const sessionByUnit={};
function setUnit(n){
 if(unitNo!==n){
  deact?.();deact=null;stop();
  if($('#zoom').open)$('#zoom').close();
  sessionByUnit[unitNo]=db;
  unitNo=n;unit=VOLUMES[n];DATA=unit.data;images=DATA.img;storage=unit.self;
  window.LESSONS=unit.lessons;window.BANK=unit.bank;window.FIELD=unit.field;
  checks=unit.info?.checks??(n===2?checksTwo:checksOne);
  db=sessionByUnit[n]||{};saveOK=true;
  try{if(!sessionByUnit[n])db=JSON.parse(localStorage.getItem(storage)||'{}')||{}}catch{saveOK=false}
  index=Number.isInteger(db.last)&&LESSONS[db.last]?db.last:0;
  muted=!!db.muted;audio.muted=muted;mode=undefined;lastMode='solo';lesson=undefined;record=undefined;
 }
 stampUnit()
}
function changeClass(n){
 if(n===unitNo)return;
 const page=!home.hidden?'start':mode==='bank'?'bank':mode==='course'?'course':'study';
 setUnit(n);
 if(page==='course'&&unit.course){showCourse(db.courseAt||0);return}
 if(page==='bank'){openBank(true);return}
 if(page==='start'){
  history.pushState(null,'',unitPath('start'));renderHome();
  if($('#unitChoice').offsetWidth)$('#unitChoice [aria-pressed=true]').focus({preventScroll:true});return
 }
 history.pushState(null,'',unitPath(LESSONS[index].id+'/solo'));switchTo(index,'solo');
}
document.addEventListener('click',e=>{
 const tab=e.target.closest('button[data-unit]');if(tab)changeClass(Number(tab.dataset.unit));
});
$('#classUnit').onchange=e=>changeClass(Number(e.target.value));
function movieForTwo(){
 showMovie(0,true);
}
function lessonIntro(id){
 const pos=unit.course.findIndex(ch=>ch.id===id);
 if(pos<0)return;
 showCourse(pos);
}
// Convert printed positions to the coordinate space of the exact image in view.
function mountPageQR(container,id,dialog=null){
 if(!unit.info?.qrs)return;
 for(const item of unit.info.qrs){
  const bounds=item.hits[id];if(!bounds)continue;
  const [l,t,w,h]=bounds,spot=document.createElement(item.key?'button':'a');
  spot.className='qrHot';spot.title=item.p+'쪽 QR · '+item.title;spot.setAttribute('aria-label',spot.title);
  spot.style.cssText=`left:${l}%;top:${t}%;width:${w}%;height:${h}%;z-index:6;position:absolute;display:block`;
  if(item.key)spot.onclick=e=>{
   e.stopPropagation();dialog?.close();
   switchTo(index,'video');if(qrItems()[0]?.key!==item.key)showMovie(qrItems().findIndex(c=>c.key===item.key),true)
  };else{
   spot.target='_blank';spot.rel='noreferrer noopener';spot.href=item.href;
   spot.onclick=e=>{e.stopPropagation();pauseForSource()}
  }
  container.append(spot)
 }
}
function qrItems(){
 if(!unit.info?.qrs)return [];
 const rows=unit.info.qrs.filter(r=>r.key);
 return [...rows.filter(r=>r.ids.includes(lesson.id)),...rows.filter(r=>!r.ids.includes(lesson.id))]
}

function pauseForSource(){
 hush();pauseGuide?.();
 if(playing){stop();controls()}
}
function outsideSources(all){
 return (unit.info?.qrs||[]).filter(q=>!q.key&&(all||q.ids.includes(lesson.id))).map(q=>`<a class="small mint" data-source="${q.slug}" href="${q.href}" target="_blank" rel="noopener noreferrer">${q.p}쪽 QR · ${esc(q.title)} ↗</a>`).join('')
}
function showOutside(direct){
 $('#video').innerHTML=`<div class="inner clipBox">
  <h2>${direct?esc(direct.title):'교재 QR 영상'}</h2>
  ${direct?`<article><b>관찰할 점</b><p>${esc(direct.ask||lesson.title)}</p></article>`:''}
  ${outsideSources(!direct)}
  <div class="buttons"><button class="btn mint" id="experiment">3D 직접 실험</button><button class="btn" id="return">문제로 돌아가기</button></div>
 </div>`;
 $('#experiment').onclick=()=>switchTo(index,'explore');$('#return').onclick=()=>switchTo(index,'solo')
}

let db={},saveOK=true;
try{db=JSON.parse(localStorage.getItem(storage)||'{}')||{}}catch{saveOK=false}
let index=Number.isInteger(db.last)&&LESSONS[db.last]?db.last:0;
let lesson,mode,lastMode='solo',lab,board,record,step=-1,pos=0,elapsed=0,playing=false,ended=false,muted=!!db.muted,token=0,silent=false,clock,frameID,lastFrame=0;
const audio=new Audio();audio.preload='auto';audio.muted=muted;
const save=()=>{db.last=index;db.muted=muted;try{localStorage.setItem(storage,JSON.stringify(db))}catch{saveOK=false}};
const status=()=>{let n=0;$$('#nav button').forEach((b,i)=>{
 const v=db[LESSONS[i].id]; if(v?.done){b.dataset.state=v.ok?'ok':'again';n++}else delete b.dataset.state;
 b.setAttribute('aria-current',i===index?'true':'false');b.title=name(LESSONS[i])+(v?.done?v.ok?' · 완료':' · 다시 풀기':'')
 });$('#tally').innerHTML=`자습 기록 <b>${n}</b> / ${LESSONS.length}문항`};
function renderNav(){$('#nav').innerHTML=Object.keys(levels).map(k=>`<div class="row"><b>${levels[k]}</b>${LESSONS.map((l,i)=>l.id[0]===k?`<button data-idx="${i}" aria-label="${name(l)}">${Number(l.id.slice(1))}</button>`:'').join('')}</div>`).join('');
}
$('#tally').onclick=()=>{
 const completed=LESSONS.filter(l=>db[l.id]?.done);
 const ok=completed.filter(l=>db[l.id].ok);
 const fresh=LESSONS.findIndex(l=>!db[l.id]?.done),wrong=LESSONS.findIndex(l=>db[l.id]?.done&&!db[l.id].ok);
 const content=`<div id="summary"><h2>다음에는 어디부터 공부할까요?</h2><p>자동 채점 정답 ${ok.filter(autoChecked).length} / ${LESSONS.filter(autoChecked).length}　·　서술형 점검 ${completed.filter(l=>!autoChecked(l)).length} / ${LESSONS.filter(l=>!autoChecked(l)).length}<br>다시 풀기 ${completed.length-ok.length}개　·　남은 문항 ${LESSONS.length-completed.length}개</p>
 <div class="buttons" style="margin-bottom:15px">${wrong>=0?`<button class="btn green" data-open="${wrong}">오답부터 복습</button>`:''}${fresh>=0?`<button class="btn mint" data-open="${fresh}">안 푼 문항부터</button>`:''}</div>
 ${LESSONS.map((l,i)=>{let v=db[l.id];return `<div class="resrow ${v?.done&&!v.ok?'again':''}"><span>${name(l)}<br><b>${v?.done?(v.ok?l.id[0]==='C'?'정답':'점검 완료':'다시 풀기'):'미완료'}</b></span><button class="btn" data-open="${i}">${v?.done?'결과 보기':'풀기'}</button><button class="btn mint" data-open="${i}" data-drill="1">유사문제</button></div>`}).join('')}</div>`;
 zoom('스스로 공부하기 · 학습 기록',content);$('#widen').hidden=true;
 $('#summary').onclick=e=>{const v=e.target.closest('[data-open]');if(!v)return;$('#zoom').close();switchTo(+v.dataset.open,v.dataset.drill?'practice':'solo',!!db[LESSONS[+v.dataset.open].id]?.done)}
};
$('#nav').onclick=e=>{let k=e.target.dataset.idx;if(k!==undefined)switchTo(+k,mode==='video'?'solo':mode)};
$('#next').onclick=()=>switchTo(index+1,mode==='video'?'solo':mode);
$('#prev').onclick=()=>switchTo(index-1,mode==='video'?'solo':mode);
$$('[data-mode]').forEach(b=>b.onclick=()=>{if(b.dataset.mode!==mode||mode==='solo'&&$('#concept').hidden)switchTo(index,b.dataset.mode)});
$('#landqr').onclick=$('#showQR').onclick=()=>{
 const item=unit.info?.qrs?.find(q=>q.ids.includes(lesson?.id));
 if(!item||item.key||mode==='video')return switchTo(index,mode==='video'?lastMode:'video');
 pauseForSource();window.open(item.href,'_blank','noopener,noreferrer')
};
let deact;
function switchTo(i,m,skipIntro=false){
 if(m==='video'&&!hasQR())m='clip';
 leaveCourse();
 const fromBank=!$('#bank').hidden;
 leaveBank();
 const introduce=m==='solo'&&!skipIntro&&(fromBank||!home.hidden||i!==index||!['clip','explore','video'].includes(mode));

 deact?.();deact=null;
 if(!LESSONS[i])return;
 const fromMain=!home.hidden;
 exitHome();
 resume=false;
 if(m==='video'&&mode!=='video')lastMode=['lab','explore','clip','practice'].includes(mode)?mode:'solo';
 stop();$('#video').replaceChildren();$('#practice').replaceChildren();
 index=i;lesson=LESSONS[i];mode=m;step=-1;pos=0;ended=false;elapsed=0;
 record=db[lesson.id]??={picks:[],draft:'',marks:[]};save();
 if(!restoreRoute||!['clip','video'].includes(m))history[fromMain&&!restoreRoute?'pushState':'replaceState'](null,'',unitPath(lesson.id+'/'+m));
 $('#variantCount').textContent=practiceSet(lesson.id).length;status();let curr=$('#nav [aria-current=true]');
 const nav=$('#nav');if(curr.offsetLeft-nav.scrollLeft>nav.clientWidth-24||curr.offsetLeft-nav.scrollLeft<20)nav.scrollLeft+=curr.getBoundingClientRect().left-nav.getBoundingClientRect().left-nav.clientWidth/2;
 $$('[data-mode]').forEach(b=>{let active=b.dataset.mode===(['explore','clip'].includes(m)?'solo':m);b.setAttribute('aria-pressed',active);b.classList.toggle('active',active)});
 $('#prev').disabled=!i;$('#next').disabled=i===LESSONS.length-1;$('#crumb').textContent=name(lesson)+'  ·  '+(index+1)+' / '+LESSONS.length;
 $('#toSolo').hidden=!['clip','video'].includes(m);$('#study').hidden=m==='practice';$('#practice').hidden=m!=='practice';$('#showQR').setAttribute('aria-pressed',m==='video');
 document.body.classList.toggle('labMode',m==='lab'||m==='explore');document.body.classList.toggle('doing',m==='explore');document.body.classList.toggle('inPractice',m==='practice');if(m==='practice')showPractice({...lesson,label:name(lesson)});
 else{
  $('#lab').hidden=!['lab','explore'].includes(m);$('#solo').hidden=m!=='solo';$('#video').hidden=!['video','clip'].includes(m);
  $('#benchMute').hidden=m!=='explore';$('#board').hidden=m!=='lab';$('#workbench').hidden=m!=='explore';
  $('#question').innerHTML=name(lesson)+`<b>· ${lesson.page}쪽</b>`;
  $('#page').innerHTML=icon('book')+'쪽 전체';$('#read').hidden=lesson.id[0]!=='F';
  let [x,y,w,h]=lesson.rect;
  board=$('#crop');board.style.width=Math.min(w<250?461:510,Math.round(474*w/h))+'px';board.style.setProperty('--ratio',w/h);
  board.innerHTML=`<img class="paperimg" alt="${lesson.page}쪽 ${name(lesson)} 원문" src="${images[lesson.id]}"><svg class="over" viewBox="${lesson.rect.join(' ')}" aria-hidden="true"></svg>`;
  const magnify=document.createElement('button');magnify.type='button';magnify.className='zoomQuestion';magnify.setAttribute('aria-label','문제 확대');
  board.append(magnify);mountPageQR(board,lesson.id);
  $('#noteline').hidden=true;$('#sheet').classList.remove('paused');
  if(m==='solo'){selfStudy();if(introduce)openConcept()}else if(m==='lab')openLab();else if(m==='explore'){benches[unitNo]()}else if(m==='clip')showMovie();else video();
 }
 if(['explore','clip','video'].includes(m)&&$('#right').offsetTop>$('#sheet').offsetTop+40)$('#right').scrollIntoView({block:'start'});
 else if(window.scrollY>30)window.scrollTo(0,0)
}
function autoChecked(l){return l.id[0]==='C'||!!unit.info?.shortAnswers?.[l.id]}
function selfStudy(){
 const q=index,two=unitNo===2,spec=unit.info?.shortAnswers?.[lesson.id],short=!!spec||(two&&q===2),letters=[0,3,5,7,8].includes(q),sequence=unitNo===1&&q===8,write=!autoChecked(lesson),multi=unit.info?unit.info.multi.includes(lesson.id):(two?[1,6,7,8]:[0,2,3,5,7]).includes(q);
 const opts=unit.info?[...(unit.info.opts[q]||'')]:two?[...(['㉠㉡㉢','㉠㉡㉢㉣','','①②③④⑤','①②③④⑤','①②③④⑤','㉠㉡㉢','①②③④⑤','㉠㉡㉢','①②③④'][q]||'')]:[...(letters?[5,8].includes(q)?'㉠㉡㉢㉣':'㉠㉡㉢':'①②③④⑤')];
 const r=record,done=r.done,check=r.checked,held=check||done,yn=r.ok;
 const call=(k,s,sty='')=>`<button class="btn ${sty}" data-act="${k}">${s}</button>`;
 let summary=write?'생각한 이유도 글로 남겨 보세요.':sequence?'두 빈칸에 들어갈 기호를 차례로 누르세요.':multi?'맞는 보기를 모두 고르세요.':'보기 하나를 고르세요.';
 if(q===9)summary='옳지 않은 설명 하나를 고르세요.';
 if(q===14)summary='지문에서 활동 이름을 찾아 쓰세요.';
 if(two)summary=explainQ[q];
 if(unit.info)summary=unit.info.ask[q];
 const heading=spec?spec.question:short?'아랫면은 무슨 극일까요?':write?(!unit.info&&q===14?(two?'어떤 도구일까요?':'활동 이름은 무엇일까요?'):'내 생각을 설명해 볼까요?'):sequence?'어떤 순서로 쓸까요?':'어떤 답을 고를까요?';
 const optrow=()=>`<div class="optrow">${opts.map(a=>`<button data-ans="${a}" aria-pressed="${r.picks.includes(a)}" ${held?'disabled':''}>${a}</button>`).join('')}</div>`;
 const text=()=>`<textarea id="myAnswer" aria-label="내 답안" rows="5" maxlength="1800" placeholder="여기에 답을 쓰세요." ${held?'readonly':''}>${esc(r.draft)}</textarea>`;
 const compare=()=>`<div class="feed"><h3>예시 답안</h3>${lesson.answer}<div id="checklist">${checks[q-mcCount()].map((s,i)=>`<label><input type="checkbox" data-crit="${i}" ${r.marks.includes(i)?'checked':''} ${done?'disabled':''}>${s}</label>`).join('')}</div></div>`;
 const feedback=done?`<div class="feed ${yn?'':'warn'}"><h3>${write?(yn?'점검 완료':'보완할 내용이 있습니다'):(yn?'정답입니다!':'다시 생각할 부분')}</h3>${write?`기준 ${r.marks.length}개 / ${checks[q-mcCount()].length}개 확인`:`교재 정답　<b>${spec?.accept[0]||lesson.answer}</b><br>${unitNo===1&&q===0?'이 단원에서 다룬 물체는 철로 만든 것이 자석에 붙습니다. 구리도 금속이지만 자석에 붙지 않습니다. 교재에서는 재료를 더 구체적으로 말한 ㉡을 정답으로 채점합니다.':lesson.steps[2].caption}`}</div>`:'';
 $('#solo').innerHTML=`<div class="selfhero"><div class="eyebrow">${short?'단답형':write?'서술형 · 직접 점검':sequence?'순서 맞추기':multi?(two?'여러 개 고르기':'맞는 것 모두 고르기'):'한 개 선택'}</div><h2>${heading}</h2>${icon('pen')}</div>
 <div id="inputArea"><p>${summary}</p>${short?`<input id="myAnswer" maxlength="12" autocomplete="off" placeholder="${spec?.name||'극의 이름'}" aria-label="${spec?.name||'고리 자석 아랫면의 극'}" value="${esc(r.draft).replaceAll('"','&quot;')}" ${held?'readonly':''}>`:write?text():optrow()}${sequence?`<b style="text-align:center">㉡　→　${r.picks[0]||'(　)'}　→　${r.picks[1]||'(　)'}　→　㉠</b>`:''}</div>
 ${write&&held?compare():''}${feedback}
 <div class="buttons">${done?call('retry','다시 풀기')+call(yn?'practice':'learn',yn?'유사문제 풀기':'판서와 3D로 복습','green'):check?call('edit','답안 고치기')+call('mark','점검 완료','green'):call('check',write?'예시 답안과 비교':'채점하기','green')}</div>
 <button class="cAgain" data-act="concept">${icon("rotate")}개념 다시 듣기</button>${unit.course?`<button class="cAgain kLink" data-act="series">${icon("book")}${short&&!done?'관련':libraryTopic(lesson.id).short} 개념 수업</button>`:''}
 <div class="soloend">${call('explore','<span class="mini3">3D</span> 직접 실험','mint')}${call('clip',icon('video')+(unit.info?'관련 영상':q===14||q===15?'교재 QR 영상':[11,12,16].includes(q)?'관련 영상':'실험 영상'),'soft')}${done&&!yn?call('practice','유사문제 ›','small'):call('learn','풀이 강의 ›','small')}</div>
 ${saveOK?'':'<p class="tone">이 기기에서는 창을 닫으면 기록이 사라질 수 있습니다.</p>'}`;
 const valid=()=>{const b=$('#solo [data-act=check]');if(b)b.disabled=(write||short)?!r.draft.trim():sequence?r.picks.length!==2:!r.picks.length};valid();
 $('#solo').oninput=e=>{let el=e.target;if(el.id==='myAnswer'){r.draft=el.value;valid()}else if(el.dataset.crit!==undefined){let n=+el.dataset.crit;r.marks=r.marks.filter(x=>x!==n);if(el.checked)r.marks.push(n)}save()};
 $('#solo').onclick=e=>{
 let el=e.target.closest('button');if(!el||el.disabled)return;let a=el.dataset.ans;
 if(a){
 if(multi||sequence){if(r.picks.includes(a))r.picks=r.picks.filter(v=>v!==a);else{if(sequence&&r.picks.length===2)r.picks=[];r.picks.push(a)}}
 else r.picks=[a]
 }else switch(el.dataset.act){
 case 'check':r.checked=true;if(short){r.done=true;const typed=r.draft.normalize('NFKC').replace(/\s/g,'').replace(/[.。!]+$/,'');r.ok=spec?spec.accept.includes(typed):/^(N|엔)(극)?$/i.test(typed)}else if(!write){
 const expected=lesson.answer.match(/[①-⑩㉠-㉩]/g);r.done=true;r.ok=expected.length===r.picks.length&&expected.every((v,n)=>sequence?r.picks[n]===v:r.picks.includes(v))}break;
 case 'mark':r.done=true;r.ok=checks[q-mcCount()].length===r.marks.length;break;
 case 'retry':r.picks=[];r.draft='';
 case 'edit':r.checked=r.done=false;r.marks=[];break;
 case 'series':return lessonIntro(libraryTopic(lesson.id).id);
 case 'concept':openConcept();if(scrollY>30)window.scrollTo(0,0);return;
 case 'lab':return switchTo(index,'lab');
 case 'learn':switchTo(index,'lab');play();return;
 case 'explore':return switchTo(index,'explore');
 case 'clip':return switchTo(index,'clip');
 case 'movie':return switchTo(index,'video');
 case 'practice':return switchTo(index,'practice');
 case 'next':return switchTo(index+1,'solo');
 }
 save();status();selfStudy();if(a)$('#solo [data-ans="'+a+'"]')?.focus({preventScroll:true})
 }
}
// Voice playback is local. Keep only one narrator active, including during rapid question changes.
let speechID='',speechSeq=0;
function reflectVoice(){
 const b=$('#benchMute');
 if(b){
  b.innerHTML=icon(muted?'off':'on');
  b.title=b.ariaLabel=muted?'실험 소리 켜기':'실험 소리 끄기';b.setAttribute('aria-pressed',String(!muted))
 }
 $$('[data-listen]').forEach(el=>{
  const active=el.dataset.listen===speechID;
  el.innerHTML=icon(active?'pause':'on')+(active?'멈춤':el.dataset.label);
  el.setAttribute('aria-pressed',String(active))
 })
}
function hush(){
 if(!speechID)return;
 speechSeq++;speechID='';audio.pause();audio.onended=null;audio.onerror=null;reflectVoice()
}
function talk(key,auto=false){
 const same=key===speechID;
 hush();
 if(same&&!auto)return;
 const src=DATA.voice?.[key];
 if(!src||auto&&muted)return;
 if(muted){muted=false;sound();save()}
 const seq=++speechSeq;
 speechID=key;audio.muted=false;audio.src=key.startsWith('pr-')?src+'?v=41-12b':src;
 audio.onended=()=>{if(seq===speechSeq)hush()};
 audio.onerror=()=>{if(seq===speechSeq)hush()};
 reflectVoice();audio.play().catch(()=>{if(seq===speechSeq)hush()})
}
window.narration={talk,hush,refresh:reflectVoice};
function openBench(){
 const host=$('#model'),id=lesson.id;
 if(lab===undefined)try{lab=createLab(host)}catch{lab=null}
 $('#lab').classList.remove('finished');
 host.setAttribute('aria-label',FIELD[id][0]+' · 관찰 모형');
 $('#viewReset').hidden=!lab;$('#viewReset').onclick=()=>lab?.reset();
 $('.stage-tag').textContent=lab?'직접 실험 · 3D':'직접 실험 · 관찰 그림';
 const act=(m)=>switchTo(index,m);
 deact=window.startBench(lab,host,$('#workbench'),id,act);
 $('#benchMute').onclick=()=>{
  hush();muted=!muted;sound();save();reflectVoice();
  const key=$('#workbench [data-listen]')?.dataset.listen;
  if(key&&!muted)talk(key)
 };
 reflectVoice()
}
function showMovie(at=0,qr=false){
 const keys=qr?(unit.info?.qrs?qrItems().map(e=>e.key):['capsule']):FIELD[lesson.id][3].split(' '),requested=restoreRoute?location.hash.split('/').at(-1):'';
 if(keys.includes(requested))at=keys.indexOf(requested);
 const key=keys[at];
 if(keys.length>1&&(qr||unitNo===3))history.replaceState(null,'',unitPath(lesson.id+'/'+(qr?'video':'clip')+'/'+key));
 const [vid,who,title,ask,from,to,kind]=MOVIE[key],url='https://www.youtube.com/watch?v='+vid+(from?'&t='+from+'s':'');
 const online=['http:','https:'].includes(location.protocol);
 const frame='https://www.youtube-nocookie.com/embed/'+vid+'?rel=0&playsinline=1'+(from?'&start='+from:'')+(to?'&end='+to:'');
 $('#video').innerHTML=`${online?`<iframe title="${title}" src="${frame}" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`:''}
 <div class="inner clipBox"><div><span class="eyebrow">${kind||'관련 실험'} · ${who}</span><h2>${title}</h2></div>
 <article><b>관찰할 점</b><p>${ask}</p></article>
 <a class="btn ${online?'':'green'}" href="${url}" target="_blank" rel="noopener noreferrer">${icon('play')} YouTube에서 보기 ↗</a>
 ${unit.info?.qrUrls?.[key]?`<a class="small" href="${unit.info.qrUrls[key]}" target="_blank" rel="noreferrer noopener">교재 QR 원본 ↗</a>`:key==='capsule'?'<a class="small" href="https://m.site.naver.com/1Agzk" target="_blank" rel="noreferrer noopener">교재 QR 원본 ↗</a>':''}
 ${qr||unit.info?.qrs?.some(q=>q.ids.includes(lesson.id)&&!q.key)?outsideSources(qr):''}
 ${keys.length>1?`<div class="otherClips">${keys.map((k,n)=>n===at?'':`<button data-clip="${n}">${icon('video')} ${MOVIE[k][2]} <span>›</span></button>`).join('')}</div>`:''}
 <div class="buttons"><button class="btn green" id="experiment">3D 직접 실험</button><button class="btn" id="return">문제로 돌아가기</button></div></div>`;
 $$('#video [data-clip]').forEach(el=>el.onclick=()=>showMovie(+el.dataset.clip,qr));
 $('#experiment').onclick=()=>switchTo(index,'explore');$('#return').onclick=()=>switchTo(index,'solo')
}
function video(){
 if(unit.info?.qrs){
  const direct=unit.info.qrs.find(q=>q.ids.includes(lesson.id)&&!q.key);
  return direct||!qrItems().length?showOutside(direct):showMovie(0,true);
 }
 if(unitNo===2)return movieForTwo();
 const online=['https:','http:'].includes(location.protocol),url='https://youtu.be/b4qUKcja8OA',qr='https://m.site.naver.com/1AfH0';
 const body=online?`<iframe title="스브스뉴스 자석 낚시" src="https://www.youtube-nocookie.com/embed/b4qUKcja8OA?playsinline=1&amp;rel=0" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`:
 `<a href="${url}" rel="noreferrer noopener" target="_blank" class="btn green" style="min-height:60px">${icon('play')} 자석 낚시 영상 재생 ↗</a>`;
 $('#video').innerHTML=`${online?body:''}<div class="inner"><div><span class="eyebrow">교재 16쪽 QR · 스브스뉴스</span><h2>환경을 보호하는 자석 낚시</h2></div>
 ${online?'':body}
 <article><b>무엇을 건져 올렸을까요?</b><p>줄 끝의 도구와 물 밖으로 나온 물체를 비교하세요. 물속에 있는 쓰레기 중 어떤 것이 도구에 달라붙을까요?</p></article>
 <div class="row between"><a class="small" href="${qr}" target="_blank" rel="noreferrer noopener">교재 QR 원본 ↗</a><a class="small" href="${url}" target="_blank" rel="noreferrer noopener">YouTube에서 열기 ↗</a></div>
 <div class="buttons"><button class="btn green" id="related">융합 1~3번 풀기</button><button id="back" class="btn">이전 학습으로</button></div></div>`;
 $('#back').onclick=()=>switchTo(index,lastMode);$('#related').onclick=()=>switchTo(14,'solo')
}

function annotate(k,fast=false){
 const overlay=$('#crop .over');let ink='';
 lesson.steps.slice(0,k+1).forEach((st,i)=>{
 let delay=.42;
 const path=(d,c,w=1.3)=>{const cls=fast||i!==k?'':'pen';ink+=`<path class="${cls}" style="--delay:${delay}s" d="${d}" pathLength="1" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;delay+=.58};
 for(let line of st.marks){
 const [key,...values]=line.split(' '),[a,b,c,d]=values.map(Number),red='#db2c31',blue='#0b4cbb';
 if(key==='u')path(`M${a} ${b}q${c*.44} 1.3 ${c} -.45`,'#007864',1.56);
 if(key==='o')path(`M${a+.6} ${b-d} C${a-c*1.44} ${b-d*.89} ${a-c*1.19} ${b+d*1.17} ${a} ${b+d} S${a+c*1.3} ${b-d*1.05} ${a-1.4} ${b-d-.1}`,red,1.25);
 if(key==='x'){path(`M${a-4} ${b-4}l8 9M${a+4} ${b-4}l-8 8`,red)}
 if(key==='a'){let t=Math.atan2(d-b,c-a);path(`M${a} ${b}L${c} ${d}l${-6*Math.cos(t+.56)} ${-6*Math.sin(t+.56)}M${c} ${d}l${-6*Math.cos(t-.56)} ${-6*Math.sin(t-.56)}`,blue)}
 if(key==='t'){
 let txt=values.slice(3).join(' ');
 ink+=`<text x="${a}" y="${b}" style="font:700 ${c}px Gaegu,Pretendard;letter-spacing:-.3px;fill:${blue}">${[...txt].map((v,n)=>`<tspan class="${fast||i!==k?'':'letter'}" style="--delay:${delay+n*.106}s">${esc(v)}</tspan>`).join('')}</text>`;
 delay+=txt.length*.106+.28
 }
 }
 });
 overlay.innerHTML=ink;
 const note=$('#noteline');note.hidden=k<0;
 if(k>=0)note.innerHTML=icon('pen')+'<span>'+[...lesson.steps[k].note].map((s,n)=>`<span class="${fast?'':'letter'}" style="--delay:${.06*n}s">${esc(s)}</span>`).join('')+'</span>'
}
const dur=k=>DATA.lengths[index*3+k],curDuration=()=>dur(0)+dur(1)+dur(2),seconds=v=>Math.floor(v/60)+':'+fmt(Math.floor(v%60));
function progress(){
 $('#time').value=pos;$('#timer').textContent=seconds(lesson.steps.reduce((v,a,i)=>v+dur(i)*Math.max(0,Math.min(1,pos-i)),0))+' / '+seconds(curDuration())
}
function sound(){audio.muted=muted;$('#sound').innerHTML=icon(muted?'off':'on');$('#sound').title=muted?'소리 켜기':'음소거';$('#sound').setAttribute('aria-label',$('#sound').title)}
function controls(){
 $('#play').innerHTML=playing?icon('pause')+'멈춤':ended?icon('rotate')+'다시 보기':icon('play')+(pos?'계속':'강의 시작');
 $('#sheet').classList.toggle('paused',!playing&&!ended);sound();progress()
}
function render(t){
 if(mode!=='lab')return;
 if(lab)lab.frame(t);
 else{const i=Math.min(2,Math.floor(t)),id=lesson.id+'-'+i;if($('#model img')?.dataset.key!==id)$('#model').innerHTML=`<img alt="${lesson.steps[i].tag} 관찰 모형" src="${DATA.still[id]}" data-key="${id}">`}
}
function openLab(){$('#full').textContent='전체 풀이';$('#lab').classList.remove('finished');
 $('#topic').textContent=lesson.title;
 $('#steps').innerHTML=lesson.steps.map((s,i)=>`<button data-step="${i}">${i+1} ${s.tag}</button>`).join('');
 $('#caption').textContent=lesson.steps[0].caption;$('#result').hidden=true;
 $('#model').setAttribute('aria-label',lesson.title+' · 화면을 끌어 방향 바꾸기');
 try{if(lab===undefined)lab=createLab($('#model'));if(lab)lab.load(lesson.scene)}catch(e){console.warn(e.message);lab=null}
 $('#viewReset').hidden=!lab;$('.stage-tag').textContent=lab?'3D · 끌어서 회전':'단계별 관찰 그림';$('#viewReset').onclick=()=>lab?.reset();
 render(.03);controls()
}
function jump(t,fast=true){
 pos=Math.max(0,Math.min(t,3));ended=pos===3;
 const k=Math.min(Math.floor(pos),2);step=k;elapsed=(pos-k)*dur(k);
 $('#caption').textContent=lesson.steps[k].caption;$('#result').hidden=!ended;$('#full').textContent=ended?'처음으로':'전체 풀이';$('#lab').classList.toggle('finished',ended);
 if(ended)$('#result').innerHTML=`<strong>${lesson.id[0]==='C'?'교재 정답':'예시 답안'}</strong>${lesson.answer}`;
 $$('#steps button').forEach((el,i)=>el.classList.toggle('active',i===k));
 annotate(k,fast);render(pos);controls()
}
function stop(){hush();playing=false;audio.onended=null;audio.pause();token++;cancelAnimationFrame(frameID)}
function moveOn(){
 stop();if(step===2){jump(3);return}
 pos=step+1;play()
}
function play(){
 stop();if(ended||pos>=3)pos=0;playing=true;const my=token;
 jump(pos,pos%1>.25);const k=step,offset=elapsed;
 silent=false;clock=performance.now();audio.src=DATA.mp3[lesson.id+'-'+k];audio.currentTime=offset;
 audio.onended=()=>{if(playing&&token===my)moveOn()};
 audio.play().catch(()=>{if(my===token){silent=true;clock=performance.now()}});
 function tick(now){
 if(!playing||token!==my)return;
 if(silent)elapsed=offset+(now-clock)/1000;else elapsed=audio.currentTime;
 if(elapsed>=dur(k)){moveOn();return}
 pos=k+Math.min(.9999,elapsed/dur(k));if(now-lastFrame>=33){render(pos);progress();lastFrame=now}
 frameID=requestAnimationFrame(tick)
 }
 frameID=requestAnimationFrame(tick)
}
$('#steps').onclick=e=>{if(e.target.dataset.step===undefined)return;pos=Number(e.target.dataset.step);ended=false;play()};
$('#play').onclick=()=>{if(playing){stop();controls()}else play()};
$('#full').onclick=()=>{stop();if(!ended){jump(3);return}pos=elapsed=0;step=-1;ended=false;annotate(-1,true);$('#result').hidden=true;$('#lab').classList.remove('finished');$('#full').textContent='전체 풀이';$('#caption').textContent=lesson.steps[0].caption;$$('#steps button').forEach(b=>b.classList.remove('active'));render(.02);controls()};
$('#sound').onclick=()=>{muted=!muted;sound();save()};
let resume=false;
$('#time').oninput=e=>{resume=resume||playing;stop();jump(+e.target.value)};
$('#time').onchange=()=>{if(resume&&!ended)play();resume=false};
function zoom(title,content){hush();pauseGuide?.();
 if(playing){stop();controls()}
 let dlg=$('#zoom');$('#widen').hidden=false;$('#zoomTitle').textContent=title;$('#zoom main').innerHTML=`<div class="photo">${content}</div>`;$('#widen').textContent='더 크게';dlg.showModal();$('#zoom main').scrollTo(0,0);$('#zoom .zoomQuestion')?.remove();
 if(unit.info?.qrs){
  const zone=$('#zoom .photo');
  zone.querySelectorAll('.qrHot').forEach(i=>i.remove());
  if(zone.querySelector('img.paperimg')){
   const id=title.includes('읽기 자료')?'reading':title.includes('쪽 전체')?'page'+lesson.page:lesson.id;
   mountPageQR(zone,id,dlg);
   if(unitNo===8&&(id==='reading'||id==='page104')){
    const note=document.createElement('aside');
    note.className='massNote';
    note.innerHTML=`<b>104쪽을 읽을 때</b> 세균은 수가 많아도 전체 양이 가장 큰 것은 아닙니다. 생물의 몸에 들어 있는 탄소의 양으로 비교하면 지구에서는 식물이 가장 큰 비중을 차지합니다. <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6016768/" target="_blank" rel="noopener noreferrer">연구 자료 ↗</a>`;
    zone.before(note)
   }
  }
 }else if(hasQR()&&(title===readAt()+'쪽 · 읽기 자료'||title===readAt()+'쪽 전체')){
 const spot=document.createElement('button');spot.className='qrHot';spot.title='교재 QR 영상 열기';spot.setAttribute('aria-label',spot.title);
 spot.style.cssText=unitNo===2?(title.includes('전체')?'left:78%;top:52.8%;width:10%;height:8.2%':'left:74.3%;top:76.4%;width:15.4%;height:13.9%'):title.includes('전체')?'left:78%;top:39.8%;width:9.2%;height:7.3%':'left:74.6%;top:55.5%;width:14.7%;height:15%';
 spot.onclick=()=>{dlg.close();switchTo(index,'video')};$('#zoom .photo').append(spot)
 }
}
$('#crop').onclick=()=>zoom(name(lesson),board.innerHTML);$('#read').onclick=()=>zoom(readAt()+'쪽 · 읽기 자료',`<img class="paperimg" alt="${unit.info?.readingTitle??(unitNo===2?'자석으로 움직이는 자석 캡슐 내시경':'환경을 보호하는 자석 낚시')}" src="${images.reading}">`);
$('#page').onclick=()=>zoom(lesson.page+'쪽 전체',`<img class="paperimg" alt="${lesson.page}쪽 원문" src="${images['page'+lesson.page]}">`);
$('#close').onclick=()=>$('#zoom').close();$('#widen').onclick=()=>{$('#widen').textContent=$('#zoom .photo').classList.toggle('wide')?'폭 맞춤':'더 크게'};
$('#zoom').onclick=e=>{if(e.target.id==='zoom')e.target.close()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)hush();if(document.hidden&&playing){stop();controls()}});
function teacherFace(){
 const n=1;
 const pos=[[[119,130,51,23,1],[286,132,61,24,3]],[[118,122,52,25,-1],[286,124,61,25,3]],[[127,131,56,25,-5],[296,120,59,25,-7]]][n];
 const [x,y,w,h,deg]=[[211,245,63,36,-2],[220,232,54,69,-7],[227,229,61,70,-10]][n];
 return `<g class="inkFace" transform="translate(310 205)">
 <defs><linearGradient id="skinLid" x1="0" x2=".25" y2="1"><stop stop-color="#efad87"/><stop offset=".68" stop-color="#ffd2b4"/><stop offset="1" stop-color="#efac89"/></linearGradient>
 <radialGradient id="chin" cx=".42" cy=".3" r=".73"><stop stop-color="#ffd3b7"/><stop offset=".7" stop-color="#fdc7a5"/><stop offset=".84" stop-color="#f9bf9c"/><stop offset="1" stop-color="#f8bc99" stop-opacity="0"/></radialGradient>
 <linearGradient id="jawShade" x1="0" y1=".2" x2=".75" y2=".68"><stop stop-color="#ffc9ab"/><stop offset=".5" stop-color="#ffceaf"/><stop offset="1" stop-color="#fdc4a1"/></linearGradient>\n <linearGradient id="lips" x1="0" x2="0" y2="1"><stop stop-color="#510e10"/><stop offset=".62" stop-color="#892025"/><stop offset="1" stop-color="#bf3938"/></linearGradient>
 <clipPath id="mouthWindow"><path class="opening"/></clipPath></defs>
 ${pos.map(([ex,ey,rx,ry,angle])=>`<g class="eyelid" transform="translate(${ex} ${ey}) rotate(${angle}) scale(${rx/50} ${ry/24})"><path class="lid" fill="url(#skinLid)"/><path class="lash" fill="none" stroke="#351b15" stroke-linecap="round" stroke-width="4.5"/></g>`).join('')}
 <g class="movingJaw" transform="translate(${x} ${y}) rotate(${deg})">
 <path d="M${-w-13} -12 Q0 -15 ${w+14} -11 Q${w+8} ${h+14} 0 ${h+18} Q${-w-10} ${h+8} ${-w-13} -12Z" fill="url(#chin)"/>
 <path d="M${-w-7} -6 Q0 -7 ${w+6} -5 Q${w-3} ${h+23} 0 ${h+6} Q${-w+13} ${h+1} ${-w-7} -6Z" fill="url(#jawShade)"/>
 <path d="M${-w-6} -5 L${w+4} -5 Q${w-12} ${h+4} 0 ${h+6} Q${-w/2} ${h+9} ${-w-6} -5" fill="url(#jawShade)"/>
 <path class="smileShadow" stroke="#d68864" fill="none" stroke-width="3.4" stroke-linecap="round"/>
 <path class="lips" fill="url(#lips)" stroke="#67251b" stroke-linejoin="round" stroke-width="4.4"/>
 <g clip-path="url(#mouthWindow)"><ellipse class="tongue" fill="#c34447" cx="0" cy="26" rx="32" ry="10"/><path fill="#fffdf8" class="teeth"/></g>
 </g></g>`
}
function driveFace(root,peaks){
 const face=root.querySelector('.inkFace');
 const lids=[...face.querySelectorAll('.eyelid')],lip=face.querySelector('.lips'),windowPath=face.querySelector('.opening'),teeth=face.querySelector('.teeth'),tongue=face.querySelector('.tongue'),chin=face.querySelector('.smileShadow');
 const draw=(op,cl,round)=>{
  for(const eye of lids){
   eye.style.display=cl<.015?'none':'';
   if(cl<.015)continue;
   const y=-3+12*cl;
   const edge=`M-51 ${y} Q-47 ${-28+41*cl} 0 ${-26+40*cl} Q39 ${-26+40*cl} 51 ${y}`;
   eye.querySelector('.lid').setAttribute('d',edge+' L52 -4 Q39 -31 0 -30 Q-42 -30 -52 -3 Z');
   eye.querySelector('.lash').setAttribute('d',edge);
   if(cl>.65){
    eye.querySelector('.lid').setAttribute('d','M-57 0 Q-47 -38 0 -33 Q50 -33 57 0 Q48 34 0 31 Q-54 31 -57 0Z');
    eye.querySelector('.lash').setAttribute('d','M-49 3 Q-12 20 48 4')
   }
  }
  const w=51+4*op-14*round,base=7+2*round,mid=base+5-8*op,H=base+8+37*op;
  const l=op<.09?`M-48 4 Q0 19 48 3 Q0 23 -48 4Z`:`M${-w} ${base-2} Q0 ${mid+6} ${w} ${base-3} C${w*.66} ${H+4} ${-w*.6} ${H+4} ${-w} ${base-2}Z`;
  lip.setAttribute('d',l);windowPath.setAttribute('d',l);tongue.setAttribute('cy',H+1);
  tongue.parentNode.style.display=op<.09?'none':'';
  chin.style.visibility=op<.12?'hidden':'';
  teeth.setAttribute('d',`M${-w+7} -7H${w-8}V${base-2}Q0 ${base+12+5*op} ${-w+7} ${base-2}Z`);
  chin.setAttribute('d',`M-19 ${H+7}Q0 ${H+15} 20 ${H+7}`)
 };

 return (sec,talking,quiet)=>{
  let u=(sec+1.84)%3.08;
  const cl=!quiet&&talking&&u<.22?Math.sin(Math.PI*u/.22):0;
  const j=Math.floor(sec*24),mix=sec*24-j;
  let op=talking&&!quiet?((+peaks[j]||0)*(1-mix)+(+peaks[j+1]||0)*mix)/9:0;
  draw(op,cl,op*(.5+.5*Math.sin(sec*14)))
 }
}

// 4-1 · 안쌤의 개념 수업
const oldTitles=[
 '자석에 붙는 물체의 공통점','겉모습과 속 재료','물건을 부분별로 살펴보면',
 '자석과 클립 사이의 거리','판의 재료를 바꾼다면','자석의 힘을 비교하는 방법',
 '색을 가리고 극 찾기','자석의 모양과 극','나침반 바늘의 움직임','자유롭게 도는 자석',
 '물체를 나누는 기준','막대의 끝과 가운데','자석을 보관할 때','클립을 떼는 힘',
 '물속에서 작용하는 힘','고철을 들어 올리는 힘','캔을 나누는 방법'
];
const oldWords=['철','재료','부분','거리','판의 재료','같은 클립','극','모양','바늘','방향','성질','끝','극','힘','물속','힘','재료'];
let coachModel, pauseGuide, cueBook;
function openConcept(book=null){
 const pane=$('#concept'),model=$('#conceptModel'),voice=$('#conceptVoice'),line=book?book.voice:DATA.coach.lessons[lesson.id];
 const guideTitles=unit.info?LESSONS.map(l=>l.title):unitNo===2?chapterTitles:oldTitles,emph=unit.info?unit.info.terms:unitNo===2?focusWords:oldWords;
 const sequence=book?book.models:unit.info?.introModels?.[lesson.id];
 let priorModel='';
 const topic=book?book.title:guideTitles[index];
 $('#cSkip').innerHTML=book?'개념 확인 <span>→</span>':'문제 풀기 <span>→</span>';
 $('#cNotes').hidden=!book;
 $('#cTeacher').classList.toggle('longLesson',!!book);
 const toggle=$('#cPlay'),volume=$('#cVoice'),slider=$('#cSeek'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let active=true,virtual=false,blocked=false,waiting=false,running=false,saved=0,base=0,chapter=-1,raf=0,delay=0,stamp=-1,epoch=0,moveAfter=false;
 const total=line.times[3],id=book?book.id:lesson.id,which=index;
 $('#study').hidden=true;pane.hidden=false;document.body.classList.add('watchConcept');
 $('#cTitle').textContent=topic;$('#cRef').textContent=book?'교재 '+(unitNo===2&&book.id==='K08'?'24·26~27':(book.pages||book.p))+'쪽':name(lesson);
 $('#cTeacher').innerHTML=`<svg viewBox="155 0 718 728" role="img" aria-label="설명하는 안쌤"><image href="${DATA.coach.portrait}" width="1055" height="1491"/>${teacherFace()}</svg>`;
 const face=driveFace(pane,line.peaks);
 model.setAttribute('aria-label',topic+' 관찰 모형');
 slider.max=total; slider.value=0;
 const current=()=>Math.max(0,Math.min(total,virtual?saved+(running?(performance.now()-base)/1000:0):voice.currentTime||0));
 function controls(){
  toggle.innerHTML=icon(running?'pause':'play');toggle.title=running?'일시 정지':'이어서 듣기';toggle.setAttribute('aria-label',toggle.title);
  volume.innerHTML=icon(blocked||muted||virtual?'off':'on')+(blocked?'소리 켜기':virtual?'음성 다시 연결':'');
  volume.title=blocked||virtual?'소리 켜고 다시 듣기':muted?'소리 켜기':'음소거';volume.setAttribute('aria-label',volume.title)
 }
 function draw(t){
  const k=t>=line.times[2]?2:t>=line.times[1]?1:0;
  const u=(t-line.times[k])/(line.times[k+1]-line.times[k]);
  if(k!==chapter){
   chapter=k;
   const word=book?(unit.info?.keywords||(unitNo===1?['철 고리','구리','나무','철사','철 받침','재료','틈','거리','힘','유리판','색종이','철판','양 끝','가운데','N극','S극','북쪽','철 조각','철 캔','고철','물속']:['같은 극','서로 다른 극','자석','클립','힘'])).find(w=>line.text[k].includes(w)):emph[which];
   const spoken=esc(line.text[k]);
   $('#cSentence').innerHTML=word?spoken.replace(word,`<mark>${word}</mark>`):spoken;
   if(sequence){
    const [m,pick]=sequence[k],scene=unitNo===1?'do:'+m:'u'+unitNo+'-'+m;
    try{if(priorModel!==scene)coachModel?.load(scene);priorModel=scene}catch{coachModel=null}
    if(coachModel===null)model.innerHTML=`<img alt="${esc(book?book.notes[k]:topic)}" src="${pick==null?DATA.still[m+'-0']:DATA.observations[m+'-'+pick]}">`;
   }
   if(book){
    $('#cNotes').innerHTML=icon('pen')+'<span>'+[...book.notes[k]].map((a,j)=>`<span class="letter" style="--delay:${j*.07}s">${esc(a)}</span>`).join('')+'</span>';
   }
   $$('#cStep i').forEach((el,n)=>el.classList.toggle('lit',n===k));
   if(!sequence&&coachModel===null)model.innerHTML=`<img alt="${guideTitles[which]} 관찰 장면" src="${DATA.still[id+'-'+k]}">`;
  }
  if(coachModel&&sequence){
   const [,pick,start=0,end=1]=sequence[k];
   const share=reduced?1:Math.min(1,Math.max(0,u*(end<1?1:1.24)));
   if(unitNo===1){
    // The magnet activities run from 0 to 1 with named controls.
    const name=sequence[k][0];
    coachModel.frame(share,name==='C09'?{start:1,turn:0}:{i:pick})
   }else coachModel.frame(3*(start+(end-start)*share),pick)
  }else if(coachModel){
   const cues=({sort:[0,.28,1.82,2.2],classify:[0,.54,1.82,2.4],definition:[-.08,.06,.14,1.61],distance:[0,.86,2.01,2.83],poles:[0,.1,.98,2.28],staple:[0,.11,.25,1.9],fish:[0,.9,2,2.7]})[lesson.scene]||[0,1,2,2.98];
   coachModel.frame(cues[k]+(cues[k+1]-cues[k])*(reduced?.68:u))
  }
  face(t,running&&!waiting,reduced);
  slider.value=t;slider.style.setProperty('--portion',(100*t/total)+'%');
  $('#cTime').textContent='0:'+fmt(Math.floor(t))+' / 0:'+fmt(Math.ceil(total));
 }
 function close(){
  if(!active)return;
  active=false;epoch++;cancelAnimationFrame(raf);clearTimeout(delay);
  voice.onerror=voice.onended=voice.onplaying=voice.onwaiting=null;voice.pause();voice.removeAttribute('src');voice.load();
  pane.hidden=true;$('#study').hidden=false;document.body.classList.remove('watchConcept');
  pauseGuide=null;deact=null;cueBook=null;
 }
 function finish(){
  if(!active)return;
  if(book){close();openRecap(book);return}
  const focus=pane.contains(document.activeElement);
  close();if(focus)$('#question').focus({preventScroll:true});
  if(scrollY>30)window.scrollTo(0,0)
 }
 function done(){
  if(!active||!running)return;
  running=false;cancelAnimationFrame(raf);draw(total);controls();
  delay=setTimeout(finish,520)
 }
 function tick(now){
  if(!active||!running)return;
  const t=current();
  if(virtual&&t>=total){done();return}
  if(now-stamp>=35||stamp<0){stamp=now;draw(t)}
  raf=requestAnimationFrame(tick)
 }
 function pause(){
  clearTimeout(delay);epoch++;cancelAnimationFrame(raf);
  saved=current();running=false;voice.pause();draw(saved);controls()
 }
 function silentTrack(kind){
  if(!active||virtual||!running)return;
  saved=current();base=performance.now();virtual=true;blocked=kind==='NotAllowedError';waiting=false;voice.pause();controls()
 }
 function playGuide(at,reconnect=false){
  clearTimeout(delay);cancelAnimationFrame(raf);
  if(reconnect){virtual=false;blocked=false;voice.src=line.src}
  if(at>=total-.025)at=0;
  running=true;saved=at;base=performance.now();stamp=-1;const mine=++epoch;
  if(!virtual){
   waiting=true;voice.muted=muted;voice.currentTime=at;
   voice.play().catch(e=>{if(active&&running&&mine===epoch)silentTrack(e.name)})
  }
  controls();raf=requestAnimationFrame(tick);
 }
 voice.onwaiting=()=>{waiting=true};voice.onplaying=()=>{waiting=false};
 voice.onended=()=>{if(!virtual)done()};voice.onerror=()=>silentTrack('network');
 toggle.onclick=()=>running?pause():playGuide(current(),virtual);
 $('#cRestart').onclick=()=>playGuide(0,virtual);
 volume.onclick=()=>{
  if(virtual){muted=false;playGuide(0,true)}
  else {muted=!muted;voice.muted=muted;controls()}
  sound();save()
 };
 slider.oninput=()=>{const to=Number(slider.value);moveAfter=moveAfter||running;pause();saved=to;if(!virtual)voice.currentTime=to;draw(to)};
 slider.onchange=()=>{if(moveAfter)playGuide(saved);moveAfter=false};
 $('#cSkip').onclick=finish;
 $('#cStep').onclick=e=>{if(e.target.tagName==='I')cueBook?.($$('#cStep i').indexOf(e.target))};
 deact=close;pauseGuide=pause;cueBook=k=>playGuide(line.times[k]+.01);
 voice.src=line.src;playGuide(0);
 try{if(coachModel===undefined)coachModel=createLab(model,true);if(!sequence)coachModel?.load(lesson.scene)}catch{coachModel=null}
 draw(0);if(document.hidden)pause();
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGuide?.()});

// Lives inside the lesson controller. Keep original grades and drills read-only.
const mountBank=(()=>{
  const root=document.getElementById('bank');let KEY='';
  const find=s=>root.querySelector(s), list=s=>[...root.querySelectorAll(s)];
  const book=new Map(),pool=new Map(),buffers={};
  const byId=id=>book.get(id), base=k=>k.split(':')[0], source=k=>byId(base(k));
  const label=k=>name(source(k)), neat=v=>[...new Set(v)], keys=ids=>neat(ids.filter(id=>book.has(id)));
  const btn=(a,t,attrs='')=>`<button type="button" data-bact="${a}" ${attrs}>${t}</button>`;
  const circ=i=>String.fromCharCode(9312+i);
  const choice=(q,r)=>q.opts?r.pick.length>0:!!r.draft.trim();
  const match=(q,r)=>q.key.length===r.pick.length&&q.key.every(j=>r.pick.includes(j));
  const sequence=n=>Array.from({length:n},(_,i)=>i);
  const fresh=k=>({k,pick:[],draft:'',checks:[],reviewed:false});
  const incorrect=l=>db[l.id]?.done&&!db[l.id].ok;
  const valid=q=>q&&q.q&&q.svg&&q.why&&(q.opts?q.key?.length&&q.key.every(i=>Number.isInteger(i)&&q.opts[i]):q.model&&q.rubric?.length);
  const mix=a=>{
    a=[...a];
    for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
    return a;
  };
  function reloadBank(){book.clear();pool.clear();for(const l of LESSONS)book.set(l.id,l);for(const l of LESSONS)(window.practiceSet(l.id)||[]).forEach((q,i)=>{if(valid(q))pool.set(l.id+':'+i,q)});}
  let data={ids:[],exclude:false,history:[],active:-1}, restored=false, warning='',filter='',printing=false;
  const sheet=()=>data.history[data.active];
  function restore(){
    if(restored)return;
    restored=true;
    try{
      const s=JSON.parse(localStorage.getItem(KEY)||'null');
      if(!s)return;
      const ids=keys(s.ids),history=s.history.map(p=>{
        const rows=p.rows.map(r=>{
          const q=pool.get(r.k);
          if(!q)throw Error('unknown question');
          const bounds=(arr,n)=>neat(arr.filter(i=>Number.isInteger(i)&&i>=0&&i<n));
          const pick=bounds(r.pick,q.opts?.length||0);
          if(q.key?.length===1)pick.splice(1);
          return {k:r.k,pick,draft:String(r.draft||'').slice(0,2000),checks:bounds(r.checks,q.rubric?.length||0),reviewed:!!r.reviewed};
        });
        if(!rows.length||neat(rows.map(r=>r.k)).length!==rows.length)throw Error('invalid worksheet');
        return {rows,ids:keys(p.ids),exclude:!!p.exclude,graded:!!p.graded,updated:!!p.updated,retained:Array.isArray(p.retained)?p.retained.filter(k=>pool.has(k)):[]};
      });
      data={ids,exclude:!!s.exclude,history,active:Number.isInteger(s.active)&&history[s.active]?s.active:-1};
    }catch{warning='이전 시험지를 불러오지 못했습니다. 이번 기록은 이 창에서만 유지됩니다.'}
  }
  function saveBank(){
    if(!warning)try{localStorage.setItem(KEY,JSON.stringify(data))}catch{warning='이 기기에는 저장하지 못했습니다. 이번 기록은 이 창에서만 유지됩니다.'}
    if(warning&&find('.bkWarn'))find('.bkWarn').textContent=warning;
  }
  function completed(){
    const set=new Set();
    for(const p of data.history){
      for(const k of p.retained||[])set.add(k);
      if(p.graded)for(const r of p.rows)if(choice(pool.get(r.k),r))set.add(r.k);
    }
    try{
      const practice=JSON.parse(localStorage.getItem(unit.practice)||'{}');
      for(const [id] of book)practice[id]?.responses?.forEach((r,i)=>{if(r?.solved||r?.done)set.add(id+':'+i)});
    }catch{return null}
    return set;
  }
  function available(ids,exclude,omit=[]){
    const done=exclude?completed():new Set();
    if(!done)return [];
    return [...pool.keys()].filter(k=>ids.includes(base(k))&&!done.has(k)&&!omit.includes(k));
  }
  function draw(ids,exclude,n,old=[]){
    const slots=available(ids,exclude);
    if(!Number.isInteger(n)||n<1||n>slots.length)return [];
    // Prefer new variants in each book number, taking one per number in each pass.
    const bins=mix(ids).map(id=>mix(slots.filter(k=>base(k)===id)).sort((a,b)=>Number(old.includes(a))-Number(old.includes(b))));
    bins.sort((a,b)=>Number(old.includes(a[0]))-Number(old.includes(b[0])));
    const selected=[];
    while(selected.length<n)for(const bin of bins)if(bin.length&&selected.length<n)selected.push(bin.shift());
    const order=LESSONS.map(l=>l.id);
    return selected.sort((a,b)=>order.indexOf(base(a))-order.indexOf(base(b)));
  }
  function start(rows,ids,exclude){
    data.active=data.history.push({rows,ids:[...ids],exclude,graded:false})-1;
    saveBank(); render(); window.scrollTo(0,0);find('.bkTitle').focus({preventScroll:true});
  }
  function generate(n,prior){
    const {ids,exclude}=prior||data;
    const old=prior?.rows.map(r=>r.k)||[];
    const picks=draw(ids,exclude,n,old);
    if(!picks.length){
      if(!prior)sync();
      find('.bkStatus').textContent='지금 만들 수 있는 문항 수를 확인해 주세요. 번호를 더 선택하거나 제외 조건을 바꿔 보세요.';
      return;
    }
    start(picks.map(fresh),ids,exclude);
  }
  function groups(){
    return Object.entries(levels).map(([code,title])=>{
      const ls=LESSONS.filter(l=>l.id[0]===code);
      return `<section class="bkGroup"><h3>${title}<small>${ls[0].page}~${ls.at(-1).page}쪽</small></h3><div class="bkNums">${ls.map(l=>
        `<label class="bkNum"><input type="checkbox" data-bid="${l.id}" aria-label="${name(l)}" ${data.ids.includes(l.id)?'checked':''}><b>${Number(l.id.slice(1))}</b>${incorrect(l)?'<small>오답</small>':''}</label>`
      ).join('')}</div></section>`;
    }).join('');
  }
  function historyMenu(){
    if(!data.history.length)return '';
    return `<label class="bkHistory">시험지 기록<select id="bkHistory"><option value="-1">번호 선택</option>${data.history.map((p,i)=>
      `<option value="${i}" ${i===data.active?'selected':''}>${i+1}회 · ${p.rows.length}문항 · ${p.graded?'해설 보기':'이어 풀기'}</option>`).reverse().join('')}</select></label>`;
  }
  function setup(){
    const wrong=LESSONS.filter(incorrect);
    return `<div class="bkHead"><div><small>줄기과학 4-1　/　${unitNo}강 ${unit.title}</small><h1 class="bkTitle" tabindex="-1">문제은행</h1></div>${historyMenu()}</div>
      <div class="bkLayout"><section class="bkPick">
      <h2><i>01</i> 교재에서 틀린 번호를 고르세요</h2>
      <div class="bkTools"><label><input type="checkbox" data-bact="all"> <span id="bkAll">전체 선택</span></label>${btn('wrong',`채점 오답 ${wrong.length}개${wrong.length?'만 선택':''}`,wrong.length?'':'disabled')}${btn('reset','선택 초기화')}
      <input type="search" id="bkSearch" aria-label="교재 번호나 개념 찾기" placeholder="번호·개념 찾기"></div>
      <div class="bkLists">${groups()}<p id="bkEmpty" hidden>해당하는 교재 번호가 없습니다.</p></div>
      <div class="bkPeek"><span id="bkPeekText">번호를 고르면 교재 문제를 볼 수 있습니다.</span>${btn('peek','교재 문제 보기','hidden')}</div>
      </section><aside class="bkBuild">
      <h2><i>02</i> 시험지 문항 수를 고르세요</h2>
      <div id="bkCount" aria-live="polite"></div><div id="bkTags"></div>
      <label class="bkCheck"><input type="checkbox" id="bkExclude" ${data.exclude?'checked':''}> 이미 푼 유사문제 제외</label>
      <p class="bkNote">유사문제와 문제은행의 채점 기록을 함께 반영합니다.</p>
      <div id="bkCounts"></div>
      <form id="bkMake"><input id="bkCustom" type="number" step="1" min="1" inputmode="numeric" required aria-label="직접 입력할 총 문항 수" placeholder="직접 입력"><span>문항</span><button type="submit" data-bact="make" class="bkPrimary">시험지 만들기</button></form>
      <p class="bkNote" id="bkHint"></p><p role="status" class="bkStatus"></p>
      </aside></div>`;
  }
  function sync(){
    const ids=data.ids, slots=available(ids,data.exclude), n=slots.length;
    const norm=s=>s.toLowerCase().replace(/\s/g,'');
    const visible=[];
    for(const box of list('[data-bid]')){
      const id=box.dataset.bid,l=byId(id);
      const show=/^\d{1,2}번?$/.test(filter.trim())?Number.parseInt(filter,10)===Number(id.slice(1)):norm(name(l)+' '+l.title+' '+l.page+'쪽 '+id).includes(norm(filter));
      box.closest('label').hidden=!show;box.checked=ids.includes(id);
      if(show)visible.push(id);
    }
    for(const g of list('.bkGroup'))g.hidden=!g.querySelector('.bkNum:not([hidden])');
    find('#bkEmpty').hidden=!!visible.length;
    const all=find('[data-bact="all"]'), checked=visible.filter(id=>ids.includes(id)).length;
    all.checked=!!visible.length&&checked===visible.length;all.indeterminate=checked>0&&!all.checked;all.disabled=!visible.length;
    find('#bkAll').textContent=filter?`검색 결과 ${visible.length}개 선택`:'전체 선택';
    find('[data-bact="reset"]').disabled=!ids.length&&!filter;
    const last=byId(ids.at(-1));
    find('#bkPeekText').textContent=last?name(last)+' · '+last.title:'번호를 고르면 교재 문제를 볼 수 있습니다.';
    find('[data-bact="peek"]').hidden=!last;
    find('#bkCount').innerHTML=`<span>번호 <b>${ids.length}</b>개 선택${ids.length>checked?` (검색 밖 ${ids.length-checked}개)`:''}</span><span>최대 <strong>${n}</strong>문항</span>`;
    find('#bkTags').innerHTML=ids.map(id=>btn('remove',label(id)+' ×',`data-ref="${id}" aria-label="${label(id)} 해제"`)).join('');
    find('#bkCounts').innerHTML=neat([1,2,3,4,5,10,15,n]).filter(i=>i>0).sort((a,b)=>a-b).map(i=>
      `<button type="button" data-bcount="${i}" ${i>n?'disabled':''}>${i===n?'전체 ':''}${i}문항</button>`).join('');
    find('#bkCustom').max=n;find('#bkCustom').disabled=!n;find('[data-bact="make"]').disabled=!n;
    const unavailable=ids.filter(id=>!slots.some(k=>base(k)===id));
    find('#bkHint').textContent=!ids.length?'교재 번호를 먼저 선택해 주세요.':data.exclude&&!completed()?'풀이 기록을 읽지 못했습니다. 제외 옵션을 해제해 주세요.':unavailable.length?
      unavailable.map(label).join(', ')+'에는 남은 문제가 없습니다.' : '문항 수를 누르면 시험지가 열립니다. 선택한 번호보다 문항 수가 적으면 일부 번호에서만 출제됩니다.';
    find('.bkStatus').textContent='';saveBank();
  }
  function figure(q,scope){
    const svg=q.svg.replace(/\bid="([^"]+)"/g,`id="${scope}$1"`).replace(/url\(#/g,`url(#${scope}`).replace(/href="#/g,`href="#${scope}`);
    return `<div class="bkFig" role="img" aria-label="${esc(q.alt||'문제 그림').replaceAll('"','&quot;')}">${svg}</div>`;
  }
  function prompt(q,i){
    return `<div class="bkPrompt"><b>${fmt(i+1)}</b><span>${esc(q.q)}</span></div>`;
  }
  function solution(q){
    return `<h4>${q.opts?'정답　'+q.key.map(circ).join(' · '):q.short?'정답':'예시 답안'}</h4>${q.opts?'':`<p>${esc(q.model)}</p>`}<p><b>풀이　</b>${esc(q.why)}</p>`;
  }
  function response(q,r,i,graded){
    const field=q.opts?`<fieldset><legend>${q.key.length>1?'해당하는 보기를 모두 고르세요':'보기 하나를 고르세요'}</legend>${q.opts.map((s,j)=>
      `<label><input type="${q.key.length>1?'checkbox':'radio'}" name="bkPick${i}" data-pick="${j}" ${r.pick.includes(j)?'checked':''} ${graded?'disabled':''}><span>${circ(j)} ${esc(s)}</span></label>`
    ).join('')}</fieldset>`:`<label class="bkWrite">내 답안<textarea rows="${q.short?2:5}" maxlength="2000" data-draft placeholder="${q.short?(q.pole&&q.model.includes(',')?'두 극을 순서대로 쓰세요.':'정답 낱말만 쓰세요.'):'생각한 이유도 함께 써 보세요.'}" ${graded?'readonly':''}>${esc(r.draft)}</textarea></label>`;
    if(!graded)return field;
    const good=q.short?window.checkJulgiWord(q,r.draft):q.opts&&match(q,r);
    return field+`<div class="bkExplain ${(q.opts||q.short)&&!good?'bkMiss':''}"><strong>${!choice(q,r)?'미응답':(q.opts||q.short)?good?'정답입니다':'다시 살펴보세요':'서술형 자기 점검'}</strong>${solution(q)}
      ${q.opts||q.short||!choice(q,r)?'':`<fieldset><legend>내 답안에 담은 내용을 체크하세요</legend>${q.rubric.map((s,j)=>
        `<label><input type="checkbox" data-check="${j}" ${r.checks.includes(j)?'checked':''}><span>${esc(s)}</span></label>`
      ).join('')}</fieldset>${btn('review',r.reviewed?'점검 완료 ✓':'점검 완료',`data-bi="${i}" aria-pressed="${r.reviewed}"`)}`}
    </div>`;
  }
  function article(p,r,i){
    const q=pool.get(r.k);
    const swap=available([base(r.k)],p.exclude,p.rows.map(row=>row.k)).length;
    return `<article data-bkey="${r.k}" data-row="${i}"><div class="bkLine"><span>교재 ${source(r.k).page}쪽　·　${label(r.k)}　·　난이도 ${q.level}</span>${p.graded?'':btn('swap','새 문제로 바꾸기',`data-bi="${i}" ${swap?'':'disabled title="같은 번호에 남은 문제가 없습니다"'}`)}</div>
      ${prompt(q,i)}<div class="bkBody"><div><button type="button" class="bkEnlarge" data-bact="enlarge" data-bi="${i}" aria-label="${i+1}번 그림 확대">${figure(q,'bs'+i+'_')}<span>${icon('plus')} 그림 확대</span></button></div>
      <div>${response(q,r,i,p.graded)}</div></div></article>`;
  }
  function summary(p){
    const attempted=p.rows.filter(r=>choice(pool.get(r.k),r));
    if(!p.graded)return `답안 작성　<b>${attempted.length} / ${p.rows.length}</b>`;
    const obj=attempted.filter(r=>pool.get(r.k).opts),words=attempted.filter(r=>pool.get(r.k).short),written=attempted.filter(r=>!pool.get(r.k).opts&&!pool.get(r.k).short);
    return [obj.length?`객관식 정답 ${obj.filter(r=>match(pool.get(r.k),r)).length} / ${obj.length}`:'',
      words.length?`단답형 정답 ${words.filter(r=>window.checkJulgiWord(pool.get(r.k),r.draft)).length} / ${words.length}`:'',
      written.length?`서술형 점검 ${written.filter(r=>r.reviewed).length} / ${written.length}`:'',
      attempted.length<p.rows.length?`미응답 ${p.rows.length-attempted.length}`:''].filter(Boolean).join('　·　');
  }
  function worksheet(p){
    return `<div class="bkHead"><div><small>문제은행　/　제${data.active+1}회　·　${p.rows.length}문항</small><h1 class="bkTitle" tabindex="-1">${unit.title}</h1></div>${historyMenu()}</div>
      <div class="bkBar">${btn('setup','번호 다시 선택')}${btn('again','같은 범위로 다시 만들기')}${btn('paper','시험지 인쇄')}${p.graded?btn('answers','정답·해설 인쇄'):''}</div>
      ${p.updated&&!p.graded?`<p class="bkNote">개정된 문항만 답을 비웠습니다. 이전에 작성한 나머지 답은 그대로입니다.</p>`:""}<p class="bkStatus" role="status"></p>
      <div class="bkProgress"><span aria-live="polite">${summary(p)}</span>${p.graded?btn('retry','같은 시험지 다시 풀기'):btn('grade','일괄 채점','class="bkPrimary"')} </div>
      <div class="bkPaper">${p.rows.map((r,i)=>article(p,r,i)).join('')}</div>
      <div class="bkEnd">${btn('top','맨 위로')}${p.graded?btn('setup','다른 시험지 만들기','class="bkPrimary"'):btn('submit','일괄 채점','class="bkPrimary"')}</div>`;
  }
  function printRow(r,i,answers){
    const q=pool.get(r.k);
    const body=answers?solution(q)+(q.opts||q.short?'':`<ul>${q.rubric.map(s=>`<li>${esc(s)}</li>`).join('')}</ul>`):
      q.opts?`<ol>${q.opts.map((s,j)=>`<li><b>${circ(j)}</b><span>${esc(s)}</span></li>`).join('')}</ol>`:
      `<div class="bkLines">${q.short?'내 답':'내 답안'}${'<i></i>'.repeat(q.short?2:6)}</div>`;
    return `<div class="bkPrintRow"><div class="bkRowLabel"><small>${label(r.k)}　·　교재 ${source(r.k).page}쪽　·　난이도 ${q.level}</small>${!answers&&q.opts?'<span>나의 답　(　　　　　　　)</span>':''}</div>${prompt(q,i)}
      <div class="bkPrintBody">${figure(q,'bp'+i+'_')}<div>${body}</div></div></div>`;
  }
  function paginate(answers=false){
    const p=sheet(),out=find('.bkPrint');
    if(!p||!out)return;
    out.classList.toggle('bkSolutions',answers);
    out.innerHTML=p.rows.map((r,i)=>printRow(r,i,answers)).join('');
    const rows=[...out.children],pages=[];
    // Measure the same physical widths used in print so a longer item can take its own sheet.
    const heights=rows.map(row=>row.getBoundingClientRect().height);
    const room=out.getBoundingClientRect().width*(235/186);
    for(let i=0;i<rows.length;){
      const page=document.createElement('div');
      page.className='bkPage';
      page.innerHTML=`<header><div><b>안쌤의 줄기과학 4-1 Advisor　 ·　문제은행</b><h2>${unit.title}${answers?'　정답과 해설':''}</h2></div><div><strong>제${data.active+1}회</strong>　총 ${rows.length}문항${answers?'':'<br>이름　__________________'}</div></header>`;
      const two=i+1<rows.length&&heights[i]+heights[i+1]+4<room;
      page.append(rows[i++]);if(two)page.append(rows[i++]);
      page.insertAdjacentHTML('beforeend','<footer><span>안쌤의 줄기과학 Advisor</span><b></b></footer>');
      pages.push(page);
    }
    pages.forEach((page,i)=>page.querySelector('footer b').textContent=`${i+1} / ${pages.length}`);
    out.replaceChildren(...pages);
  }
  async function printBank(answers){
    const p=sheet();if(printing||!p||(answers&&!p.graded))return;
    printing=true;
    const notes=find('.bkStatus');
    try{
      notes.textContent='인쇄할 그림을 준비하고 있습니다.';
      const urls=neat(list('.bkPaper .bkFig image').map(el=>el.href.baseVal));
      await Promise.all([document.fonts.ready,...urls.map(src=>{const img=new Image();img.src=src;return img.decode()})]);
      if(!root.hidden&&sheet()===p){paginate(answers);notes.textContent='';window.print()}
    }catch{notes.textContent='그림을 불러오지 못했습니다. 잠시 후 다시 인쇄해 주세요.'}
    finally{printing=false}
  }
  window.addEventListener('beforeprint',()=>{
    if(!root.hidden&&sheet()&&!find('.bkPrint')?.childElementCount)paginate();
  });
  window.addEventListener('afterprint',()=>{
    const out=find('.bkPrint');if(out){out.replaceChildren();out.classList.remove('bkSolutions')}
  });
  function render(){
    root.style.setProperty('--folio',['#1b56b7','#00756f','#6740ab','#15476e'][Math.max(0,data.active)%4]);
    root.innerHTML=`<div class="bkScreen">${unitTabs("bank")}<div class="bkWarn" role="alert">${warning}</div>${sheet()?worksheet(sheet()):setup()}
      <dialog class="bkDialog" aria-label="그림 보기"><div class="bkLine"><b></b>${btn('close','닫기','autofocus')}</div><div class="bkPreview"></div></dialog></div><div class="bkPrint" aria-hidden="true"></div>`;
    hidePreview();if(!sheet()){filter='';sync()}
  }
  function update(){
    saveBank();if(sheet())find('.bkProgress span').innerHTML=summary(sheet());
  }
  // Preview the original question before picking it. Never change the worksheet selection here.
  let owner=null,openTimer=0,holdTimer=0,held=null,ignoreClick=null;
  const preview=root.ownerDocument.createElement('aside');
  preview.id='bankHover';preview.setAttribute('role','tooltip');preview.hidden=true;
  preview.innerHTML='<strong></strong><img alt="">';
  const previewImg=preview.querySelector('img');
  function hidePreview(){
    clearTimeout(openTimer);clearTimeout(holdTimer);held=null;
    if(owner)owner.querySelector('input')?.removeAttribute('aria-describedby');
    owner=null;preview.hidden=true;
  }
  function previewNear(el) {
    if(el===owner)return;
    hidePreview();
    const field=el.querySelector('[data-bid]'),l=byId(field.dataset.bid);
    if(!l||sheet())return;
    owner=el;
    openTimer=setTimeout(async()=>{
      if(owner!==el||!el.isConnected||!el.offsetWidth)return;
      previewImg.src=images[l.id];
      try{await previewImg.decode()}catch{return}
      if(owner!==el||!el.isConnected||!el.offsetWidth||mode!=='bank'||sheet())return;
      if(!preview.isConnected)root.append(preview);
      const r=el.getBoundingClientRect(),margin=12,space=14;
      const numbers=el.closest('.bkNums').getBoundingClientRect();
      const safeRight=innerWidth-numbers.right-space-margin;
      const aligned=safeRight>=365;
      const right=aligned?safeRight:innerWidth-r.right-space-margin,left=r.left-space-margin;
      const side=Math.max(left,right)>=324;
      const room=aligned?right:side?Math.max(right,left):innerWidth-2*margin;
      const avail=side?innerHeight-2*margin:Math.max(r.top,innerHeight-r.bottom)-margin-space;
      const ratio=previewImg.naturalWidth/previewImg.naturalHeight;
      const w=Math.floor(Math.min(room,564,Math.max(285,ratio*(avail-68)+32)));
      const h=Math.max(54,Math.min((w-32)/ratio,avail-65));
      preview.style.width=w+'px';previewImg.style.height=h+'px';
      preview.querySelector('strong').textContent=unitNo+'강　·　'+name(l)+'　·　'+l.page+'쪽';
      previewImg.alt=l.title+' 교재 원문';
      preview.hidden=false;
      const height=preview.offsetHeight;
      const x=aligned?numbers.right+space:side?(right>=w?r.right+space:r.left-space-w):r.left+r.width/2-w/2;
      const y=side?r.top+r.height/2-height/2:r.top>innerHeight-r.bottom?r.top-height-space:r.bottom+space;
      preview.style.left=Math.max(margin,Math.min(x,innerWidth-margin-w))+'px';
      preview.style.top=Math.max(margin,Math.min(y,innerHeight-margin-height))+'px';
      field.setAttribute('aria-describedby',preview.id);
    },135);
  }
  root.addEventListener('pointerover',e=>{
    const el=e.target.closest('.bkNum');
    if(el&&e.pointerType!=='touch'&&!e.buttons)previewNear(el)
  });
  root.addEventListener('pointerout',e=>{
    const el=e.target.closest('.bkNum');
    if(el&&!el.contains(e.relatedTarget)&&e.pointerType!=='touch')hidePreview()
  });
  root.addEventListener('focusin',e=>{
    if(e.target.matches('[data-bid]:focus-visible')&&!held)previewNear(e.target.closest('.bkNum'))
  });
  root.addEventListener('focusout',e=>{if(e.target.matches('[data-bid]'))hidePreview()});
  root.addEventListener('pointerdown',e=>{
    hidePreview();ignoreClick=null;
    const el=e.target.closest('.bkNum');
    if(e.pointerType!=='touch'||!el||!e.isPrimary)return;
    const id=el.querySelector('[data-bid]').dataset.bid;
    held={id,x:e.clientX,y:e.clientY};
    holdTimer=setTimeout(()=>{
      if(!held||!el.isConnected||mode!=='bank'||!el.offsetWidth)return;
      held=null;ignoreClick=el;show(undefined,id)
    },480)
  });
  root.addEventListener('pointermove',e=>{
    if(held&&Math.hypot(held.x-e.clientX,held.y-e.clientY)>10)hidePreview()
  });
  root.addEventListener('contextmenu',e=>{if((held||ignoreClick)&&e.target.closest('.bkNum'))e.preventDefault()});
  root.addEventListener('click',e=>{
    if(ignoreClick&&ignoreClick.contains(e.target)){
      e.preventDefault();e.stopImmediatePropagation();ignoreClick=null;
    }
    hidePreview()
  },true);
  for(const type of ['pointerup','pointercancel'])window.addEventListener(type,()=>{clearTimeout(holdTimer);held=null});
  for(const type of ['resize','blur','beforeprint'])window.addEventListener(type,hidePreview);
  document.addEventListener('scroll',hidePreview,{capture:true,passive:true});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')hidePreview()});
  window.addEventListener('popstate',hidePreview);
  function show(number,originalId){
    const box=find('dialog'),r=sheet()?.rows[number],l=r?source(r.k):byId(originalId||data.ids.at(-1));
    if(!l)return;
    find('dialog b').textContent=r?`${number+1}번 그림`:`${name(l)} · ${l.page}쪽`;
    find('.bkPreview').innerHTML=r?figure(pool.get(r.k),'bd_'):`<img src="${images[l.id]}" alt="${name(l)} 교재 문제">`;
    box.showModal();
  }
  root.addEventListener('input',e=>{
    const el=e.target;
    if(el.id==='bkSearch'){filter=el.value;sync()}
    if(el.hasAttribute('data-draft')){sheet().rows[Number(el.closest('article').dataset.row)].draft=el.value;update()}
  });
  root.addEventListener('change',e=>{
    const el=e.target,attr=el.dataset;
    if(el.id==='bkHistory'){data.active=Number(el.value);saveBank();render();window.scrollTo(0,0)}
    else if(attr.bid){data.ids=el.checked?keys([...data.ids,attr.bid]):data.ids.filter(id=>id!==attr.bid);sync()}
    else if(attr.bact==='all'){
      const visible=list('.bkNum:not([hidden]) input').map(box=>box.dataset.bid);
      data.ids=el.checked?keys([...data.ids,...visible]):data.ids.filter(id=>!visible.includes(id));sync()
    }else if(el.id==='bkExclude'){data.exclude=el.checked;sync()}
    else if(attr.pick!=null||attr.check!=null){
      const article=el.closest('article'),r=sheet().rows[Number(article.dataset.row)];
      if(attr.pick!=null)r.pick=[...article.querySelectorAll('[data-pick]:checked')].map(b=>Number(b.dataset.pick));
      else{
        r.checks=[...article.querySelectorAll('[data-check]:checked')].map(b=>Number(b.dataset.check));r.reviewed=false;
        const b=article.querySelector('[data-bact="review"]');b.textContent='점검 완료';b.setAttribute('aria-pressed','false');
      }
      update()
    }
  });
  root.addEventListener('submit',e=>{e.preventDefault();generate(find('#bkCustom').valueAsNumber)});
  root.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b||b.disabled)return;
    const {bact:a,bcount,bi,ref}=b.dataset,p=sheet(),i=Number(bi);
    if(bcount){generate(Number(bcount));return}
    switch(a){
      case 'reset':filter=find('#bkSearch').value='';data.ids=[];sync();break;
      case 'wrong':filter=find('#bkSearch').value='';data.ids=LESSONS.filter(incorrect).map(l=>l.id);sync();break;
      case 'remove':data.ids=data.ids.filter(id=>id!==ref);sync();find(`[data-bid="${ref}"]`)?.focus();break;
      case 'peek':case 'enlarge':show(i);break;
      case 'close':find('dialog').close();break;
      case 'setup':data.ids=[...p.ids];data.exclude=p.exclude;data.active=-1;saveBank();render();window.scrollTo(0,0);break;
      case 'again':generate(p.rows.length,p);break;
      case 'retry':start(p.rows.map(r=>fresh(r.k)),p.ids,p.exclude);break;
      case 'top':window.scrollTo(0,0);break;
      case 'paper':case 'answers':printBank(a==='answers');break;
      case 'swap':{
        const r=p.rows[i],k=mix(available([base(r.k)],p.exclude,p.rows.map(r=>r.k)))[0];
        if(!k||p.graded)return;
        if(choice(pool.get(r.k),r)){
          if(!confirm('작성한 답은 이전 시험지에 남겨 두고, 이 번호만 바꾼 새 시험지를 만들까요?'))return;
          const rows=JSON.parse(JSON.stringify(p.rows));rows[i]=fresh(k);start(rows,p.ids,p.exclude);
        }else{
          p.rows[i]=fresh(k);
          find(`[data-row="${i}"]`).outerHTML=article(p,p.rows[i],i);update()
        }
        const target=find(`[data-row="${i}"]`);
        target.scrollIntoView({block:'start'});target.querySelector('[data-bact="swap"]').focus({preventScroll:true});break
      }
      case 'grade':case 'submit':{
        if(p.graded)return;
        const missing=p.rows.filter(r=>!choice(pool.get(r.k),r)).length;
        if(missing&&!confirm(`답을 쓰지 않은 ${missing}문항은 미응답으로 남습니다. 채점하고 해설을 볼까요?`))return;
        p.graded=true;p.updated=false;saveBank();render();window.scrollTo(0,0);break
      }
      case 'review':{
        const r=p.rows[i];r.reviewed=!r.reviewed;b.setAttribute('aria-pressed',String(r.reviewed));
        b.textContent=r.reviewed?'점검 완료 ✓':'점검 완료';update();break
      }
    }
  });
  return function openBank(){
    if(KEY!==unit.bankKey){
     if(KEY)buffers[KEY]={data,warning};
     KEY=unit.bankKey;const prev=buffers[KEY];
     data=prev?.data||{ids:[],exclude:false,history:[],active:-1};warning=prev?.warning||'';restored=!!prev;filter='';
     reloadBank()
    }
    restore();render()
  };
})();


function openBench2(){
 const host=$('#model'), panel=$('#workbench'), id=lesson.id;
 const [title,options,reports]=DATA.field2[id], reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const renderText=s=>s.replaceAll('엔극','N극').replaceAll('에스극','S극');
 const key=i=>'do-'+id+'-'+i;
 const initial='결과를 예상한 다음 실험 조건을 골라 보세요.';
 const canSpace=id==='C01'||id==='C02';
 const rangeHelp='먼저 마주 보는 극을 고르세요.';
 let raf=0,pick=-1,closed=false,seen=new Set();
 $('#lab').classList.remove('finished');
 panel.innerHTML=`<div class="benchHead row between"><h2>${esc(title)}</h2><button class="small" data-reset>처음부터</button></div>
 <div class="choose" role="group" aria-label="실험 조건">${options.map((opt,i)=>`<button data-pick="${i}" aria-pressed="false">${esc(opt)}</button>`).join('')}</div>
 ${canSpace?`<div class="u2Gap" hidden>
  <div><label for="u2GapControl">자석 사이 거리</label><small id="u2GapHelp">${rangeHelp}</small></div>
  <div><span>가까이</span><input type="range" id="u2GapControl" data-gap min="2" max="20" value="11" step=".2" aria-describedby="u2GapHelp" aria-valuetext="중간" disabled><span>멀리</span></div>
 </div>`:''}
 <div class="discovery"><p aria-live="polite" aria-atomic="true">${initial}</p><button class="listen" data-label="다시 듣기" hidden>다시 듣기</button></div>
 <div class="benchTail"><button data-back>문제로 돌아가기</button><button data-more>유사문제 풀기 ›</button></div>`;
 const find=q=>panel.querySelector(q), buttons=panel.querySelectorAll('[data-pick]'), listen=find('.listen'), report=find('.discovery p');
 const gap=find('[data-gap]'), hint=find('#u2GapHelp');
 function syncGap(v){
  if(!gap||closed)return;
  gap.value=v;
  gap.style.setProperty('--u2-distance',(v-2)*100/18+'%');
  gap.setAttribute('aria-valuetext',v<5?'아주 가까이':v<9?'가까이':v<13?'중간':v<17?'멀리':'아주 멀리')
 }
 if(gap)gap.oninput=()=>{
  if(!lab||pick<0||closed)return;
  cancelAnimationFrame(raf);
  const distance=gap.valueAsNumber;
  try{lab.frame(3,{pick,distance})}catch(e){console.warn(e.message);loseContext();return}
  syncGap(distance);
  const repel=id==='C01'?pick!==2:pick===1;
  hint.textContent='가까울수록 '+(repel?'밀어 내는':'끌어당기는')+' 힘이 커집니다.';
  if(!listen.dataset.listen)result();
  const tag=id==='C01'&&pick===2&&distance>2?'자유롭게 두면':'관찰';
  if(report.firstElementChild.textContent!==tag)report.firstElementChild.textContent=tag
 };
// The six-ring extension uses Science Lab's towerModel. Units are schematic.
 const ringTool=id==='C04'?document.createElement('div'):null;
 let faces=[];
 function drawButtons(which){
  faces=Array.from({length:6},(_,n)=>which===0?n%2===0:which===2?n<3:true);
  ringTool.innerHTML=`<strong>고리 하나씩 뒤집기</strong><small>맨 아래부터 윗면의 극을 표시했습니다.</small><div>${faces.map((n,i)=>`<button data-ring="${i}"></button>`).join('')}</div>`;
  ringTool.querySelectorAll('button').forEach((el,i)=>el.onclick=()=>flipRing(i));refreshRings()
 }
 function refreshRings(){
  ringTool.querySelectorAll('button').forEach((el,i)=>{
   const pole=faces[i]?'N':'S';el.dataset.face=pole;
   el.innerHTML=`<span>${i+1}</span> ${pole}`;el.ariaLabel=`아래에서 ${i+1}번째, 윗면 ${pole}극. 뒤집기`
  })
 }
 function flipRing(i){
  const y=arr=>towerModel(arr.map(u=>u?'N':'S'));
  cancelAnimationFrame(raf);hush();
  const prior=y(faces);faces[i]=!faces[i];refreshRings();
  const now=y(faces);
  pick=-1;buttons.forEach(b=>b.setAttribute('aria-pressed','false'));
  listen.hidden=true;delete listen.dataset.listen;
  const change=now.floating-prior.floating;
  report.innerHTML=`<b>틈 ${now.floating}곳</b> ${now.floating===5?'가장 높은 탑입니다. 모든 틈에서 같은 극끼리 밀어 냅니다.':now.floating===0?'빈틈이 없습니다. 서로 다른 극끼리 마주 봅니다.':change===0?'틈의 수는 그대로입니다. 틈의 위치가 어떻게 달라졌나요?':change>0?'같은 극끼리 마주 보는 곳이 늘어 탑이 더 높아졌습니다.':'서로 다른 극끼리 붙는 곳이 늘어 탑이 더 낮아졌습니다.'}`;
  host.setAttribute('aria-label',`아래 고리부터 ${faces.map(n=>n?'N':'S').join(', ')}극이 위쪽입니다. 틈 ${now.floating}곳.`);
  if(!lab){
   const svg=`<svg viewBox="0 0 490 270" style="width:100%;height:100%" aria-hidden="true"><rect x="239" y="14" width="12" height="226" fill="#af804b"/><rect x="156" y="236" width="178" height="17" rx="8" fill="#263d54"/>${faces.map((n,k)=>`<g transform="translate(183,${212-24*now.y[k]})"><rect width="124" height="12" fill="${n?'#dc433c':'#2570c9'}"/><rect y="12" width="124" height="12" fill="${n?'#2570c9':'#dc433c'}"/><text x="-18" y="18" text-anchor="end" font-size="16" fill="#163555">${k+1}</text></g>`).join('')}</svg>`;
   host.innerHTML=svg;return
  }
  const t0=performance.now();
  const show=t=>{
   if(closed)return;
   const u=reduced.matches?1:Math.min(1,(t-t0)/460)
   lab.frame(3,{stack:faces,from:prior.y,to:now.y,u:u*u*(3-2*u)});
   if(u<1)raf=requestAnimationFrame(show)
  };show(t0)
 }
 if(ringTool){
  ringTool.className='sixMagnets';panel.querySelector('.discovery').before(ringTool);
  drawButtons(1)
 }

 function updateTag(){
  $('.stage-tag').textContent=lab?'직접 실험 · 3D':'직접 실험 · 관찰 그림';
  $('#viewReset').hidden=!lab;
  if(gap)find('.u2Gap').hidden=!lab;
  host.setAttribute('aria-label',title+' · '+(pick<0?'관찰 모형':options[pick]));
 }
 function still(){
  const img=new Image();
  img.alt=title+' · '+(pick<0?'시작':options[pick]);
  img.dataset.still=id+'-'+(pick<0?'initial':pick);
  img.src=(pick<0?DATA.still?.[id+'-0']:DATA.observations?.[id+'-'+pick])||DATA.observations[id+'-0'];
  host.replaceChildren(img)
 }
 function result(){
  report.innerHTML='<b>관찰</b> '+esc(renderText(reports[pick]));
  listen.hidden=!DATA.voice?.[key(pick)];listen.dataset.listen=key(pick);reflectVoice();
  seen.add(pick);
  buttons.forEach((b,i)=>{if(seen.has(i))b.title=renderText(reports[i])})
 }
 function loseContext(e){
  e?.preventDefault();cancelAnimationFrame(raf);
  lab=null;updateTag();still();if(pick>=0)result()
 }
 try{if(lab===undefined)lab=createLab(host);lab?.load('u2-'+id)}catch(e){console.warn(e.message);lab=null}
 const canvas=host.querySelector('canvas');
 canvas?.addEventListener('webglcontextlost',loseContext);
 if(!lab)still();updateTag();
 function choose(i){if(ringTool)drawButtons(i);
  cancelAnimationFrame(raf);pick=i;updateTag();
  buttons.forEach((b,k)=>b.setAttribute('aria-pressed',k===i?'true':'false'));
  listen.hidden=true;delete listen.dataset.listen;
  report.innerHTML='<b>관찰 중</b> '+esc(options[i]);
  talk(key(i),true);
  if(!lab){still();result();return}
  if(gap){
   gap.disabled=false;
   hint.textContent='거리를 바꿔 화살표를 비교해요.'
  }
  const setting=gap?{pick:i,sync:syncGap}:i;
  const begin=performance.now();
  function tick(now){
   if(closed)return;
   const t=reduced.matches?3:Math.max(0,Math.min(3,(now-begin)/670));
   try{lab.frame(t,setting)}catch(e){console.warn(e.message);loseContext();return}
   if(t<3)raf=requestAnimationFrame(tick);else result()
  }
  tick(begin)
 }
 buttons.forEach((b,i)=>b.onclick=()=>choose(i));
 listen.onclick=()=>{if(pick>=0)talk(key(pick))};
 $('#benchMute').onclick=()=>{
  hush();muted=!muted;sound();save();reflectVoice();
  if(!muted&&pick>=0)talk(key(pick))
 };
 $('#viewReset').onclick=()=>lab?.reset();
 find('[data-reset]').onclick=()=>{
  cancelAnimationFrame(raf);hush();pick=-1;seen.clear();if(ringTool)drawButtons(1);updateTag();
  if(gap){gap.disabled=true;hint.textContent=rangeHelp;syncGap(11)}
  buttons.forEach(b=>{b.setAttribute('aria-pressed','false');b.removeAttribute('title')});
  listen.hidden=true;delete listen.dataset.listen;report.textContent=initial;
  if(lab){lab.reset();lab.frame(0,null)}else still()
 };
 find('[data-back]').onclick=()=>switchTo(index,'solo');
 find('[data-more]').onclick=()=>switchTo(index,'practice');
 deact=()=>{
  closed=true;cancelAnimationFrame(raf);hush();
  canvas?.removeEventListener('webglcontextlost',loseContext);
  panel.replaceChildren()
 };
 reflectVoice()
}


function openBench3(){
 const host=$('#model'), panel=$('#workbench'), id=lesson.id;
 const [title,options,reports]=DATA.field2[id], reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const renderText=s=>s.replaceAll('삼백십 그램','310 g').replaceAll('이십오 점 오 그램','25.5 g').replaceAll('영 도','0 ℃');
 const key=i=>'do-'+id+'-'+i;
 const initial='결과를 예상한 다음 실험 조건을 골라 보세요.';
 let raf=0,pick=-1,closed=false,seen=new Set();
 $('#lab').classList.remove('finished');
 panel.innerHTML=`<div class="benchHead row between"><h2>${esc(title)}</h2><button class="small" data-reset>처음부터</button></div>
 <div class="choose" role="group" aria-label="실험 조건">${options.map((opt,i)=>`<button data-pick="${i}" aria-pressed="false">${esc(opt)}</button>`).join('')}</div>
 <div class="u3Time" hidden>
   <label for="u3TimeControl">장면 살펴보기</label><span>처음</span>
   <input type="range" id="u3TimeControl" min="0" max="3" step=".03" value="0" aria-valuetext="처음"><span>끝</span>
 </div>
 <div class="discovery"><p aria-live="polite" aria-atomic="true">${initial}</p><button class="listen" data-label="다시 듣기" hidden>다시 듣기</button></div>
 <div class="benchTail"><button data-back>문제로 돌아가기</button><button data-more>유사문제 풀기 ›</button></div>`;
 const find=q=>panel.querySelector(q), buttons=panel.querySelectorAll('[data-pick]'), listen=find('.listen'), report=find('.discovery p');
 const slider=find('#u3TimeControl'),strip=find('.u3Time');
 function movable(i){return i!==0||!['C08','C09','C11','C12','P01'].includes(id)}
 function progress(t){
  slider.value=t;
  slider.style.setProperty('--stage',t*100/3+'%');
  slider.setAttribute('aria-valuetext',t<.045?'처음':t>2.955?'끝':Math.round(100*t/3)+'%')
 }
 slider.oninput=()=>{
  if(!lab||pick<0||closed)return;
  cancelAnimationFrame(raf);
  const t=slider.valueAsNumber;
  try{lab.frame(t,pick)}catch(e){console.warn(e.message);loseContext();return}
  progress(t);
  if(!listen.dataset.listen)result()
 };
 function updateTag(){
  $('.stage-tag').textContent=lab?'직접 실험 · 3D':'직접 실험 · 관찰 그림';
  $('#viewReset').hidden=!lab;
  strip.hidden=!lab||pick<0||!movable(pick);
  host.setAttribute('aria-label',title+' · '+(pick<0?'관찰 모형':options[pick]));
 }
 function still(){
  const img=new Image();
  img.alt=title+' · '+(pick<0?'시작':options[pick]);
  img.dataset.still=id+'-'+(pick<0?'initial':pick);
  img.src=(pick<0?DATA.still?.[id+'-0']:DATA.observations?.[id+'-'+pick])||DATA.observations[id+'-0'];
  host.replaceChildren(img)
 }
 function result(){
  report.innerHTML='<b>관찰</b> '+esc(renderText(reports[pick]));
  listen.hidden=!DATA.voice?.[key(pick)];listen.dataset.listen=key(pick);reflectVoice();
  seen.add(pick);
  buttons.forEach((b,i)=>{if(seen.has(i))b.title=renderText(reports[i])})
 }
 function loseContext(e){
  e?.preventDefault();cancelAnimationFrame(raf);
  lab=null;updateTag();still();if(pick>=0)result()
 }
 try{if(lab===undefined)lab=createLab(host);lab?.load('u3-'+id)}catch(e){console.warn(e.message);lab=null}
 const canvas=host.querySelector('canvas');
 canvas?.addEventListener('webglcontextlost',loseContext);
 if(!lab)still();updateTag();
 function choose(i){
  cancelAnimationFrame(raf);pick=i;updateTag();
  buttons.forEach((b,k)=>b.setAttribute('aria-pressed',k===i?'true':'false'));
  listen.hidden=true;delete listen.dataset.listen;
  report.innerHTML='<b>관찰 중</b> '+esc(options[i]);
  talk(key(i),true);
  if(!lab){still();result();return}
  const begin=performance.now();
  function tick(now){
   if(closed)return;
   const t=reduced.matches||!movable(i)?3:Math.max(0,Math.min(3,(now-begin)/760));
   try{lab.frame(t,i);progress(t)}catch(e){console.warn(e.message);loseContext();return}
   if(t<3)raf=requestAnimationFrame(tick);else result()
  }
  tick(begin)
 }
 buttons.forEach((b,i)=>b.onclick=()=>choose(i));
 listen.onclick=()=>{if(pick>=0)talk(key(pick))};
 $('#benchMute').onclick=()=>{
  hush();muted=!muted;sound();save();reflectVoice();
  if(!muted&&pick>=0)talk(key(pick))
 };
 $('#viewReset').onclick=()=>lab?.reset();
 find('[data-reset]').onclick=()=>{
  cancelAnimationFrame(raf);hush();pick=-1;seen.clear();updateTag();
  progress(0);
  buttons.forEach(b=>{b.setAttribute('aria-pressed','false');b.removeAttribute('title')});
  listen.hidden=true;delete listen.dataset.listen;report.textContent=initial;
  if(lab){lab.reset();lab.frame(0,null)}else still()
 };
 find('[data-back]').onclick=()=>switchTo(index,'solo');
 find('[data-more]').onclick=()=>switchTo(index,'practice');
 deact=()=>{
  closed=true;cancelAnimationFrame(raf);hush();
  canvas?.removeEventListener('webglcontextlost',loseContext);
  panel.replaceChildren()
 };
 reflectVoice()
}

function openBench4(){
 const host=$('#model'), panel=$('#workbench'), id=lesson.id;
 const [title,options,reports]=DATA.field2[id], reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const renderText=s=>s.replaceAll('이백이십오 점 삼 그램','225.3 g').replaceAll('이백이십육 점 육 그램','226.6 g').replaceAll('일 점 삼 그램','1.3 g').replaceAll('십 분','10분');
 const key=i=>'do-'+id+'-'+i;
 const initial='결과를 예상한 다음 실험 조건을 골라 보세요.';
 let raf=0,pick=-1,closed=false,seen=new Set();
 $('#lab').classList.remove('finished');
 panel.innerHTML=`<div class="benchHead row between"><h2>${esc(title)}</h2><button class="small" data-reset>처음부터</button></div>
 <div class="choose" role="group" aria-label="실험 조건">${options.map((opt,i)=>`<button data-pick="${i}" aria-pressed="false">${esc(opt)}</button>`).join('')}</div>
 <div class="u4Time" hidden>
   <label for="u4TimeControl">장면 살펴보기</label><span>처음</span>
   <input type="range" id="u4TimeControl" min="0" max="3" step=".03" value="0" aria-valuetext="처음"><span>끝</span>
 </div>
 <div class="discovery"><p aria-live="polite" aria-atomic="true">${initial}</p><button class="listen" data-label="다시 듣기" hidden>다시 듣기</button></div>
 <div class="benchTail"><button data-back>문제로 돌아가기</button><button data-more>유사문제 풀기 ›</button></div>`;
 const find=q=>panel.querySelector(q), buttons=panel.querySelectorAll('[data-pick]'), listen=find('.listen'), report=find('.discovery p');
 const slider=find('#u4TimeControl'),strip=find('.u4Time');
 function movable(i){return i!==0||!['C06'].includes(id)}
 function progress(t){
  slider.value=t;
  slider.style.setProperty('--stage',t*100/3+'%');
  slider.setAttribute('aria-valuetext',t<.045?'처음':t>2.955?'끝':Math.round(100*t/3)+'%')
 }
 slider.oninput=()=>{
  if(!lab||pick<0||closed)return;
  cancelAnimationFrame(raf);
  const t=slider.valueAsNumber;
  try{lab.frame(t,pick)}catch(e){console.warn(e.message);loseContext();return}
  progress(t);
  if(!listen.dataset.listen)result()
 };
 function updateTag(){
  $('.stage-tag').textContent=lab?'직접 실험 · 3D':'직접 실험 · 관찰 그림';
  $('#viewReset').hidden=!lab;
  strip.hidden=!lab||pick<0||!movable(pick);
  host.setAttribute('aria-label',title+' · '+(pick<0?'관찰 모형':options[pick]));
 }
 function still(){
  const img=new Image();
  img.alt=title+' · '+(pick<0?'시작':options[pick]);
  img.dataset.still=id+'-'+(pick<0?'initial':pick);
  img.src=(pick<0?DATA.still?.[id+'-0']:DATA.observations?.[id+'-'+pick])||DATA.observations[id+'-0'];
  host.replaceChildren(img)
 }
 function result(){
  report.innerHTML='<b>관찰</b> '+esc(renderText(reports[pick]));
  listen.hidden=!DATA.voice?.[key(pick)];listen.dataset.listen=key(pick);reflectVoice();
  seen.add(pick);
  buttons.forEach((b,i)=>{if(seen.has(i))b.title=renderText(reports[i])})
 }
 function loseContext(e){
  e?.preventDefault();cancelAnimationFrame(raf);
  lab=null;updateTag();still();if(pick>=0)result()
 }
 try{if(lab===undefined)lab=createLab(host);lab?.load('u4-'+id)}catch(e){console.warn(e.message);lab=null}
 const canvas=host.querySelector('canvas');
 canvas?.addEventListener('webglcontextlost',loseContext);
 if(!lab)still();updateTag();
 function choose(i){
  cancelAnimationFrame(raf);pick=i;updateTag();
  buttons.forEach((b,k)=>b.setAttribute('aria-pressed',k===i?'true':'false'));
  listen.hidden=true;delete listen.dataset.listen;
  report.innerHTML='<b>관찰 중</b> '+esc(options[i]);
  talk(key(i),true);
  if(!lab){still();result();return}
  const begin=performance.now();
  function tick(now){
   if(closed)return;
   const t=reduced.matches||!movable(i)?3:Math.max(0,Math.min(3,(now-begin)/760));
   try{lab.frame(t,i);progress(t)}catch(e){console.warn(e.message);loseContext();return}
   if(t<3)raf=requestAnimationFrame(tick);else result()
  }
  tick(begin)
 }
 buttons.forEach((b,i)=>b.onclick=()=>choose(i));
 listen.onclick=()=>{if(pick>=0)talk(key(pick))};
 $('#benchMute').onclick=()=>{
  hush();muted=!muted;sound();save();reflectVoice();
  if(!muted&&pick>=0)talk(key(pick))
 };
 $('#viewReset').onclick=()=>lab?.reset();
 find('[data-reset]').onclick=()=>{
  cancelAnimationFrame(raf);hush();pick=-1;seen.clear();updateTag();
  progress(0);
  buttons.forEach(b=>{b.setAttribute('aria-pressed','false');b.removeAttribute('title')});
  listen.hidden=true;delete listen.dataset.listen;report.textContent=initial;
  if(lab){lab.reset();lab.frame(0,null)}else still()
 };
 find('[data-back]').onclick=()=>switchTo(index,'solo');
 find('[data-more]').onclick=()=>switchTo(index,'practice');
 deact=()=>{
  closed=true;cancelAnimationFrame(raf);hush();
  canvas?.removeEventListener('webglcontextlost',loseContext);
  panel.replaceChildren()
 };
 reflectVoice()
}

function openBench5(){
 const host=$('#model'), panel=$('#workbench'), id=lesson.id;
 const [title,options,reports]=DATA.field2[id], reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const renderText=s=>s.replace('디 쪽','D 쪽').replace('에이 쪽','A 쪽');
 const key=i=>'do-'+id+'-'+i;
 const initial='결과를 예상한 다음 실험 조건을 골라 보세요.';
 let raf=0,pick=-1,closed=false,seen=new Set();
 $('#lab').classList.remove('finished');
 panel.innerHTML=`<div class="benchHead row between"><h2>${esc(title)}</h2><button class="small" data-reset>처음부터</button></div>
 <div class="choose" role="group" aria-label="실험 조건">${options.map((opt,i)=>`<button data-pick="${i}" aria-pressed="false">${esc(opt)}</button>`).join('')}</div>
 <div class="u5Time" hidden>
   <label for="u5TimeControl">장면 살펴보기</label><span>처음</span>
   <input type="range" id="u5TimeControl" min="0" max="3" step=".03" value="0" aria-valuetext="처음"><span>끝</span>
 </div>
 <div class="discovery"><p aria-live="polite" aria-atomic="true">${initial}</p><button class="listen" data-label="다시 듣기" hidden>다시 듣기</button></div>
 <div class="benchTail"><button data-back>문제로 돌아가기</button><button data-more>유사문제 풀기 ›</button></div>`;
 const find=q=>panel.querySelector(q), buttons=panel.querySelectorAll('[data-pick]'), listen=find('.listen'), report=find('.discovery p');
 const slider=find('#u5TimeControl'),strip=find('.u5Time');
 function movable(i){return i!==0||!['C01'].includes(id)}
 function progress(t){
  slider.value=t;
  slider.style.setProperty('--stage',t*100/3+'%');
  slider.setAttribute('aria-valuetext',t<.045?'처음':t>2.955?'끝':Math.round(100*t/3)+'%')
 }
 slider.oninput=()=>{
  if(!lab||pick<0||closed)return;
  cancelAnimationFrame(raf);
  const t=slider.valueAsNumber;
  try{lab.frame(t,pick)}catch(e){console.warn(e.message);loseContext();return}
  progress(t);
  if(!listen.dataset.listen)result()
 };
 function updateTag(){
  $('.stage-tag').textContent=lab?'직접 실험 · 3D':'직접 실험 · 관찰 그림';
  $('#viewReset').hidden=!lab;
  strip.hidden=!lab||pick<0||!movable(pick);
  host.setAttribute('aria-label',title+' · '+(pick<0?'관찰 모형':options[pick]));
 }
 function still(){
  const img=new Image();
  img.alt=title+' · '+(pick<0?'시작':options[pick]);
  img.dataset.still=id+'-'+(pick<0?'initial':pick);
  img.src=(pick<0?DATA.still?.[id+'-0']:DATA.observations?.[id+'-'+pick])||DATA.observations[id+'-0'];
  host.replaceChildren(img)
 }
 function result(){
  report.innerHTML='<b>관찰</b> '+esc(renderText(reports[pick]));
  listen.hidden=!DATA.voice?.[key(pick)];listen.dataset.listen=key(pick);reflectVoice();
  seen.add(pick);
  buttons.forEach((b,i)=>{if(seen.has(i))b.title=renderText(reports[i])})
 }
 function loseContext(e){
  e?.preventDefault();cancelAnimationFrame(raf);
  lab=null;updateTag();still();if(pick>=0)result()
 }
 try{if(lab===undefined)lab=createLab(host);lab?.load('u5-'+id)}catch(e){console.warn(e.message);lab=null}
 const canvas=host.querySelector('canvas');
 canvas?.addEventListener('webglcontextlost',loseContext);
 if(!lab)still();updateTag();
 function choose(i){
  cancelAnimationFrame(raf);pick=i;updateTag();
  buttons.forEach((b,k)=>b.setAttribute('aria-pressed',k===i?'true':'false'));
  listen.hidden=true;delete listen.dataset.listen;
  report.innerHTML='<b>관찰 중</b> '+esc(options[i]);
  talk(key(i),true);
  if(!lab){still();result();return}
  const begin=performance.now();
  function tick(now){
   if(closed)return;
   const t=reduced.matches||!movable(i)?3:Math.max(0,Math.min(3,(now-begin)/935));
   try{lab.frame(t,i);progress(t)}catch(e){console.warn(e.message);loseContext();return}
   if(t<3)raf=requestAnimationFrame(tick);else result()
  }
  tick(begin)
 }
 buttons.forEach((b,i)=>b.onclick=()=>choose(i));
 listen.onclick=()=>{if(pick>=0)talk(key(pick))};
 $('#benchMute').onclick=()=>{
  hush();muted=!muted;sound();save();reflectVoice();
  if(!muted&&pick>=0)talk(key(pick))
 };
 $('#viewReset').onclick=()=>lab?.reset();
 find('[data-reset]').onclick=()=>{
  cancelAnimationFrame(raf);hush();pick=-1;seen.clear();updateTag();
  progress(0);
  buttons.forEach(b=>{b.setAttribute('aria-pressed','false');b.removeAttribute('title')});
  listen.hidden=true;delete listen.dataset.listen;report.textContent=initial;
  if(lab){lab.reset();lab.frame(0,null)}else still()
 };
 find('[data-back]').onclick=()=>switchTo(index,'solo');
 find('[data-more]').onclick=()=>switchTo(index,'practice');
 deact=()=>{
  closed=true;cancelAnimationFrame(raf);hush();
  canvas?.removeEventListener('webglcontextlost',loseContext);
  panel.replaceChildren()
 };
 reflectVoice()
}

function openBench6(){
 const host=$('#model'), panel=$('#workbench'), id=lesson.id;
 const [title,options,reports]=DATA.field2[id], reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const renderText=s=>s;
 const key=i=>'do-'+id+'-'+i;
 const initial='결과를 예상한 다음 실험 조건을 골라 보세요.';
 let raf=0,pick=-1,closed=false,seen=new Set();
 $('#lab').classList.remove('finished');
 panel.innerHTML=`<div class="benchHead row between"><h2>${esc(title)}</h2><button class="small" data-reset>처음부터</button></div>
 <div class="choose" role="group" aria-label="실험 조건">${options.map((opt,i)=>`<button data-pick="${i}" aria-pressed="false">${esc(opt)}</button>`).join('')}</div>
 <div class="u6Time" hidden>
   <label for="u6TimeControl">장면 살펴보기</label><span>처음</span>
   <input type="range" id="u6TimeControl" min="0" max="3" step=".03" value="0" aria-valuetext="처음"><span>끝</span>
 </div>
 <div class="discovery"><p aria-live="polite" aria-atomic="true">${initial}</p><button class="listen" data-label="다시 듣기" hidden>다시 듣기</button></div>
 <div class="benchTail"><button data-back>문제로 돌아가기</button><button data-more>유사문제 풀기 ›</button></div>`;
 const find=q=>panel.querySelector(q), buttons=panel.querySelectorAll('[data-pick]'), listen=find('.listen'), report=find('.discovery p');
 const slider=find('#u6TimeControl'),strip=find('.u6Time');
 function movable(){return true}
 function progress(t){
  slider.value=t;
  slider.style.setProperty('--stage',t*100/3+'%');
  slider.setAttribute('aria-valuetext',t<.045?'처음':t>2.955?'끝':Math.round(100*t/3)+'%')
 }
 slider.oninput=()=>{
  if(!lab||pick<0||closed)return;
  cancelAnimationFrame(raf);
  const t=slider.valueAsNumber;
  try{lab.frame(t,pick)}catch(e){console.warn(e.message);loseContext();return}
  progress(t);
  if(!listen.dataset.listen)result()
 };
 function updateTag(){
  $('.stage-tag').textContent=lab?'직접 실험 · 3D':'직접 실험 · 관찰 그림';
  $('#viewReset').hidden=!lab;
  strip.hidden=!lab||pick<0||!movable(pick);
  host.setAttribute('aria-label',title+' · '+(pick<0?'관찰 모형':options[pick]));
 }
 function still(){
  const img=new Image();
  img.alt=title+' · '+(pick<0?'시작':options[pick]);
  img.dataset.still=id+'-'+(pick<0?'initial':pick);
  img.src=(pick<0?DATA.still?.[id+'-0']:DATA.observations?.[id+'-'+pick])||DATA.observations[id+'-0'];
  host.replaceChildren(img)
 }
 function result(){
  report.innerHTML='<b>관찰</b> '+esc(renderText(reports[pick]));
  listen.hidden=!DATA.voice?.[key(pick)];listen.dataset.listen=key(pick);reflectVoice();
  seen.add(pick);
  buttons.forEach((b,i)=>{if(seen.has(i))b.title=renderText(reports[i])})
 }
 function loseContext(e){
  e?.preventDefault();cancelAnimationFrame(raf);
  lab=null;updateTag();still();if(pick>=0)result()
 }
 try{if(lab===undefined)lab=createLab(host);lab?.load('u6-'+id)}catch(e){console.warn(e.message);lab=null}
 const canvas=host.querySelector('canvas');
 canvas?.addEventListener('webglcontextlost',loseContext);
 if(!lab)still();updateTag();
 function choose(i){
  cancelAnimationFrame(raf);pick=i;updateTag();
  buttons.forEach((b,k)=>b.setAttribute('aria-pressed',k===i?'true':'false'));
  listen.hidden=true;delete listen.dataset.listen;
  report.innerHTML='<b>관찰 중</b> '+esc(options[i]);
  talk(key(i),true);
  if(!lab){still();result();return}
  const begin=performance.now();
  function tick(now){
   if(closed)return;
   const t=reduced.matches||!movable(i)?3:Math.max(0,Math.min(3,(now-begin)/935));
   try{lab.frame(t,i);progress(t)}catch(e){console.warn(e.message);loseContext();return}
   if(t<3)raf=requestAnimationFrame(tick);else result()
  }
  tick(begin)
 }
 buttons.forEach((b,i)=>b.onclick=()=>choose(i));
 listen.onclick=()=>{if(pick>=0)talk(key(pick))};
 $('#benchMute').onclick=()=>{
  hush();muted=!muted;sound();save();reflectVoice();
  if(!muted&&pick>=0)talk(key(pick))
 };
 $('#viewReset').onclick=()=>lab?.reset();
 find('[data-reset]').onclick=()=>{
  cancelAnimationFrame(raf);hush();pick=-1;seen.clear();updateTag();
  progress(0);
  buttons.forEach(b=>{b.setAttribute('aria-pressed','false');b.removeAttribute('title')});
  listen.hidden=true;delete listen.dataset.listen;report.textContent=initial;
  if(lab){lab.reset();lab.frame(0,null)}else still()
 };
 find('[data-back]').onclick=()=>switchTo(index,'solo');
 find('[data-more]').onclick=()=>switchTo(index,'practice');
 deact=()=>{
  closed=true;cancelAnimationFrame(raf);hush();
  canvas?.removeEventListener('webglcontextlost',loseContext);
  panel.replaceChildren()
 };
 reflectVoice()
}

function openBench7(){
 const host=$('#model'), panel=$('#workbench'), id=lesson.id;
 const [title,options,reports]=DATA.field2[id], reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const renderText=s=>s;
 const key=i=>'do-'+id+'-'+i;
 const initial='무엇이 보일까요? 관찰하고 싶은 모습을 골라 보세요.';
 let raf=0,pick=-1,closed=false,seen=new Set();
 $('#lab').classList.remove('finished');
 panel.innerHTML=`<div class="benchHead row between"><h2>${esc(title)}</h2><button class="small" data-reset>처음부터</button></div>
 <div class="choose" role="group" aria-label="관찰 장면">${options.map((opt,i)=>`<button data-pick="${i}" aria-pressed="false">${esc(opt)}</button>`).join('')}</div>
 <div class="u7Time" hidden>
   <label for="u7TimeControl">장면 살펴보기</label><span>처음</span>
   <input type="range" id="u7TimeControl" min="0" max="3" step=".03" value="0" aria-valuetext="처음"><span>끝</span>
 </div>
 <div class="discovery"><p aria-live="polite" aria-atomic="true">${initial}</p><button class="listen" data-label="다시 듣기" hidden>다시 듣기</button></div>
 <div class="benchTail"><button data-back>문제로 돌아가기</button><button data-more>유사문제 풀기 ›</button></div>`;
 const find=q=>panel.querySelector(q), buttons=panel.querySelectorAll('[data-pick]'), listen=find('.listen'), report=find('.discovery p');
 const slider=find('#u7TimeControl'),strip=find('.u7Time');
 function movable(){return true}
 function progress(t){
  slider.value=t;
  slider.style.setProperty('--stage',t*100/3+'%');
  slider.setAttribute('aria-valuetext',t<.045?'처음':t>2.955?'끝':Math.round(100*t/3)+'%')
 }
 slider.oninput=()=>{
  if(!lab||pick<0||closed)return;
  cancelAnimationFrame(raf);
  const t=slider.valueAsNumber;
  try{lab.frame(t,pick)}catch(e){console.warn(e.message);loseContext();return}
  progress(t);
  if(!listen.dataset.listen)result()
 };
 function updateTag(){
  $('.stage-tag').textContent=lab?'직접 관찰 · 3D':'직접 관찰 · 관찰 그림';
  $('#viewReset').hidden=!lab;
  strip.hidden=!lab||pick<0||!movable(pick);
  host.setAttribute('aria-label',title+' · '+(pick<0?'관찰 모형':options[pick]));
 }
 function still(){
  const img=new Image();
  img.alt=title+' · '+(pick<0?'시작':options[pick]);
  img.dataset.still=id+'-'+(pick<0?'initial':pick);
  img.src=(pick<0?DATA.still?.[id+'-0']:DATA.observations?.[id+'-'+pick])||DATA.observations[id+'-0'];
  host.replaceChildren(img)
 }
 function result(){
  report.innerHTML='<b>관찰</b> '+esc(renderText(reports[pick]));
  listen.hidden=!DATA.voice?.[key(pick)];listen.dataset.listen=key(pick);reflectVoice();
  seen.add(pick);
  buttons.forEach((b,i)=>{if(seen.has(i))b.title=renderText(reports[i])})
 }
 function loseContext(e){
  e?.preventDefault();cancelAnimationFrame(raf);
  lab=null;updateTag();still();if(pick>=0)result()
 }
 try{if(lab===undefined)lab=createLab(host);lab?.load('u7-'+id)}catch(e){console.warn(e.message);lab=null}
 const canvas=host.querySelector('canvas');
 canvas?.addEventListener('webglcontextlost',loseContext);
 if(!lab)still();updateTag();
 function choose(i){
  cancelAnimationFrame(raf);pick=i;updateTag();
  buttons.forEach((b,k)=>b.setAttribute('aria-pressed',k===i?'true':'false'));
  listen.hidden=true;delete listen.dataset.listen;
  report.innerHTML='<b>관찰 중</b> '+esc(options[i]);
  talk(key(i),true);
  if(!lab){still();result();return}
  const begin=performance.now();
  function tick(now){
   if(closed)return;
   const t=reduced.matches||!movable(i)?3:Math.max(0,Math.min(3,(now-begin)/935));
   try{lab.frame(t,i);progress(t)}catch(e){console.warn(e.message);loseContext();return}
   if(t<3)raf=requestAnimationFrame(tick);else result()
  }
  tick(begin)
 }
 buttons.forEach((b,i)=>b.onclick=()=>choose(i));
 listen.onclick=()=>{if(pick>=0)talk(key(pick))};
 $('#benchMute').onclick=()=>{
  hush();muted=!muted;sound();save();reflectVoice();
  if(!muted&&pick>=0)talk(key(pick))
 };
 $('#viewReset').onclick=()=>lab?.reset();
 find('[data-reset]').onclick=()=>{
  cancelAnimationFrame(raf);hush();pick=-1;seen.clear();updateTag();
  progress(0);
  buttons.forEach(b=>{b.setAttribute('aria-pressed','false');b.removeAttribute('title')});
  listen.hidden=true;delete listen.dataset.listen;report.textContent=initial;
  if(lab){lab.reset();lab.frame(0,null)}else still()
 };
 find('[data-back]').onclick=()=>switchTo(index,'solo');
 find('[data-more]').onclick=()=>switchTo(index,'practice');
 deact=()=>{
  closed=true;cancelAnimationFrame(raf);hush();
  canvas?.removeEventListener('webglcontextlost',loseContext);
  panel.replaceChildren()
 };
 reflectVoice()
}

function openBench8(){
 const host=$('#model'), panel=$('#workbench'), id=lesson.id;
 const [title,options,reports]=DATA.field2[id], reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const renderText=s=>s;
 const key=i=>'do-'+id+'-'+i;
 const initial='무엇이 보일까요? 관찰하고 싶은 모습을 골라 보세요.';
 let raf=0,pick=-1,closed=false,seen=new Set();
 $('#lab').classList.remove('finished');
 panel.innerHTML=`<div class="benchHead row between"><h2>${esc(title)}</h2><button class="small" data-reset>처음부터</button></div>
 <div class="choose" role="group" aria-label="관찰 장면">${options.map((opt,i)=>`<button data-pick="${i}" aria-pressed="false">${esc(opt)}</button>`).join('')}</div>
 <div class="u8Time" hidden>
   <label for="u8TimeControl">장면 살펴보기</label><span>처음</span>
   <input type="range" id="u8TimeControl" min="0" max="3" step=".03" value="0" aria-valuetext="처음"><span>끝</span>
 </div>
 <div class="discovery"><p aria-live="polite" aria-atomic="true">${initial}</p><button class="listen" data-label="다시 듣기" hidden>다시 듣기</button></div>
 <div class="benchTail"><button data-back>문제로 돌아가기</button><button data-more>유사문제 풀기 ›</button></div>`;
 const find=q=>panel.querySelector(q), buttons=panel.querySelectorAll('[data-pick]'), listen=find('.listen'), report=find('.discovery p');
 const slider=find('#u8TimeControl'),strip=find('.u8Time');
 function movable(){return true}
 function progress(t){
  slider.value=t;
  slider.style.setProperty('--stage',t*100/3+'%');
  slider.setAttribute('aria-valuetext',t<.045?'처음':t>2.955?'끝':Math.round(100*t/3)+'%')
 }
 slider.oninput=()=>{
  if(!lab||pick<0||closed)return;
  cancelAnimationFrame(raf);
  const t=slider.valueAsNumber;
  try{lab.frame(t,pick)}catch(e){console.warn(e.message);loseContext();return}
  progress(t);
  if(!listen.dataset.listen)result()
 };
 function updateTag(){
  $('.stage-tag').textContent=lab?'직접 관찰 · 3D':'직접 관찰 · 관찰 그림';
  $('#viewReset').hidden=!lab;
  strip.hidden=!lab||pick<0||!movable(pick);
  host.setAttribute('aria-label',title+' · '+(pick<0?'관찰 모형':options[pick]));
 }
 function still(){
  const img=new Image();
  img.alt=title+' · '+(pick<0?'시작':options[pick]);
  img.dataset.still=id+'-'+(pick<0?'initial':pick);
  img.src=(pick<0?DATA.still?.[id+'-0']:DATA.observations?.[id+'-'+pick])||DATA.observations[id+'-0'];
  host.replaceChildren(img)
 }
 function result(){
  report.innerHTML='<b>관찰</b> '+esc(renderText(reports[pick]));
  listen.hidden=!DATA.voice?.[key(pick)];listen.dataset.listen=key(pick);reflectVoice();
  seen.add(pick);
  buttons.forEach((b,i)=>{if(seen.has(i))b.title=renderText(reports[i])})
 }
 function loseContext(e){
  e?.preventDefault();cancelAnimationFrame(raf);
  lab=null;updateTag();still();if(pick>=0)result()
 }
 try{if(lab===undefined)lab=createLab(host);lab?.load('u8-'+id)}catch(e){console.warn(e.message);lab=null}
 const canvas=host.querySelector('canvas');
 canvas?.addEventListener('webglcontextlost',loseContext);
 if(!lab)still();updateTag();
 function choose(i){
  cancelAnimationFrame(raf);pick=i;updateTag();
  buttons.forEach((b,k)=>b.setAttribute('aria-pressed',k===i?'true':'false'));
  listen.hidden=true;delete listen.dataset.listen;
  report.innerHTML='<b>관찰 중</b> '+esc(options[i]);
  talk(key(i),true);
  if(!lab){still();result();return}
  const begin=performance.now();
  function tick(now){
   if(closed)return;
   const t=reduced.matches||!movable(i)?3:Math.max(0,Math.min(3,(now-begin)/935));
   try{lab.frame(t,i);progress(t)}catch(e){console.warn(e.message);loseContext();return}
   if(t<3)raf=requestAnimationFrame(tick);else result()
  }
  tick(begin)
 }
 buttons.forEach((b,i)=>b.onclick=()=>choose(i));
 listen.onclick=()=>{if(pick>=0)talk(key(pick))};
 $('#benchMute').onclick=()=>{
  hush();muted=!muted;sound();save();reflectVoice();
  if(!muted&&pick>=0)talk(key(pick))
 };
 $('#viewReset').onclick=()=>lab?.reset();
 find('[data-reset]').onclick=()=>{
  cancelAnimationFrame(raf);hush();pick=-1;seen.clear();updateTag();
  progress(0);
  buttons.forEach(b=>{b.setAttribute('aria-pressed','false');b.removeAttribute('title')});
  listen.hidden=true;delete listen.dataset.listen;report.textContent=initial;
  if(lab){lab.reset();lab.frame(0,null)}else still()
 };
 find('[data-back]').onclick=()=>switchTo(index,'solo');
 find('[data-more]').onclick=()=>switchTo(index,'practice');
 deact=()=>{
  closed=true;cancelAnimationFrame(raf);hush();
  canvas?.removeEventListener('webglcontextlost',loseContext);
  panel.replaceChildren()
 };
 reflectVoice()
}

const benches=[null,openBench,openBench2,openBench3,openBench4,openBench5,openBench6,openBench7,openBench8];

// The 4-1 Science Lab recording sheet provides the vessel geometry and initial marks.
function compareWater(){
 const parent=$('#stateRecord');
 if(!parent)return;
 const at=()=>Array.from(parent.querySelectorAll('select'),s=>s.value);
 const feedback=parent.querySelector('output');
 const vessel=parent.querySelector('svg');
 const fills=[...vessel.querySelectorAll('[data-fill]')];
 const history=db.waterPrediction||['','','',''];
 const options=[['높다','같다','낮다'],['무겁다','같다','가볍다']];
 const stages=['얼리기 전','완전히 언 뒤','모두 녹은 뒤'];
 const labels=['높이','전체 무게'];
 parent.querySelector('tbody').innerHTML=labels.map((row,i)=>`<tr><th scope="row">${row}</th><td>${i===0?'점선':'25.5 g'}</td>${[0,1].map(j=>`<td><select aria-label="${stages[j+1]} ${row}"><option value="">선택</option>${options[i].map((s,k)=>`<option value="${k}" ${history[i*2+j]===String(k)?'selected':''}>${s}</option>`).join('')}</select></td>`).join('')}</tr>`).join('');
 function draw(){
  const a=at();
  for(let j=0;j<2;j++){
   const mark=fills[j], filled=a[j]!=='',delta=filled?(1-Number(a[j]))*7:0;
   mark.setAttribute('opacity',filled?'1':'0');
   mark.setAttribute('y',190-delta);
   mark.setAttribute('height',74+delta);
  }
  parent.querySelector('button').disabled=a.includes('');
  feedback.textContent=''
 }
 parent.addEventListener('change',()=>{db.waterPrediction=at();save();draw()});
 parent.querySelector('button').onclick=()=>{
  const correct=['0','1','1','1'],a=at(),wrong=a.findIndex((v,i)=>v!==correct[i]);
  feedback.dataset.right=String(wrong===-1);
  feedback.textContent=wrong<0?'맞습니다. 얼음이 되면 높아지고, 다 녹으면 처음 높이로 돌아옵니다. 무게는 계속 25.5 g입니다.':
   (wrong<2?(wrong===0?'얼음틀 위로 솟았던 얼음을 떠올립니다. 같은 용기에서 부피가 늘면 높이는 어떻게 될까요?':'얼음이 모두 녹았습니다. 처음과 나중 모두 물이고, 밖으로 흘리지 않았습니다.'):'같은 용기의 뚜껑을 닫아 두었습니다. 물이나 얼음이 밖으로 나가거나 새로 들어왔을까요?');
  if(wrong>=0)parent.querySelectorAll('select')[wrong].focus({preventScroll:true})
 };draw()
}
// Preserve the geometry of the Grade 4 Science Lab water collection activity.
function compareCover(){
 const wrap=$('#roofActivity');
 if(!wrap)return;
 const diagram=wrap.querySelector('svg'),out=wrap.querySelector('output'),buttons=wrap.querySelectorAll('[data-cover]');
 function choose(k){
  const low=k===0,mid=low?207:60,drip=low?'M277 191L449 224V333':'M270 125L167 154V301';
  buttons.forEach(el=>el.setAttribute('aria-pressed',String(k===Number(el.dataset.cover))));
  db.roofChoice=k;save();
  diagram.innerHTML=`<defs>
   <linearGradient id="waterTint" x2="0" y2="100%"><stop stop-color="#94e8ff"/><stop offset="1" stop-color="#41bada"/></linearGradient>
  </defs>
  <rect x="111" y="34" width="678" height="389" rx="22" fill="#f2f8fa"/>
  ${unit.info.collector}
  <path d="M135 147L450 ${mid} 765 147" fill="none" stroke="#2567bc" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
  <g stroke="#ed8d26" stroke-width="7" stroke-dasharray="8 18" stroke-linecap="round" class="upDraft">
   <path d="M254 304V197"/><path d="M646 304V197"/>
  </g>
  <g fill="#098fbe" stroke="white" stroke-width="2.5">
   ${[0,1].map(i=>`<g transform="${i?'translate(900 0) scale(-1 1)':''}">
     <circle cx="270" cy="${low?188:125}" r="9"/><circle cx="341" cy="${low?201:105}" r="11"/>
     <path d="${drip}" fill="none" stroke="#1b8aaa" stroke-width="5" stroke-dasharray="8 12"/>
     <circle class="roofDrop" cx="0" cy="0" r="13" style="offset-path:path('${drip}');animation-delay:${i?-1.4:0}s"/>
   </g>`).join('')}
  </g>
  <rect x="393" y="326" width="114" height="43" fill="url(#waterTint)" opacity="${low?1:0}"/>
  <text x="450" y="${low?360:304}" text-anchor="middle" fill="#163e56" font-size="31" font-weight="700">${low?'모인 물':'빈 컵'}</text>
  <g font-size="34" fill="#163e56" font-weight="650" text-anchor="middle"><text x="258" y="365">원래 물</text><text x="643" y="365">원래 물</text></g>`;
  const msg=low?'덮개 가운데가 낮아서 물방울이 가운데로 모여 컵 안에 떨어집니다. 컵 입구가 물에 잠기지 않아야 두 물이 섞이지 않습니다.':'덮개 가운데가 높아서 양쪽 가장자리로 물방울이 흘러갑니다. 지금처럼 가운데에 컵을 두면 모으기 어렵습니다.';
  diagram.setAttribute('aria-label',msg);
  out.textContent=msg;
 }
 buttons.forEach(btn=>btn.onclick=()=>choose(Number(btn.dataset.cover)));
 choose(db.roofChoice===0?0:1)
}
// Follow the original Science Lab mountain-to-sea drawing. Time and distance are schematic.
function exploreRiver(){
 const box=document.querySelector('#riverGuide');if(!box)return;
 const places=[
 ['상류','큰 돌과 좁은 골짜기','산에서 시작한 물이 가파른 비탈을 따라 흐릅니다. 강바닥이 깊게 깎이는 곳에 계곡이나 폭포가 생깁니다.'],
 ['중류','강의 굽이와 둥근 자갈','비탈이 완만해지면서 물길이 굽어 흐릅니다. 자갈은 부딪히고 구르면서 모서리가 닳습니다.'],
 ['하류','넓은 물길과 모래밭','강폭이 넓어지고 모래와 흙이 많이 쌓입니다. 강어귀에 오랫동안 쌓인 모래와 흙은 삼각주를 만들기도 합니다.']
 ];
 const line=box.querySelector('[data-flow]'),buttons=[...box.querySelectorAll('button')],out=box.querySelector('output');
 const distance=line.getTotalLength();
 const points=[.15,.54,.91];
 function mark(i){
   const [where,clue,note]=places[i];
   out.innerHTML=`<strong>${where} · ${clue}</strong>${note}`;
   line.style.strokeDashoffset=String((1-points[i])*100);
   buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)))
 }
 buttons.forEach((b,i)=>{
   const p=line.getPointAtLength(points[i]*distance);
   b.style.left=100*p.x/640+'%';b.style.top=100*p.y/300+'%';
   b.addEventListener('click',()=>mark(i))
 });
 mark(0)
}
function compareCrystals(){
 const box=document.getElementById('crystalGuide');if(!box)return;
 const slider=box.querySelector('input'),stages=[...box.querySelectorAll('[data-phase]')];
 const labels=['처음에는 눈에 보이는 결정이 없습니다.','빨리 식는 쪽에서는 작은 결정이 여러 곳에 나타납니다. 천천히 식는 쪽은 결정이 자랄 시간이 더 남아 있습니다.','천천히 식힌 쪽에서는 결정 하나하나가 크게 자랄 수 있습니다. 화강암 속 알갱이가 큰 이유와 연결해 봅시다.'];
 function sample(slow,phase){
  const cells=slow?[[38,35],[89,26],[78,65],[126,59]]:Array.from({length:24},(_,i)=>[16+i%6*25+Math.sin(i*7)*4,15+Math.floor(i/6)*20+Math.cos(i*4)*3]);
  const num=phase===0?0:phase===1?(slow?3:17):cells.length;
  const crystals=cells.slice(0,num).map(([x,y],i)=>{
   const a=phase===1?(slow?5:3.7):(slow?16:5.5),scale=a*(1+.15*Math.cos(i));
   return `<g transform="translate(${x} ${y}) rotate(${(i*89+18)%90}) scale(${scale})" stroke="#316a8d" stroke-linejoin="round" stroke-width=".075"><path fill="#e9fbff" d="M0 -1 1 0 0 1 -1 0Z"/><path fill="#70c9dc" d="M-1 0 0 .16 0 1Z"/><path fill="#468caf" d="M1 0 0 .16 0 1Z"/><path fill="#b2e5f0" d="M1 0 0 .16 0 -1Z"/></g>`
  }).join('');
  return `<div><svg aria-hidden="true" viewBox="0 0 156 90"><rect x="1" y="1" width="154" height="88" rx="10" fill="#eff8fa" stroke="#a4c5d3"/>${crystals}</svg><b>${slow?'천천히':'빠르게'} 식힌 쪽</b></div>`
 }
 function setPhase(t){
  slider.value=String(t);slider.setAttribute('aria-valuetext',stages[t].textContent);
  stages.forEach((b,i)=>b.setAttribute('aria-pressed',String(t===i)));
  box.querySelector('.crystalDetail').innerHTML=sample(false,t)+sample(true,t);
  box.querySelector('output').textContent=labels[t]
 }
 slider.addEventListener('input',()=>setPhase(Number(slider.value)));
 stages.forEach((b,i)=>b.addEventListener('click',()=>setPhase(i)));
 setPhase(0)
}
function compareRice(){
 const view=document.querySelector('#riceGuide');
 if(!view)return;
 const a=view.querySelector('.riceScene'),img=a.querySelector('img'),lens=a.querySelector('span'),output=view.querySelector('output');
 const photos=unit.info.rice;
 const tabs=[...view.querySelectorAll('[data-rice]')],zoom=view.querySelector('[data-glass]');
 let index=0,points=[[.447,.3],[.28,.257]],visible=true,drag=false;
 function showPosition(){
  const [x,y]=points[index],w=a.clientWidth,h=a.clientHeight,d=lens.offsetWidth;
  if(!visible||!w||!h||!d)return;
  const r=d/2+7,fx=Math.min(w-r,Math.max(r,w*x)),fy=Math.min(h-r,Math.max(r,h*y));
  const z=Math.min(3.25,Math.max(1.85,photos[index].w/w));
  const pos=(v,m)=>Math.min(0,Math.max(d-m*z,r-v*m*z))+'px';
  Object.assign(lens.style,{left:fx+'px',top:fy+'px',backgroundSize:w*z+'px '+h*z+'px',backgroundPosition:pos(x,w)+' '+pos(y,h)});
 }
 function select(i){
  index=i;const row=photos[i];
  tabs.forEach((btn,k)=>btn.setAttribute('aria-pressed',String(k===i)));
  a.style.aspectRatio=row.w+' / '+row.h;
  img.alt=row.alt;img.src=row.src;
  lens.style.backgroundImage='url("'+row.src+'")';
  output.textContent=row.text;
  showPosition()
 }
 function move(x,y){
  if(!visible){visible=true;lens.hidden=false;zoom.setAttribute('aria-pressed','true')}
  points[index]=[x,y].map(v=>Math.max(0,Math.min(1,v)));
  showPosition()
 }
 function aim(e){
  const box=a.getBoundingClientRect();move((e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height)
 }
 a.addEventListener('pointerdown',e=>{if(e.isPrimary){drag=true;a.setPointerCapture(e.pointerId);aim(e)}});
 a.addEventListener('pointermove',e=>{if(e.isPrimary&&drag)aim(e)});
 for(const end of ['lostpointercapture','pointerup','pointercancel'])a.addEventListener(end,()=>{drag=false});
 a.addEventListener('keydown',e=>{
  const d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
  if(!d)return;
  e.preventDefault();const [x,y]=points[index];move(x+d[0]*.07,y+d[1]*.07)
 });
 tabs.forEach((btn,i)=>btn.onclick=()=>select(i));
 zoom.onclick=()=>{visible=!visible;lens.hidden=!visible;zoom.setAttribute('aria-pressed',String(visible));showPosition()};
 img.addEventListener('load',showPosition);
 if(typeof ResizeObserver==='function'){
  const ro=new ResizeObserver(showPosition);ro.observe(a);
  view.closest('details').addEventListener('toggle',showPosition)
 }
 lens.hidden=false;select(0)
}
// Sort illustrations from both lessons. Results belong to this activity, not the workbook.
function prepareFamilies(topic){
 const el=$('#familyGuide');
 if(!el)return;
 const {plates,sets}=unit.info.families,[title,task,items]=sets[topic];
 const $f=s=>el.querySelector(s);
 el.innerHTML=`<div class="familyHead"><span></span><b></b></div>
 <figure><img alt=""><figcaption></figcaption></figure>
 <div class="familyTrays">${plates.map(([name,art],i)=>`<button type="button" data-family="${i}" aria-label="${name}"><span aria-hidden="true">${art}</span></button>`).join('')}</div>
 <output aria-live="polite" aria-atomic="true"></output>
 <div class="familySend"><button type="button" class="small" data-advance hidden></button></div>`;
 const slots=Array.from(el.querySelectorAll('[data-family]')),image=$f('img'),out=$f('output'),advance=$f('[data-advance]');
 let deck=[],pending=[],index,first,chosen,done=[],retry;
 function row(){
  first=true;chosen=false;
  const [name,,nr,id]=items[deck[index]];
  $f('.familyHead b').textContent=(retry?'다시 풀기 · ':'')+(index+1)+' / '+deck.length;
  $f('.familyHead span').textContent=task;
  image.src=VOLUMES[nr].data.observations[id];
  image.alt=name+' 모형';image.className=nr===8?(topic==='K01'?'leftSpecimen':'materials'):'whole';
  $f('figcaption').textContent=name;
  advance.hidden=true;
  slots.forEach(b=>{b.disabled=false;delete b.dataset.judge});
  out.textContent='그림에 맞는 무리를 누르세요.';out.dataset.correct='';
 }
 function round(repeat){
  retry=repeat;
  deck=repeat?pending.slice():items.map((_,i)=>i);
  if(!repeat){
   done=[];
   for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
  }else done=done.filter(i=>!pending.includes(i));
  pending=[];index=0;render();row()
 }
 function render(){
  slots.forEach((b,n)=>{
   const placed=done.map(i=>items[i]).filter(x=>x[1]===n).map(x=>x[0]);
   b.querySelectorAll('[data-slot]').forEach((t,j)=>{t.textContent=placed[j]||'·';t.setAttribute('font-size',placed[j]?.length>6?23:26)});
   b.setAttribute('aria-label',[plates[n][0],...placed].join(' · '))
  })
 }
 slots.forEach((b,j)=>{b.onclick=()=>{
  if(chosen)return;
  const i=deck[index],[name,answer,,,why]=items[i];
  if(j!==answer){
   if(first)pending.push(i);
   first=false;b.dataset.judge='retry';out.dataset.correct='no';
   out.textContent=plates[j][0]+'에 놓기 전에 다시 생각해 볼까요? '+why;
   return
  }
  chosen=true;done.push(i);render();b.dataset.judge='yes';
  slots.forEach(s=>s.disabled=true);out.dataset.correct='yes';
  out.textContent='맞습니다. '+why;
  const end=index===deck.length-1;
  if(end){
   $f('.familyHead b').textContent='완성';
   $f('.familyHead span').textContent=pending.length?'한 번 더 연습할 그림 '+pending.length+'개':'세 무리를 모두 찾았습니다!';
  }
  advance.hidden=false;
  advance.textContent=!end?'다음 그림 →':pending.length?'틀린 그림만 다시 풀기':'섞어서 다시 풀기';
  advance.focus({preventScroll:true})
 }});
 advance.onclick=()=>{
  if(index+1===deck.length)round(!!pending.length);
  else{index++;row()}
  slots[0].focus({preventScroll:true})
 };
 round(false)
}
// Read or play the chapter first. Its three demonstrations share the same model and timeline as the direct experiments.
let courseAt=0, quizChoice=-1;
function leaveCourse(){
 document.body.classList.remove('inCourse','quizOpen');
 $('#topicBar').hidden=$('#recap').hidden=true;
 $('#toSolo').hidden=true;
}
function courseStatus(){
 const n=unit.course.filter(ch=>db.chapter?.[ch.id]?.correct).length;
 $('#bookScore').textContent='개념 확인 '+n+' / '+unit.course.length;
 $$('#topicList button').forEach((el,i)=>{
   const ch=unit.course[i],passed=db.chapter?.[ch.id]?.correct;
   el.dataset.complete=passed?'yes':'no';
   el.setAttribute('aria-current',String(i===courseAt));
   el.querySelector('b').textContent=passed?'✓':fmt(i+1);
   el.title=ch.title+(passed?' · 확인 완료':'');
 });
}
function showCourse(n=0,push=true){
 if(!unit.course)setUnit(latest);
 const chapter=unit.course[n];if(!chapter)return;
 const dest=unitPath('concept/'+chapter.id);
 if(push&&location.hash!==dest)history.pushState(null,'',dest);
 courseAt=n;db.courseAt=n;save();quizChoice=-1;
 deact?.();deact=null;stop();exitHome();leaveBank();
 $('#video').replaceChildren();$('#practice').hidden=true;$('#practice').replaceChildren();$('#study').hidden=true;
 document.body.classList.remove('labMode','doing','inPractice','quizOpen');
 document.body.classList.add('inCourse');mode='course';
 $('#topicBar').hidden=$('#recap').hidden=false;$('#recap').replaceChildren();
 $('#topicList').innerHTML=unit.course.map((c,i)=>`<button data-lesson-index="${i}"><b>${fmt(i+1)}</b><span>${c.short}</span></button>`).join('');
 courseStatus();
 $('#topicList').onclick=e=>{const button=e.target.closest('[data-lesson-index]');if(button)showCourse(Number(button.dataset.lessonIndex))};
 $('#courseReturn').onclick=()=>showHome('#start',true);
 $('#showQR').hidden=true;$('#toSolo').hidden=false;
 $('#bookBack').disabled=!n;$('#bookBack').onclick=()=>showCourse(n-1);
 $('#bookNext').innerHTML=n===unit.course.length-1?unitNo+'강 문제 풀기 →':'다음 개념　›';
 $('#bookNext').onclick=()=>n===unit.course.length-1?toLinked('C01','solo'):showCourse(n+1);
 revealChapter();
 window.scrollTo(0,0);openConcept(chapter)
}
function toLinked(id,m){
 const i=LESSONS.findIndex(l=>l.id===id);
 history.pushState(null,'',unitPath(id+'/'+m));
 switchTo(i,m,m==='solo')
}
function openRecap(ch){
 if(mode!=='course')return;
 document.body.classList.add('quizOpen');$('#study').hidden=true;
 const related=ch.ids.map(id=>LESSONS.find(l=>l.id===id));
 const quiz=$('#recap');
 const [labID,labTitle,ask,answer,hint]=ch.discover;
 quiz.innerHTML=`<section class="kSummary"><div class="kBrief">
   <div class="kIntro"><span>개념 ${fmt(courseAt+1)}</span><button id="againConcept">${icon('rotate')} 다시 듣기</button></div>
   <h2>${ch.title}</h2><div class="kDiary">${ch.notes.map((s,i)=>`<button data-part="${i}" title="이 장면 다시 보기"><img alt="" src="${DATA.observations[ch.thumbs?.[i]||ch.models[i].join('-')]}"><span>${s}</span></button>`).join('')}</div>
   <p class="kDef"><b>${ch.term}</b> ${ch.definition} <a href="dictionary.html?lesson=${unitNo}&amp;topic=${ch.id}">과학 사전 →</a></p>
   ${unitNo===5&&ch.art?`<details class="kMore kIllustration"><summary>${ch.art[2]}</summary><figure id="riverGuide"><div class="riverMap">${ch.art[0]}${ch.art[1].map(t=>`<button type="button" aria-pressed="false">${t}</button>`).join('')}</div><figcaption><output aria-live="polite"></output></figcaption></figure></details>`:ch.art?`<details class="kMore kIllustration"><summary>${ch.art[2]||['그림으로 힘의 방향 비교하기','탑의 높이와 간격 재기','나침반 바늘의 두 끝 구분하기','주변에 자석이 있다면?'][courseAt]}</summary><figure>${ch.art[0]}<figcaption>${ch.art[1]}</figcaption></figure></details>`:''}
   ${unit.info?.families?.sets?.[ch.id]?`<details class="kMore familyMore"><summary>${unit.info.families.sets[ch.id][0]}</summary><div id="familyGuide"></div></details>`:''}
   ${unit.info?.rice&&ch.id==='K02'?`<details class="kMore"><summary>사진 돋보기로 쌀알 관찰하기</summary>
    <div id="riceGuide">
     <p>사진에서 궁금한 부분을 누르거나 방향키로 돋보기를 움직이세요.</p>
     <div class="riceTools"><button data-rice="0">사진 1</button><button data-rice="1">사진 2</button><button data-glass aria-pressed="true">돋보기</button></div>
     <div class="riceScene" role="group" aria-label="돋보기 위치 조절" tabindex="0"><img draggable="false" alt=""><span aria-hidden="true" hidden></span></div>
     <output aria-live="polite"></output>
     <small>두 사진은 서로 다른 장면입니다. 사진만으로 곰팡이의 종류나 실제 크기를 판단할 수는 없습니다.</small>
    </div></details>`:''}
   ${unit.info?.cooling&&ch.id==='K04'?`<details class="kMore"><summary>백반 모형으로 결정 크기 비교하기</summary>
    <div id="crystalGuide">
     <p>같은 용액을 같은 양씩 나누고 식는 빠르기만 바꿉니다. 결정은 물질이 규칙적으로 모여 자란 알갱이입니다.</p>
     <figure>${unit.info.cooling}</figure>
     <label for="crystalClock">시간을 옮겨 관찰하기</label>
     <input id="crystalClock" type="range" min="0" max="2" step="1" value="0">
     <div class="crystalButtons">${['처음','식는 중','다 식은 뒤'].map((t,i)=>`<button type="button" data-phase="${i}">${t}</button>`).join('')}</div>
     <div class="crystalDetail"></div>
     <output aria-live="polite"></output>
     <p class="crystalHint">같은 배율로 확대한 예상 모습입니다. 백반과 암석은 다른 물질입니다. 여기서는 결정이 자랄 시간만 비교합니다.</p>
    </div></details>`:''}
   ${unit.info?.collector&&ch.id==='K06'?`<details class="kMore"><summary>덮개 모양을 바꿔 물 모으기</summary>
    <div id="roofActivity">
     <p>솔라볼은 가장자리에 물을 모았습니다. 이번에는 <strong>가운데 컵</strong>에 물을 모으려면 덮개를 어떻게 바꾸면 좋을까요?</p>
     <svg role="img" viewBox="100 20 700 420"></svg>
     <div class="roofChoice"><button class="small" data-cover="1">가운데가 높게</button><button class="small" data-cover="0">가운데가 낮게</button></div>
     <output aria-live="polite"></output>
    </div></details>`:''}
   ${unit.info?.vessels&&ch.id==='K05'?`<details class="kMore"><summary>얼렸다 녹이면? 관찰표 채우기</summary><div id="stateRecord">
    <p>뚜껑을 닫은 같은 용기입니다. 두 번 모두 <strong>얼리기 전</strong>과 비교하세요. 점선은 처음 물의 높이입니다.</p>
    <table><thead><tr><td></td><th scope="col">처음</th><th scope="col">언 뒤</th><th scope="col">녹은 뒤</th></tr></thead>
    <tbody></tbody></table>
    <svg role="img" aria-label="점선과 내가 예상한 세 용기의 높이 비교" viewBox="0 70 900 210">${unit.info.vessels}</svg>
    <div class="predLegend"><span>처음</span><span>언 뒤</span><span>녹은 뒤</span></div>
    <button class="btn mint">예상 확인</button><output aria-live="polite"></output></div></details>`:''}
   <details class="kMore"><summary>${ask}</summary><p>${answer}</p></details>
   </div><div class="kCheck">
    <strong>한 문제로 확인하기</strong><h3>${ch.try}</h3>
    <div class="kPick">${ch.opts.map((s,i)=>`<button data-try="${i}" aria-pressed="false"><b>${['①','②'][i]}</b>${s}</button>`).join('')}</div>
    <p id="kHint" role="status"></p>
    <button class="kLab" data-lab="${labID}"><b>3D 실험</b><span>${labTitle}</span>›</button>
    <div class="kLinks"><small>이 개념으로 풀 수 있는 교재 문제</small>
    ${related.map(l=>`<button data-related="${l.id}"><span>${name(l)}</span><small>${l.page}쪽　›</small></button>`).join('')}</div>
   </div></section>`;
 compareWater();compareCover();exploreRiver();compareCrystals();compareRice();prepareFamilies(ch.id);
 quiz.onclick=e=>{
   const el=e.target.closest('button');if(!el)return;
   const {part,try:k,related:id}=el.dataset;
   if(el.id==='againConcept'||part!=null){showCourse(courseAt,false);if(part!=null)cueBook?.(+part);return}
   if(el.dataset.lab){toLinked(el.dataset.lab,'explore');return}
   if(id){toLinked(id,'solo');return}
   if(k==null)return;
   quizChoice=+k;const ok=quizChoice===ch.key;
   $$('.kPick button').forEach(b=>b.setAttribute('aria-pressed',String(b===el)));
   const msg=$('#kHint');msg.dataset.ok=String(ok);
   msg.innerHTML=`<strong>${ok?'정답입니다.':'다시 생각해 볼까요?'}</strong> ${ok?ch.why:hint}`;
   db.chapter??={};
   const old=db.chapter[ch.id]||{};
   db.chapter[ch.id]={correct:ok||!!old.correct,attempts:(old.attempts||0)+1};save();courseStatus()
 };
 window.scrollTo(0,0);$('#againConcept').focus({preventScroll:true})
}
$('#courseLaunch').onclick=()=>showCourse(db.courseAt||0);
$('#goSeries').onclick=()=>{
 if(mode==='bank'||!lesson)return showCourse(db.courseAt||0);
 lessonIntro(libraryTopic(lesson.id).id)
};


function revealChapter(){
 if(mode!=='course')return;
 const rail=$('#topicList'),selected=rail.querySelector('[aria-current=true]');
 if(!selected||!rail.clientWidth)return;
 const railBox=rail.getBoundingClientRect(),at=selected.getBoundingClientRect();
 if(at.right>railBox.right-1||at.left<railBox.left+1)rail.scrollLeft+=at.left-railBox.left-(railBox.width-at.width)/2
}
window.addEventListener('resize',revealChapter);

// Runs inside the lesson controller, sharing its records and audio lifecycle.
const home=$('#home'),film=$('#introFilm'),media=$('#homeMedia'),soft=matchMedia('(prefers-reduced-motion: reduce)');
let homeIndex=0,anim=0,halt=soft.matches,inSky=false;
const ray=$('#ray'),ctx=ray.getContext('2d');
function flare(x,y,k,color){
 const aura=(w,h,c)=>{ctx.save();ctx.translate(x,y);ctx.scale(w*k,h*k);let g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,c);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()};
 aura(110,96,color+'72');aura(35,35,color);aura(270,4,color);aura(160,1.7,'#ffffff');aura(3,43,'#ffffff');aura(8,8,'white')
}
const stream=$('#streamFX').getContext('2d');
let elapsedFX=0,lastFX=0;
function drawStream(t){stream.clearRect(0,0,1536,1024);bookStream(stream,t)}
drawStream(1.92);
function sparkle(time){
 if(!lastFX||time-lastFX>29){elapsedFX+=Math.min(.08,(time-lastFX)/1000);drawStream(elapsedFX);lastFX=time}
 const t=elapsedFX;
 ctx.clearRect(0,0,1430,934);ctx.globalCompositeOperation='lighter';
 for(let i=1;i<56;i++){
  let x=90+Math.abs(Math.sin(i*13.2))*1260,y=55+(31*i%803),r=(i%3)*.6+1;ctx.fillStyle='rgba(119,213,255,'+(.27+.24*Math.sin(i*32+t*1.4))+')';
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
 }
 const arc=(x1,y1,x2,y2,x3,y3,u,col)=>{
  let at=a=>[x1*(1-a)**2+2*x2*a*(1-a)+x3*a*a,y1*(1-a)**2+2*y2*a*(1-a)+y3*a*a];
  let [x,y]=at(u),[ax,ay]=at(Math.max(0,u-.55));let g=ctx.createLinearGradient(ax,ay,x,y);
  g.addColorStop(0,'transparent');g.addColorStop(.68,col+'8c');g.addColorStop(.98,'#c8fdff');g.addColorStop(1,'white');
  ctx.save();ctx.globalAlpha=Math.min(1,u*6,(1-u)*5);ctx.beginPath();
  for(let i=0;i<=55;i++)ctx.lineTo(...at(Math.max(0,u-.55+i*.01)));
  ctx.strokeStyle=g;ctx.shadowColor=col;ctx.shadowBlur=14;ctx.lineWidth=3;ctx.stroke();ctx.lineWidth=1;ctx.stroke();
  flare(x,y,.71+.26*Math.sin(u*6),col);ctx.restore()
 };
 arc(187,599,678,1068,1348,509,(t*.203+.31)%1,'#00cdff');
 arc(1142,218,545,-62,149,473,(t*.189+.67)%1,'#538dff');
 flare(943,242,.5+.31*Math.sin(2.45*t),'#00eaff');flare(549,597,.34+.25*Math.sin(t*2.75+1),'#c991ff');
 if(!halt&&inSky&&!document.hidden&&!media.open&&!home.hidden)anim=requestAnimationFrame(sparkle)
}
ray.width=1430;ray.height=934;
function startLight(){
 cancelAnimationFrame(anim);
 if(home.hidden||!inSky||media.open||document.hidden||halt)return;
 anim=requestAnimationFrame(sparkle)
}
function lightBtn(){
 $('#intro').classList.toggle('still',halt);const b=$('#fxPause');b.innerHTML=icon(halt?'play':'pause');b.title=halt?'책 속 움직임 재생':'책 속 움직임 멈추기';b.setAttribute('aria-label',b.title)
}
$('#fxPause').onclick=()=>{halt=!halt;lightBtn();startLight()};lightBtn();
soft.addEventListener?.('change',()=>{halt=soft.matches;lightBtn();startLight()});
new IntersectionObserver(e=>{inSky=e[0].isIntersecting;startLight()}).observe($('#intro'));
document.addEventListener('visibilitychange',()=>{if(document.hidden){film.pause();}startLight()});
// The class selector lives in its own view. Keep the course sequence and the video sources separate.
function videoList(){
 if(unitNo===1)return [['16쪽','자석 낚시','#F01/video']];
 if(unitNo===2)return [
  ['26쪽','자석으로 움직이는 캡슐 내시경','#2/F01/video'],
  ['29쪽','자기 부상 열차','https://m.site.naver.com/1AigB']
 ];
 if(unitNo===3)return [['C09','3_lab'],['C05','3_melt']].map(([id,key])=>[MOVIE[key][1],MOVIE[key][2],unitPath(id+'/clip/'+key)]);
 return unit.info.qrs.map(q=>[q.p+'쪽',q.title,q.key?unitPath(q.ids[0]+'/video/'+q.key):q.href])
}
function renderStart(){
 const n=unitNo;
 const at=Number.isInteger(db.courseAt)&&unit.course[db.courseAt]?db.courseAt:0,ch=unit.course[at];
 const shown=ch.thumbs?.[0]||ch.models[0].join('-');
 $('#unitChoice').innerHTML=numbers.map(k=>`<button data-unit="${k}" aria-pressed="${k===n}"><b>${k}강</b><span>${esc(VOLUMES[k].title)}</span></button>`).join('');
 $('#selfUnit').value=String(n);
 $('#lessonKicker').textContent=n+'강　·　교재 '+(unit.info?.pages??(n===1?'8~17':'18~27'))+'쪽';
 $('#lessonName').textContent=unit.title;
 $('#conceptPicture').src=DATA.observations[shown];
 $('#conceptPicture').alt=ch.short+' 관찰 모형';
 $('#nextTopic').textContent=ch.title;
 $('#topicPosition').textContent='개념 수업  '+(at+1)+' / '+unit.course.length;
 $('#courseLaunch').innerHTML=icon('play')+(Number.isInteger(db.courseAt)?'개념 이어 듣기':'개념 수업 시작');
 $('#fromFirst').hidden=at===0;
 $('#readingMovies').textContent=n===3?'관련 실험 영상':'교재 QR 영상';
 $('#supplementNote').hidden=n!==3;
 $('#selfVideos').innerHTML=videoList().map(([p,title,href])=>`<a href="${esc(href)}" ${href.startsWith('#')?'data-route':'target="_blank" rel="noopener noreferrer"'}><small>${esc(p)}</small><span>${esc(title)}</span><b aria-hidden="true">${href.startsWith('#')?'→':'↗'}</b></a>`).join('');
 $('#teacherTitle').textContent=n+'강 '+unit.title;
 $('#myClass').setAttribute('aria-label',n+'강 '+unit.title+' · 안쌤 나의 강의실 열기 (새 창)');
 $('#problemLink').textContent='교재 문제 '+LESSONS.length+'문항';
}
$('#selfUnit').innerHTML=$('#classUnit').innerHTML;
$('#selfUnit').onchange=e=>changeClass(Number(e.target.value));
$('#fromFirst').onclick=()=>showCourse(0);
$('#problemLink').onclick=()=>switchTo(homeIndex,'solo',true);
$('#homeLog').onclick=()=>$('#tally').click();
function renderHome(){
 const learning=home.dataset.page==='study';
 document.title='안쌤의 줄기과학 4-1 Advisor · '+(learning?unitNo+'강 '+unit.title:'개념부터 오답 진단까지');
 homeIndex=Number.isInteger(db.last)&&LESSONS[db.last]?db.last:0;
 if(learning)renderStart();
}
$('#brand').title='메인으로 돌아가기';$('#brand').setAttribute('role','link');$('#brand').tabIndex=0;$('#brand').setAttribute('aria-label','줄기과학 Advisor 홈');
$('#brand').onclick=()=>showHome('#home',true);$('#brand').onkeydown=e=>{if(e.key==='Enter')$('#brand').click()};
home.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(a){
  if(a.hasAttribute('data-test-link')||a.hasAttribute('data-route')||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey)return;
  e.preventDefault();const part=a.hash.replace(/^#\d+\//,'#');
  if(part==='#bank')openBank(true);else showHome(part,true);
  return
 }
 if(e.target.closest('[data-film]'))openMedia(true)
});

function bigPage(on){
 $('.bookLook').classList.toggle('magnify',on);
 $('#enlarge').textContent=on?'축소':'확대';$('#enlarge').setAttribute('aria-pressed',on);$('.bookLook').scrollTo(0,0)
}
$('#enlarge').onclick=()=>bigPage(!$('.bookLook').classList.contains('magnify'));
function preview(i){
 bigPage(false);
 $$('.bookLook img').forEach((el,n)=>el.hidden=i!==n);$$('.pagin button:not(#enlarge)').forEach((el,n)=>el.setAttribute('aria-pressed',i===n))
}
function openMedia(isFilm){
 film.hidden=!isFilm;$('.bookLook').hidden=$('.pagin').hidden=isFilm;
 if(!isFilm)preview(0);
 media.showModal();startLight();
 if(isFilm){if(!film.src)film.src=film.dataset.src;film.currentTime=0;film.play().catch(()=>{})}
}
$('#dismiss').onclick=()=>media.close();media.addEventListener('click',e=>{if(e.target===media)media.close()});
media.onclose=()=>{film.pause();startLight()};
$('#hPreview').onclick=()=>openMedia(false);$$('.pagin button:not(#enlarge)').forEach((el,i)=>el.onclick=()=>preview(i));
function exitHome(){
 if(home.hidden){$('#mast').hidden=$('#classroom').hidden=false;return;}
 if(media.open)media.close();film.pause();cancelAnimationFrame(anim);
 home.hidden=true;$('#mast').hidden=$('#classroom').hidden=false;
}
function leaveBank(){
 $('#bank').hidden=true;$('#toSolo').hidden=true;$('#showQR').hidden=!hasQR();document.body.classList.remove('inBank')
}
function openBank(push=false){
 leaveCourse();
 if(push&&location.hash!==unitPath('bank'))history.pushState(null,'',unitPath('bank'));
 exitHome();stop();deact?.();deact=null;$('#video').replaceChildren();$('#practice').replaceChildren();
 mode='bank';document.body.classList.remove('labMode','doing','inPractice');document.body.classList.add('inBank');
 $('#classroom').hidden=$('#showQR').hidden=true;$('#mast').hidden=$('#bank').hidden=$('#toSolo').hidden=false;
 mountBank();window.scrollTo(0,0);
}
$('#toSolo').onclick=()=>showHome('#start',true);
function showHome(tag,change=false){
 leaveCourse();
 leaveBank();
 const enter=home.hidden;
 if(change)history.pushState(null,'',unitPath(tag));
 if(enter){
 stop();deact?.();deact=null;$('#video').replaceChildren();$('#practice').replaceChildren();
 document.body.classList.remove('labMode','doing','inPractice');$('#mast').hidden=$('#classroom').hidden=true;
 home.hidden=false;startLight()
 }
 const learning=tag==='#start';
 home.dataset.page=learning?'study':'front';
 $('#start').hidden=!learning;$('#frontPage').hidden=learning;
 renderHome();
 if(learning){
   cancelAnimationFrame(anim);
   window.scrollTo(0,0);$('#studyHeading').focus({preventScroll:true})
 }else{
   startLight();
   const tab=guideTabs.find(item=>'#'+item.id===tag);
   if(tab||tag==='#modeInfo')selectGuide(tab||guideTabs[0]);
   const el=tab?$('#modeInfo'):['#bookInfo','#introVideo','#modeInfo'].includes(tag)?$(tag):home;
   if(el===home)window.scrollTo(0,0);else el.scrollIntoView({block:'start',behavior:enter||soft.matches?'instant':'smooth'});
   if(tag==='#advisor')openAsk();
 }
}
let restoreRoute=false;
function visit(){
 if (askBox.open) askBox.close();
 const path=location.hash.slice(1).split('/');
 if(path[0]==='test'){
  if($('#zoom').open)$('#zoom').close();
  deact?.();deact=null;stop();leaveCourse();leaveBank();exitHome();
  $('#video').replaceChildren();$('#practice').replaceChildren();
  $('#classroom').hidden=$('#mast').hidden=true;
  document.body.classList.remove('labMode','doing','inPractice');
  mode='test';window.UnitExam.open(path);return
 }
 window.UnitExam.close();
 const prefixed=numbers.includes(Number(path[0])),num=prefixed?Number(path.shift()):1;
 const [id,m]=path;
 setUnit(num);
 const i=LESSONS.findIndex(l=>l.id===id);
 restoreRoute=true;
 if($('#zoom').open)$('#zoom').close();
 if(id==='try'){setUnit(2);switchTo(0,'explore')}
 else if(unit.course&&id==='concept')showCourse(Math.max(0,unit.course.findIndex(c=>c.id===m)),false);
 else if(id==='bank')openBank();else if(i>=0)switchTo(i,['solo','lab','practice','video','explore','clip'].includes(m)?m:'solo');
 else showHome('#'+(id||(prefixed?'start':'home')));
 restoreRoute=false
}
// Textbook question helper. A selected question is linked only to its own topic and activities.
const askBox=$('#askBox'), askUnit=$('#askUnit'), askList=$('#askList'), askInput=$('#askSearch'), askPanel=$('#askPanel');
askUnit.innerHTML=$('#classUnit').innerHTML;
const askGroups={C:'개념 확인',P:'실력 향상',F:'융합 사고력'};
function askSelect(id){
 const n=+askUnit.value,v=VOLUMES[n],l=v.lessons.find(l=>l.id===id),t=v.course.find(t=>t.ids.includes(id));
 askList.querySelectorAll('button').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.aid===id));
 const actions=[['concept/'+t.id,'어떤 개념이 필요할까요?',t.short],[id+'/lab','어떻게 풀면 될까요?','손글씨 풀이와 3D'],[id+'/explore','직접 확인할 수 있을까요?','3D 실험'],[id+'/practice','비슷한 문제가 더 있나요?','유사문제 '+v.bank[id].length+'개']];
 askPanel.innerHTML=`<span>${l.page}쪽　·　${askGroups[id[0]]} ${+id.slice(1)}번</span><h3>${esc(l.title)}</h3>
 <div class="jAImg"><img src="${esc(v.data.img[id])}" alt="${esc(l.title)} 교재 문제"></div>
 <div class="jQA">${actions.map(([path,title,desc])=>`<a href="${unitPath(path,n)}"><b>${esc(title)}</b><small>${esc(desc)}</small><span>→</span></a>`).join('')}</div>`;
}
function askShow(initial){
 const v=VOLUMES[+askUnit.value],term=askInput.value.trim().replace(/\s/g,'').toLowerCase();
 const items=v.lessons.filter(l=>!term||((/^\d+$/.test(term))?[l.page,+l.id.slice(1)].includes(+term):[l.id,l.title,askGroups[l.id[0]]+Number(l.id.slice(1))+'번',l.page+'쪽',v.course.find(t=>t.ids.includes(l.id)).short].some(t=>String(t).replace(/\s/g,'').toLowerCase().includes(term))));
 if(!items.length){askList.innerHTML='<p>이 강에는 일치하는 문제가 없습니다. 다른 낱말이나 번호를 입력하세요.</p>';askPanel.replaceChildren();return}
 askList.innerHTML=Object.keys(askGroups).map(k=>{const group=items.filter(l=>l.id[0]===k);return group.length?`<div><strong>${askGroups[k]}</strong><div>${group.map(l=>`<button type="button" data-aid="${l.id}" aria-label="${askGroups[k]} ${+l.id.slice(1)}번" title="${esc(l.title)}">${+l.id.slice(1)}</button>`).join('')}</div></div>`:''}).join('');
 askSelect(items.find(l=>l.id===initial)?.id||items[0].id);
}
function openAsk(n=unitNo,id=LESSONS[homeIndex]?.id){
 askUnit.value=n;askInput.value='';askShow(id);
 askBox.showModal();askBox.scrollTop=0
}
askUnit.onchange=()=>{askInput.value='';askShow()};
askInput.oninput=()=>askShow();
askList.onclick=e=>{const btn=e.target.closest('[data-aid]');if(btn)askSelect(btn.dataset.aid)};
askPanel.onclick=e=>{e.stopPropagation();if(e.target.closest('a'))askBox.close()};
$('#askClose').onclick=()=>askBox.close();
askBox.onclick=e=>{if(e.target===askBox)askBox.close()};
$$('[data-ask]').forEach(e=>e.onclick=()=>openAsk());
$('#tryQuestion').onclick=()=>openAsk(6,'C03');
// Previewing a mode never changes the selected lesson or opens a study session.
const guideTabs=$$('#modeInfo [role=tab]');
function selectGuide(current,interactive=false){
 for(const tab of guideTabs){
  const active=tab===current;
  tab.setAttribute('aria-selected',String(active));
  tab.tabIndex=active?0:-1;
  document.getElementById(tab.getAttribute('aria-controls')).hidden=!active;
 }
 if(interactive){
  current.focus({preventScroll:true});
  history.replaceState(history.state,'',unitPath(current.id));
 }
}
guideTabs.forEach((tab,index)=>{
 tab.onclick=()=>selectGuide(tab,true);
 tab.onkeydown=e=>{
  const n=guideTabs.length;
  const next={ArrowRight:(index+1)%n,ArrowLeft:(index+n-1)%n,Home:0,End:n-1}[e.key];
  if(next===undefined)return;
  e.preventDefault();selectGuide(guideTabs[next],true);
 };
});
// Keep the current position and the user's mute preference while reading a word.
window.JulgiHoldLesson=()=>{
 const here=location.href,guide=pauseGuide,button=$('#cPlay');
 const teaching=guide&&button.title==='일시 정지',drawing=playing;
 const spoken=speechID,wasSpeaking=spoken&&!audio.paused;
 if(guide)guide();
 if(drawing){stop();controls()}else if(wasSpeaking)audio.pause();
 return {muted,resume(){
  if(document.hidden||location.href!==here)return;
  if(teaching&&pauseGuide===guide&&button.title==='이어서 듣기')button.click();
  else if(drawing&&!playing)play();
  else if(wasSpeaking&&spoken===speechID)audio.play().catch(hush);
 }};
};
window.addEventListener('popstate',visit);visit();
document.fonts.ready.then(()=>{if(mode==='lab'&&lab){lab.load(lesson.scene);render(pos)}})
})();
