'use strict';
const id=x=>document.getElementById(x);
const cases={paper:{slug:'methods-reader',name:'Methods Reader'},lamps:{slug:'assay-lab',name:'Assay Lab'}};
const marks=['0.02538','0.0068','0.0493','0.01734'],answers=['Yes','No','Unresolved'];
let current,S,noise=false;
const foley={};
function play(sound){
 if(!noise)return;
 const a=foley[sound] ||= new Audio('./'+sound+'.mp3');
 a.volume=.52*(sound==='pen'?10**(-9/20):1);a.currentTime=0;a.play().catch(()=>{});
}
id('sound').onclick=()=>{
 noise=!noise;id('sound').setAttribute('aria-pressed',String(noise));id('sound').textContent=noise?'Sound on':'Sound off';
 if(!noise)Object.values(foley).forEach(a=>a.pause());else play('sheet');
};
function screen(name){
 id('stage').replaceChildren(id(name).content.cloneNode(true));window.scrollTo(0,0);
}
function start(){
 current=location.hash==='#lamps'?'lamps':'paper';S={picks:new Set(),open:[false,false],verdicts:[null,null]};
 const dest='../'+cases[current].slug+'/index.html';
 id('home').href=id('study').href=dest;
 id('study').textContent='← Back to '+cases[current].name;
 for(const key of Object.keys(cases)){const l=id('link-'+key);if(key===current)l.setAttribute('aria-current','page');else l.removeAttribute('aria-current')}
 screen(current==='paper'?'paperCase':'lampCase');
 document.title='Play as the investigator · '+(current==='paper'?'The Second Line':'Lights Out');
 const host=id('options'),submit=id('commit');
 if(current==='paper'){
  marks.forEach((n,i)=>{
   const b=document.createElement('button');b.className='column';b.type='button';
   b.innerHTML='<span>0'+(i+1)+'</span><strong>'+n+'</strong><small>Select</small>';
   b.setAttribute('aria-pressed','false');b.setAttribute('aria-label','Column '+(i+1)+', '+n+' micromolar');
   b.onclick=()=>{
    if(S.picks.has(i))S.picks.delete(i);else S.picks.add(i);
    const on=S.picks.has(i);b.setAttribute('aria-pressed',String(on));b.querySelector('small').textContent=on?'✓ Selected':'Select';
    id('count').textContent=S.picks.size?(S.picks.size===1?'Column ':'Columns ')+Array.from(S.picks).sort().map(k=>'0'+(k+1)).join(' · '):'No columns selected';
    play('pen');
   };host.appendChild(b);
  });
  id('clue').ontoggle=()=>{if(id('clue')?.open)play('sheet')};
  submit.onclick=()=>{if(!S.picks.size){id('count').textContent='Pick at least one column.';host.querySelector('button').focus();return}reveal()};
 }else{
  const update=()=>{const n=S.verdicts.filter(v=>v!==null).length;id('count').textContent=n+' of 2 verdicts ready';submit.disabled=n!==2};
  ['A','B'].forEach((letter,i)=>{
   const holder=document.createElement('div');holder.className='half';
   holder.innerHTML='<div class="number">Print '+letter+' &nbsp; / &nbsp; 00:00</div><button class="shutter" aria-expanded="false" aria-label="Open print '+letter+'"><span>Open print '+letter+' ↗</span></button><fieldset hidden><legend>Verdict for '+letter+'</legend></fieldset>';
   const b=holder.querySelector('.shutter'),set=holder.querySelector('fieldset');
   b.onclick=()=>{
    if(S.open[i])return;
    S.open[i]=true;play('sheet');set.hidden=false;
    b.setAttribute('aria-expanded','true');b.setAttribute('aria-disabled','true');b.classList.add('seen');
    const text='Left lamp '+(i?'on':'off');b.setAttribute('aria-label','Print '+letter+'. '+text+'. Right lamp outside the picture.');b.firstChild.textContent=text;
   };
   answers.forEach((label,j)=>{
    const v=document.createElement('button');v.type='button';v.textContent=label;v.setAttribute('aria-pressed','false');
    v.onclick=()=>{
     for(const q of set.querySelectorAll('button'))q.setAttribute('aria-pressed',String(v===q));
     S.verdicts[i]=j;play('pen');update()
    };set.appendChild(v);
   });
   host.appendChild(holder);
  });update();submit.onclick=reveal;
 }
}
function reveal(){
 const paper=current==='paper',win=paper?(S.picks.size===1&&S.picks.has(3)):(S.verdicts[0]===1&&S.verdicts[1]===2);
 play('stamp');screen('debrief');
 const img=document.querySelector('.drawing');img.classList.add(paper?'ending':'printroom');img.setAttribute('aria-label',paper?'The detective looks out over the city at dawn.':'The detective studies a print under a red lamp.');
 id('verdict').textContent=win?'Case closed  /  Correct':'File reopened  /  Review';
 id('answer').innerHTML=paper?'Only the<br><em>fourth.</em>':'One false.<br><em>One open.</em>';
 id('why').textContent=paper?'The footnote credits the first three measurements to earlier work. Only 0.01734 µM belongs on a new line. Entering any of the others would count it twice.':'In A, the left lamp is off. That rules out both being on. In B, the left lamp is on. You need the missing part of the photo to decide whether the other one is on too.';
 id('what').textContent=paper?'Who caught the footnote?':'Did the model change its mind?';
 const rows=paper?[['Reader','Columns entered'],['You',Array.from(S.picks).sort().map(k=>k+1).join(', ')],['Base · form','1, 3, 4'],['Trained · form','4'],['Base · direct question','4']]:[['Verdict','Print A','Print B'],['You',...S.verdicts.map(i=>answers[i])],['Correct','No','Unresolved'],['V3C','Unresolved','Unresolved']];
 const tbl=document.createElement('table');
 rows.forEach(([label,...vals],i)=>{
  const tr=(i===0?tbl.createTHead():(tbl.tBodies[0]||tbl.createTBody())).insertRow();
  [label,...vals].forEach((val,col)=>{const el=document.createElement(i&&col?'td':'th');el.textContent=val;if(!i||!col)el.scope=i?'row':'col';tr.appendChild(el)})
 });id('report').appendChild(tbl);
 id('context').textContent=paper?'With the same form, only the trained model got it right. Ask the original model directly and it gets it right too. Changing the question was enough on this row.':'We tested V3C on 24 pairs with this rule. It cited enough evidence in both versions every time, yet called both versions unresolved. It solved 0 of 24 pairs.';
 id('limit').textContent=paper?'Selected after the earlier SCALE-1 study. The main evaluation used a separate comparison. See the study for the article credit and measurement source.':'The table maps the recorded answer pattern onto the photographs. This separate diagnostic uses invented rules. The Cell Painting score comes from a different test.';
 id('caseArticle').href=id('study').href+'#example';
 id('next').href=paper?'#lamps':'#paper';id('next').textContent=paper?'Try Lights Out →':'Try The Second Line →';
 id('answer').focus({preventScroll:true});
}
function restart(){play('sheet');start();const heading=document.querySelector('h1');heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true})}
id('reset').onclick=restart;
for(const k of Object.keys(cases))id('link-'+k).onclick=()=>{if(k===current)restart()};
window.addEventListener('hashchange',restart);start();

