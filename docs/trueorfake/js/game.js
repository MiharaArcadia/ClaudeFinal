(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const core = window.FNCore;
  const storage = core.getStorage();
  let pool = core.readPool(window.FN_STORIES, storage);
  let round = [], answers = [], index = 0, score = 0, answered = false;
  const screens = ['landing','game','result'];
  const trueBtn = $('true-btn'), fakeBtn = $('fake-btn');
  function show(name) { screens.forEach(id => $(id).hidden = id !== name); window.scrollTo({top:0, behavior:'instant'}); }
  function stopVideo() { const video = $('media-frame').querySelector('video'); if(video) { video.pause(); video.removeAttribute('src'); video.load(); } }
  function updateHome() { $('highscore').textContent = `${core.getHighscore(storage)}/8`; $('pool-count').textContent = pool.length; }
  function startRound() {
    try { pool=core.readPool(window.FN_STORIES,storage); round=core.createRound(pool); }
    catch(error) { $('error').textContent=`Der Fragenpool ist ungültig: ${error.message}`; $('error').hidden=false; return; }
    $('error').hidden=true; answers=[]; index=0; score=0; answered=false; show('game'); renderQuestion();
  }
  function renderProgress() {
    $('progress-label').textContent = `${String(index+1).padStart(2,'0')} / 08`;
    $('score-label').textContent = score;
    $('progress').setAttribute('aria-valuenow',String(index+1));
    $('progress').replaceChildren();
    for(let i=0;i<8;i++){const node=document.createElement('span'); if(answers[i]) node.className=answers[i].correct?'right':'wrong'; else if(i===index)node.className='current';$('progress').append(node);}
  }
  function mediaFallback() { const message=document.createElement('div');message.className='media-fallback';message.textContent='Dieses Medium konnte nicht geladen werden. Die Textfrage kann trotzdem beantwortet werden.';$('media-frame').replaceChildren(message); }
  function renderMedia(media) {
    stopVideo(); $('media-frame').replaceChildren(); $('media-panel').hidden = !media; $('question-card').classList.toggle('text-only',!media);
    if (!media) { $('medium-type').textContent='TEXT';return; }
    $('medium-type').textContent=media.type==='video'?'VIDEO':'FOTO'; $('media-label').textContent=media.label;
    if(media.type==='image') { const img=document.createElement('img');img.alt=media.alt;img.decoding='async';img.addEventListener('error',mediaFallback,{once:true});img.src=media.src;$('media-frame').append(img); }
    else { const video=document.createElement('video');video.controls=true;video.playsInline=true;video.muted=true;video.defaultMuted=true;video.preload='metadata';video.setAttribute('aria-label',media.alt);if(media.poster)video.poster=media.poster;video.addEventListener('error',mediaFallback,{once:true});video.src=media.src;$('media-frame').append(video); }
  }
  function renderQuestion() {
    const s=round[index]; answered=false; $('feedback').hidden=true; $('feedback').classList.remove('wrong');
    for(const button of [trueBtn,fakeBtn]){button.disabled=false;button.classList.remove('selected','correct','incorrect');}
    $('category').textContent=s.category; $('year').textContent=s.year; $('question-title').textContent=s.title; $('question-context').textContent=s.context;
    $('question-hint').hidden=false; renderMedia(s.media); renderProgress();
    $('question-title').focus({preventScroll:true});
  }
  function renderCredit(media) {
    const node=$('credit'); node.replaceChildren(); node.hidden=!media;
    if(!media)return; node.append(document.createTextNode(`Medium: ${media.credit} `));
    for(const [label,url] of [['Lizenz',media.licenseUrl],['Original/Quelle des Mediums',media.originalUrl]]) if(core.isHttp(url)){const a=document.createElement('a');a.textContent=label;a.href=url;a.target='_blank';a.rel='noopener noreferrer';node.append(a,document.createTextNode('  '));}
  }
  function answer(value) {
    if(answered || $('game').hidden)return; answered=true;
    const s=round[index], correct = value===s.truth; if(correct)score++;
    answers.push({story:s, selected:value, correct});
    const selectedBtn=value?trueBtn:fakeBtn, rightBtn=s.truth?trueBtn:fakeBtn;
    trueBtn.disabled=fakeBtn.disabled=true; selectedBtn.classList.add('selected',correct?'correct':'incorrect'); rightBtn.classList.add('correct');
    $('feedback-kicker').textContent=correct?'RICHTIG EINGESCHÄTZT':'NICHT GANZ'; $('feedback-verdict').textContent=s.truth?'Diese Meldung ist wahr.':'Diese Meldung ist falsch.';
    $('verdict-stamp').textContent=s.truth?'TRUE':'FAKE'; $('verdict-stamp').classList.toggle('fake',!s.truth); $('feedback').classList.toggle('wrong',!correct);
    $('explanation').textContent=s.explanation; $('source').href=s.source.url; $('source').textContent=`Faktencheck: ${s.source.name} ↗`;
    renderCredit(s.media); $('feedback').hidden=false; $('question-hint').hidden=true; renderProgress();
    $('next').innerHTML=index===7?'Ergebnis ansehen <span aria-hidden="true">→</span>':'Nächste Frage <span aria-hidden="true">→</span>';
    $('feedback').focus({preventScroll:true}); $('feedback').scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  }
  function next() { if(!answered)return; if(index===7){renderResult();return;}index++;renderQuestion();window.scrollTo({top:0,behavior:'instant'}); }
  function renderResult() {
    stopVideo();core.saveHighscore(score,storage);$('final-score').textContent=score;
    $('result-message').textContent=score===8?'Perfekt! Du hast alle Meldungen richtig eingeschätzt.':score>=6?'Sehr gut! Du hast die meisten Falschmeldungen und wahren Geschichten erkannt.':score>=4?'Gut gemacht. Manche Geschichten sind aber besonders schwer einzuschätzen.':'Falschmeldungen können täuschend echt wirken. Bei Unsicherheit hilft ein Blick auf die Quelle.';
    const review=$('review');review.replaceChildren();
    answers.forEach(({story,selected,correct},i)=>{
      const details=document.createElement('details');details.className='review-item';
      const summary=document.createElement('summary');const icon=document.createElement('span');icon.className=`review-icon${correct?'':' wrong'}`;icon.textContent=correct?'✓':'×';icon.setAttribute('aria-label',correct?'Richtig':'Falsch');
      const text=document.createElement('span');text.textContent=`${i+1}. ${story.title}`;summary.append(icon,text);
      const detail=document.createElement('div');detail.className='review-detail';const verdict=document.createElement('div');verdict.className='review-answer';verdict.textContent=`Deine Antwort: ${selected?'TRUE':'FAKE'} · Auflösung: ${story.truth?'TRUE':'FAKE'}`;
      const p=document.createElement('p');p.textContent=story.explanation;const a=document.createElement('a');a.className='source-link';a.href=story.source.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=`${story.source.name} ↗`;detail.append(verdict,p,a);details.append(summary,detail);review.append(details);
    });show('result');
  }
  $('start').addEventListener('click',startRound);$('restart').addEventListener('click',startRound);
  trueBtn.addEventListener('click',()=>answer(true));fakeBtn.addEventListener('click',()=>answer(false));$('next').addEventListener('click',next);
  $('home').addEventListener('click',()=>{updateHome();show('landing');});
  $('exit').addEventListener('click',()=>{if(confirm('Diese Runde wirklich beenden?')){stopVideo();updateHome();show('landing');}});
  $('fullscreen').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();}catch{}});
  if(!document.documentElement.requestFullscreen)$('fullscreen').hidden=true;
  document.addEventListener('keydown',e=>{if($('game').hidden||e.repeat||e.altKey||e.ctrlKey||e.metaKey||['INPUT','TEXTAREA','SELECT','VIDEO','BUTTON','A'].includes(e.target?.tagName))return;if(!answered&&e.key==='1')answer(true);else if(!answered&&e.key==='2')answer(false);});
  updateHome();
})();
