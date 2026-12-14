'use strict';
(() => {
document.documentElement.classList.add('interactive');
const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)');
const meter = document.querySelector('.reading');
function readProgress() {
  const total = document.documentElement.scrollHeight - window.innerHeight;
  if (total > 0) meter.style.setProperty('--read', Math.max(0, Math.min(1, scrollY / total)));
}
addEventListener('scroll',readProgress,{passive:true});
addEventListener('resize', readProgress);
readProgress();
const sessions=new WeakMap();
function setUpReplay(node) {
  const controls=node.querySelector('.replay-ctrl');
  const button=node.querySelector('[data-motion]');
  const choices=[...node.querySelectorAll('[data-step]')];
  const steps=[...node.querySelectorAll('[data-at]')];
  const captions=[...node.querySelectorAll('[data-for]')];
  const last=choices.length-1;
  let current=last, timer=null, inView=false, hasRun=false;
  function halt(){
    clearTimeout(timer);
    timer=null;
    button.textContent=current===last?'Replay':'Play';
  }
  function show(i){
    current=Math.max(0,Math.min(i,last));
    choices.forEach((x,j)=>x.setAttribute('aria-pressed',String(j===current)));
    steps.forEach(x=>{
      x.classList.toggle('not-yet',Number(x.dataset.at)>current);
      x.classList.toggle('just-read',Number(x.dataset.at)===current);
    });
    captions.forEach(x=>x.hidden=Number(x.dataset.for)!==current);
    node.querySelector('[data-next]').disabled=current===last;
  }
  function play(rewind,automatic=false){
    halt();
    hasRun=true;
    if(rewind||current===last)show(0);
    button.textContent='Pause';
    function tick(){
      if(document.hidden||node.hidden){halt();return}
      show(current+1);
      if(current<last){timer=setTimeout(tick,4800);return}
      if(automatic&&node.dataset.case==='0'&&!prefersReduced.matches){
        timer=setTimeout(()=>{
          halt();
          if(inView&&!node.hidden&&!prefersReduced.matches&&!document.hidden&&!node.closest('figure').matches(':focus-within')){
            node.dispatchEvent(new Event('secondcase'));
          }
        },5700);
      }else halt();
    }
    timer=setTimeout(tick,3900);
  }
  function go(i){hasRun=true;show(i);halt();}
  function start(){
    if(!hasRun&&!prefersReduced.matches&&!document.hidden&&inView&&!node.hidden)play(true,true);
  }
  button.addEventListener('click',()=>timer?halt():play(false));
  choices.forEach((x,i)=>x.addEventListener('click',()=>go(i)));
  node.querySelector('[data-next]').addEventListener('click',()=>go(current+1));
  controls.hidden=false;
  show(last);
  if('IntersectionObserver' in window){
   new IntersectionObserver(items=>{
    for(const it of items){
      inView=it.intersectionRatio>=.48;
      if(!inView)halt();else start();
    }
   },{threshold:[0,.48]}).observe(node);
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)halt();else start()});
  prefersReduced.addEventListener('change',()=>{if(prefersReduced.matches)go(last)});
  sessions.set(node,{halt,go,play,last});
}
for(const replay of document.querySelectorAll('[data-replay]'))setUpReplay(replay);
for(const group of document.querySelectorAll('[data-switch]')){
 const parent=group.closest('figure');
 const toggles=[...group.querySelectorAll('[data-show]')];
 const cases=[...parent.querySelectorAll('[data-case]')];
 function choose(i,manual=false){
   cases.forEach((node,j)=>{
     const s=sessions.get(node);
     s.halt();node.hidden=i!==j;
     toggles[j].setAttribute('aria-pressed',String(j===i));
     if(i===j&&manual){
       if(prefersReduced.matches)s.go(s.last);else s.play(true);
     }
   });
 }
 toggles.forEach((b,i)=>b.addEventListener('click',()=>choose(i,true)));
 cases[0].addEventListener('secondcase',()=>choose(1,true));
 group.hidden=false;
 choose(0);
}
for (const pre of document.querySelectorAll('pre > code')) {
 const container=document.createElement('div');
 container.className='cmdbar';
 container.innerHTML='<span>Shell</span><button type="button">Copy</button>';
 const b=container.querySelector('button');
 b.addEventListener('click',async()=>{
   try{
     await navigator.clipboard.writeText(pre.textContent);
     b.textContent='Copied';
   }catch{
     const range=document.createRange();range.selectNodeContents(pre);
     const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
     b.textContent='Text selected';
   }
   setTimeout(()=>b.textContent='Copy',2300);
 });
 pre.parentNode.before(container);
}
const chapters=[...document.querySelectorAll('.contents a[href^="#"]')].map(link=>({link,node:document.getElementById(link.hash.slice(1))})).filter(x=>x.node);
if(chapters.length){
 function identify(){
   const current=chapters.filter(x=>x.node.getBoundingClientRect().top<180).pop();
   for(const c of chapters){
     c.link.classList.toggle('on',current===c);
     if(c===current) c.link.setAttribute('aria-current','location');else c.link.removeAttribute('aria-current');
   }
 }
 identify();addEventListener('scroll',identify,{passive:true});
}
})();

(() => {
 const demo=document.querySelector('.short-rows');
 if(!demo) return;
 const edit=demo.querySelector('.edit-third');
 const boards=demo.querySelectorAll('.board');
 const base=[...boards].map(x=>[x.innerHTML,x.ariaLabel,x.nextElementSibling.textContent]);
 const comment=demo.querySelector('.comment');
 const defaultText=comment.textContent;
 edit.hidden=false;
 edit.addEventListener('click',()=>{
  const flipped=edit.getAttribute('aria-pressed')==='false';
  edit.setAttribute('aria-pressed',String(flipped));
  for(let i=0;i<2;i++){
   const b=boards[i];
   b.innerHTML=base[flipped?0:i][0];
   b.ariaLabel=flipped?'Row three shows two pluses. Both readers have proved yes.':base[i][1];
   b.nextElementSibling.textContent=flipped?'Proved yes':base[i][2];
   if(flipped)b.querySelector('.third').textContent='+';
  }
  comment.textContent=flipped?'The third sign is now a plus. Both readers check the sign beside it. Two pluses in one row prove the answer is yes.':defaultText;
 });
 const get=id=>document.getElementById(id);
 function hook(id,callback){
   const field=get(id);
   field.disabled=false;
   function update(){callback(Number(field.value));}
   field.addEventListener('input',update);
   update();
 }
 hook('conf',p=>{
  get('prob').textContent=p+'%';
  get('rightScore').textContent=((1-p/100)**2).toFixed(4);
  get('wrongScore').textContent=((p/100)**2).toFixed(4);
 });
 hook('extra',n=>{
  get('added').textContent=String(n);
  get('reads').textContent=(2700+n).toLocaleString('en-US');
  get('proofs').textContent=(1375+n).toLocaleString('en-US');
 });
})();
