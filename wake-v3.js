/* 独立起床幕V3试作；与现有翻页及声音框架连接。 */
(()=>{
 const slide=slides[2];slide.classList.add('v3-wake');
 ['.alarm-tip','.alarm-hotspot'].forEach(s=>slide.querySelector(s)?.remove());
 const originalText=slide.querySelector('.slide-text');if(originalText)originalText.inert=true;
 const child=document.createElement('section');child.className='v3-child';child.setAttribute('aria-label','孩子视角');
 child.innerHTML=`<button class="v3-alarm is-ringing" type="button" aria-label="轻按闹钟，让声音停下来"><img src="assets/wake-v3-clock.webp" alt="独立的银色双铃闹钟"><span class="v3-object-label">轻按闹钟</span></button><div class="v3-subtitle" aria-live="polite" aria-atomic="true"><p id="v3ChildLine">大人说，那是闹钟。</p><p class="v3-small" id="v3ChildHint">可是这个声音，扎得我难受。</p></div>`;
 const mother=document.createElement('section');mother.className='v3-mother';mother.inert=true;mother.setAttribute('aria-hidden','true');mother.setAttribute('aria-label','妈妈视角');
 mother.innerHTML=`<p class="v3-enter-cue">这一刻，妈妈看见了什么？</p><button class="v3-spot v3-ear" type="button" aria-label="留意孩子靠近耳朵的手"><span class="v3-object-label">留意这个动作</span></button><button class="v3-spot v3-clock" type="button" aria-label="看看闹钟" hidden><span class="v3-object-label">再看看闹钟</span></button><button class="v3-spot v3-talk" type="button" aria-label="轻声问问他" hidden><span class="v3-object-label">轻声问问他</span></button><p class="v3-caption" aria-live="polite" aria-atomic="true" hidden></p><p class="v3-quiet" hidden>闹钟已停 · 留一点安静</p>`;
 const toggle=document.createElement('button');toggle.type='button';toggle.className='v3-page-tab';toggle.setAttribute('aria-expanded','false');toggle.innerHTML='<span class="v3-tab-icon" aria-hidden="true">↻</span>换个角度 · 妈妈';
 const voice=document.createElement('button');voice.type='button';voice.className='v3-voice';voice.textContent='配音暂不使用';voice.setAttribute('aria-pressed','false');voice.hidden=true;
 const footer=document.createElement('div');footer.className='v3-footer';footer.innerHTML='<button type="button" class="v3-learn">再了解一点 ↗</button><button type="button" class="v3-next">↑ 继续故事</button>';
 const reset=document.createElement('button');reset.type='button';reset.className='v3-reset';reset.textContent='↻ 再看看';reset.hidden=true;slide.append(child,mother,toggle,voice,reset,footer);
 const actor=child.querySelector('.v3-alarm'),ear=mother.querySelector('.v3-ear'),clock=mother.querySelector('.v3-clock'),talk=mother.querySelector('.v3-talk'),caption=mother.querySelector('.v3-caption'),cue=mother.querySelector('.v3-enter-cue'),quiet=mother.querySelector('.v3-quiet');
 let step=0,timer=null,voiceOn=false,activeTones=[],showing=false;
 const dialog=document.getElementById('reflectionDialog');
 footer.querySelector('.v3-learn').addEventListener('click',()=>{if(window.Morning)window.Morning.openKnowledge(2,footer.querySelector('.v3-learn'));});
 footer.querySelector('.v3-next').addEventListener('click',()=>goToSlide(3));
 function stopSound(){clearInterval(timer);timer=null;for(const node of activeTones){try{node.stop();}catch{}}activeTones=[];}
 function syncSound(){
  stopSound();document.body.classList.toggle('v3-scene-active',currentSlide===2);
  soundToggle.textContent=soundOn?'音效：开':'音效：关';window.SceneAudio?.sync();
 }

 function say(text){caption.textContent=text;caption.hidden=false;cue.hidden=true;}
 function updatePerspective(){toggle.hidden=!showing&&!wakeAlarmOff;}
 function applyAlarm(){
  updatePerspective();
  actor.classList.toggle('is-ringing',!wakeAlarmOff);actor.classList.toggle('is-off',wakeAlarmOff);actor.querySelector('.v3-object-label').textContent=wakeAlarmOff?'声音停下了':'轻按闹钟';
  actor.setAttribute('aria-label',wakeAlarmOff?'闹钟已停止':'轻按闹钟，让声音停下来');
  document.getElementById('v3ChildLine').textContent=wakeAlarmOff?'停下来了。':'大人说，那是闹钟。';document.getElementById('v3ChildHint').textContent=wakeAlarmOff?'我想先安静一会儿。':'可是这个声音，扎得我难受。';
  quiet.hidden=true;reset.hidden=!showing&&!wakeAlarmOff;syncSound();
 }
 function silence(){wakeAlarmOff=true;actor.classList.remove('is-pressed');void actor.offsetWidth;actor.classList.add('is-pressed');applyAlarm();}
 actor.addEventListener('click',()=>{if(!wakeAlarmOff)silence();});
 ear.addEventListener('click',()=>{step=1;ear.hidden=true;clock.hidden=false;say('他抬起手，像是在躲这个声音。');clock.querySelector('span').textContent=wakeAlarmOff?'闹钟已经停了':'再看看闹钟';});
 clock.addEventListener('click',()=>{
  if(step===1&&!wakeAlarmOff){step=2;say('也许，我该先停下催促，让房间安静一点。');clock.querySelector('span').textContent='轻按，关掉闹钟';clock.setAttribute('aria-label','轻按，关掉闹钟');return;}
  if(!wakeAlarmOff)silence();step=3;clock.hidden=true;talk.hidden=false;say('声音停下了。接下来，我可以怎样回应？');talk.querySelector('span').textContent='想想该怎么回应';talk.setAttribute('aria-label','想想该怎么回应');
 });
 function speakQuestion(){}
 function askMother(){window.StoryChoices?.mother(talk,()=>{step=4;talk.hidden=true;slide.dataset.motherComplete='true';say('“你想再安静一会儿吗？”');cue.textContent='';cue.hidden=true;});}
 talk.addEventListener('click',askMother);
 voice.addEventListener('click',()=>{voiceOn=!voiceOn;voice.textContent=voiceOn?'试读配音：开':'试读配音：关';voice.setAttribute('aria-pressed',String(voiceOn));if(!voiceOn&&window.speechSynthesis)speechSynthesis.cancel();if(voiceOn&&step===4&&showing)speakQuestion();});
 toggle.addEventListener('click',()=>{
  stopAlarm();showing=!showing;updatePerspective();wakeOpen=showing;voice.hidden=true;reset.hidden=!showing&&!wakeAlarmOff;slide.classList.toggle('v3-is-mother',showing);child.inert=showing;mother.inert=!showing;child.setAttribute('aria-hidden',String(showing));mother.setAttribute('aria-hidden',String(!showing));
  toggle.setAttribute('aria-expanded',String(showing));toggle.innerHTML=showing?'<span class="v3-tab-icon" aria-hidden="true">↶</span>回到我的视角':'<span class="v3-tab-icon" aria-hidden="true">↻</span>换个角度 · 妈妈';
  if(!showing&&window.speechSynthesis)speechSynthesis.cancel();place();syncSound();
 });
 function place(){
  const w=slide.clientWidth,h=slide.clientHeight,scale=Math.max(w/941,h/1672),ox=(w-941*scale)/2,oy=(h-1672*scale)/2;
  actor.style.left=(w*.50)+'px';actor.style.top=(h*.47)+'px';
  [[ear,.115,.325],[clock,.72,.565],[talk,.83,.67]].forEach(([el,x,y])=>{el.style.left=Math.max(56,Math.min(w-56,ox+x*941*scale))+'px';el.style.top=Math.max(175,Math.min(h-170,oy+y*1672*scale))+'px';});
 }
 new ResizeObserver(place).observe(slide);soundToggle.addEventListener('click',()=>{syncSound();if(!soundOn&&window.speechSynthesis)speechSynthesis.cancel();});document.addEventListener('visibilitychange',syncSound);window.addEventListener('blur',()=>{stopSound();if(window.speechSynthesis)speechSynthesis.cancel();});window.addEventListener('focus',syncSound);
 reset.addEventListener('click',()=>{window.StoryFlow?.reset(2);wakeAlarmOff=false;step=0;ear.hidden=false;clock.hidden=true;talk.hidden=true;caption.hidden=true;cue.textContent='这一刻，妈妈看见了什么？';cue.hidden=false;clock.setAttribute('aria-label','看看闹钟');clock.querySelector('span').textContent='再看看闹钟';if(window.speechSynthesis)speechSynthesis.cancel();applyAlarm();});
 window.WakeV3={syncSound};place();applyAlarm();
 if(new URLSearchParams(location.search).get('scene')==='wakeup')goToSlide(2);
})();
