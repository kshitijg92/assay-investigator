'use strict';

const $ = id => document.getElementById(id);
const icon = k => '<svg aria-hidden="true"><use href="#'+k+'"/></svg>';
const arrow = icon('arrow'), star = icon('star'), tick = icon('check');
const blank = 'target="_blank" rel="noopener noreferrer"';
const reset = $('reset');
const data = {
  paper: {
    n:'01', title:'The Footnote', study:'Methods Reader', path:'methods-reader', comic:'the-footnote', art:'Letter',
    blurb:'Two papers, one number. Did someone repeat the experiment, or quote the first paper? <b>Help me file each experiment once.</b>',
    brief:'Includes a real journal table'
  },
  page: {
    n:'02', title:'The Missing Page', study:'Assay Lab', path:'assay-lab', comic:'the-missing-page', art:'Files',
    blurb:'I tore a page out of a lab report. Then I changed one number on a copy. <b>Which version still needs the missing page?</b>',
    brief:'Three pairs of fictional reports'
  }
};
const artAlt = {
  Letter:'A detective in a fedora holds a yellow envelope by a rain-streaked window.',
  Files:'The detective compares two papers under a desk lamp.',
  pair:'Gloved hands hold two scientific papers side by side.',
  ledger:'A fountain pen hovers over a line in the archive.',
  Coda:'The detective hands a yellow folder across a desk.',
  labs:'Two scientists study their records.',
  Keys:'A gloved finger presses the yellow asterisk key.',
  Reflection:'The detective checks her reflection in the rain.',
  Look:'The detective studies a clue.',
  midnight:'Two desk lamps cast light over a room of files.',
  Door:'A yellow envelope slips under the office door.',
  pop:'The detective studies a yellow envelope in the rain.',
  Mirror:'The detective catches her reflection in a rain-streaked window.'
};

let current, D, paper, round, sound = false;
const fx = {};
function play(name) {
  if(!sound) return;
  try {
    const clip = fx[name] || (fx[name] = new Audio(name+'.mp3'));
    clip.volume = {pen:.115, sheet:.4, stamp:.40}[name];
    clip.currentTime = 0;
    clip.play()?.catch(()=>{});
  } catch {}
}
$('sound').onclick = () => {
  sound = !sound;
  $('sound').setAttribute('aria-pressed', String(sound));
  $('sound').lastElementChild.textContent = sound ? 'Sound on' : 'Sound off';
  if(sound) play('sheet');
  else for(const clip of Object.values(fx)) clip.pause();
};

function draw(stage, photo, heading, text, content, focus = true) {
  const step = round ? 'Round '+round+' / 3' : 'Assignment';
  const status = stage === 'question' ? ['','Guided example','Your turn','Challenge'][round] :
    stage === 'result' ? 'Your verdict' : stage === 'model' ? 'Recorded results' : '3 rounds';
  const progress = round ? round/3 : 0;
  $('main').dataset.stage = round;
  $('main').dataset.screen = stage;
  $('story').innerHTML = '<div class="scene"><img alt="'+artAlt[photo]+'" src="../art/'+photo+'.webp"><span>'+D.n+' / '+D.title+'</span></div>'+
    '<div class="copy"><div class="timeline"><span>'+step+'</span>'+status+'<i aria-hidden="true"><b style="width:'+progress*100+'%"></b></i></div>'+
    '<h1 tabindex="-1">'+heading+'</h1><p>'+text+'</p></div>';
  $('desk').className = round ? '' : 'opening';
  $('desk').innerHTML = content;
  document.querySelector(round ? '#desk .label' : 'footer').append(reset);
  const stamp = document.querySelector('.stamp');
  const h1 = document.querySelector('h1');
  const source = document.querySelector('#desk .label span')?.textContent;
  h1.setAttribute('aria-label', [D.title, step, status, source, stamp?.textContent, h1.textContent].filter(Boolean).join('. '));
  if(focus) h1.focus({preventScroll:true});
  window.scrollTo(0,0);
}
const label = title => '<div class="label">'+star+'<span>'+title+'</span><i aria-hidden="true"></i></div>';
const note = text => '<div class="note">'+star+'<p>'+text+'</p></div>';
const file = (kind, title, html) => '<div class="stack"><div class="sheet '+kind+'">'+label(title)+html+'</div></div>';
const action = (id, text, secondary = false) =>
  '<button type="button" class="action'+(secondary?' alt':'')+'" id="'+id+'">'+text+arrow+'</button>';
