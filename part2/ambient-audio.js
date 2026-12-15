const ambientAudio=document.createElement('audio');
ambientAudio.id='ambientAudio';
ambientAudio.src='assets/restaurant-ambience.mp3';
ambientAudio.loop=true;
ambientAudio.preload='auto';
ambientAudio.volume=0.12;
stage.appendChild(ambientAudio);

const ambientToggle=document.createElement('button');
ambientToggle.id='ambientToggle';
ambientToggle.className='ambient-toggle';
ambientToggle.type='button';
stage.appendChild(ambientToggle);

const incomingSound=new URLSearchParams(location.search).get('sound');
let ambientMuted=(new URLSearchParams(location.search).get('sound')||sessionStorage.getItem('story-sound'))==='off';
let ambientResumeAfterPlayground=false;
const storyAudioMasters=new Map();
function storyAudioOutput(context){
 if(!storyAudioMasters.has(context)){
  const gain=context.createGain();
  gain.gain.value=ambientMuted?0:1;
  gain.connect(context.destination);
  storyAudioMasters.set(context,gain);
 }
 return storyAudioMasters.get(context);
}
let lowerMusicTimer=null,lowerMusicStep=0,lowerMusicUnlocked=false;
const lowerMusicNodes=new Set();
function stopLowerMusic(){
 clearInterval(lowerMusicTimer);lowerMusicTimer=null;
 lowerMusicNodes.forEach(node=>{try{node.stop()}catch{}});lowerMusicNodes.clear();
}
function playLowerMusic(){
 if(ambientMuted||document.hidden||lowerMusicTimer!==null)return;
 const Context=window.AudioContext||window.webkitAudioContext;
 if(!Context)return;
 quizAudio??=new Context();
 quizAudio.resume().catch(()=>{});
 lowerMusicUnlocked=true;
 const phrase=()=>window.playStoryMusicPhrase(quizAudio,storyAudioOutput(quizAudio),lowerMusicNodes,lowerMusicStep++,Number(stage.dataset.current)>=13);
 phrase();
 lowerMusicTimer=setInterval(phrase,6800);
}
function updateAmbientToggle(){
 ambientToggle.textContent=ambientMuted?'声音：关':'声音：开';
 ambientToggle.setAttribute('aria-pressed',String(!ambientMuted));
}
function pauseRestaurantForPlayground(){
  ambientResumeAfterPlayground=ambientResumeAfterPlayground||(!ambientAudio.paused&&!ambientMuted);
  ambientAudio.pause();
  updateAmbientToggle();
}
function resumeRestaurantAfterPlayground(){
  const shouldResume=ambientResumeAfterPlayground;
  ambientResumeAfterPlayground=false;
  if(shouldResume&&!ambientMuted)startAmbientAudio();
  else updateAmbientToggle();
}
async function startAmbientAudio(){
  if(Number(stage.dataset.current)>=7||ambientMuted||!ambientAudio.paused)return;
  try{await ambientAudio.play()}catch(error){/* 浏览器会等待下一次用户操作 */}
  updateAmbientToggle();
}
ambientToggle.addEventListener('pointerdown',event=>event.stopPropagation());
ambientToggle.addEventListener('pointerup',event=>event.stopPropagation());
ambientToggle.addEventListener('click',event=>{
  event.stopPropagation();
  ambientMuted=!ambientMuted;
  sessionStorage.setItem('story-sound',ambientMuted?'off':'on');
  const url=new URL(location.href);
  url.searchParams.set('sound',ambientMuted?'off':'on');
  history.replaceState(history.state,'',url);
  storyAudioMasters.forEach(gain=>gain.gain.value=ambientMuted?0:1);
  observerClips.forEach(clip=>clip.muted=ambientMuted);
  if(ambientMuted){ambientAudio.pause();stopLowerMusic();}
  else{
   playLowerMusic();
   if(stage.dataset.current==='9'&&!window.playgroundObserver.soundEnabled)window.playgroundObserver.toggleSound();
   if(stage.dataset.current==='8'&&!window.playgroundThird.soundEnabled)window.playgroundThird.toggleSound();
   startAmbientAudio();
  }
  updateAmbientToggle();
});
stage.addEventListener('pointerdown',event=>{
  if(event.target.closest('#ambientToggle'))return;
  playLowerMusic();
  startAmbientAudio();
},{capture:true});
document.addEventListener('keydown',event=>{
  if(event.repeat||(event.target instanceof Element&&event.target.closest('#ambientToggle')))return;
  if(['Enter',' ','ArrowDown','PageDown'].includes(event.key)){playLowerMusic();startAmbientAudio();}
},{capture:true});
ambientAudio.addEventListener('play',updateAmbientToggle);
ambientAudio.addEventListener('pause',updateAmbientToggle);
window.addEventListener('pagehide',()=>{ambientAudio.pause();stopLowerMusic()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){ambientAudio.pause();stopLowerMusic()}else if(lowerMusicUnlocked)playLowerMusic();});
updateAmbientToggle();
