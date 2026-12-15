let sceneState='intro';
const pgRoot=document.getElementById('pgRoot');
const pgCanvas=document.getElementById('pgCanvas');
const pgIntro=document.getElementById('pgIntro');
const pgPlay=document.getElementById('pgPlay');
const pgIntroBall=document.getElementById('pgIntroBall');
const pgIntroShadow=document.getElementById('pgIntroShadow');
const pgIntroNarration=document.getElementById('pgIntroNarration');
const pgIntroTip=document.getElementById('pgIntroTip');
const pgApproachCue=document.getElementById('pgApproachCue');
const pgPlayTip=document.getElementById('pgPlayTip');
const pgBallAsset='assets/playground-intro-shadow.png';
const pgActors={far:[],chase:[],passing:[],front:[]};
const pgObserved=new Set();
function pgReadyToApproach(){return pgObserved.has('front')&&(pgObserved.has('pass-boy')||pgObserved.has('pass-girl'))}
const pgAnimations=new Set();
const pgTimers=new Set();
const pgReducedQuery=window.matchMedia('(prefers-reduced-motion: reduce)');
let pgReduced=pgReducedQuery.matches;
let pgActive=false,pgRaf=0,pgIntroStart=0,pgMotionStart=0,pgIntroReady=false,pgPassLeft=true,pgFocusTimer=0,pgRevealTimer=0;

function pgTimer(fn,delay){const id=setTimeout(()=>{pgTimers.delete(id);if(pgActive)fn()},delay);pgTimers.add(id);return id}
function pgTrack(animation){
 pgAnimations.add(animation);
 if(animation.effect?.getTiming().fill!=='forwards')animation.addEventListener('finish',()=>pgAnimations.delete(animation),{once:true});
 return animation;
}
function pgScale(){const w=stage.clientWidth,h=stage.clientHeight,s=Math.min(w/1080,h/1920);pgCanvas.style.setProperty('--pg-scale-x',w/1080);pgCanvas.style.setProperty('--pg-scale-y',h/1920);const font=Math.max(19,Math.min(window.innerWidth*.048,23));pgCanvas.style.setProperty('--pg-heart-font',`${font/s}px`);pgCanvas.style.setProperty('--pg-heart-inset',`${18/s}px`);pgCanvas.style.setProperty('--pg-heart-pad-y',`${16/s}px`);pgCanvas.style.setProperty('--pg-heart-pad-x',`${18/s}px`);pgCanvas.style.setProperty('--pg-heart-radius',`${18/s}px`)}
const pgResizeObserver=new ResizeObserver(pgScale);

