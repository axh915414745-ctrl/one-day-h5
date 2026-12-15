const finalPage=document.querySelector('.pg-final-page');
const finalNextBtn=document.getElementById('pgFinalNextBtn');
let finalActive=false,finalTimers=new Set(),finalSoundWanted=true,finalAudioRunning=false;
let finalNextRequested=false;
let finalAmbientSource=null,finalNoiseBuffer=null,finalFoleySources=[],finalFoleyInterval=null,finalMasterGain=null;

function finalTimer(fn,delay){const id=setTimeout(()=>{finalTimers.delete(id);if(finalActive)fn()},delay);finalTimers.add(id);return id}
function finalMakeNoise(ctx){
 const buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),data=buffer.getChannelData(0);
 let smooth=0;
 for(let i=0;i<data.length;i++){smooth=(smooth+(Math.random()*2-1)*.18)/1.18;data[i]=smooth}
 return buffer;
}
function finalFoley(duration,frequency,volume){
 if(!finalAudioRunning||!quizAudio||!finalNoiseBuffer||!finalMasterGain)return;
 const ctx=quizAudio,source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),now=ctx.currentTime;
 source.buffer=finalNoiseBuffer;source.loop=true;filter.type='lowpass';filter.frequency.value=frequency;
 gain.gain.setValueAtTime(.0001,now);gain.gain.linearRampToValueAtTime(volume,now+Math.min(.12,duration*.2));
 gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
 source.connect(filter);filter.connect(gain);gain.connect(finalMasterGain);
 source.start(now);source.stop(now+duration+.03);finalFoleySources.push(source);
 source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();finalFoleySources=finalFoleySources.filter(item=>item!==source)};
}
function finalSoundCycle(){
 finalFoley(1.18,430,.019);
 finalTimer(()=>finalFoley(.16,190,.028),500);
 finalTimer(()=>finalFoley(1.35,380,.014),1700);
 finalTimer(()=>finalFoley(.16,170,.024),2550);
}
function finalStartAudio(){
 if(finalAudioRunning||!finalSoundWanted||!finalActive)return;
 try{
  const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return;
  quizAudio??=new Context();quizAudio.resume().catch(()=>{});
  const ctx=quizAudio,ambient=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),ambientGain=ctx.createGain(),master=ctx.createGain();
  finalNoiseBuffer=finalMakeNoise(ctx);ambient.buffer=finalNoiseBuffer;ambient.loop=true;
  filter.type='lowpass';filter.frequency.value=650;
  ambientGain.gain.value=.014;master.gain.setValueAtTime(0,ctx.currentTime);master.gain.linearRampToValueAtTime(.45,ctx.currentTime+1);
  ambient.connect(filter);filter.connect(ambientGain);ambientGain.connect(master);master.connect(storyAudioOutput(ctx));
  ambient.start();finalAmbientSource=ambient;finalMasterGain=master;finalAudioRunning=true;
  finalSoundCycle();finalFoleyInterval=setInterval(()=>{if(finalActive&&finalAudioRunning)finalSoundCycle()},3500);
  updateAmbientToggle();
 }catch(error){console.warn('操场声音未能播放',error)}
}
function finalStopAudio(){
 if(finalFoleyInterval!==null){clearInterval(finalFoleyInterval);finalFoleyInterval=null}
 if(finalAmbientSource){try{finalAmbientSource.stop()}catch(error){}finalAmbientSource.disconnect();finalAmbientSource=null}
 finalFoleySources.forEach(source=>{try{source.stop()}catch(error){}});finalFoleySources=[];
 if(finalMasterGain){finalMasterGain.disconnect();finalMasterGain=null}
 finalNoiseBuffer=null;finalAudioRunning=false;
 updateAmbientToggle();
}
function finalEnter(){
 finalLeave();finalActive=true;finalNextRequested=false;finalNextBtn.disabled=true;finalPage.classList.remove('heart-one','heart-two','next-ready','chapter-ready');
 finalTimer(()=>{
  finalPage.classList.add('active');finalStartAudio();
  finalTimer(()=>finalPage.classList.add('heart-one'),1000);
  finalTimer(()=>{
   finalPage.classList.add('heart-two');
   finalTimer(()=>{finalPage.classList.add('next-ready');finalNextBtn.disabled=false},1600);
   finalTimer(()=>{
    finalPage.classList.add('chapter-ready');
    finalPage.dispatchEvent(new CustomEvent('playground:chapter-ready',{bubbles:true}));
   },3600);
  },2750);
 },700);
 updateAmbientToggle();
}
function finalLeave(){
 finalActive=false;finalTimers.forEach(clearTimeout);finalTimers.clear();finalStopAudio();
 finalNextBtn.disabled=true;finalNextBtn.classList.remove('pressed');
 finalPage.classList.remove('active','heart-one','heart-two','next-ready','chapter-ready');
}
function finalToggleSound(){finalSoundWanted=!finalSoundWanted;if(finalSoundWanted)finalStartAudio();else finalStopAudio();updateAmbientToggle()}
finalNextBtn.addEventListener('click',event=>{
 event.stopPropagation();if(!finalActive||finalNextBtn.disabled)return;
 finalNextRequested=true;finalNextBtn.classList.add('pressed');finalTimer(()=>finalNextBtn.classList.remove('pressed'),180);
 finalPage.dispatchEvent(new CustomEvent('playground:next-scene-requested',{bubbles:true}));
 go(12);
});
window.playgroundFinal={enter:finalEnter,leave:finalLeave,toggleSound:finalToggleSound,get active(){return finalActive},get soundEnabled(){return finalAudioRunning},get chapterReady(){return finalPage.classList.contains('chapter-ready')},get nextSceneRequested(){return finalNextRequested}};
