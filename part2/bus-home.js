const busPage=document.querySelector('.bus-home-page');
const busCompanionButton=document.getElementById('busCompanionButton');
const busBreathButton=document.getElementById('busBreathButton');
const busNextButton=document.getElementById('busNextButton');
let busActive=false,busStarted=false,busSoundWanted=true,busSoundEnabled=false,busChapterEnded=false;
let busBreaths=0,busHolding=false,busHoldTimer=null,busCompanionChosen=false;
const busTimers=new Set();
let busSources=[],busMaster=null,busMurmurGain=null,busAnnouncementTimer=null;

function busTimer(callback,delay){
 const id=setTimeout(()=>{busTimers.delete(id);if(busActive)callback()},delay);
 busTimers.add(id);return id;
}
function busNoise(ctx){
 const buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),data=buffer.getChannelData(0);
 let smooth=0;
 for(let i=0;i<data.length;i++){smooth=(smooth+(Math.random()*2-1)*.11)/1.11;data[i]=smooth*.45}
 return buffer;
}
function busSoftAnnouncement(){
 if(!busActive||busBreaths>=3||!busSoundEnabled||!quizAudio||!busMaster)return;
 const ctx=quizAudio,now=ctx.currentTime;
 for(const [frequency,offset] of [[392,0],[330,.25]]){
  const oscillator=ctx.createOscillator(),gain=ctx.createGain();
  oscillator.type='sine';oscillator.frequency.value=frequency;
  gain.gain.setValueAtTime(.0001,now+offset);
  gain.gain.linearRampToValueAtTime([.006,.004,.002][busBreaths],now+offset+.08);
  gain.gain.exponentialRampToValueAtTime(.0001,now+offset+.5);
  oscillator.connect(gain);gain.connect(busMaster);
  oscillator.start(now+offset);oscillator.stop(now+offset+.52);
  oscillator.onended=()=>{oscillator.disconnect();gain.disconnect()};
 }
}
function busStartAudio(){
 if(!busActive||!busSoundWanted||busSoundEnabled)return;
 try{
  const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return;
  quizAudio??=new Context();quizAudio.resume().catch(()=>{});
  const ctx=quizAudio,noise=busNoise(ctx),master=ctx.createGain();
  master.gain.setValueAtTime(0,ctx.currentTime);master.gain.linearRampToValueAtTime(.42,ctx.currentTime+1.2);
  master.connect(storyAudioOutput(ctx));busMaster=master;
  for(const [frequency,volume,isMurmur] of [[165,.032,false],[540,.022,true]]){
   const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
   source.buffer=noise;source.loop=true;filter.type=isMurmur?'bandpass':'lowpass';filter.frequency.value=frequency;
   gain.gain.value=volume;source.connect(filter);filter.connect(gain);gain.connect(master);source.start();
   busSources.push(source);if(isMurmur)busMurmurGain=gain;
  }
  busSoundEnabled=true;busTimer(busSoftAnnouncement,2800);
  busAnnouncementTimer=setInterval(busSoftAnnouncement,14500);
  if(busBreaths>0)busLowerAmbience(.2);
  updateAmbientToggle();
 }catch(error){console.warn('公交车环境声未能播放',error);busStopAudio()}
}
function busLowerAmbience(duration=1.5){
 if(!quizAudio||!busMurmurGain)return;
 const now=quizAudio.currentTime,gain=busMurmurGain.gain;
 if(typeof gain.cancelAndHoldAtTime==='function')gain.cancelAndHoldAtTime(now);
 else{const currentLevel=gain.value;gain.cancelScheduledValues(now);gain.setValueAtTime(currentLevel,now)}
 gain.linearRampToValueAtTime([.022,.014,.007,.0002][busBreaths],now+duration);
 if(busBreaths>=3&&busAnnouncementTimer!==null){clearInterval(busAnnouncementTimer);busAnnouncementTimer=null}
}
function busStopAudio(){
 if(busAnnouncementTimer!==null){clearInterval(busAnnouncementTimer);busAnnouncementTimer=null}
 busSources.forEach(source=>{try{source.stop()}catch(error){}try{source.disconnect()}catch(error){}});busSources=[];
 if(busMaster){busMaster.disconnect();busMaster=null}
 busMurmurGain=null;busSoundEnabled=false;updateAmbientToggle();
}
function busEnter(){
 busLeave();busActive=true;busStarted=false;busChapterEnded=false;busSoundWanted=true;busBreaths=0;busCompanionChosen=false;
 busPage.classList.remove('active','heart-one','heart-two','button-ready','companion-chosen','breath-ready','breath-started','breath-one','breath-two','breath-three','holding-breath','final-thought','next-ready');
 busCompanionButton.disabled=true;busBreathButton.disabled=true;busNextButton.disabled=true;
 busStartAudio();
 busTimer(()=>busPage.classList.add('active'),800);
 busTimer(()=>busPage.classList.add('heart-one'),1050);
 busTimer(()=>busPage.classList.add('heart-two'),1850);
 busTimer(()=>{busPage.classList.add('button-ready');busCompanionButton.disabled=false},2700);
 updateAmbientToggle();
}
function busChooseCompanion(){
 if(!busActive||busCompanionButton.disabled||busCompanionChosen)return;
 quizAudio?.resume().catch(()=>{});
 busCompanionChosen=true;busStarted=true;busCompanionButton.disabled=true;
 busPage.classList.add('companion-chosen');
 busTimer(()=>{busPage.classList.add('breath-ready');busBreathButton.disabled=false;updateBreathHint()},900);
}
function updateBreathHint(release=false){
 const label=busBreathButton.querySelector('.bus-hold-caption');
 const progress=busBreaths+'/3';
 label.textContent=busBreaths===3?'已完成 · '+progress
  :release?'松开，再长按 · '+progress:'长按至进度条走完 · '+progress;
 busBreathButton.setAttribute('aria-label',label.textContent);
}
function busCompleteBreath(){
 busHoldTimer=null;
 if(!busActive||!busHolding||busBreaths>=3)return;
 busBreaths++;updateBreathHint(true);
 busPage.classList.remove('breath-one','breath-two');
 busPage.classList.add(['breath-one','breath-two','breath-three'][busBreaths-1]);
 busLowerAmbience();
 if(busBreaths<3)return;
 busHolding=false;busBreathButton.classList.remove('holding');busPage.classList.remove('holding-breath');
 busBreathButton.disabled=true;
 busTimer(()=>busPage.classList.add('final-thought'),2600);
 busTimer(()=>{busPage.classList.add('next-ready');busNextButton.disabled=false;busChapterEnded=true;busPage.dispatchEvent(new CustomEvent('bus:chapter-ready',{bubbles:true}))},4100);
}
function busBeginHold(event){
 event?.stopPropagation();
 if(!busActive||!busCompanionChosen||busBreathButton.disabled||busHolding||busBreaths>=3)return;
 event?.preventDefault();
 if(event?.pointerId!==undefined)busBreathButton.setPointerCapture(event.pointerId);
 quizAudio?.resume().catch(()=>{});
 busHolding=true;busBreathButton.classList.remove('holding');busPage.classList.remove('holding-breath');void busBreathButton.offsetWidth;busBreathButton.classList.add('holding');busPage.classList.add('holding-breath');
 if(busBreaths===0)busPage.classList.add('breath-started');
 busHoldTimer=busTimer(busCompleteBreath,1200);
}
function busEndHold(event){
 event?.stopPropagation();
 if(!busHolding)return;
 if(busHoldTimer!==null){clearTimeout(busHoldTimer);busTimers.delete(busHoldTimer);busHoldTimer=null}
 busHolding=false;busBreathButton.classList.remove('holding');busPage.classList.remove('holding-breath');
 updateBreathHint();
 if(busBreaths===0)busPage.classList.remove('breath-started');
}
function busLeave(){
 busActive=false;busTimers.forEach(clearTimeout);busTimers.clear();busStopAudio();
 busCompanionButton.disabled=true;busBreathButton.disabled=true;busNextButton.disabled=true;busHolding=false;busHoldTimer=null;busCompanionChosen=false;busBreathButton.classList.remove('holding');busNextButton.classList.remove('pressed');
 busPage.classList.remove('active','heart-one','heart-two','button-ready','companion-chosen','breath-ready','breath-started','breath-one','breath-two','breath-three','holding-breath','final-thought','next-ready');
}
function busToggleSound(){busSoundWanted=!busSoundWanted;if(busSoundWanted)busStartAudio();else busStopAudio();updateAmbientToggle()}
busCompanionButton.addEventListener('click',event=>{event.stopPropagation();busChooseCompanion()});
busBreathButton.addEventListener('pointerdown',busBeginHold);
busBreathButton.addEventListener('pointerup',busEndHold);
busBreathButton.addEventListener('pointercancel',busEndHold);
busBreathButton.addEventListener('keydown',event=>{if((event.key==='Enter'||event.key===' ')&&!event.repeat)busBeginHold(event)});
busBreathButton.addEventListener('keyup',event=>{if(event.key==='Enter'||event.key===' ')busEndHold(event)});
busBreathButton.addEventListener('contextmenu',event=>event.preventDefault());
busBreathButton.addEventListener('click',event=>{event.stopPropagation();if(event.detail===0&&!busHolding&&busActive&&!busBreathButton.disabled){busHolding=true;busCompleteBreath();busHolding=false}});
busNextButton.addEventListener('click',event=>{event.stopPropagation();if(busNextButton.disabled)return;busNextButton.classList.add('pressed');busTimer(()=>busNextButton.classList.remove('pressed'),220);busPage.dispatchEvent(new CustomEvent('bus:next-scene-requested',{bubbles:true}))});
document.querySelector('.reading-corner-page').addEventListener('reading:next-scene-requested',()=>go(13));
new MutationObserver(()=>{
 if(stage.dataset.current==='13'){if(!busActive)busEnter()}
 else if(busActive)busLeave();
}).observe(stage,{attributes:true,attributeFilter:['data-current']});
window.busHomeScene={enter:busEnter,leave:busLeave,toggleSound:busToggleSound,get active(){return busActive},get started(){return busStarted},get companionChosen(){return busCompanionChosen},get breaths(){return busBreaths},get soundEnabled(){return busSoundEnabled},get chapterEnded(){return busChapterEnded}};
if(new URLSearchParams(location.search).get('preview')==='bus')requestAnimationFrame(()=>go(13));