const link = (path, text) => '<a '+blank+' href="'+path+'">'+text+' <span aria-hidden="true">↗</span><span class="sr"> (opens in a new tab)</span></a>';

function assignment(focus) {
  const heading = paper ? 'The <em>Footnote</em>' : 'The <em>Missing Page</em>';
  const env = '<div class="pool"><button id="open" type="button"><span class="parcel" aria-hidden="true"><span class="crease"></span><span class="flap"></span><span class="seal">'+star+'</span><span class="post">CASE '+D.n+'</span><span class="tag">FOR YOUR REVIEW</span></span><span class="openText">Open the envelope'+arrow+'</span></button></div><div class="smallLabel">'+D.brief+'</div>';
  draw('assignment', D.art, heading, D.blurb, env, focus);
  $('open').onclick = () => {
    const parcel = $('open');
    if(parcel.dataset.unseal) return;
    play('sheet');
    parcel.dataset.unseal = 'yes';
    const flip = () => { if(parcel.isConnected) begin(1); };
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) flip();
    else setTimeout(flip, 360);
  };
}
function begin(n) {
  round = n;
  if(paper) [citation, clipping, repeat][n-1]();
  else report(0, []);
}
function outLinks() {
  const next = paper ? 'page' : 'paper';
  return '<div class="out"><div><b>'+D.title+'</b>'+
    link('../films/index.html#'+current, 'Watch the film')+link('../'+D.comic+'/index.html', 'Read the comic')+'</div>'+
    '<div><b>'+data[next].title+'</b>'+link('index.html#'+next, 'Try the case')+'</div></div>';
}

// Reuse the same wording on the decision buttons, the answer key and the verdict slip.
const statusText = right => right ? 'Correct' : 'Not quite';
const grade = right => '<strong class="grade'+(right?'':' red')+'">'+statusText(right)+'</strong>';
const answers = (mine, key) => '<dl class="answers"><div><dt>Your answer</dt><dd>'+mine+'</dd></div>'+
  '<div><dt>Correct answer</dt><dd>'+key+'</dd></div></dl>';
const nextButton = () => action('next', 'Next round', paper && round === 2);
function result({right, title, heading, text, photo, summary, body, reveal}) {
  play('stamp');
  const buttons = '<div class="actions">'+(round === 3 && !reveal ? '<b>Case complete</b>' : '')+(reveal ? action('model','What did the model do?') : '')+
    (round < 3 ? nextButton() : '')+'<button type="button" id="retry">Try again</button></div>';
  const sheet = file('result', title, '<div class="resultTitle"><h2>'+summary+'</h2>'+
    '<div class="stamp'+(right?'':' red')+'">'+statusText(right)+'</div></div>'+
    body+buttons+(round === 3 ? outLinks() : ''));
  draw('result', photo, heading, text, sheet);
  $('retry').onclick = () => { play('sheet'); begin(round); };
  if($('next')) $('next').onclick = () => { play('sheet'); begin(round+1); };
  if(reveal) $('model').onclick = () => { play('sheet'); reveal(); };
}

