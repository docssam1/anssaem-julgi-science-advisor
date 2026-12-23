(() => {
 'use strict';
 const $=id=>document.getElementById(id), mobile=matchMedia('(max-width: 760px)');
 const names=['','자석과 물체','자석 사이의 힘','물과 얼음의 상태 변화','물과 수증기의 상태 변화','흐르는 물의 작용','화산과 지진','균류와 원생생물','세균, 생물과 우리 생활'];
 const initials='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
 const norm=s=>s.toLowerCase().replace(/\s+/g,'').normalize('NFC');
 const cho=s=>norm(s).replace(/[가-힣]/g,c=>initials[Math.floor((c.charCodeAt(0)-44032)/588)]);
 const data=window.JulgiWords, groups=[...document.querySelectorAll('.units button')];
 const inGroup=(w,g)=>!g||w.lessons.some(l=>Math.ceil(l[0]/2)===g);
 const context=new URLSearchParams(location.search);
 const valid=x=>/^[1-8]$/.test(x)?Number(x):0;
 const topic=context.get('topic');
 const lesson=valid(context.get('lesson')), origin=lesson||valid(context.get('from'))||1;
 const route=(n,dest)=>'./#'+(n===1?'':n+'/')+dest;
 const getHash=()=>{try{return decodeURIComponent(location.hash.slice(1))}catch{return ''}};
 const byWord=new Map(data.map(w=>[w.word,w]));
 const list=$('terms'), dialog=$('viewer'), query=$('query');
 let group=0,filtered=[],current,openList=false;
 for(const btn of groups){
  $('group').add(new Option(btn.dataset.group==='0'?'전체 단원':btn.textContent,btn.dataset.group));
  btn.onclick=()=>chooseGroup(+btn.dataset.group);
 }
 document.querySelector('.brand').href=route(origin,'home');
 $('back').href=route(origin,lesson?'start':'home');
 if(lesson)$('back').textContent='← 스스로 공부하기';
 function mobileList(on){
  openList=on;if(on)player.quiet();
  document.querySelector('.spread').classList.toggle('opened',on);
  $('browse').setAttribute('aria-expanded',String(on));
  $('browse').firstChild.textContent=on?'목록 닫기 ':'낱말 목록 ';
 }
 function rank(w,q){
  if(!q)return 0;
  const name=norm(w.word),start=cho(w.word);
  if(q===name)return 0;
  if(name.startsWith(q)||start.startsWith(q))return 1;
  if(name.includes(q)||start.includes(q))return 2;
  if(norm(w.alias).includes(q))return 3;
  return norm(w.meaning).includes(q)?4:5;
 }
 function filter(){
  const q=norm(query.value),alpha=$('sort').value==='abc';
  const ranked=data.filter(w=>inGroup(w,group)).map(w=>[w,rank(w,q)]).filter(r=>r[1]<5);
  // Shared words belong at the appropriate textbook page in each unit.
  const page=w=>group===4&&w.pages.length>1?w.pages.at(-1):w.pages[0];
  ranked.sort(([a,i],[b,j])=>i-j||(alpha?a.word.localeCompare(b.word,'ko'):page(a)-page(b)));
  filtered=ranked.map(r=>r[0]);
  $('count').textContent=(q?'검색 결과 ':'낱말 ')+filtered.length+'개';
  $('group').value=String(group);
  groups.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.group===group)));
  $('nothing').hidden=!!filtered.length;
  $('detail').hidden=!filtered.length;
  list.replaceChildren();
  const f=document.createDocumentFragment();
  for(const [pos,w] of filtered.entries()){
   const a=document.createElement('a'),img=document.createElement('img');
   a.href='#'+encodeURIComponent(w.word);a.tabIndex=-1;
   img.alt='';img.loading=pos<10&&!mobile.matches?'eager':'lazy';img.decoding='async';img.src=w.src;
   a.append(img,w.word);f.append(a);
  }
  list.append(f);list.scrollTop=0;
 }
 function snapshot(){
  return {group,q:query.value,sort:$('sort').value,word:current?.word};
 }
 function remember(push=false){
  const hash=current?'#'+encodeURIComponent(current.word):'';
  history[push?'pushState':'replaceState'](snapshot(),'',location.pathname+location.search+hash);
 }
 const player=window.JulgiPlayer($('jwDictionary'));
 function draw(w,speak=false){
  player.show(w,speak);
  current=w;
  if(!w){document.title='과학 사전 · 안쌤의 줄기과학 4-1';return}
  const i=filtered.indexOf(w),row=list.children[i];
  const previous=list.querySelector('[aria-current]');
  if(previous){previous.removeAttribute('aria-current');previous.tabIndex=-1}
  if(row){
   row.setAttribute('aria-current','true');row.tabIndex=0;
   const r=row.getBoundingClientRect(),bounds=list.getBoundingClientRect();
   if(r.top<bounds.top||r.bottom>bounds.bottom)list.scrollTop+=r.top-bounds.top-(bounds.height-r.height)/2;
  }
  const visible=w.lessons.filter(([n])=>!group||Math.ceil(n/2)===group);
  const first=visible.find(([n,k])=>n===lesson&&k===topic)||visible.find(([n])=>n===lesson)||visible[0];
  const u=first[0];
  $('chapter').textContent=u+'강  '+names[u]+'　·　'+w.pages.join(' · ')+'쪽';
  $('word').textContent=w.word;
  document.title=w.word+' · 과학 사전 · 안쌤의 줄기과학 4-1';
  $('meaning').textContent=w.meaning;
  const kind=w.src.endsWith('.svg')?'그림':w.src.endsWith('.jpg')?'사진':'모형';
  $('kind').textContent=kind+'으로 살펴보기';
  $('picture').src=w.src;$('picture').alt=w.word+' '+kind;
  $('enlarge').setAttribute('aria-label',w.word+' '+kind+' 크게 보기');
  $('observe').textContent=w.example;
  $('prev').disabled=i<=0;$('next').disabled=i===filtered.length-1;
  $('related').replaceChildren();
  for(const text of w.related){
   const a=document.createElement('a');a.href='#'+encodeURIComponent(text);a.textContent=text;$('related').append(a);
  }
  $('lessons').replaceChildren();
  for(const [n,id,title] of [first,...w.lessons.filter(l=>l!==first)]){
   const a=document.createElement('a'),label=document.createElement('span'),topic=document.createElement('b');
   label.textContent='▶  개념 수업';topic.textContent=n+'강  '+title;
   a.href=route(n,'concept/'+id);
   a.append(label,topic);$('lessons').append(a);
  }
 }
 function select(w,push=true){
  if(!w)return;
  if(!filtered.includes(w)){
   query.value='';
   if(!inGroup(w,group))group=0;
   filter();
  }
  mobileList(false);
  const changed=w!==current;
  draw(w,true);remember(changed&&push);
  $('word').focus({preventScroll:true});
  if(mobile.matches)window.scrollTo(0,0);
 }
 function restore(state){
  const direct=byWord.get(getHash());
  const target=direct||byWord.get(window.JulgiChapters[lesson+'/'+topic])||data.find(w=>w.lesson===lesson);
  group=state?.group??(lesson&&target&&inGroup(target,Math.ceil(lesson/2))?Math.ceil(lesson/2):0);
  query.value=state?.q||'';$('sort').value=state?.sort||'book';
  filter();
  const selected=byWord.get(state?.word)||target;
  draw(filtered.includes(selected)?selected:filtered[0],!!direct);
  mobileList(!filtered.length&&mobile.matches);
 }
 function chooseGroup(g){
  group=g;query.value='';filter();draw(filtered[0]);mobileList(false);remember();
 }
 function search(){
  player.quiet();
  if(query.value)group=0;
  filter();draw(filtered[0]);mobileList(mobile.matches&&!!query.value);remember();
 }
 for(const el of [list,$('related')])el.onclick=e=>{
  const a=e.target.closest('a');if(!a||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
  e.preventDefault();select(byWord.get(a.textContent));
 };
 $('prev').onclick=()=>select(filtered[filtered.indexOf(current)-1]);
 $('next').onclick=()=>select(filtered[filtered.indexOf(current)+1]);
 $('browse').onclick=()=>{mobileList(!openList);if(openList&&current)draw(current)};
 $('reset').onclick=()=>{chooseGroup(0);query.focus()};
 $('group').onchange=e=>chooseGroup(+e.target.value);
 $('sort').onchange=()=>{filter();draw(current);remember()};
 query.oninput=search;
 query.form.onsubmit=e=>{e.preventDefault();if(filtered.length)select(filtered[0],false)};
 query.onkeydown=e=>{
  if(e.isComposing)return;
  if(e.key==='ArrowDown'&&filtered.length){e.preventDefault();mobileList(mobile.matches);list.firstChild.focus()}
  if(e.key==='Escape'&&!query.value)mobileList(false);
 };
 list.onkeydown=e=>{
  if(e.key==='Escape'){mobileList(false);query.focus();return}
  const to={ArrowDown:e.target.nextElementSibling,ArrowUp:e.target.previousElementSibling,Home:list.firstChild,End:list.lastChild}[e.key];
  if(to){e.preventDefault();to.focus()}
 };
 $('enlarge').onclick=()=>{
  const img=dialog.querySelector('img');
  img.src=current.src;img.alt=$('picture').alt;
  $('viewerTitle').textContent=current.word;dialog.querySelector('p').textContent=current.example;
  dialog.showModal();
 };
 dialog.querySelector('button').onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 window.addEventListener('popstate',e=>{dialog.close();restore(e.state)});
 restore(history.state);
 history.replaceState(snapshot(),'',location.href);
})();