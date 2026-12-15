const nightPage=document.querySelector('.night-bedroom-page');
const nightMemoryCards=[...nightPage.querySelectorAll('.night-memory')];
const nightWordSlots=[...nightPage.querySelectorAll('.night-word-slot')];
const nightOrganizeButton=document.getElementById('nightOrganizeButton');
const nightTray=nightPage.querySelector('.night-tray-cards');
const nightTrayCards=[...nightTray.querySelectorAll('.night-tray-card')];
const nightSentenceSlots=[...nightPage.querySelectorAll('.night-sentence-slot')];
const nightOptions=[...nightPage.querySelectorAll('.night-option')];
let nightBuilderActive=false,nightPlacementBusy=false,nightSecondRowActive=false,nightDrag=null,nightIgnoreClickUntil=0;
let nightQuizSolved=false;
let nightActive=false,nightSoundWanted=true,nightSoundEnabled=false,nightReady=false;
const nightTimers=new Set();let nightSources=[],nightGain=null,nightTickTimer=null,nightChirpTimer=null;
function nightTimer(callback,delay){const id=setTimeout(()=>{nightTimers.delete(id);if(nightActive)callback()},delay);nightTimers.add(id);return id}
function nightNoise(ctx){const buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),data=buffer.getChannelData(0);let last=0;for(let i=0;i<data.length;i++){last=(last+(Math.random()*2-1)*.025)/1.025;data[i]=last*.18}return buffer}
function nightTone(frequency,duration,volume,type='sine'){
 if(!nightSoundEnabled||!quizAudio||!nightGain)return;
 const ctx=quizAudio,now=ctx.currentTime,osc=ctx.createOscillator(),gain=ctx.createGain();
 osc.type=type;osc.frequency.value=frequency;gain.gain.setValueAtTime(.0001,now);gain.gain.linearRampToValueAtTime(volume,now+.018);gain.gain.exponentialRampToValueAtTime(.0001,now+duration);osc.connect(gain);gain.connect(nightGain);osc.start(now);osc.stop(now+duration+.02);osc.onended=()=>{osc.disconnect();gain.disconnect()};
}
function nightStartAudio(){
 if(!nightActive||!nightSoundWanted||nightSoundEnabled)return;
 try{
  const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return;
  quizAudio??=new Context();quizAudio.resume().catch(()=>{});
  const ctx=quizAudio,source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),master=ctx.createGain();
  source.buffer=nightNoise(ctx);source.loop=true;filter.type='lowpass';filter.frequency.value=390;gain.gain.value=.055;master.gain.setValueAtTime(0,ctx.currentTime);master.gain.linearRampToValueAtTime(.26,ctx.currentTime+1.2);
  source.connect(filter);filter.connect(gain);gain.connect(master);master.connect(storyAudioOutput(ctx));source.start();nightSources=[source];nightGain=master;nightSoundEnabled=true;
  nightTickTimer=setInterval(()=>nightTone(720,.035,.009,'triangle'),1350);
  nightChirpTimer=setInterval(()=>{nightTone(2350,.22,.005);nightTimer(()=>nightTone(2600,.18,.003),240)},11000);
  updateAmbientToggle();
 }catch(error){console.warn('夜晚环境声未能播放',error);nightStopAudio()}
}
function nightStopAudio(){
 if(nightTickTimer!==null){clearInterval(nightTickTimer);nightTickTimer=null}if(nightChirpTimer!==null){clearInterval(nightChirpTimer);nightChirpTimer=null}
 nightSources.forEach(source=>{try{source.stop()}catch(error){}try{source.disconnect()}catch(error){}});nightSources=[];if(nightGain){nightGain.disconnect();nightGain=null}nightSoundEnabled=false;updateAmbientToggle();
}
function nightShuffle(items){const result=[...items];for(let i=result.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[result[i],result[j]]=[result[j],result[i]]}return result}
function nightScatterWords(){
 const places=nightShuffle([
  {x:'5%',y:'18%',dx:'20px',dy:'30px',tilt:'-10deg',size:'17px',depth:3},
  {x:'47%',y:'18%',dx:'-65px',dy:'43px',tilt:'8deg',size:'16px',depth:4},
  {x:'68%',y:'29%',dx:'-20px',dy:'10px',tilt:'-7deg',size:'18px',depth:2},
  {x:'62%',y:'37%',dx:'5px',dy:'-5px',tilt:'10deg',size:'16px',depth:5},
  {x:'3%',y:'44%',dx:'15px',dy:'6px',tilt:'-5deg',size:'18px',depth:2},
  {x:'31%',y:'43%',dx:'-35px',dy:'28px',tilt:'7deg',size:'16px',depth:4},
  {x:'29%',y:'57%',dx:'35px',dy:'-25px',tilt:'-9deg',size:'17px',depth:3},
  {x:'69%',y:'55%',dx:'-55px',dy:'0px',tilt:'6deg',size:'18px',depth:5},
  {x:'14%',y:'27%',dx:'10px',dy:'18px',tilt:'11deg',size:'16px',depth:5},
  {x:'76%',y:'20%',dx:'-23px',dy:'31px',tilt:'-12deg',size:'15px',depth:3},
  {x:'5%',y:'57%',dx:'46px',dy:'-17px',tilt:'8deg',size:'16px',depth:4},
  {x:'62%',y:'48%',dx:'-14px',dy:'12px',tilt:'-10deg',size:'16px',depth:6}
 ]);
 nightWordSlots.forEach((slot,index)=>{const place=places[index];slot.style.left=place.x;slot.style.right='auto';slot.style.top=place.y;slot.style.zIndex=String(place.depth);slot.style.setProperty('--near-x',place.dx);slot.style.setProperty('--near-y',place.dy);slot.style.setProperty('--tilt',place.tilt);slot.style.setProperty('--drift-time',`${2.1+index*.24}s`);slot.querySelector('.night-word-card').style.fontSize=place.size});
 return nightShuffle(nightWordSlots);
}
function nightBeginSecondAct(){
 if(!nightActive||nightPage.classList.contains('second-act'))return;
 nightPage.dataset.act='second';nightPage.classList.add('second-act');
 nightMemoryCards.forEach((card,index)=>nightTimer(()=>{card.classList.add('visible');nightTimer(()=>card.classList.add('floating'),700)},300+index*400));
 const gaps=[600,550,500,450,400,350,310,280,260,240,220],appearance=nightScatterWords();let time=1500;
 appearance.forEach((slot,index)=>{nightTimer(()=>slot.classList.add('visible'),time);if(index<gaps.length)time+=gaps[index]});
 nightTimer(()=>nightPage.classList.add('words-clustered'),time+650);
 nightTimer(()=>nightPage.classList.add('mind-heart-one'),time+1050);
 nightTimer(()=>nightPage.classList.add('mind-heart-two'),time+1950);
 nightTimer(()=>{nightPage.classList.add('organize-ready');nightOrganizeButton.disabled=false},time+2750);
}
function nightResetBuilder(){
 nightBuilderActive=false;nightPlacementBusy=false;nightSecondRowActive=false;nightDrag=null;nightIgnoreClickUntil=0;
 nightQuizSolved=false;nightOptions.forEach(option=>{option.disabled=false;option.classList.remove('wrong','correct');option.querySelector('.pg-peer-result').textContent='';option.removeAttribute('aria-pressed')});
 nightSentenceSlots.forEach(slot=>{slot.textContent='';slot.classList.remove('filled','current')});
 nightTrayCards.forEach(card=>{card.getAnimations().forEach(animation=>animation.cancel());card.disabled=true;card.classList.remove('used','dragging');card.style.transform=''});
 nightPage.classList.remove('third-act','first-complete','second-complete','after-sentence','fourth-ready','question-ready','question-solved');
}
function nightCurrentSlot(){
 const row=nightSecondRowActive?'2':'1';
 return nightSentenceSlots.find(slot=>slot.parentElement.dataset.row===row&&!slot.classList.contains('filled'))||null;
}
function nightActiveSlots(){return nightSentenceSlots.filter(slot=>slot.parentElement.dataset.row===(nightSecondRowActive?'2':'1')&&!slot.classList.contains('filled'))}
function nightMarkCurrentSlot(){nightSentenceSlots.forEach(slot=>slot.classList.toggle('current',slot===nightCurrentSlot()))}
function nightStartThirdAct(){
 if(!nightActive||nightPage.classList.contains('third-act'))return;
 nightOrganizeButton.disabled=true;nightBuilderActive=false;nightPage.dataset.act='third';nightPage.classList.add('third-act');nightPage.classList.remove('words-clustered');
 nightMemoryCards.forEach(card=>card.classList.remove('floating'));
 const shuffled=[...nightTrayCards];for(let i=shuffled.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]]}nightTray.replaceChildren(...shuffled);
 nightMarkCurrentSlot();nightTimer(()=>{nightBuilderActive=true;nightTrayCards.forEach(card=>card.disabled=false)},800);
 nightPage.dispatchEvent(new CustomEvent('night:third-act-started',{bubbles:true}));
}
function nightWrongCard(card,dx=0,dy=0){
 nightPlacementBusy=true;card.classList.remove('dragging');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const frames=reduced?[{transform:`translate(${dx}px,${dy}px)`},{transform:'translate(0,0)'}]:[{transform:`translate(${dx}px,${dy}px)`},{transform:`translate(${dx-5}px,${dy}px)`},{transform:`translate(${dx+5}px,${dy}px)`},{transform:`translate(${dx-3}px,${dy}px)`},{transform:'translate(0,0)'}];
 const animation=card.animate(frames,{duration:reduced?100:380,easing:'ease-in-out'});
 animation.finished.then(()=>{card.style.transform='';nightPlacementBusy=false}).catch(()=>{});
}
function nightFinishSentences(){
 nightBuilderActive=false;nightPage.classList.add('second-complete');nightSentenceSlots.forEach(slot=>slot.classList.remove('current'));nightTrayCards.forEach(card=>card.disabled=true);
 nightTimer(()=>nightPage.classList.add('after-sentence'),850);
 nightTimer(()=>{nightPage.dataset.act='fourth';nightPage.classList.add('fourth-ready');nightPage.dispatchEvent(new CustomEvent('night:fourth-act-ready',{bubbles:true}))},3050);
 nightTimer(()=>nightPage.classList.add('question-ready'),3450);
}
function nightAcceptCard(card,slot,dx=0,dy=0){
 nightPlacementBusy=true;card.classList.remove('dragging');
 const cardRect=card.getBoundingClientRect(),slotRect=slot.getBoundingClientRect();
 const toX=dx+(slotRect.left+slotRect.width/2-cardRect.left-cardRect.width/2),toY=dy+(slotRect.top+slotRect.height/2-cardRect.top-cardRect.height/2);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const animation=card.animate([{opacity:1,transform:`translate(${dx}px,${dy}px) scale(1)`},{opacity:.75,transform:`translate(${toX}px,${toY}px) scale(.88)`}],{duration:reduced?120:420,easing:'cubic-bezier(.22,.61,.36,1)',fill:'forwards'});
 animation.finished.then(()=>{
  if(!nightActive||!nightPage.classList.contains('third-act'))return;
  animation.cancel();card.style.transform='';card.classList.add('used');card.disabled=true;
  slot.textContent=card.dataset.word;slot.classList.add('filled');slot.classList.remove('current');
  if(nightSoundWanted)nightTone(610+nightSentenceSlots.indexOf(slot)*48,.32,.024,'triangle');
  nightPlacementBusy=false;
  if(nightSentenceSlots.slice(0,5).every(item=>item.classList.contains('filled'))&&!nightPage.classList.contains('first-complete')){
   nightPage.classList.add('first-complete');nightTimer(()=>{nightSecondRowActive=true;nightMarkCurrentSlot()},650);
  }else if(nightSentenceSlots.every(item=>item.classList.contains('filled'))){nightFinishSentences()}
  else nightMarkCurrentSlot();
 }).catch(()=>{});
}
function nightTryCard(card,slot,dx=0,dy=0){
 if(!nightBuilderActive||nightPlacementBusy||card.disabled||card.classList.contains('used'))return;
 if(!slot||slot.dataset.word!==card.dataset.word){nightWrongCard(card,dx,dy);return}
 nightAcceptCard(card,slot,dx,dy);
}
function nightNearestSlot(x,y){
 let nearest=null,best=70;
 for(const slot of nightActiveSlots()){
  const rect=slot.getBoundingClientRect(),cx=Math.max(rect.left,Math.min(x,rect.right)),cy=Math.max(rect.top,Math.min(y,rect.bottom)),distance=Math.hypot(x-cx,y-cy);
  if(distance<best){best=distance;nearest=slot}
 }
 return nearest;
}
nightTray.addEventListener('pointerdown',event=>{
 const card=event.target.closest('.night-tray-card');if(!card||!nightBuilderActive||nightPlacementBusy||card.disabled)return;
 event.stopPropagation();card.setPointerCapture(event.pointerId);nightDrag={card,x:event.clientX,y:event.clientY,dx:0,dy:0,moved:false};
});
nightTray.addEventListener('pointermove',event=>{
 if(!nightDrag||event.target!==nightDrag.card)return;event.stopPropagation();
 const drag=nightDrag;drag.dx=event.clientX-drag.x;drag.dy=event.clientY-drag.y;
 if(Math.hypot(drag.dx,drag.dy)>8)drag.moved=true;
 if(drag.moved){drag.card.classList.add('dragging');drag.card.style.transform=`translate(${drag.dx}px,${drag.dy}px) scale(1.05)`}
});
nightTray.addEventListener('pointerup',event=>{
 if(!nightDrag||event.target!==nightDrag.card)return;event.stopPropagation();const drag=nightDrag;nightDrag=null;
 if(!drag.moved)return;
 nightIgnoreClickUntil=performance.now()+450;
 const slot=nightNearestSlot(event.clientX,event.clientY);
 nightTryCard(drag.card,slot,drag.dx,drag.dy);
 if(!slot&&!nightPlacementBusy){drag.card.style.transform='';drag.card.classList.remove('dragging')}
});
nightTray.addEventListener('pointercancel',event=>{if(!nightDrag)return;event.stopPropagation();nightDrag.card.style.transform='';nightDrag.card.classList.remove('dragging');nightDrag=null});
nightTray.addEventListener('click',event=>{
 const card=event.target.closest('.night-tray-card');if(!card)return;event.stopPropagation();
 if(performance.now()<nightIgnoreClickUntil)return;
 nightTryCard(card,nightCurrentSlot());
});
nightOptions.forEach(option=>option.addEventListener('click',event=>{
 event.stopPropagation();
 if(!nightActive||!nightPage.classList.contains('question-ready')||!helpCardOverlay.hidden)return;
 if(nightQuizSolved){if(option.dataset.nightChoice==='A')showHelpCard('night');return}
 const correct=option.dataset.nightChoice==='A';
 nightOptions.forEach(item=>{item.classList.remove('wrong');if(item!==option){item.querySelector('.pg-peer-result').textContent='';item.removeAttribute('aria-pressed')}});
 option.classList.add(correct?'correct':'wrong');
 option.querySelector('.pg-peer-result').textContent=correct?'✓':'×';
 option.setAttribute('aria-pressed','true');
 if(correct){
  nightQuizSolved=true;nightPage.classList.add('question-solved');nightOptions.forEach(item=>item.disabled=item!==option);
  playQuizSound(true);
  nightTimer(()=>showHelpCard('night'),600);
 }
}));
function nightEnter(){
 nightLeave();nightActive=true;nightReady=false;nightSoundWanted=true;nightPage.classList.remove('heart-one','heart-two','gaze-lift','second-ready');nightTimer(nightStartAudio,900);
 nightTimer(()=>nightPage.classList.add('heart-one'),1250);
 nightTimer(()=>nightPage.classList.add('heart-two'),2150);
 nightTimer(()=>nightPage.classList.add('gaze-lift'),3650);
 nightTimer(()=>{nightReady=true;nightPage.classList.add('second-ready');nightPage.dispatchEvent(new CustomEvent('night:second-act-ready',{bubbles:true}));nightBeginSecondAct()},4300);
 updateAmbientToggle();
}
function nightOnCardClosed(){
 if(!nightActive||nightPage.classList.contains('ending-start'))return;
 nightPage.dataset.act='ending';nightPage.classList.add('ending-start');
 nightTimer(()=>nightPage.classList.add('ending-picture'),350);
 nightTimer(()=>{
  nightPage.classList.add('ending-lamp-low','ending-thought-one');
  if(nightGain&&quizAudio){const now=quizAudio.currentTime,level=nightGain.gain.value;nightGain.gain.cancelScheduledValues(now);nightGain.gain.setValueAtTime(level,now);nightGain.gain.linearRampToValueAtTime(.002,now+3.8)}
 },1400);
 nightTimer(()=>nightPage.classList.add('ending-thought-two'),2400);
 nightTimer(()=>nightPage.classList.add('ending-epilogue-one'),3800);
 nightTimer(()=>nightPage.classList.add('ending-epilogue-two'),4600);
 nightTimer(()=>nightPage.classList.add('ending-fadeout'),6900);
 nightTimer(()=>{nightStopAudio();go(15)},8400);
}
function nightLeave(){nightActive=false;nightTimers.forEach(clearTimeout);nightTimers.clear();nightStopAudio();nightPage.classList.remove('heart-one','heart-two','gaze-lift','second-ready','second-act','words-clustered','mind-heart-one','mind-heart-two','organize-ready','ending-start','ending-picture','ending-lamp-low','ending-thought-one','ending-thought-two','ending-epilogue-one','ending-epilogue-two','ending-fadeout');nightPage.removeAttribute('data-act');nightMemoryCards.forEach(card=>card.classList.remove('visible','floating'));nightWordSlots.forEach(slot=>slot.classList.remove('visible'));nightOrganizeButton.disabled=true;nightResetBuilder();nightReady=false}
function nightToggleSound(){nightSoundWanted=!nightSoundWanted;if(nightSoundWanted)nightStartAudio();else nightStopAudio();updateAmbientToggle()}
nightOrganizeButton.addEventListener('click',event=>{event.stopPropagation();nightStartThirdAct()});
document.querySelector('.bus-home-page').addEventListener('bus:next-scene-requested',()=>go(14));
new MutationObserver(()=>{if(stage.dataset.current==='14'){if(!nightActive)nightEnter()}else if(nightActive){if(stage.dataset.current==='15')setTimeout(()=>{if(stage.dataset.current!=='14'&&nightActive)nightLeave()},1000);else nightLeave()}}).observe(stage,{attributes:true,attributeFilter:['data-current']});
window.nightBedroom={enter:nightEnter,leave:nightLeave,onCardClosed:nightOnCardClosed,toggleSound:nightToggleSound,get active(){return nightActive},get soundEnabled(){return nightSoundEnabled},get secondActReady(){return nightReady},get thirdActReady(){return nightPage.classList.contains('third-act')},get fourthActReady(){return nightPage.classList.contains('fourth-ready')},get filledWords(){return nightSentenceSlots.map(slot=>slot.textContent)},get visibleWords(){return nightWordSlots.filter(slot=>slot.classList.contains('visible')).map(slot=>slot.textContent.trim())}};
if(new URLSearchParams(location.search).get('preview')==='night')requestAnimationFrame(()=>go(14));