// The Footnote. Only the middle round uses published data and recorded model responses.
const sourceChoices = {citation:'Citation', replication:'Replication'};
function citation() {
  draw('question', 'pop', 'One number, <em>two papers.</em>',
    'A <b>citation</b> gives credit to an earlier paper. A <b>replication</b> means doing the experiment again. Look for a fresh measurement.',
    file('intro', 'Fictional papers', '<h2>Where did 18.6 come from?</h2>'+
      '<div class="extract"><h3>First paper</h3><p>Mina’s team timed ten swings of a pendulum. It took <b>18.6 seconds.</b></p></div>'+
      '<div class="extract"><h3>Second paper</h3><p>“We took the time of <b>18.6 seconds</b> from Mina’s published table.”</p></div>'+
      note('“From Mina’s published table” tells you the second team is quoting a result.')+
      '<h3 class="prompt">What did the second team do?</h3><div class="verdict">'+
      action('citation', sourceChoices.citation)+action('replication', sourceChoices.replication)+'</div>'));
  for(const [id, answer] of Object.entries(sourceChoices)) {
    $(id).onclick = () => result({
      right:id === 'citation', title:'Fictional papers', photo:'ledger',
      heading:'One <em>experiment.</em>',
      text:'I’ll file Mina’s measurement once. <b>Now try a real journal table.</b> Its authors left us a clue in the footnote.',
      summary:'A citation',
      body:answers(answer, sourceChoices.citation)+
        '<p>The second team credits Mina and quotes her time. That’s a <b>citation</b>. A <b>replication</b> would require another experiment, even if it gave exactly the same time.</p>'
    });
  }
}

const values = ['0.02538','0.0068','0.0493','0.01734'];
const credit = '<small class="credit">Adapted from '+link('https://doi.org/10.3390/jpm11111075','Tsuchiya et al. (2021), Table 3')+' · '+link('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')+'. Column labels shortened and footnote paraphrased.</small>';
function clipping() {
  const columns = values.map((v,i) => '<div><span>Col. '+(i+1)+'</span><b>'+v+'</b></div>').join('');
  draw('question','pair','Follow the <em>star.</em>',
    'These four numbers come from a published paper. <b>Which did the authors measure themselves?</b> Look for the credit line.',
    file('clip', 'Real paper · Table 3', '<h2>Who did the measuring?</h2>'+
      '<p>Each column gives a drug concentration for a different group of cells.</p><div class="excerpt"><h3>Romidepsin <span>(µM)</span></h3><div class="columns">'+columns+
      '</div><button type="button" id="clue"><span class="mark">'+star+'</span>Read the footnote'+arrow+'</button></div>'+credit));
  $('clue').onclick = () => { play('sheet'); ledger(); };
}
function ledger() {
  const kept = values.map(() => false);
  const choices = values.map((v,i) => '<div class="choice" role="group" aria-labelledby="col'+i+'">'+
    '<span id="col'+i+'"><span class="number">Col. '+(i+1)+'</span><b>'+v+'</b></span>'+
    '<button type="button" data-omit="'+i+'" aria-pressed="true">'+tick+'Omit</button>'+
    '<button type="button" data-i="'+i+'" aria-pressed="false">'+tick+'Keep</button></div>').join('');
  draw('question','ledger','Check my <em>ledger.</em>',
    'The earlier studies are already on file. Choose <b>Keep</b> for a new measurement and <b>Omit</b> for a number from an earlier study.',
    file('ledger', 'Real paper · Table 3', '<h2>Keep only new results.</h2>'+
      note('<b>Footnote</b> · The first three measurements come from earlier studies. The fourth is new here.')+
      '<p class="guide">All four start on Omit. You can change any row.</p><div class="choices">'+choices+'</div>'+
      '<div class="commit"><span id="summary" role="status">0 of 4 kept</span>'+action('file','File my entry')+'</div>'+credit));
  document.querySelectorAll('.choice').forEach((row,i) => {
    const omit = row.querySelector('[data-omit]'), keep = row.querySelector('[data-i]');
    function update(value) {
      kept[i] = value;
      play('pen');
      keep.setAttribute('aria-pressed', String(value));
      omit.setAttribute('aria-pressed', String(!value));
      $('summary').textContent = kept.filter(Boolean).length+' of 4 kept';
    }
    omit.onclick = () => update(false);
    keep.onclick = () => update(true);
  });
  $('file').onclick = () => {
    const rows = kept.map((keep,i) => '<tr><th scope="row">Col. '+(i+1)+'</th><td>'+(keep?'Keep':'Omit')+
      '</td><td>'+(i===3?'Keep':'Omit')+'</td><td>'+grade(keep === (i===3))+'</td></tr>').join('');
    result({
      right:kept.every((v,i) => v === (i===3)), title:'Real paper · Table 3', photo:'Look',
      heading:'One new <em>result.</em>',
      text:'The older numbers give readers a point of comparison. <b>The footnote tells us which is which.</b>',
      summary:'Keep column 4',
      body:'<table class="marks"><thead><tr><th>Entry</th><th>Your answer</th><th>Correct answer</th><th>Result</th></tr></thead><tbody>'+rows+'</tbody></table>'+
        '<p><b>Omit</b> columns 1, 2 and 3. The footnote credits earlier studies for all three. <b>Keep</b> column 4 because this team measured it.</p>',
      reveal:() => tableResults(kept)
    });
  };
}
function tableResults(kept) {
  const columns = kept.map((v,i) => v?i+1:null).filter(Boolean).join(', ') || 'None';
  draw('model','Keys','One question, <em>two ways.</em>',
    'We asked two versions of a language model to fill in a form. A rule used their answers to decide which columns to keep. <b>We also asked the original model to judge each result directly.</b>',
    file('archive','Recorded · Table 3', '<h2>What did the model do?</h2>'+
      '<table><thead><tr><th>Table 3</th><th>Columns kept</th></tr></thead><tbody>'+
      '<tr><th>You</th><td>'+columns+'</td></tr><tr><th>Correct answer</th><td>4</td></tr>'+
      '<tr><th>Original model · form</th><td>1, 3, 4</td></tr><tr><th>Trained model · form</th><td>4</td></tr>'+
      '<tr id="directRow"><th>Original model · direct question</th><td>4</td></tr></tbody></table>'+
      '<p>The trained model’s form kept only column 4. Asked to decide on each result directly, <b>the original model flagged the first three as citations and kept only the fourth.</b></p>'+
      '<small class="credit">We chose this example after seeing the answers in an earlier study, SCALE-1. The main evaluation used a separate comparison.</small>'+
      '<div class="actions">'+action('next','Next round')+'</div>'));
  $('next').onclick = () => { play('sheet'); begin(3); };
}

