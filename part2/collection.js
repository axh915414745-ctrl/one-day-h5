const collectedCard=document.createElement('button');
collectedCard.className='collected-card';
collectedCard.type='button';
collectedCard.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5C8 2 4 4 3 5v14c3-2 6-2 9 0 3-2 6-2 9 0V5c-3-2-6-2-9 0Zm0 0v14M6 8l3 1m6 0 3-1"/></svg>帮帮卡';
collectedCard.setAttribute('aria-label','再次查看帮帮卡');
collectedCard.hidden=true;
stage.appendChild(collectedCard);
collectedCard.addEventListener('click',event=>{event.stopPropagation();showHelpCard(current>=7?'playground':'meal')});
let helpCardCollected=false;
let playgroundHelpCardCollected=false;
let replacementTimer=null;
let eatingSceneTimer=null;
function playMealSparkle(){try{
  const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return;
  quizAudio??=new Context();if(quizAudio.state==='suspended')quizAudio.resume();
  const now=quizAudio.currentTime;
  [900,1170,1480,1900].forEach((frequency,index)=>{
    const start=now+index*.12,osc=quizAudio.createOscillator(),gain=quizAudio.createGain();
    osc.type='sine';osc.frequency.setValueAtTime(frequency,start);osc.connect(gain);gain.connect(storyAudioOutput(quizAudio));
    gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(.10,start+.015);
    gain.gain.exponentialRampToValueAtTime(.0001,start+.24);osc.start(start);osc.stop(start+.25);
  });
}catch(error){console.warn('闪光音效播放失败',error)}}
function flyHelpCardToCorner(onFinished){
  const frame=helpCardOverlay.querySelector('.help-card-frame');
  const frameRect=frame.getBoundingClientRect(),stageRect=stage.getBoundingClientRect();
  const dx=stageRect.left+56-(frameRect.left+frameRect.width/2);
  const dy=stageRect.top+34-(frameRect.top+frameRect.height/2);
  const duration=matchMedia('(prefers-reduced-motion:reduce)').matches?80:850;
  const motion=frame.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${dx}px,${dy}px) scale(.16)`,opacity:.25}],{duration,easing:'cubic-bezier(.25,.7,.2,1)',fill:'forwards'});
  motion.finished.then(()=>{
    motion.cancel();forceHideHelpCard();collectedCard.hidden=false;
    onFinished();
  }).catch(()=>{});
}
function collectHelpCard(){
  if(helpCardCollected)return;
  helpCardCollected=true;
  flyHelpCardToCorner(()=>{
    setTimeout(()=>{
      if(current!==4)return;
      go(5);
      clearTimeout(replacementTimer);
      replacementTimer=setTimeout(()=>{
        if(current!==5)return;
        document.querySelector('[data-page="5"]').classList.add('replaced');
        playMealSparkle();
        clearTimeout(eatingSceneTimer);
        eatingSceneTimer=setTimeout(()=>{if(current===5)go(6)},3500);
      },1450);
    },250);
  });
}
function collectPlaygroundHelpCard(){
  playgroundHelpCardCollected=true;
  flyHelpCardToCorner(()=>{
    stage.classList.add('playground-card-collected');
    if(current===10){
      document.querySelector('.pg-peer-pov-page').classList.add('quiz-collected');
      stage.scrollTo(0,0);
      window.playgroundPeer?.showPostCardDialogue();
    }
  });
}
