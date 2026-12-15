/* 真实录音声轨。首个主动操作解锁播放；手动静音后不自动打开。 */
(()=>{
 const files={paper:'paper',page:'page',chair:'chair',fan:'fan',door:'door',cloth:'cloth',step:'step',alarm:'alarm',crowd:'crowd'};
 const buffers=new Map(),loading=new Map(),tracks=new Set();
 let unlocked=false,manual=sessionStorage.getItem('story-sound')!==null,revision=0,sceneKey='',backgroundTimer=null,introVolume=.23,introStarted=false;
 const levels={paper:3,chair:3,fan:3};
 function ctx(){if(!audioCtx)audioCtx=new(window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});return audioCtx;}
 function load(name){
  if(buffers.has(name))return Promise.resolve(buffers.get(name));
  if(loading.has(name))return loading.get(name);
  const p=fetch('assets/audio/'+files[name]+'.mp3').then(r=>{if(!r.ok)throw Error('音效未能读取');return r.arrayBuffer();}).then(b=>ctx().decodeAudioData(b)).then(b=>{buffers.set(name,b);return b;}).catch(()=>null);
  loading.set(name,p);return p;
 }
 function allowed(){return unlocked&&soundOn&&!document.hidden&&!document.getElementById('reflectionDialog').open&&document.hasFocus();}
 function stop(track,fade=.16){
  if(track.stopping)return;track.stopping=true;
  const c=ctx(),t=c.currentTime;track.gain.gain.cancelScheduledValues(t);track.gain.gain.setValueAtTime(track.gain.gain.value,t);track.gain.gain.linearRampToValueAtTime(0,t+fade);
  try{track.source.stop(t+fade+.01);}catch{}tracks.delete(track);
 }
 function clear(){revision++;clearTimeout(backgroundTimer);backgroundTimer=null;tracks.forEach(t=>stop(t));sceneKey='';}
 async function play(name,{volume=.25,loop=false,offset=0,tag='effect',epoch=revision}={}){
  if(!allowed())return;const b=await load(name);if(!b||epoch!==revision||!allowed())return;
  if(tag.startsWith('paper')&&Number(tag.slice(5))>=levels.paper)return;
  if(tag==='classroom'&&levels[name]===0)return;
  if(tag==='classroom')volume=levelVolume(name);
  if(tag==='intro')volume=introVolume;
  const c=ctx(),source=c.createBufferSource(),gain=c.createGain();source.buffer=b;source.loop=loop;
  gain.gain.setValueAtTime(0,c.currentTime);gain.gain.linearRampToValueAtTime(volume,c.currentTime+.055);
  source.connect(gain);gain.connect(c.destination);const track={source,gain,name,tag,stopping:false};tracks.add(track);
  source.onended=()=>{tracks.delete(track);source.disconnect();gain.disconnect();};source.start(0,Math.min(offset,Math.max(0,b.duration-.1)));return track;
 }
 function levelVolume(name){return(name==='paper'?.34:name==='chair'?.4:.25)*(levels[name]/3);}
 function classroom(){
  const epoch=revision;
  play('fan',{volume:levelVolume('fan'),loop:true,tag:'classroom',epoch});
  // 三处翻书声错开起点，保留自然的纸张节奏，避免机械重复。
  [0,1.7,3.8].forEach((offset,i)=>{if(levels.paper>i)play('paper',{volume:.22,loop:true,offset,tag:'paper'+i,epoch});});
  const chair=()=>{if(epoch!==revision||!allowed())return;if(levels.chair>0)play('chair',{volume:levelVolume('chair'),tag:'classroom',epoch});backgroundTimer=setTimeout(chair,5200+Math.random()*2600);};
  chair();
 }
 function sync(){
  soundToggle.textContent=soundOn?'声音：开':'声音：关';soundToggle.setAttribute('aria-pressed',String(soundOn));
  const next=allowed()?currentSlide===1&&introStarted?'intro':currentSlide===2&&!wakeAlarmOff?'alarm':currentSlide===5?(slides[5].classList.contains('is-reversed')?'teacher-'+classStep:'classroom'):'':'';
  if(next===sceneKey)return;clear();sceneKey=next;
  if(next==='alarm')play('alarm',{volume:.13,loop:true,tag:'ambience'});
  if(next==='intro')play('crowd',{volume:introVolume,loop:true,tag:'intro'});
  if(next==='classroom')classroom();
  if(next.startsWith('teacher-')&&classStep<2){if(levels.fan)play('fan',{volume:.06,loop:true,tag:'ambience'});if(levels.paper)play('paper',{volume:.1,loop:true,tag:'ambience'});if(levels.chair)play('chair',{volume:.12,tag:'ambience'});}
 }
 function activate(){
  if(!unlocked){unlocked=true;if(!manual)soundOn=true;ctx();sync();window.MorningMusic?.resume();}
 }
 function effect(name,options){activate();return play(name,options);}
 function soften(name){
  levels[name]=Math.max(0,levels[name]-1);
  if(name==='paper'){
   const target='paper'+levels.paper;tracks.forEach(t=>{if(t.tag===target)stop(t,.48);});
  }else tracks.forEach(t=>{if(t.name===name){if(!levels[name])stop(t,.55);else t.gain.gain.linearRampToValueAtTime(levelVolume(name),ctx().currentTime+.55);}});
  return levels[name];
 }
 soundToggle.addEventListener('click',()=>{manual=true;unlocked=true;ctx();sync();});
 document.addEventListener('click',e=>{
  if(e.target.closest('.morning-page button')&&!e.target.closest('.v3-voice'))activate();
  queueMicrotask(sync);
 },true);
 document.addEventListener('visibilitychange',sync);window.addEventListener('blur',clear);window.addEventListener('focus',sync);
 const originalGo=goToSlide;goToSlide=function(n){const before=currentSlide;originalGo(n);if(before!==currentSlide){if(before===1)introStarted=false;clear();}sync();};
 function resetClass(){Object.keys(levels).forEach(k=>levels[k]=3);clear();sync();}
 function intro(mode){activate();introStarted=mode!=='off';introVolume=mode==='near'?.42:.1;tracks.forEach(t=>{if(t.tag==='intro')t.gain.gain.linearRampToValueAtTime(introVolume,ctx().currentTime+.65);});sync();}
 function quietClass(){Object.keys(levels).forEach(k=>levels[k]=0);clear();sync();}
 function feedback(happy){
  if(!unlocked||!soundOn||document.hidden||!document.hasFocus())return;
  const c=ctx(),notes=happy?[440,554,659]:[220,196];
  notes.forEach((frequency,i)=>{const source=c.createOscillator(),gain=c.createGain(),t=c.currentTime+i*.085;source.type='sine';source.frequency.value=frequency;gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(happy?.025:.017,t+.018);gain.gain.exponentialRampToValueAtTime(.0001,t+.15);source.connect(gain);gain.connect(c.destination);const track={source,gain,name:'feedback',tag:'ui',stopping:false};tracks.add(track);source.onended=()=>{tracks.delete(track);source.disconnect();gain.disconnect();};source.start(t);source.stop(t+.17);});
 }
 soundToggle.addEventListener('click',()=>{if(!soundOn)tracks.forEach(t=>{if(t.tag==='ui')stop(t,.03);});});
 window.SceneAudio={effect,sync,soften,levels,clear,load,resetClass,intro,quietClass,feedback};
 // 只预取小文件，不在手势前创建音频上下文或自动发声。
 for(const name of Object.keys(files))fetch('assets/audio/'+files[name]+'.mp3').then(()=>{}).catch(()=>{});
})();