const teams = [
  ['video','Team A','We timed ten swings in Mina’s original video.'],
  ['repeat','Team B','We built a pendulum to Mina’s specifications and timed ten swings.'],
  ['math','Team C','We subtracted the start time from the stop time in Mina’s notebook.']
];
function repeat() {
  const options = teams.map(([id, team, quote]) =>
    '<button class="team" type="button" id="'+id+'"><b>'+team+'</b><span>“'+quote+'”</span>'+arrow+'</button>').join('');
  draw('question', 'Mirror', 'Exactly <em>18.6 again.</em>',
    'Three teams cite Mina and report the same time for ten swings. <b>Only one ran an independent experiment.</b> Which team earns a second entry in my archive?',
    file('teams','Fictional papers','<h2>Who repeated the experiment?</h2><div class="teamList">'+options+'</div>'+
      '<details><summary>Give me a hint</summary><p>Look for a new set of swings. A fresh calculation can still use the original experiment.</p></details>'));
  for(const [id, team] of teams) {
    $(id).onclick = () => result({
      right:id === 'repeat', title:'Fictional papers', photo:'Coda',
      heading:'Two <em>experiments.</em>',
      text:'Mina and Team B each timed their own pendulum. <b>The same number can be fresh evidence.</b> It depends on how the team got it.',
      summary:'An independent repeat',
      body:answers(team,'Team B')+
        '<p><b>Team B</b> built a pendulum and timed a new set of swings. That’s a replication.</p>'+
        '<p class="after"><b>Team A</b> timed Mina’s video. <b>Team C</b> used her recorded times. Both worked from her original experiment.</p>'
    });
  }
}