function pgAddActor(layer,id,sheet,index,columns,width,height,cssClass,interactive){
 const el=document.createElement(interactive?'button':'div');
 if(interactive){el.type='button';el.setAttribute('aria-label',interactive)}
 el.id=id;el.className='pg-actor '+cssClass+(interactive?'':' static');
 el.style.width=width+'px';el.style.height=height+'px';
 const sprite=document.createElement('span');sprite.className='pg-sprite';
 sprite.style.backgroundImage=`url("assets/${sheet}")`;
 sprite.style.backgroundSize=`${columns*width}px ${height}px`;
 sprite.style.backgroundPositionX=`-${index*width}px`;
 el.appendChild(sprite);document.getElementById(layer).appendChild(el);
 return {el,sprite,width,height,id};
}
function pgAddShadow(layer,id,width,height){
 const el=document.createElement('img');el.className='pg-shadow';el.id=id;el.src=pgBallAsset;el.alt='';el.style.width=width+'px';el.style.height=height+'px';document.getElementById(layer).appendChild(el);return el;
}
function pgSetActor(item,x,y,bob=0){
 item.el.style.transform=`translate3d(${x}px,${y-bob}px,0)`;
 item.shadow.style.transform=`translate3d(${x+item.width*.18-16}px,${y+item.height*.79}px,0) scale(${1-Math.min(bob/180,.15)})`;
 item.shadow.style.opacity=String(.2-Math.min(bob/900,.035));
}
function pgCreateActors(){
 const farSpec=[
  ['far-run-1',0,90,600,'run'],['far-run-2',1,205,615,'run'],
  ['far-talk-1',2,565,565,'talk'],['far-talk-2',3,625,565,'talk'],
  ['far-ball-1',4,340,650,'ball'],['far-ball-2',5,425,650,'ball']
 ];
 farSpec.forEach(([id,index,x,y,kind])=>{
  const actor=pgAddActor('pgFarCharacters',id,'playground-groups.png',index,6,kind==='talk'?58:70,140,'pg-far',null);
  if(kind==='talk'){
   actor.sprite.style.backgroundSize='420px 140px';
   actor.sprite.style.backgroundPositionX=index===2?'-170px':'-222px';
  }
  actor.shadow=pgAddShadow('pgFarShadows',id+'-shadow',85,36);actor.x=x;actor.y=y;actor.kind=kind;pgActors.far.push(actor);
 });
 [2,3].forEach((index)=>{
  const id=index===2?'pass-boy':'pass-girl';
  const actor=pgAddActor('pgPassingCharacters',id,'playground-groups.png',index,6,145,340,'pg-passing',`观察传球的同学 ${index===2?1:2}`);
  actor.sprite.style.backgroundSize='1020px 340px';
  actor.sprite.style.backgroundPositionX=index===2?'-413px':'-539px';
  actor.shadow=pgAddShadow('pgPassingShadows',id+'-shadow',145,44);actor.x=index===2?670:890;actor.y=630;pgActors.passing.push(actor);
  actor.el.addEventListener('click',event=>{event.stopPropagation();pgObserve('passing',id)});
 });
 const passShadow=pgAddShadow('pgPassShadowLayer','pgPassShadow',100,35);
 const passBall=document.createElement('img');passBall.id='pgPassBall';passBall.src='assets/playground-passing-ball.png';passBall.alt='';passBall.className='pg-passing-ball-img';document.getElementById('pgPassBallLayer').appendChild(passBall);
 pgActors.passBall={el:passBall,shadow:passShadow};
 const frontSpec=[
  ['front-boy','playground-run-boy.png','M -250 1010 C 250 980 790 1050 1330 1010',2400,6500,350],
  ['front-girl','playground-run-girl.png','M 1330 1460 C 830 1430 290 1500 -250 1460',900,8000,350]
 ];
 frontSpec.forEach(([id,sheet,path,delay,duration,width])=>{
  const actor=pgAddActor('pgFrontCharacters',id,sheet,0,4,width,469,'pg-front',`观察从身边跑过的${id==='front-boy'?'男孩':'女孩'}`);
  actor.sprite.classList.add('pg-front-sprite');actor.sprite.style.backgroundSize='1408px 469px';
  const positions=id==='front-girl'?[-26,-373,-720,-1102]:[-13,-356,-700,-1108];
  positions.forEach((position,frame)=>actor.sprite.style.setProperty(`--frame-${frame}`,`${position}px`));
  actor.sprite.style.backgroundPositionX=`${positions[0]}px`;
  actor.el.style.offsetPath=`path('${path}')`;actor.el.style.offsetRotate='0deg';
  actor.shadow=pgAddShadow('pgFrontShadows',id+'-shadow',245,55);
  actor.shadow.style.offsetPath=`path('${path}')`;actor.shadow.style.offsetRotate='0deg';
  actor.delay=delay;actor.duration=duration;actor.id=id;pgActors.front.push(actor);
  actor.el.addEventListener('click',event=>{event.stopPropagation();pgObserve('front',id)});
 });
}
pgCreateActors();

