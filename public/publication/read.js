(()=>{
 const frames=Array.from(document.querySelectorAll('iframe[srcdoc]'));
 const size=frame=>{
  try{
   const body=frame.contentDocument?.body;if(!body)return;
   const h=Math.ceil(body.getBoundingClientRect().height)+2;
   if(h>130&&Math.abs(frame.getBoundingClientRect().height-h)>1)frame.style.height=h+'px';
  }catch{}
 };
 for(const frame of frames){
  let obs;
  function start(){const doc=frame.contentDocument;if(!doc?.body)return;
   obs?.disconnect();obs=new ResizeObserver(()=>size(frame));obs.observe(doc.body);
   size(frame);doc.fonts.ready.then(()=>size(frame));
  }
  frame.addEventListener('load',start);
  start()
 }
 addEventListener('resize',()=>frames.forEach(size));
 const links=Array.from(document.querySelectorAll('.rail a'));
 const sections=links.map(a=>document.querySelector(a.hash));
 // The compact article has much shorter sections. Match its sticky heading
 // offset and keep the final contents target selected at the scroll limit.
 const skim=document.querySelector('#skim-switch input');
 function atEnd(){
  // Focusing the sticky switch can scroll the page up by a few pixels.
  return scrollY+innerHeight>=document.documentElement.scrollHeight-40;
 }
 function selected(){
  if(atEnd()){
   const target=document.getElementById(location.hash.slice(1));
   const index=sections.findIndex(s=>target&&s.contains(target));
   if(index>=0&&target.getBoundingClientRect().bottom>0&&target.getBoundingClientRect().top<innerHeight)
    return index;
   return sections.length-1;
  }
  const limit=skim?.checked?95:innerHeight*.29;
  return Math.max(0,sections.findLastIndex(s=>s.getBoundingClientRect().top<=limit));
 }
 let running=false;
 function active(){
  running=false;
  const n=selected();
  links.forEach((a,i)=>{if(i===n)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
 }
 function queue(){if(!running){running=true;requestAnimationFrame(()=>requestAnimationFrame(active))}}
 active();
 for(const name of ['scroll','resize','load','hashchange'])addEventListener(name,queue,{passive:true});
 if(skim){
  let lastSection=null;
  function rememberEnd(){
   lastSection=skim.checked&&atEnd()?sections[selected()]:null;
  }
  skim.parentElement.addEventListener('pointerdown',rememberEnd);
  skim.addEventListener('keydown',rememberEnd);
  skim.addEventListener('change',()=>{
   if(lastSection&&!skim.checked)lastSection.scrollIntoView({block:'start',behavior:'instant'});
   lastSection=null;
   queue();
  });
 }
 // Let the table reserve space for unbroken provider names on narrow phones.
 for(const th of document.querySelectorAll('#report #platforms>.scroll tbody th'))
  th.style.overflowWrap='normal';
 function reveal(){
  const el=document.getElementById(location.hash.slice(1));if(!el||el.tagName!=='DETAILS')return;
  el.open=true;el.scrollIntoView();
 }
 document.querySelectorAll('.compact a').forEach(a=>a.addEventListener('click',()=>{a.closest('details').open=false}));
 addEventListener('hashchange',reveal);addEventListener('load',()=>requestAnimationFrame(()=>requestAnimationFrame(reveal)));
 let opening=[];
 addEventListener('beforeprint',()=>{opening=Array.from(document.querySelectorAll('.detail:not([open])'));opening.forEach(el=>el.open=true);frames.forEach(size)});
 addEventListener('afterprint',()=>{opening.forEach(el=>el.open=false);frames.forEach(size)});
})();