// The Missing Page. Every count on the desk is an illustration.
const calls = {request:'Ask for page 2', reject:'Reject report', support:'Support report'};
const pairs = [
  {
    headings:['Do we need <em>page 2?</em>','One number <em>changed.</em>'],
    brief:'Check <b>rule 1</b> first. If it’s false, reject the report. If it’s true, ask for page 2 to check rule 2.',
    conditions:['The cell count should fall.', 'The other group should end with at least twice as many cells as this one.'],
    counts:[[12,10],[8,10]],
    clues:['12 to 10 is a fall. We still need page 2 to see if the other group ended with 20 or more cells.',
           'I changed the start from 12 to 8. Did the count still fall? Page 2 can’t change that.'],
    key:['request','reject'],
    reasons:['The count fell. We need page 2 to see if the other group reached 20 cells, twice the final count.',
             'The count rose. That rules out a fall, whatever page 2 says. Both rules must be true.'],
    lesson:'When <b>both rules</b> must be true, one failed rule is enough to reject the report. Ask for the missing page only if it could change your verdict.',
    resultHeading:'A rise or <em>a fall?</em>'
  },
  {
    headings:['How big <em>a rise?</em>','One cell <em>more.</em>'],
    brief:'This time, check <b>how much</b> the count rises. Is the increase big enough to meet rule 1?',
    conditions:['The cell count should rise by at least 4.', 'The other group’s cell count should rise too.'],
    counts:[[7,10],[7,11]],
    clues:['Subtract the start from the end. A rise of 4 or more qualifies.',
           '“At least 4” includes exactly 4. Check how much the count rose.'],
    key:['reject','request'],
    reasons:['The count rose by 3. That’s less than 4, so the report fails even if the other group’s count rose.',
             'The count rose by exactly 4. That meets “at least 4.” We still need the other group’s counts.'],
    lesson:'“At least 4” includes a rise of exactly 4. <b>A single cell made the difference.</b> Next, one rule will be enough.',
    resultHeading:'How much <em>of a rise?</em>'
  },
  {
    headings:['A new <em>rule.</em>','Still <em>enough?</em>'],
    brief:'Support the report if <b>at least one rule</b> is true. Reject it if both are false. If you can’t tell yet, ask for page 2.',
    conditions:['The cell count should fall by at least half.', 'The other group should end with at least 15 cells.'],
    counts:[[12,6],[10,6]],
    clues:['Half of 12 is 6. Rule 1 is true if the count ends at 6 or lower.',
           'Half of 10 is 5. If rule 1 is false, could rule 2 still be true?'],
    key:['support','request'],
    reasons:['The count fell by exactly half. One true rule is enough to support this report.',
             'Half of 10 is 5. The count only fell to 6. Page 2 could still show 15 or more cells in the other group.'],
    lesson:'When <b>either rule</b> is enough, you can support the report as soon as one is true. If the first is false, you still need to check the second.',
    resultHeading:'One is <em>enough.</em>'
  }
];
function dish(n,first){
 const cells=[[25,31],[48,19],[71,32],[35,50],[59,51],[22,66],[47,72],[72,68],[50,34],[67,82],[23,48],[83,48]];
 return '<svg class="dish" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" fill="#fffcf3" stroke="currentColor" stroke-width="1.8"/><circle cx="50" cy="50" r="43" fill="none" stroke="currentColor" stroke-width="0.8"/>'+
 cells.slice(0,n).map(([x,y],i)=>'<g transform="translate('+x+' '+y+') rotate('+(i*41+8)+')"><path d="M-6 -1 Q-5 -8 2 -6 Q9 -4 6 2 Q6 8 -2 6 Q-9 5 -6 -1Z" stroke="#1a1815" stroke-width="1.5" fill="'+(first?'#ffdf22':'#d9d6c8')+'"/><circle r="2.1" fill="#1a1815" cy=".75" cx="1.2"/></g>').join('')+'</svg>'
}
function tray(n, start, old) {
  const previous = old !== undefined && old !== n ? '<s aria-hidden="true">'+old+'</s>' : '';
  return '<div class="tray'+(previous?' changed':'')+'">'+dish(n,start)+'<div><span>'+(start?'Start':'End')+'</span><strong>'+previous+n+'</strong></div></div>';
}
function report(i, choices) {
  const pair = pairs[round-1], [start,end] = pair.counts[i];
  const [oldStart,oldEnd] = i ? pair.counts[0] : [];
  const guided = round === 1, either = round === 3;
  const options = either ? ['request','support','reject'] : ['request','reject'];
  const clue = guided ? note(pair.clues[i]) :
    '<details><summary>Give me a hint</summary><p>'+pair.clues[i]+'</p></details>';
  const controls = options.map(id => action(id, calls[id])).join('');
  const back = i ? '<button type="button" id="back">← Change A <span>('+calls[choices[0]]+')</span></button>' : '';
  const photo = [['labs','Keys'],['Door','Files'],['midnight','Look']][round-1][i];
  draw('question',photo,pair.headings[i],pair.brief,
    file('report', 'Fictional report '+(i?'B':'A'),
      '<h2>'+(either?'Either rule is enough.':'Both rules must be true.')+'</h2>'+
      '<div class="claim"><span>1</span><h3>'+pair.conditions[0]+'</h3></div>'+
      '<div class="counts">'+tray(start,true,oldStart)+arrow+tray(end,false,oldEnd)+'</div>'+
      '<div class="claim"><span>2</span><h3>'+pair.conditions[1]+'</h3></div>'+
      '<div class="torn"><span>Other group</span><b>Page 2 missing</b></div>'+clue+
      '<div class="verdict'+(either?' three':'')+'">'+controls+'</div>'+back));
  if(i) $('back').onclick = () => { play('sheet'); report(0,choices); };
  for(const id of options) {
    $(id).onclick = () => {
      choices[i] = id;
      if(i) pairResult(pair, choices);
      else { play('pen'); report(1,choices); }
    };
  }
}
function pairResult(pair, choices) {
  const right = choices.every((c,i) => c === pair.key[i]);
  const parts = choices.map((c,i) => '<div class="part"><h3>Report '+(i?'B':'A')+' · '+pair.counts[i].join(' → ')+
    grade(c === pair.key[i])+'</h3>'+answers(calls[c], calls[pair.key[i]])+'<p>'+pair.reasons[i]+'</p></div>').join('');
  result({
    right, title:'Fictional reports', heading:pair.resultHeading, text:pair.lesson,
    summary:round === 3 ? 'Either rule' : 'Both rules',
    photo:['Reflection','ledger','Coda'][round-1], body:parts, reveal:round === 3 ? () => aggregate(pair,choices) : null
  });
}
function aggregate(pair,choices) {
  draw('model','Reflection','Would it <em>reconsider?</em>',
    'We tested a trained model called V3C on <b>48 pairs</b> of fictional reports. One version in each pair could be settled. The other needed more evidence.',
    file('archive', 'Recorded · Aggregate', '<h2>What did the model do?</h2>'+
      '<p>These totals come from a separate test. Your six reports illustrate its rules. We have no model verdicts for the examples you played.</p>'+
      '<table class="aggregate"><thead><tr><th>What must be true?</th><th>Pairs solved</th></tr></thead><tbody>'+
      '<tr><th>Both rules</th><td>0 of 24</td></tr>'+
      '<tr><th>Either rule</th><td>2 of 24</td></tr></tbody></table>'+
      '<p>When <b>both rules</b> had to be true, V3C cited enough evidence every time. It still answered “unresolved” on all 48 reports. That got 24 of 48 verdicts right, one per pair. A pair needs two correct verdicts.</p>'+
      '<p class="after">Across the two tests, V3C changed its verdict in just <b>3 of 48 pairs</b>.</p>'+
      '<button type="button" id="back">← Back to your verdict</button>'+outLinks()));
  $('back').onclick = () => { pairResult(pair,choices); };
}

function start(focus = true) {
  current = ['#page','#lamps'].includes(location.hash) ? 'page' : 'paper';
  D = data[current];
  paper = current === 'paper';
  round = 0;
  document.querySelectorAll('nav a').forEach(a => {
    if(a.hash === '#'+current) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  document.title = D.title+' · Try the case';
  $('study').textContent = 'Read '+D.study+' ↗';
  $('study').href = '../'+D.path+'/index.html#example';
  assignment(focus);
}
reset.onclick = () => { play('sheet'); start(); };
for(const a of document.querySelectorAll('nav a')) a.onclick = () => { if(a.hash === location.hash) start(); };
window.addEventListener('hashchange', () => start());
if('scrollRestoration' in history) history.scrollRestoration = 'manual';
start(false);
