const peerPage=document.querySelector('.pg-peer-pov-page');
const peerOptions=[...peerPage.querySelectorAll('.pg-peer-option')];
const peerFollowupDialogue=document.getElementById('pgPeerFollowupDialogue');
const peerSecondDialogue=document.getElementById('pgPeerSecondDialogue');
const peerRelaxedImage=peerPage.querySelector('.pg-peer-pov-relaxed');
let peerReadyTimer=null,peerCardTimer=null,peerActive=false,peerSolved=false,peerReady=false,peerCardOpenedOnce=false;
let peerDialogueTimers=[],peerDialoguePhase='idle',peerTransitionRequest=0;

function clearPeerDialogue(){
 peerTransitionRequest++;
 peerDialogueTimers.forEach(clearTimeout);peerDialogueTimers=[];
 peerDialoguePhase='idle';peerFollowupDialogue.classList.remove('show');peerSecondDialogue.classList.remove('show');
 peerFollowupDialogue.setAttribute('aria-hidden','true');peerSecondDialogue.setAttribute('aria-hidden','true');
 peerPage.classList.remove('relaxed-enter','relaxed-stable','second-ending');
}
function startRelaxedScene(){
 if(!peerActive||current!==10)return;
 const request=++peerTransitionRequest;
 peerDialoguePhase='second-loading';
 const reveal=()=>requestAnimationFrame(()=>{
  if(request!==peerTransitionRequest||!peerActive||current!==10)return;
  peerDialoguePhase='second-transition';peerPage.classList.add('relaxed-enter');
  peerDialogueTimers.push(setTimeout(()=>{
  if(!peerActive||current!==10)return;
  peerPage.classList.add('relaxed-stable');peerDialoguePhase='second-waiting';
  peerDialogueTimers.push(setTimeout(()=>{
   if(!peerActive||current!==10)return;
   peerSecondDialogue.setAttribute('aria-hidden','false');peerSecondDialogue.classList.add('show');
   peerDialoguePhase='second-dialogue';
   peerDialogueTimers.push(setTimeout(()=>{
    if(!peerActive||current!==10)return;
    peerDialoguePhase='third-transition';peerPage.classList.add('second-ending');
    peerDialogueTimers.push(setTimeout(()=>{
     if(!peerActive||current!==10)return;
     peerSecondDialogue.setAttribute('aria-hidden','true');
     go(11);
    },420));
   },2400));
  },1000));
  },620));
 });
 if(peerRelaxedImage.decode)peerRelaxedImage.decode().then(reveal,reveal);
 else reveal();
}
function showPostCardDialogue(){
 clearPeerDialogue();
 if(!peerActive||current!==10)return;
 peerDialoguePhase='waiting';
 peerDialogueTimers.push(setTimeout(()=>{
  if(!peerActive||current!==10)return;
  peerFollowupDialogue.setAttribute('aria-hidden','false');
  peerFollowupDialogue.classList.add('show');
  peerDialoguePhase='visible';
  peerDialogueTimers.push(setTimeout(()=>{
   if(!peerActive||current!==10)return;
   peerFollowupDialogue.classList.remove('show');
   peerDialoguePhase='fading';
   peerDialogueTimers.push(setTimeout(()=>{
    if(!peerActive||current!==10)return;
    peerFollowupDialogue.setAttribute('aria-hidden','true');
    startRelaxedScene();
  },550));
  },2450));
 },500));
}

function peerReset(){
 clearTimeout(peerReadyTimer);clearTimeout(peerCardTimer);peerReadyTimer=null;peerCardTimer=null;
 clearPeerDialogue();
 peerActive=false;peerSolved=false;peerReady=false;peerCardOpenedOnce=false;
 peerPage.classList.remove('quiz-ready','quiz-interactive','quiz-solved','quiz-collected');
 peerOptions.forEach(button=>{
  button.disabled=true;button.classList.remove('wrong','correct');button.removeAttribute('aria-pressed');
  button.querySelector('.pg-peer-result').textContent='';
 });
}
function peerEnter(){
 peerReset();peerActive=true;
 updateAmbientToggle();
 peerReadyTimer=setTimeout(()=>{
  if(!peerActive||current!==10)return;
  peerPage.classList.add('quiz-ready');
  peerReadyTimer=setTimeout(()=>{if(peerActive&&current===10){peerReady=true;peerOptions.forEach(button=>button.disabled=false);peerPage.classList.add('quiz-interactive')}},1100);
 },850);
}
function peerChoose(button){
 if(!peerActive||!peerReady||current!==10)return;
 if(peerSolved){
  if(button.dataset.peerChoice==='B'&&peerCardOpenedOnce&&helpCardOverlay.hidden)showHelpCard('playground');
  return;
 }
 const correct=button.dataset.peerChoice==='B';
 peerOptions.forEach(option=>{
  option.classList.remove('wrong');
  if(option!==button){option.querySelector('.pg-peer-result').textContent='';option.removeAttribute('aria-pressed')}
 });
 button.classList.add(correct?'correct':'wrong');
 button.querySelector('.pg-peer-result').textContent=correct?'✓':'×';
 button.setAttribute('aria-pressed','true');
 if(correct){
  peerSolved=true;peerPage.classList.add('quiz-solved');
  peerOptions.forEach(option=>option.disabled=option!==button);
  playQuizSound(true);
  peerCardTimer=setTimeout(()=>{
   if(!peerActive||current!==10)return;
   peerCardOpenedOnce=true;showHelpCard('playground');
  },600);
 }
}
peerOptions.forEach(button=>button.addEventListener('click',event=>{event.stopPropagation();peerChoose(button)}));
window.playgroundPeer={enter:peerEnter,leave:peerReset,showPostCardDialogue,get active(){return peerActive},get ready(){return peerReady},get solved(){return peerSolved},get cardOpenedOnce(){return peerCardOpenedOnce},get dialoguePhase(){return peerDialoguePhase}};
