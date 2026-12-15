const thirdPage=document.querySelector('.pg-third-page');
const thirdDepth=document.getElementById('pgSceneDepth');
const thirdShake=document.getElementById('pgSceneShake');
const thirdOverlay=document.getElementById('pgPressureOverlay');
const thirdFragments=[...document.querySelectorAll('.pg-mind-fragment')];
const thirdHands=document.getElementById('pgThirdHands');
const thirdHint=document.getElementById('pgHandsHint');
const thirdThought=document.getElementById('pgThirdThought');
const thirdZone=document.getElementById('pgRegulationZone');
const thirdTip=document.getElementById('pgRegulationTip');
const thirdTimers=new Set(),thirdAnimations=new Set(),thirdSoundLoops=new Set();
const thirdScales=[1.08,1.062,1.044,1.026,1.008,.994,.984,.976,.970];
const thirdOverlayLevels=[.38,.46,.54,.62,.70,.80,.90,1];
const thirdIntervals=[650,560,480,400,340,280,220];
const thirdExitVectors=[[-.5,-.5],[.5,-.5],[-.65,-.08],[.65,-.08],[0,-.55],[-.5,.45],[.5,.45],[0,0]];
let thirdActive=false,thirdPhase='idle',thirdShown=0,thirdRounds=0,thirdShakeLoop=null,thirdImpact=null,thirdTremorAmplitude=0;
let thirdGathered=[];
let thirdSoundEnabled=false,thirdAudioContext=null,thirdMaster=null,thirdTracking=false,thirdNeed='right';
const thirdReduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function thirdTimer(fn,delay){
 const id=setTimeout(()=>{thirdTimers.delete(id);if(thirdActive)fn()},delay);
 thirdTimers.add(id);return id;
}
function thirdAnimate(element,frames,options,onFinish){
 const animation=element.animate(frames,options);thirdAnimations.add(animation);
 animation.addEventListener('finish',()=>{if(onFinish)onFinish();thirdAnimations.delete(animation);animation.cancel()},{once:true});
 return animation;
}
function thirdSetOverlay(value,duration=300){
 thirdOverlay.style.transitionDuration=duration+'ms';
 thirdOverlay.style.setProperty('--overlay-level',String(value));
}
function thirdStepBack(index){
 const from=thirdScales[index],to=thirdScales[index+1];
 thirdDepth.style.transform=`scale(${to})`;
 if(thirdReduced())return;
 thirdAnimate(thirdDepth,[
  {transform:`scale(${from})`,offset:0},
  {transform:`scale(${to-.004})`,offset:.72},
  {transform:`scale(${to+.004})`,offset:.88},
  {transform:`scale(${to})`,offset:1}
 ],{duration:320,easing:'ease-out'});
}
function thirdStartTremor(amplitude=1.2,duration=480){
 if(thirdReduced()||!thirdActive)return;
 if(thirdShakeLoop&&thirdTremorAmplitude===amplitude)return;
 if(thirdShakeLoop){thirdShakeLoop.cancel();thirdAnimations.delete(thirdShakeLoop)}
 thirdTremorAmplitude=amplitude;
 thirdShakeLoop=thirdShake.animate([
  {transform:'translate3d(0,0,0)',offset:0},
  {transform:`translate3d(${-amplitude}px,${(amplitude/3).toFixed(2)}px,0)`,offset:.2},
  {transform:`translate3d(${amplitude}px,${(-amplitude/3).toFixed(2)}px,0)`,offset:.4},
  {transform:`translate3d(${(-amplitude*.75).toFixed(2)}px,${(-amplitude/3).toFixed(2)}px,0)`,offset:.6},
  {transform:`translate3d(${(amplitude*.75).toFixed(2)}px,${(amplitude/3).toFixed(2)}px,0)`,offset:.8},
  {transform:'translate3d(0,0,0)',offset:1}
 ],{duration,iterations:Infinity,easing:'linear'});
 thirdAnimations.add(thirdShakeLoop);
}
function thirdImpactShake(index){
 if(thirdReduced())return;
 if(thirdImpact){thirdImpact.cancel();thirdAnimations.delete(thirdImpact)}
 const max=index<2?2:index<5?3:4,f=max/3;
 thirdImpact=thirdAnimate(thirdShake,[
  {translate:'0 0',offset:0},
  {translate:`${-3*f}px ${f}px`,offset:.18},
  {translate:`${3*f}px ${-f}px`,offset:.36},
  {translate:`${-2*f}px ${-f}px`,offset:.54},
  {translate:`${2*f}px ${f}px`,offset:.72},
  {translate:'0 0',offset:1}
 ],{duration:280,easing:'linear'},()=>thirdImpact=null);
}
function thirdStopTremor(){
 if(thirdShakeLoop){thirdShakeLoop.cancel();thirdAnimations.delete(thirdShakeLoop);thirdShakeLoop=null}
 if(thirdImpact){thirdImpact.cancel();thirdAnimations.delete(thirdImpact);thirdImpact=null}
 thirdTremorAmplitude=0;
 thirdShake.style.transform='translate3d(0,0,0)';
}
function thirdShowFragment(index){
 if(!thirdActive||thirdPhase!=='bursting')return;
 const element=thirdFragments[index],angle=getComputedStyle(element).getPropertyValue('--end-rotate').trim()||'0deg';
 element.classList.add('shown','burst');thirdShown=index+1;
 thirdSetOverlay(thirdOverlayLevels[index]);thirdStepBack(index);thirdStartTremor();thirdImpactShake(index);
 if(!thirdReduced()){
  const style=getComputedStyle(element),x=style.getPropertyValue('--burst-x').trim(),y=style.getPropertyValue('--burst-y').trim(),start=style.getPropertyValue('--start-rotate').trim();
  thirdAnimate(element,[
   {opacity:0,transform:`translate3d(${x},${y},0) scale(.25) rotate(${start})`,offset:0},
   {opacity:1,transform:`translate3d(0,0,0) scale(1.12) rotate(${angle})`,offset:.7},
   {opacity:1,transform:`translate3d(0,0,0) scale(1) rotate(${angle})`,offset:1}
  ],{duration:300,easing:'cubic-bezier(.18,.89,.32,1.28)'});
 }else{
  thirdAnimate(element,[{opacity:0},{opacity:1}],{duration:180,easing:'ease-out'});
 }
}
function thirdChaosGather(){
 if(!thirdActive)return;
 thirdPhase='chaos-gather';thirdPage.classList.remove('holding');thirdPage.classList.add('chaos-gather');
 if(!thirdReduced())thirdStartTremor(5,240);
 if(thirdSoundEnabled){thirdTone(105,.22,.012);thirdNoise(.32,.007,640);thirdNoise(.18,.004,270)}
 const pageRect=thirdPage.getBoundingClientRect(),cx=pageRect.left+pageRect.width*.5,cy=pageRect.top+pageRect.height*.47;
 thirdGathered=thirdFragments.map((element,index)=>{
  const rect=element.getBoundingClientRect(),base=parseFloat(getComputedStyle(element).getPropertyValue('--end-rotate'))||0;
  const narrow=thirdReduced()?.15:1;
  const dx=((cx-rect.left-rect.width/2)+(Math.random()-.5)*70)*narrow;
  const dy=((cy-rect.top-rect.height/2)+(Math.random()-.5)*60)*narrow;
  const rotate=base+(thirdReduced()?0:(Math.random()-.5)*24);
  const scale=thirdReduced()?1:.95+Math.random()*.17;
  const target=`translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0) scale(${scale.toFixed(3)}) rotate(${rotate.toFixed(1)}deg)`;
  element.style.transform=target;
  thirdAnimate(element,[{transform:`translate3d(0,0,0) scale(1) rotate(${base}deg)`},{transform:target}],{duration:450,easing:'cubic-bezier(.2,.7,.3,1)'});
  return {dx,dy,rotate,scale};
 });
 thirdTimer(thirdReduced()?thirdScatter:thirdChaosTremble,450);
}
function thirdChaosTremble(){
 if(!thirdActive)return;thirdPhase='chaos-tremble';thirdPage.classList.remove('chaos-gather');thirdPage.classList.add('chaos-tremble');
 thirdFragments.forEach((element,index)=>{
  const x=(Math.random()-.5)*16,y=(Math.random()-.5)*12,r=(Math.random()-.5)*8;
  thirdAnimate(element,[
   {translate:'0 0',rotate:'0deg',scale:1,offset:0},
   {translate:`${x.toFixed(1)}px ${y.toFixed(1)}px`,rotate:`${r.toFixed(1)}deg`,scale:index===7?1.22:index%2?1.15:.88,offset:.35},
   {translate:`${(-x*.8).toFixed(1)}px ${(-y*.8).toFixed(1)}px`,rotate:`${(-r*.8).toFixed(1)}deg`,scale:index===7?1.12:1,offset:.7},
   {translate:'0 0',rotate:'0deg',scale:1,offset:1}
  ],{duration:305,delay:index*6,easing:'linear'});
 });
 thirdTimer(thirdScatter,350);
}
function thirdScatter(){
 if(!thirdActive)return;
 thirdPhase='scattering';thirdPage.classList.remove('chaos-gather','chaos-tremble');thirdPage.classList.add('chaos-scatter');
 if(!thirdReduced()){
  thirdStopTremor();
  thirdPage.classList.add('chaos-impact');
  if(thirdImpact){thirdImpact.cancel();thirdAnimations.delete(thirdImpact)}
  thirdImpact=thirdAnimate(thirdShake,[
   {translate:'0 0',offset:0},{translate:'-6px 2px',offset:.15},{translate:'6px -2px',offset:.3},
   {translate:'-4px -2px',offset:.45},{translate:'4px 1px',offset:.6},{translate:'-2px 0',offset:.8},{translate:'0 0',offset:1}
  ],{duration:360,easing:'linear'},()=>thirdImpact=null);
  const base=thirdScales[8];thirdDepth.style.transform=`scale(${base})`;
  thirdAnimate(thirdDepth,[
   {transform:`scale(${base})`,offset:0},{transform:`scale(${base-.025})`,offset:.34},
   {transform:`scale(${base-.015})`,offset:.68},{transform:`scale(${base})`,offset:1}
  ],{duration:360,easing:'ease-out'});
  if(thirdSoundEnabled)thirdTone(64,.3,.016);
 }
 const width=thirdPage.getBoundingClientRect().width;
 thirdFragments.forEach((element,index)=>{
  const g=thirdGathered[index]||{dx:0,dy:0,rotate:0,scale:1};
  if(thirdReduced()){
   thirdAnimate(element,[{opacity:1},{opacity:0}],{duration:280,easing:'ease-out'},()=>element.classList.add('gone'));
   return;
  }
  const [vx,vy]=thirdExitVectors[index],length=Math.hypot(vx,vy)||1;
  const distance=width*(.36+(index%4)*.085),x=vx/length*distance,y=vy/length*distance;
  const start=`translate3d(${g.dx.toFixed(1)}px,${g.dy.toFixed(1)}px,0) scale(${g.scale.toFixed(3)}) rotate(${g.rotate.toFixed(1)}deg)`;
  const turn=g.rotate+(index%2?-25:25);
  const middle=index===7?`translate3d(${g.dx.toFixed(1)}px,${g.dy.toFixed(1)}px,0) scale(1.35) rotate(${turn}deg)`:`translate3d(${(g.dx+x*.24).toFixed(1)}px,${(g.dy+y*.24).toFixed(1)}px,0) scale(1.18) rotate(${turn}deg)`;
  const end=index===7?`translate3d(${g.dx.toFixed(1)}px,${g.dy.toFixed(1)}px,0) scale(.3) rotate(${turn}deg)`:`translate3d(${(g.dx+x).toFixed(1)}px,${(g.dy+y).toFixed(1)}px,0) scale(.55) rotate(${turn}deg)`;
  thirdAnimate(element,[
   {opacity:1,filter:'blur(0)',transform:start,offset:0},
   {opacity:1,filter:'blur(0)',transform:middle,offset:.25},
   {opacity:0,filter:'blur(5px)',transform:end,offset:1}
  ],{duration:400,easing:'ease-in',fill:'forwards'},()=>element.classList.add('gone'));
 });
 thirdTimer(()=>{
  thirdPage.classList.remove('chaos-impact','chaos-scatter');
  thirdStopTremor();thirdPhase='blank';thirdSetOverlay(.75,300);thirdSetMaster(.34,300);
  thirdStartTremor(1,900);
  thirdTimer(thirdRevealHands,450);
 },thirdReduced()?280:400);
}
function thirdRevealHands(){
 if(!thirdActive)return;thirdPhase='hands-entering';thirdPage.classList.add('hands-active');
 thirdTimer(()=>{
  thirdThought.innerHTML='我的手想动一动。<span class="pg-third-thought-second" aria-hidden="true">一下一下地摆动，心里挤在一起的声音，好像会松开一点。</span>';
  thirdTimer(()=>{
   const second=thirdThought.querySelector('.pg-third-thought-second');
   second.removeAttribute('aria-hidden');
   second.classList.add('revealed');
   thirdTimer(()=>{
    thirdPhase='ready';thirdHands.disabled=false;thirdPage.classList.add('hint-visible');
   },650);
  },500);
 },650);
}
function thirdStartSequence(){
 if(!thirdActive)return;thirdPhase='bursting';thirdPage.classList.add('pressure-active');
 thirdTimer(()=>thirdPage.classList.remove('opening'),320);
 let time=0;thirdShowFragment(0);
 thirdIntervals.forEach((delay,index)=>{time+=delay;thirdTimer(()=>thirdShowFragment(index+1),time)});
 thirdTimer(()=>{thirdPhase='holding';thirdPage.classList.add('holding')},time+300);
 thirdTimer(thirdChaosGather,time+300+700);
}
function thirdTone(frequency,duration,volume){
 const c=thirdAudioContext;if(!c||c.state==='closed'||!thirdMaster)return;
 const osc=c.createOscillator(),gain=c.createGain(),now=c.currentTime;osc.type='sine';
 osc.frequency.setValueAtTime(frequency,now);osc.frequency.exponentialRampToValueAtTime(frequency*.72,now+duration);
 gain.gain.setValueAtTime(.0001,now);gain.gain.linearRampToValueAtTime(volume,now+.04);gain.gain.linearRampToValueAtTime(.0001,now+duration);
 osc.connect(gain).connect(thirdMaster);osc.start(now);osc.stop(now+duration+.02);
}
function thirdNoise(duration,volume,cutoff){
 const c=thirdAudioContext;if(!c||c.state==='closed'||!thirdMaster)return;
 const buffer=c.createBuffer(1,Math.ceil(c.sampleRate*duration),c.sampleRate),data=buffer.getChannelData(0);
 for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*.28;
 const source=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain(),now=c.currentTime;
 source.buffer=buffer;filter.type='lowpass';filter.frequency.value=cutoff;
 gain.gain.setValueAtTime(.0001,now);gain.gain.linearRampToValueAtTime(volume,now+.05);gain.gain.linearRampToValueAtTime(.0001,now+duration);
 source.connect(filter).connect(gain).connect(thirdMaster);source.start(now);source.stop(now+duration+.02);
}
function thirdSetMaster(value,duration){
 if(!thirdMaster||!thirdAudioContext)return;
 const now=thirdAudioContext.currentTime;
 thirdMaster.gain.cancelScheduledValues(now);
 thirdMaster.gain.setValueAtTime(thirdMaster.gain.value,now);
 thirdMaster.gain.linearRampToValueAtTime(value,now+duration/1000);
}
function thirdStartSounds(){
 if(!thirdActive||!thirdSoundEnabled||thirdSoundLoops.size)return;
 thirdSoundLoops.add(setInterval(()=>{if(thirdActive&&thirdSoundEnabled&&thirdShown>0)thirdTone(118,.17,.012)},2600));
 thirdSoundLoops.add(setInterval(()=>{if(thirdActive&&thirdSoundEnabled&&thirdShown>=3)thirdNoise(.42,.006,620)},1900));
 thirdSoundLoops.add(setInterval(()=>{if(thirdActive&&thirdSoundEnabled&&thirdShown>=5)thirdNoise(.22,.004,250)},1400));
}
function thirdStopSound(){
 thirdSoundLoops.forEach(clearInterval);thirdSoundLoops.clear();thirdSoundEnabled=false;
 if(thirdAudioContext){thirdAudioContext.close().catch(()=>{});thirdAudioContext=null}thirdMaster=null;
}
async function thirdToggleSound(){
 if(!thirdActive)return;
 if(thirdSoundEnabled){thirdStopSound();updateAmbientToggle();return}
 const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return;
 try{
  thirdAudioContext=new Context();thirdMaster=thirdAudioContext.createGain();thirdMaster.gain.value=thirdPhase==='blank'||thirdPhase==='ready'?.34:.55;thirdMaster.connect(storyAudioOutput(thirdAudioContext));
  await thirdAudioContext.resume();if(!thirdActive){thirdStopSound();return}
  thirdSoundEnabled=true;thirdStartSounds();updateAmbientToggle();
 }catch{thirdStopSound();updateAmbientToggle()}
}
thirdHands.addEventListener('click',event=>{
 event.stopPropagation();if(!thirdActive||thirdPhase!=='ready')return;
 thirdPhase='regulating';thirdPage.classList.add('regulating');thirdPage.classList.remove('hint-visible');
 thirdStopTremor();
 thirdSetOverlay(.70,300);thirdNeed='right';thirdZone.tabIndex=0;thirdZone.focus({preventScroll:true});
});
function thirdRound(){
 if(thirdPhase!=='regulating'||thirdRounds>=3)return;
 thirdRounds++;thirdTip.textContent=`跟随光点，左右摆手 · ${thirdRounds}/3`;
 thirdSetOverlay(.70*(1-thirdRounds/3),thirdRounds===3?800:450);
 const from=thirdRounds===1?.970:.970+(thirdRounds-1)*.01,to=.970+thirdRounds*.01;
 thirdDepth.style.transform=`scale(${to})`;
 if(!thirdReduced())thirdAnimate(thirdDepth,[{transform:`scale(${from})`},{transform:`scale(${to})`}],{duration:550,easing:'ease-out'});
 thirdSetMaster(.34+thirdRounds*.07,500);
 if(thirdRounds===3){thirdPhase='calm';thirdPage.classList.add('calm');thirdTimer(()=>{thirdPage.classList.remove('regulating');thirdZone.blur()},850);thirdTimer(()=>{window.playgroundObserver?.setSoundWanted(thirdSoundEnabled);go(9)},1100)}
}
function thirdMove(x){
 if(!thirdActive||thirdPhase!=='regulating')return;
 const rect=thirdZone.getBoundingClientRect(),fraction=Math.max(0,Math.min(1,(x-rect.left)/rect.width));
 thirdHands.style.setProperty('--hand-x',`${(fraction-.5)*30}px`);
 if(thirdNeed==='right'&&fraction>.7)thirdNeed='left';
 else if(thirdNeed==='left'&&fraction<.3){thirdNeed='right';thirdRound()}
}
thirdZone.addEventListener('pointerdown',event=>{if(thirdPhase!=='regulating')return;thirdTracking=true;thirdZone.setPointerCapture(event.pointerId);thirdMove(event.clientX)});
thirdZone.addEventListener('pointermove',event=>{if(thirdTracking)thirdMove(event.clientX)});
thirdZone.addEventListener('pointerup',()=>thirdTracking=false);
thirdZone.addEventListener('pointercancel',()=>thirdTracking=false);
thirdZone.addEventListener('keydown',event=>{
 if(thirdPhase!=='regulating')return;
 if(event.key==='ArrowRight'&&thirdNeed==='right'){thirdNeed='left';event.preventDefault()}
 else if(event.key==='ArrowLeft'&&thirdNeed==='left'){thirdNeed='right';thirdRound();event.preventDefault()}
});
function thirdEnter(){
 thirdLeave();thirdActive=true;thirdPhase='opening';thirdPage.classList.remove('suspended');thirdPage.classList.add('opening');
 thirdDepth.style.transform='scale(1.08)';
 thirdTimer(()=>{
  thirdPhase='heart';thirdPage.classList.add('heart-visible');
  thirdTimer(thirdStartSequence,1850);
 },4200);
 updateAmbientToggle();
}
function thirdLeave(){
 thirdActive=false;thirdPhase='idle';thirdTimers.forEach(clearTimeout);thirdTimers.clear();
 thirdAnimations.forEach(a=>a.cancel());thirdAnimations.clear();thirdShakeLoop=null;thirdImpact=null;thirdTremorAmplitude=0;thirdGathered=[];
 thirdPage.classList.add('suspended');thirdPage.classList.remove('opening','heart-visible','pressure-active','holding','scattering','chaos-gather','chaos-tremble','chaos-scatter','chaos-impact','hands-active','hint-visible','regulating','calm');
 thirdFragments.forEach(el=>{el.classList.remove('shown','burst','gone');el.style.removeProperty('transform')});
 thirdDepth.style.transform='scale(1.08)';thirdShake.style.transform='translate3d(0,0,0)';
 thirdSetOverlay(0,0);thirdThought.innerHTML='我该怎么说？<br>好多句话挤在一起，可我一句也说不出来。';
 thirdHands.disabled=true;thirdHands.style.removeProperty('--hand-x');thirdTip.textContent='跟随光点，左右摆手 · 0/3';
 thirdTracking=false;thirdNeed='right';thirdShown=0;thirdRounds=0;thirdStopSound();updateAmbientToggle();
}
window.playgroundThird={enter:thirdEnter,leave:thirdLeave,toggleSound:thirdToggleSound,get soundEnabled(){return thirdSoundEnabled},get pressure(){return Number(thirdOverlay.style.getPropertyValue('--overlay-level'))},get rounds(){return thirdRounds},get shown(){return thirdShown},get phase(){return thirdPhase},get active(){return thirdActive},get timers(){return thirdTimers.size},get loops(){return thirdSoundLoops.size}};
window.addEventListener('pagehide',thirdLeave);
document.addEventListener('visibilitychange',()=>{if(document.hidden)thirdLeave();else if(current===8&&!thirdActive)thirdEnter()});
