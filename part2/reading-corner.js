const readingPage=document.querySelector('.reading-corner-page');
let readingActive=false,readingSoundWanted=true,readingSoundEnabled=false;
const readingTimers=new Set();
let readingMaster=null,readingSources=[],readingBirdTimer=null;
const readingBubbles=[...readingPage.querySelectorAll('.reading-bubble')];
const readingViewed=new Set();
const readingFinished=new Set();
const readingInterestLayer=readingPage.querySelector('.reading-interests');
const readingPetalField=readingPage.querySelector('.reading-petal-field');
const readingResponse=readingPage.querySelector('.reading-response-thought');
const readingFocus=readingPage.querySelector('.reading-object-focus');
const readingFocusItems={book:readingPage.querySelector('.reading-focus-book'),pencils:readingPage.querySelector('.reading-focus-pencils')};
let readingFocusBusy=false,readingFocusAnimations=[],readingPetalFrame=null,readingCardQueued=false;
const readingOptions=[...readingPage.querySelectorAll('.reading-option')];
let readingQuizSolved=false;
const readingBirdButton=readingPage.querySelector('.reading-appeared-bird');
let readingBirdFlights=0,readingBirdBusy=false;
const readingEnding=readingPage.querySelector('.reading-ending');
const readingEndingUi=readingPage.querySelector('.reading-ending-ui');
const readingEndingNext=readingPage.querySelector('#readingEndingNext');

