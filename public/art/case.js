'use strict';
const byId=k=>document.getElementById(k);
const test=byId('test'),copy=byId('explanation'),original=copy.textContent;
test.addEventListener('click',()=>{
 const active=test.getAttribute('aria-pressed')!=='true';
 test.setAttribute('aria-pressed',String(active));
 byId('amount').style.width=(active?test.dataset.c:test.dataset.a)+'%';
 byId('baseLabel').textContent=active?'Base · hypothetical ceiling':'Base model';
 byId('baseValue').textContent=(active?test.dataset.cap:test.dataset.base)+'%';
 copy.textContent=active?'Hypothetical ceiling of '+test.dataset.cap+'%. '+copy.dataset.after:original;
});
const nav=Array.from(document.querySelectorAll('aside nav a:not(.back)'));
const sections=nav.map(a=>byId(a.hash.slice(1)));
function locate(){
 const index=Math.max(0,sections.findLastIndex(s=>s.getBoundingClientRect().top<=innerHeight*.33));
 nav.forEach((a,i)=>{if(index===i)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
}
locate();document.addEventListener('scroll',locate,{passive:true});
const modal=byId('cinema');
if(modal&&modal.showModal){
 const vid=modal.querySelector('video');
 if(window.VTTCue){
  const tracks=vid.addTextTrack('captions','English','en');
  tracks.mode='hidden';
  for(const [start,end,txt] of JSON.parse(byId('cues').textContent))tracks.addCue(new VTTCue(start,end,txt));
 }
 byId('play').addEventListener('click',e=>{
  if(e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();modal.showModal();vid.currentTime=0;
  vid.play().catch(()=>{if(vid.error){modal.close();window.location.href=byId('play').href}});
 });
 byId('close').onclick=()=>modal.close();
 modal.addEventListener('close',()=>vid.pause());
 modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}});
}
const switches=document.querySelectorAll('button[data-keep]');
if(switches.length){
 const out=byId('kept'),intro=out.textContent;
 const lines=['Base with the form kept columns 1, 3 and 4. The red lines mark two values it counted again.','Trained with the form kept only column 4. It excluded all three values credited to earlier work.','Asked directly, the base reader also kept only column 4. This example shows how the question itself can change the answer.'];
 switches.forEach((b,i)=>b.addEventListener('click',()=>{
  const on=b.getAttribute('aria-pressed')!=='true';
  switches.forEach(other=>other.setAttribute('aria-pressed',String(other===b&&on)));
  const picks=b.dataset.keep.split(',').map(Number);
  byId('values').classList.toggle('compare',on);
  [...byId('values').children].forEach((d,j)=>d.classList.toggle('chosen',on&&picks.includes(j+1)));
  out.textContent=on?lines[i]:intro;
 }));
}


const cc=byId('captions'),movie=document.querySelector('video'),track=movie.textTracks[0];
if(track){
 cc.addEventListener('click',()=>{track.mode=track.mode==='showing'?'hidden':'showing';cc.setAttribute('aria-pressed',String(track.mode==='showing'))});
 movie.textTracks.addEventListener('change',()=>cc.setAttribute('aria-pressed',String(track.mode==='showing')));
}else cc.hidden=true;