function pgBezier(t){
 const x1=.22,y1=.8,x2=.32,y2=1;
 let u=t;
 for(let i=0;i<5;i++){
  const x=3*(1-u)*(1-u)*u*x1+3*(1-u)*u*u*x2+u*u*u;
  const derivative=3*(1-u)*(1-u)*x1+6*(1-u)*u*(x2-x1)+3*u*u*(1-x2);
  u=Math.min(1,Math.max(0,u-(x-t)/(derivative||1)));
 }
 return 3*(1-u)*(1-u)*u*y1+3*(1-u)*u*u*y2+u*u*u;
}
function pgRenderIntro(time){
 const progress=pgReduced?1:Math.min((time-pgIntroStart)/1800,1);
 const eased=pgBezier(progress);
 const cx=-180+(1080*.48+180)*eased,cy=1920*.67;
 let bounce=0;
 if(!pgReduced&&progress>.68&&progress<.80)bounce=26*Math.sin((progress-.68)/.12*Math.PI);
 else if(!pgReduced&&progress>.84&&progress<.94)bounce=12*Math.sin((progress-.84)/.10*Math.PI);
 const rotation=pgReduced?0:720*progress;
 pgIntroBall.style.transform=`translate3d(${cx-200}px,${cy-200-bounce}px,0) rotate(${rotation}deg)`;
 pgIntroShadow.style.transform=`translate3d(${cx-160}px,${cy+125}px,0) scale(${1-bounce/165})`;
 pgIntroShadow.style.opacity=String(.32-bounce/210);
 if(progress>=1&&!pgIntroReady){
  pgIntroReady=true;pgIntroBall.disabled=false;pgIntroBall.classList.add('ready');
  pgIntroNarration.classList.add('visible');pgIntroTip.classList.add('visible');
  if(!pgReduced){
   pgTrack(pgIntroBall.animate([
    {transform:`translate3d(${cx-200}px,${cy-200}px,0) rotate(720deg)`},
    {transform:`translate3d(${cx-200}px,${cy-200}px,0) rotate(713deg)`},
    {transform:`translate3d(${cx-200}px,${cy-200}px,0) rotate(725deg)`},
    {transform:`translate3d(${cx-200}px,${cy-200}px,0) rotate(720deg)`}
   ],{duration:500,easing:'ease-out'}));
  }
 }
}
function pgRenderPeople(time){
 const elapsed=Math.max(0,time-pgMotionStart);
 pgActors.far.forEach((actor,i)=>{
  if(pgReduced){pgSetActor(actor,actor.x,actor.y);return}
  const phase=(elapsed+i*610)/([9400,10500,10000,11000,8500,9700][i]);
  const x=actor.x+(actor.kind==='run'?30*Math.sin(phase*2*Math.PI):0);
  const bob=actor.kind==='talk'?2.5*Math.sin(phase*4*Math.PI):actor.kind==='ball'?4*Math.abs(Math.sin(phase*5*Math.PI)):3*Math.abs(Math.sin(phase*7*Math.PI));
  pgSetActor(actor,x,actor.y,bob);
 });
 pgActors.passing.forEach((actor,i)=>{
  const bob=pgReduced?0:3*Math.sin(elapsed/320+i*Math.PI);
  pgSetActor(actor,actor.x,actor.y,bob);
 });
 const ball=pgActors.passBall;
 if(pgReduced){
  const nextLeft=Math.floor(elapsed/1700)%2===0;
  if(nextLeft!==pgPassLeft){pgPassLeft=nextLeft;pgTrack(ball.el.animate([{opacity:0},{opacity:1}],{duration:300,easing:'ease-out'}))}
  ball.el.style.transform=`translate3d(${pgPassLeft?740:905}px,770px,0)`;
  ball.shadow.style.transform=`translate3d(${pgPassLeft?740:905}px,890px,0)`;
 }else{
  const cycle=2300,t=elapsed%cycle;
  const outgoing=t<900,returning=t>1150&&t<2050;
  const p=outgoing?t/900:returning?(t-1150)/900:t<1150?1:0;
  const x=740+(outgoing?165*p:returning?165*(1-p):t<1150?165:0);
  const arc=(outgoing||returning)?23*Math.sin(Math.PI*p):0;
  ball.el.style.transform=`translate3d(${x}px,${770+arc}px,0) rotate(${outgoing?270*p:returning?270+270*p:t<1150?270:540}deg)`;
  ball.shadow.style.transform=`translate3d(${x}px,890px,0) scale(${1-arc/160})`;
  ball.shadow.style.opacity=String(.2-arc/420);
 }
 pgActors.front.forEach((actor,i)=>{
  if(pgReduced){
   actor.el.style.visibility='visible';actor.shadow.style.visibility='visible';
   actor.el.style.offsetDistance=i===0?'28%':'35%';
   actor.shadow.style.offsetDistance=i===0?'28%':'35%';
   actor.el.style.transform=`translate3d(0,${i===0?-160:-300}px,0)`;
   actor.shadow.style.transform=`translate3d(-12px,${i===0?-55:-195}px,0)`;
   return;
  }
  const pause=i===0?1800:2400;
  const t=(elapsed+actor.delay)%(actor.duration+pause);
  const moving=t<actor.duration;
  const p=Math.min(t/actor.duration,1);
  actor.el.style.offsetDistance=(p*100)+'%';actor.shadow.style.offsetDistance=(p*100)+'%';
  actor.el.style.visibility=moving?'visible':'hidden';actor.shadow.style.visibility=moving?'visible':'hidden';
  const bob=7*Math.abs(Math.sin(t/155));
  actor.el.style.transform=`translate3d(0,${-bob}px,0)`;
  actor.shadow.style.transform=`translate3d(-12px,${105}px,0) scale(${1-bob/80})`;
  actor.shadow.style.opacity=String(.2-bob/300);
 });
}
function pgTick(time){
 if(!pgActive)return;
 if(sceneState==='intro'&&!pgIntroReady)pgRenderIntro(time);
 if(sceneState==='turning'||sceneState==='playground'||sceneState==='approaching')pgRenderPeople(time);
 pgRaf=requestAnimationFrame(pgTick);
}
function pgStart(){pgRaf=requestAnimationFrame(pgTick)}
function pgObserve(type,person=type){
 if(!pgActive||sceneState!=='playground')return;
 if(type==='passing')pgObserved.add(person);
 if(type==='front')pgObserved.add('front');
 pgRoot.dataset.focus=type;
 const msg={passing:'球在两名同学之间传来传去。',front:'同学在我前方跑过'}[type];
 let toast=document.getElementById('pgToast');
 if(!toast){toast=document.createElement('div');toast.id='pgToast';toast.className='pg-toast';pgCanvas.appendChild(toast)}
 toast.textContent=msg;
 if(pgFocusTimer){clearTimeout(pgFocusTimer);pgTimers.delete(pgFocusTimer)}
 pgFocusTimer=pgTimer(()=>{pgRoot.removeAttribute('data-focus');toast.remove();pgFocusTimer=0},1500);
 if(pgReadyToApproach()&&pgRoot.dataset.observed!=='all'){
  if(pgRevealTimer){clearTimeout(pgRevealTimer);pgTimers.delete(pgRevealTimer)}
  pgRevealTimer=pgTimer(()=>{
   pgRevealTimer=0;
   if(sceneState!=='playground'||!pgReadyToApproach())return;
   pgRoot.dataset.observed='all';
   pgPlayTip.textContent='点击光标，走向玩球的同学';
   pgApproachCue.disabled=false;
  },1500);
 }
}
function pgApproach(){
 if(!pgActive||sceneState!=='playground'||!pgReadyToApproach())return;
 sceneState='approaching';pgRoot.dataset.state='approaching';pgApproachCue.disabled=true;
 pgRoot.removeAttribute('data-focus');document.getElementById('pgToast')?.remove();
 if(pgFocusTimer){clearTimeout(pgFocusTimer);pgTimers.delete(pgFocusTimer);pgFocusTimer=0}
 pgPlay.getAnimations({subtree:false}).forEach(animation=>animation.cancel());
 pgPlay.style.transform='translate3d(0,0,0) scale(1)';pgPlay.style.opacity='1';
 const duration=pgReduced?300:2600;
 const frames=pgReduced?[{opacity:1},{opacity:0}]:[
  {transform:'translate3d(0,0,0) scale(1)',offset:0},
  {transform:'translate3d(-55px,35px,0) scale(1.12)',offset:.2},
  {transform:'translate3d(-55px,45px,0) scale(1.12)',offset:.28},
  {transform:'translate3d(-150px,80px,0) scale(1.3)',offset:.46},
  {transform:'translate3d(-150px,95px,0) scale(1.3)',offset:.54},
  {transform:'translate3d(-285px,145px,0) scale(1.55)',offset:.72},
  {transform:'translate3d(-285px,160px,0) scale(1.55)',offset:.8},
  {transform:'translate3d(-415px,230px,0) scale(1.8)',offset:1}
 ];
 const approach=pgTrack(pgPlay.animate(frames,{duration,easing:'ease-in-out',fill:'forwards'}));
 approach.addEventListener('finish',()=>{if(pgActive&&sceneState==='approaching')go(8)},{once:true});
}
pgApproachCue.addEventListener('click',event=>{event.stopPropagation();pgApproach()});
function pgTurn(){
 if(!pgActive||sceneState!=='intro'||!pgIntroReady)return;
 sceneState='turning';pgRoot.dataset.state='turning';pgIntroBall.disabled=true;
 pgPlay.style.visibility='visible';pgPlay.setAttribute('aria-hidden','false');
 pgMotionStart=performance.now();pgRenderPeople(pgMotionStart);
 const duration=pgReduced?300:800;
 const introFrames=pgReduced?[{opacity:1},{opacity:0}]:[
  {transform:'translate3d(0,0,0) scale(1)',opacity:1,filter:'blur(0px)',offset:0},
  {transform:'translate3d(-11%,0,0) scale(1.015)',opacity:.55,filter:'blur(2px)',offset:.5},
  {transform:'translate3d(-22%,0,0) scale(1.03)',opacity:0,filter:'blur(0px)',offset:1}
 ];
 const playFrames=pgReduced?[{opacity:0,transform:'translate3d(0,0,0)'},{opacity:1,transform:'translate3d(0,0,0)'}]:[
  {transform:'translate3d(18%,0,0) scale(1.03)',opacity:0},
  {transform:'translate3d(0,0,0) scale(1)',opacity:1}
 ];
 pgTrack(pgIntro.animate(introFrames,{duration,easing:'cubic-bezier(.22,.7,.25,1)',fill:'forwards'}));
 const playAnimation=pgTrack(pgPlay.animate(playFrames,{duration,easing:'cubic-bezier(.22,.7,.25,1)',fill:'forwards'}));
 playAnimation.addEventListener('finish',()=>{
  if(!pgActive||sceneState!=='turning')return;
  pgIntro.style.visibility='hidden';pgIntro.style.opacity='0';
  pgPlay.style.transform='translate3d(0,0,0)';pgPlay.style.opacity='1';
  sceneState='playground';pgRoot.dataset.state='playground';
 },{once:true});
}
pgIntroBall.addEventListener('click',event=>{event.stopPropagation();pgTurn()});
function pgSetReducedFromSystem(event){pgReduced=event.matches;pgRoot.classList.toggle('reduced',pgReduced);if(pgActive&&sceneState==='intro'&&!pgIntroReady)pgRenderIntro(performance.now());if(pgActive&&sceneState==='playground')pgRenderPeople(performance.now())}
pgReducedQuery.addEventListener('change',pgSetReducedFromSystem);