function readingTimer(callback,delay){
 const id=setTimeout(()=>{readingTimers.delete(id);if(readingActive)callback()},delay);
 readingTimers.add(id);return id;
}
function readingNoise(ctx,seconds=3){
 const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*seconds),ctx.sampleRate),data=buffer.getChannelData(0);
 let previous=0;
 for(let i=0;i<data.length;i++){previous=(previous+Math.random()*2-1)*.94;data[i]=previous*.25}
 return buffer;
}
function readingBird(){
 if(!readingActive||!readingSoundEnabled||!quizAudio||!readingMaster)return;
 const ctx=quizAudio,now=ctx.currentTime,osc=ctx.createOscillator(),gain=ctx.createGain();
 osc.type='sine';osc.frequency.setValueAtTime(1400,now);osc.frequency.exponentialRampToValueAtTime(2050,now+.11);osc.frequency.exponentialRampToValueAtTime(1560,now+.32);
 gain.gain.setValueAtTime(.0001,now);gain.gain.linearRampToValueAtTime(.018,now+.055);gain.gain.exponentialRampToValueAtTime(.0001,now+.39);
 osc.connect(gain);gain.connect(readingMaster);osc.start(now);osc.stop(now+.4);
 readingSources.push(osc);osc.onended=()=>{osc.disconnect();gain.disconnect();readingSources=readingSources.filter(source=>source!==osc)};
}
function readingStartAudio(){
 if(!readingActive||!readingSoundWanted||readingSoundEnabled)return;
 try{
  const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return;
  quizAudio??=new Context();quizAudio.resume().catch(()=>{});
  const ctx=quizAudio,master=ctx.createGain();readingMaster=master;
  master.gain.setValueAtTime(0,ctx.currentTime);master.gain.linearRampToValueAtTime(.42,ctx.currentTime+1.4);master.connect(storyAudioOutput(ctx));
  const noise=readingNoise(ctx);
  for(const [frequency,volume] of [[650,.023],[190,.018],[1050,.007]]){
   const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
   source.buffer=noise;source.loop=true;filter.type='lowpass';filter.frequency.value=frequency;gain.gain.value=volume;
   source.connect(filter);filter.connect(gain);gain.connect(master);source.start();readingSources.push(source);
  }
  readingSoundEnabled=true;readingBirdTimer=setInterval(readingBird,6200);readingTimer(readingBird,2200);
  updateAmbientToggle();
 }catch(error){console.warn('阅读角环境声未能播放',error);readingStopAudio()}
}
function readingStopAudio(){
 if(readingBirdTimer!==null){clearInterval(readingBirdTimer);readingBirdTimer=null}
 readingSources.forEach(source=>{try{source.stop()}catch(error){}try{source.disconnect()}catch(error){}});readingSources=[];
 if(readingMaster){readingMaster.disconnect();readingMaster=null}
 readingSoundEnabled=false;updateAmbientToggle();
}
function readingPopSound(){
 if(!readingSoundWanted||!readingSoundEnabled||!quizAudio||!readingMaster)return;
 const ctx=quizAudio,now=ctx.currentTime,osc=ctx.createOscillator(),gain=ctx.createGain();
 osc.type='sine';osc.frequency.setValueAtTime(510,now);osc.frequency.exponentialRampToValueAtTime(260,now+.12);
 gain.gain.setValueAtTime(.0001,now);gain.gain.linearRampToValueAtTime(.025,now+.012);gain.gain.exponentialRampToValueAtTime(.0001,now+.16);
 osc.connect(gain);gain.connect(readingMaster);osc.start(now);osc.stop(now+.17);
 osc.onended=()=>{osc.disconnect();gain.disconnect()};
}
function readingWingSound(){
 if(!readingSoundWanted||!readingSoundEnabled||!quizAudio||!readingMaster)return;
 const ctx=quizAudio,now=ctx.currentTime,source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
 source.buffer=readingNoise(ctx,.28);filter.type='lowpass';filter.frequency.value=850;
 gain.gain.setValueAtTime(.0001,now);gain.gain.linearRampToValueAtTime(.014,now+.08);gain.gain.exponentialRampToValueAtTime(.0001,now+.27);
 source.connect(filter);filter.connect(gain);gain.connect(readingMaster);source.start(now);source.stop(now+.28);
 source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect()};
}
function readingBirdIntro(){
 readingBirdButton.dataset.frame='0';readingBirdButton.disabled=true;
 readingBirdButton.classList.add('bird-turning');
 readingShowResponse('你也来啦。');
 readingTimer(()=>{readingBirdButton.classList.remove('bird-turning');readingBirdFly()},1200);
}
function readingShowResponse(message){
 readingResponse.textContent=message;readingPage.classList.add('has-response');
}
function readingRestoreBubble(interest){
 const bubble=readingBubbles.find(item=>item.dataset.interest===interest);
 if(!bubble)return;
 bubble.classList.remove('popping','floating');bubble.classList.add('visible','viewed');bubble.disabled=true;
 readingTimer(()=>bubble.classList.add('floating'),460);
}
function readingFinishInterest(interest){
 if(readingFinished.has(interest))return;
 readingFinished.add(interest);readingRestoreBubble(interest);
 if(readingFinished.size===readingBubbles.length&&!readingCardQueued){
  readingCardQueued=true;readingThirdAct();
  readingTimer(()=>readingPage.classList.add('question-ready'),650);
 }
}
function readingBirdFly(){
 if(!readingActive||!readingPage.classList.contains('effect-bird')||readingBirdBusy||readingBirdFlights>=1)return;
 readingBirdFlights++;readingBirdBusy=true;readingBirdButton.disabled=true;
 readingBirdButton.dataset.frame='0';readingBirdButton.classList.add('bird-flying');
 readingBird();readingWingSound();
 readingTimer(()=>readingBirdButton.dataset.frame='1',125);
 readingTimer(()=>readingBirdButton.dataset.frame='2',250);
 readingTimer(()=>readingBirdButton.dataset.frame='3',375);
 readingTimer(()=>{
  readingBirdButton.classList.remove('bird-flying');readingBirdButton.classList.add('bird-gone');readingBirdBusy=false;
  readingFinishInterest('bird');
 },500);
}
function readingStartPetals(){
 const configs=[
  {left:13,top:0,end:.72,duration:4400,delay:0,sway:16,endX:-9,startRot:-18,endRot:142,image:'0%'},
  {left:26,top:0,end:.81,duration:6200,delay:380,sway:-21,endX:12,startRot:12,endRot:206,image:'50%'},
  {left:59,top:.30,end:.68,duration:4900,delay:220,sway:19,endX:-11,startRot:-8,endRot:124,image:'100%'},
  {left:68,top:.28,end:.76,duration:6900,delay:760,sway:-18,endX:16,startRot:24,endRot:218,image:'0%'},
  {left:76,top:.32,end:.84,duration:5600,delay:520,sway:23,endX:-7,startRot:-12,endRot:178,image:'50%'},
  {left:40,top:0,end:.67,duration:5300,delay:990,sway:-15,endX:21,startRot:8,endRot:108,image:'100%'}
 ];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const height=readingPage.getBoundingClientRect().height;
 let ended=0,thoughtShown=false;
 readingPetalField.replaceChildren();
 const petals=configs.map((config,index)=>{
  const petal=document.createElement('button');petal.type='button';petal.className='reading-petal';
  petal.setAttribute('aria-label','轻轻碰一下飘落的花瓣');
  petal.innerHTML='<span class="reading-petal-art" aria-hidden="true"></span>';
  for(const [name,value] of Object.entries({
   '--left':`${config.left}%`,'--top':config.top?`${config.top*100}%`:'0px',
   '--duration':`${config.duration}ms`,'--delay':`${config.delay}ms`,
   '--travel':`${Math.round(height*(config.end-config.top))}px`,
   '--sway':`${config.sway}px`,'--end-x':`${config.endX}px`,
   '--start-rot':`${config.startRot}deg`,'--end-rot':`${config.endRot}deg`,
   '--petal-image':config.image
  }))petal.style.setProperty(name,value);
  petal.addEventListener('click',event=>{
   event.stopPropagation();if(petal.classList.contains('is-paused'))return;
   petal.classList.add('is-paused');
   readingTimer(()=>petal.classList.remove('is-paused'),400);
  });
  petal.addEventListener('animationend',event=>{
   if(event.animationName!=='reading-independent-petal')return;
   petal.remove();ended++;
   if(ended===configs.length)readingFinishInterest('petals');
  });
  readingPetalField.appendChild(petal);
  readingTimer(()=>petal.classList.add('is-active'),reduced?0:config.delay+100);
  return petal;
 });
 if(reduced){readingTimer(()=>readingShowResponse('这片花瓣，慢慢地落下来了。'),300);return}
 function watchDesk(){
  if(!readingActive||thoughtShown)return;
  const deskY=readingPage.getBoundingClientRect().top+height*.51;
  if(petals.some(petal=>petal.isConnected&&Number(getComputedStyle(petal).opacity)>.2&&petal.getBoundingClientRect().bottom>=deskY)){
   thoughtShown=true;readingShowResponse('这片花瓣，慢慢地落下来了。');return;
  }
  readingPetalFrame=requestAnimationFrame(watchDesk);
 }
 readingPetalFrame=requestAnimationFrame(watchDesk);
}
function readingFocusObject(interest){
 if(!readingActive)return;
 const item=readingFocusItems[interest],stageRect=readingPage.getBoundingClientRect(),rect=item.getBoundingClientRect();
 const dx=stageRect.left+stageRect.width*.5-(rect.left+rect.width*.5);
 const dy=stageRect.top+stageRect.height*.42-(rect.top+rect.height*.5);
 const scale=interest==='book'?2.2:3.25;
 const target=`translate(${dx}px,${dy}px) scale(${scale})`;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const enterTime=reduced?180:620,actionTime=reduced?220:interest==='book'?750:700,exitTime=reduced?180:620;
 item.style.opacity='1';readingFocus.classList.add('focus-active',`focus-${interest}`);
 const enter=item.animate([{transform:'translate(0,0) scale(1)',opacity:.45},{transform:target,opacity:1}],{duration:enterTime,easing:'cubic-bezier(.22,.61,.36,1)',fill:'forwards'});
 readingFocusAnimations.push(enter);
 readingTimer(()=>{
  if(!readingActive)return;
  item.classList.add(interest==='book'?'flipping':'jumping');
  readingTimer(()=>{
   item.classList.remove('flipping','jumping');
   const exit=item.animate([{transform:target,opacity:1},{transform:'translate(0,0) scale(1)',opacity:.55}],{duration:exitTime,easing:'cubic-bezier(.22,.61,.36,1)',fill:'forwards'});
   readingFocusAnimations.push(exit);
   readingTimer(()=>{
    enter.cancel();exit.cancel();item.style.opacity='';readingFocus.classList.remove('focus-active',`focus-${interest}`);
    readingInterestLayer.classList.remove('locked');readingFocusBusy=false;
    readingFinishInterest(interest);
   },exitTime);
  },actionTime);
 },enterTime);
}
function readingSecondAct(){
 readingPage.classList.add('second-act');
 readingPage.classList.remove('second-pending');
 readingBubbles.forEach((bubble,index)=>readingTimer(()=>{
  bubble.classList.add('visible');
  readingTimer(()=>{if(!bubble.classList.contains('popping'))bubble.classList.add('floating')},450);
 },index*300));
 readingTimer(()=>readingPage.classList.add('second-thought'),300);
 readingTimer(()=>readingPage.classList.add('second-hint'),900);
}
function readingThirdAct(){
 readingPage.classList.add('act-three');
 readingPage.dispatchEvent(new CustomEvent('reading:third-act-ready',{bubbles:true}));
}
function readingCardClosed(){
 if(!readingActive)return;
 readingPage.classList.add('chapter-ending','ending-visible');
 readingEnding.setAttribute('aria-hidden','false');
 readingEndingUi.setAttribute('aria-hidden','false');
 readingTimer(()=>readingPage.classList.add('ending-thought-one'),700);
 readingTimer(()=>readingPage.classList.add('ending-thought-two'),1900);
 readingTimer(()=>{readingPage.classList.add('ending-next-ready');readingEndingNext.disabled=false},5500);
 readingPage.dispatchEvent(new CustomEvent('reading:chapter-ending',{bubbles:true}));
}
readingEndingNext.addEventListener('click',event=>{
 event.stopPropagation();
 if(readingEndingNext.disabled)return;
 readingEndingNext.classList.add('pressed');
 readingTimer(()=>readingEndingNext.classList.remove('pressed'),250);
 readingPage.dispatchEvent(new CustomEvent('reading:next-scene-requested',{bubbles:true}));
});
readingBubbles.forEach(bubble=>bubble.addEventListener('click',event=>{
 event.stopPropagation();
 const interest=bubble.dataset.interest;
 if(!readingActive||readingFocusBusy||!readingPage.classList.contains('second-act')||readingViewed.has(interest)||!bubble.classList.contains('visible'))return;
 if(interest==='book'||interest==='pencils'){readingFocusBusy=true;readingInterestLayer.classList.add('locked')}
 readingViewed.add(interest);bubble.classList.remove('floating');bubble.classList.add('popping');bubble.disabled=true;
 readingPopSound();
 readingTimer(()=>{
  bubble.classList.remove('visible');
  if(interest==='bird'||interest==='petals')readingPage.classList.add(`effect-${interest}`);
  if(interest==='bird')readingBirdIntro();
  if(interest==='petals')readingStartPetals();
  if(interest==='book'||interest==='pencils')readingFocusObject(interest);
 },350);
}));
readingOptions.forEach(option=>option.addEventListener('click',event=>{
 event.stopPropagation();
 if(!readingActive||!readingPage.classList.contains('question-ready'))return;
 if(readingQuizSolved){if(option.dataset.readingChoice==='B'&&helpCardOverlay.hidden)showHelpCard('reading');return}
 const correct=option.dataset.readingChoice==='B';
 readingOptions.forEach(item=>{
  item.classList.remove('wrong');
  if(item!==option){item.querySelector('.pg-peer-result').textContent='';item.removeAttribute('aria-pressed')}
 });
 option.classList.add(correct?'correct':'wrong');
 option.querySelector('.pg-peer-result').textContent=correct?'✓':'×';
 option.setAttribute('aria-pressed','true');
 if(correct){
  readingQuizSolved=true;readingPage.classList.add('question-solved');
  readingOptions.forEach(item=>item.disabled=item!==option);
  playQuizSound(true);
  readingTimer(()=>showHelpCard('reading'),600);
 }
}));
function readingEnter(){
 readingLeave();readingActive=true;stage.classList.remove('reading-transition-done');
 readingViewed.clear();readingFinished.clear();readingCardQueued=false;readingFocusBusy=false;readingInterestLayer.classList.remove('locked');readingPetalField.replaceChildren();
 readingBirdFlights=0;readingBirdBusy=false;readingBirdButton.disabled=true;readingBirdButton.dataset.frame='0';readingBirdButton.classList.remove('bird-turning','bird-flying','bird-away','bird-returning','bird-gone');
 readingBubbles.forEach(bubble=>{bubble.disabled=false;bubble.classList.remove('visible','floating','popping','viewed')});
 readingQuizSolved=false;readingOptions.forEach(option=>{option.disabled=false;option.classList.remove('wrong','correct');option.querySelector('.pg-peer-result').textContent='';option.removeAttribute('aria-pressed')});
 readingResponse.textContent='';readingPage.classList.remove('active','heart-one','heart-two','second-pending','second-act','second-thought','second-hint','act-three','effect-bird','effect-petals','effect-pencils','effect-book','has-response','question-ready','question-solved','chapter-ending','ending-visible','ending-thought-one','ending-thought-two','ending-next-ready');
 readingEnding.setAttribute('aria-hidden','true');readingEndingUi.setAttribute('aria-hidden','true');readingEndingNext.disabled=true;readingEndingNext.classList.remove('pressed');
 readingStartAudio();
 readingTimer(()=>{stage.classList.add('reading-transition-done');readingPage.classList.add('active')},800);
 readingTimer(()=>readingPage.classList.add('heart-one'),1250);
 readingTimer(()=>readingPage.classList.add('heart-two'),2150);
 readingTimer(()=>{
  readingPage.classList.add('second-pending');
  readingPage.dispatchEvent(new CustomEvent('reading:second-act-ready',{bubbles:true}));
  readingSecondAct();
 },3700);
 updateAmbientToggle();
}
function readingLeave(){
 readingActive=false;readingTimers.forEach(clearTimeout);readingTimers.clear();readingStopAudio();
 if(readingPetalFrame!==null){cancelAnimationFrame(readingPetalFrame);readingPetalFrame=null}
 readingFocusAnimations.forEach(animation=>animation.cancel());readingFocusAnimations=[];
 readingFocus.classList.remove('focus-active','focus-book','focus-pencils');Object.values(readingFocusItems).forEach(item=>{item.style.opacity='';item.classList.remove('flipping','jumping')});
 readingInterestLayer.classList.remove('locked');readingPetalField.replaceChildren();readingFocusBusy=false;
 readingBirdButton.disabled=true;readingBirdButton.dataset.frame='0';readingBirdButton.classList.remove('bird-turning','bird-flying','bird-away','bird-returning','bird-gone');
 readingPage.classList.remove('active','heart-one','heart-two','second-pending','second-act','second-thought','second-hint','act-three','effect-bird','effect-petals','effect-pencils','effect-book','has-response','question-ready','question-solved','chapter-ending','ending-visible','ending-thought-one','ending-thought-two','ending-next-ready');
 readingEnding.setAttribute('aria-hidden','true');readingEndingUi.setAttribute('aria-hidden','true');readingEndingNext.disabled=true;readingEndingNext.classList.remove('pressed');
 stage.classList.remove('reading-transition-done');
}
function readingToggleSound(){readingSoundWanted=!readingSoundWanted;if(readingSoundWanted)readingStartAudio();else readingStopAudio();updateAmbientToggle()}
window.readingCorner={enter:readingEnter,leave:readingLeave,toggleSound:readingToggleSound,onCardClosed:readingCardClosed,get active(){return readingActive},get soundEnabled(){return readingSoundEnabled},get secondActReady(){return readingPage.classList.contains('second-act')},get thirdActReady(){return readingPage.classList.contains('act-three')},get questionReady(){return readingPage.classList.contains('question-ready')},get questionSolved(){return readingQuizSolved},get viewedInterests(){return [...readingViewed]},get finishedInterests(){return [...readingFinished]},get birdFlights(){return readingBirdFlights}};
