const observerPage=document.querySelector('.pg-observer-page');
const observerMotions=[...observerPage.querySelectorAll('.pg-observer-motion')];
const observerBubbles=[...observerPage.querySelectorAll('.pg-observer-speech')];
const observerLabel=observerPage.querySelector('.pg-observer-label');
const observerClips=[1,2,3].map(n=>{const clip=new Audio(`assets/peer-dialogue-${n}.wav`);clip.preload='auto';clip.volume=.42;clip.muted=ambientMuted;return clip});
let observerActive=false,observerSoundWanted=false,observerSoundEnabled=false,observerAdvanceRequested=false,observerTimers=new Set(),observerAudioQueue=Promise.resolve(),observerResolveVoice=null,observerPhase='idle';
function observerTimer(fn,delay){const id=setTimeout(()=>{observerTimers.delete(id);if(observerActive)fn()},delay);observerTimers.add(id)}
function observerVoice(index){
 if(!observerSoundEnabled)return;
 const clip=observerClips[index];
 observerAudioQueue=observerAudioQueue.catch(()=>{}).then(()=>new Promise(resolve=>{
  if(!observerActive||!observerSoundEnabled){resolve();return}
  clip.currentTime=0;observerResolveVoice=()=>{observerResolveVoice=null;resolve()};clip.onended=observerResolveVoice;clip.onerror=observerResolveVoice;
  clip.play().catch(resolve);
 }));
}
function observerEnter(){
 observerLeave();observerActive=true;observerPhase='transition';observerSoundEnabled=observerSoundWanted||!ambientMuted;observerSoundWanted=false;
 observerMotions[0].classList.add('active');
 // The composite illustration has no independent character layers; masked duplicates keep movement subtle.
 observerTimer(()=>{observerPhase='watching';observerMotions[1].classList.add('active','turned')},1050);
 observerTimer(()=>observerMotions[2].classList.add('active','turned'),1450);
 observerTimer(()=>observerMotions[3].classList.add('active','turned'),1850);
 observerTimer(()=>observerMotions[4].classList.add('active','turned'),2250);
 observerTimer(()=>observerMotions[5].classList.add('active','turned'),2650);
 [2850,3750,4650].forEach((delay,index)=>observerTimer(()=>{
  observerPhase='dialogue';observerBubbles[index].classList.add('show');observerVoice(index);
  if(index===2){const holdUntil=Date.now()+1200;observerAudioQueue.then(()=>observerTimer(observerConclude,Math.max(0,holdUntil-Date.now())))}
 },delay));
 updateAmbientToggle();
}
function observerConclude(){
 observerPhase='switch-cue';observerPage.classList.add('concluding');observerLabel.classList.add('show');
 observerLabel.disabled=false;
}
observerLabel.addEventListener('click',event=>{
 event.stopPropagation();
 if(!observerActive||observerPhase!=='switch-cue'||observerAdvanceRequested)return;
 observerAdvanceRequested=true;observerPhase='switching';observerLabel.disabled=true;go(10);
});
function observerLeave(){
 observerActive=false;observerPhase='idle';observerAdvanceRequested=false;observerLabel.disabled=true;observerTimers.forEach(clearTimeout);observerTimers.clear();
 observerClips.forEach(clip=>{clip.pause();clip.currentTime=0;clip.onended=null;clip.onerror=null});
 if(observerResolveVoice)observerResolveVoice();
 observerAudioQueue=Promise.resolve();observerSoundEnabled=false;
 observerMotions.forEach(el=>el.classList.remove('active','turned'));
 observerBubbles.forEach(el=>el.classList.remove('show'));
 observerPage.classList.remove('concluding');observerLabel.classList.remove('show');
 updateAmbientToggle();
}
function observerToggleSound(){
 if(!observerActive)return;
 observerSoundEnabled=!observerSoundEnabled;
 if(!observerSoundEnabled){observerClips.forEach(clip=>clip.pause());if(observerResolveVoice)observerResolveVoice()}
 updateAmbientToggle();
}
window.playgroundObserver={enter:observerEnter,leave:observerLeave,toggleSound:observerToggleSound,setSoundWanted(value){observerSoundWanted=Boolean(value)},get soundEnabled(){return observerSoundEnabled},get phase(){return observerPhase},get active(){return observerActive},get advanceRequested(){return observerAdvanceRequested}};
window.addEventListener('pagehide',observerLeave);
document.addEventListener('visibilitychange',()=>{if(document.hidden){observerClips.forEach(clip=>clip.pause())}});