function pgEnter(){
 pgLeave();pgActive=true;pgRoot.classList.add('active');sceneState='intro';pgRoot.dataset.state='intro';pgRoot.removeAttribute('data-focus');pgRoot.removeAttribute('data-observed');
 pgObserved.clear();pgApproachCue.disabled=true;pgPlayTip.textContent='点点同学，看看他们在玩什么';
 pgIntro.style.visibility='visible';pgIntro.style.opacity='1';pgIntro.style.transform='translate3d(0,0,0)';
 pgPlay.style.visibility='hidden';pgPlay.style.opacity='0';pgPlay.style.transform='translate3d(18%,0,0) scale(1.03)';pgPlay.setAttribute('aria-hidden','true');
 pgIntroBall.disabled=true;pgIntroBall.classList.remove('ready');pgIntroNarration.classList.remove('visible');pgIntroTip.classList.remove('visible');
 pgIntroReady=false;pgPassLeft=true;pgIntroStart=performance.now();pgMotionStart=0;
 pgResizeObserver.observe(stage);pgScale();pgRoot.classList.toggle('reduced',pgReduced);
 if(pgReduced){pgIntro.style.opacity='0';pgTrack(pgIntro.animate([{opacity:0},{opacity:1}],{duration:300,fill:'forwards'}));pgRenderIntro(pgIntroStart+1800);pgTrack(pgIntroBall.animate([{opacity:0},{opacity:1}],{duration:300,fill:'forwards'}))}
 else pgRenderIntro(pgIntroStart);
 pgStart();
 pauseRestaurantForPlayground();
}
function pgLeave(){
 pgActive=false;pgRoot.classList.remove('active');cancelAnimationFrame(pgRaf);pgRaf=0;pgResizeObserver.disconnect();
 pgTimers.forEach(clearTimeout);pgTimers.clear();pgFocusTimer=0;pgRevealTimer=0;
 pgAnimations.forEach(animation=>animation.cancel());pgAnimations.clear();
 pgIntro.getAnimations({subtree:false}).forEach(animation=>animation.cancel());
 pgPlay.getAnimations({subtree:false}).forEach(animation=>animation.cancel());
 pgRoot.removeAttribute('data-focus');pgRoot.removeAttribute('data-observed');pgRoot.dataset.state='intro';document.getElementById('pgToast')?.remove();
 pgIntroBall.classList.remove('ready');pgIntroNarration.classList.remove('visible');pgIntroTip.classList.remove('visible');
}
window.playgroundScene={enter:pgEnter,leave:pgLeave,get state(){return sceneState},get reduced(){return pgReduced}};
window.addEventListener('pagehide',pgLeave);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pgLeave();else if(current===7&&!pgActive)pgEnter()});
if(location.hash==='#playground')requestAnimationFrame(()=>go(7));
