(() => {
 'use strict';
 const targets=[
  '#cTitle','#cSentence','#cNotes','#caption','#result','#topic','#noteline',
  '#solo .selfhero h2','#inputArea p','#solo .feed','#recap .kIntro+h2',
  '#recap .kDiary button>span','.kDef','.kCheck h3','.kPick button','#kHint','.kMore p',
  '.pr-question','.pr-option>span:last-of-type','.pr-feedback p',
  '#bank article .bkPrompt>span','#bank article .bkBody fieldset label span','#bank .bkExplain p',
  '.utQ h3','.utQ .utOptions button','.utReview h3','.utWhy','.utTable td','.utTable th'
 ].join(',');
 const forms=new Map(),norm=s=>s.replace(/\s/g,'').toUpperCase();
 function add(phrase,word){
  const k=norm(phrase);
  forms.set(k,{word,pattern:phrase.split(' ').join('[ \\t]*')});
 }
 for(const {word} of JulgiWords)add(word,word);
 for(const [word,aliases] of Object.entries({
  '자석의 극':'극','지진 규모':'규모','발광 다이오드':'LED',
  '얼기':'얼면 얼게 얼지 얼어 얼릴 얼린 얼리는 얼리면 얼리기 얼려 어는지 얼고 얼었 어는',
  '녹기':'녹는 녹아 녹으면 녹지 녹을 녹은 녹았 녹고',
  '끓음':'끓는 끓을 끓고 끓일 끓이면 끓어 끓기 끓이'
 }))if(aliases)for(const f of aliases.split(' '))add(f,word);
 add('바위 그림','암각화');
 const re=new RegExp([...forms].sort(([a],[b])=>b.length-a.length).map(([,x])=>x.pattern).join('|'),'gi');
 const exclude='a,svg,textarea,input,select,[contenteditable],.jTerm,#wordPopup,script,style';
 function matches(text){
  const section=location.hash.match(/^#test\/([1-4])/);
  const unit=section?2*Number(section[1]):Number((location.hash.match(/^#([2-8])\//)||[])[1]||1),found=[];
  for(const m of text.matchAll(re)){
   const k=norm(m[0]),start=m.index,end=start+m[0].length,before=text.slice(0,start),after=text.slice(end);
   let word=forms.get(k).word;
   if(k==='바위그림'&&(/다른 이름|이름을 쓰|무엇이라고/.test(text)||unit!==5&&unit!==6))continue;
   if(k==='김'){
    if(/[가-힣]$/.test(before)||/^(치|밥|장|새|자반|치찌개)/.test(after))continue;
    if(unit>=7||/해조류|미역|파래/.test(text))word='해조류';
    else if(![3,4].includes(unit)&&!/끓|수증기|냄비/.test(text))continue;
   }
   if(k==='철'&&(/(용수|겨울|여름|가을|봄|지하|환절|제|고속|계절)$/.test(before)||/^(새|도(?!\s*녹)|저|학|쭉|수|길)/.test(after)))continue;
   if(k==='극'&&(unit>2||/[가-힣]$/.test(before)||/^(장|한|단|성|복)/.test(after)))continue;
   if((k==='진도'||k==='규모')&&unit!==6&&!/지진/.test(text))continue;
   if(k==='진도'&&before.endsWith('지'))continue;
   if(k==='거리'&&/(먹|먹을|볼|일|놀|이야깃|사|길|비틀|국|보글|반짝|출렁|흔들|꿈틀|부글|울렁|일렁)$/.test(before))continue;
   if(k==='서리'&&before.endsWith('모'))continue;
   if(k==='분해'&&before.endsWith('구'))continue;
   if(k==='운반'&&/짐|우주선|달에서/.test(text)&&!/모래|자갈|흙/.test(text))continue;
   if(word==='녹기'&&/(?:물|물속)에\s*$/.test(before))continue;
   if(k==='구리'&&/(개|너|옆|딱따|돌팔매)$/.test(before))continue;
   if(k==='공기'&&/항$/.test(before))continue;
   if(k==='어는'&&/[가-힣]$/.test(before))continue;
   if(word==='녹기'&&/소금|설탕|녹슬/.test(text)&&!/얼음/.test(text))continue;
   if(k==='현상'&&/발$/.test(before))continue;
   if(k==='생물'&&before.endsWith('학'))continue;
   if(k==='관찰'&&/^자/.test(after))continue;
   found.push({start,end,word});
  }
  return found;
 }
 function make(word){
  const span=document.createElement('span');
  span.className='jTerm';span.dataset.jWord=word;span.tabIndex=0;
  span.setAttribute('role','button');span.setAttribute('aria-haspopup','dialog');
  span.setAttribute('aria-label',word+' 뜻 보기');
  return span;
 }
 function decorate(node){
  if(!node.isConnected||node.closest(exclude))return;
  if(node.id==='cNotes'){
   const letters=Array.from(node.querySelectorAll('span:not(.jTerm) > .letter'));
   for(const {start,end,word} of matches(letters.map(c=>c.textContent).join('')).reverse()){
    const wrapper=make(word);letters[start].before(wrapper);wrapper.append(...letters.slice(start,end));
   }
   return;
  }
  const walk=document.createTreeWalker(node,NodeFilter.SHOW_TEXT),texts=[];
  while(walk.nextNode()){
   const text=walk.currentNode;
   if(!text.parentElement.closest(exclude)&&text.data.trim())texts.push(text);
  }
  for(const text of texts){
   const found=matches(text.data);if(!found.length)continue;
   const out=document.createDocumentFragment();let pos=0;
   for(const {start,end,word} of found){
    const span=make(word);span.textContent=text.data.slice(start,end);
    out.append(text.data.slice(pos,start),span);pos=end;
   }
   out.append(text.data.slice(pos));text.replaceWith(out);
  }
 }
 function lookup(e){
  const item=e.target.closest?.('.jTerm');
  if(!item||!window.JulgiPopup||e.type==='keydown'&&!['Enter',' '].includes(e.key))return;
  e.preventDefault();e.stopImmediatePropagation();
  window.JulgiPopup.open(item.dataset.jWord,item);
 }
 document.addEventListener('click',lookup,true);
 document.addEventListener('keydown',lookup,true);
 const observer=new MutationObserver(changes=>{
  const roots=new Set();
  for(const r of changes){
   if(!r.addedNodes.length||r.target.closest?.('#wordPopup,.jTerm,svg,.julgiSpots'))continue;
   const near=r.target.closest?.(targets);
   if(near)roots.add(near);
   else for(const n of r.addedNodes)if(n.nodeType===1&&!(n instanceof SVGElement)){
    if(n.matches(targets))roots.add(n);
    else if(n.childElementCount)n.querySelectorAll(targets).forEach(node=>roots.add(node));
   }
  }
  if(!roots.size)return;
  observer.disconnect();
  try{roots.forEach(decorate)}finally{watch()}
 });
 function watch(){observer.observe(document.body,{subtree:true,childList:true})}
 document.querySelectorAll(targets).forEach(decorate);watch();
})();