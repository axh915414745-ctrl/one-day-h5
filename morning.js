/* 上午篇独立增强。页面0至5，后半篇内容保持现有结构。 */
(()=>{
 const $=(s,r=document)=>r.querySelector(s);
 const bookIcon='<svg class="morning-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5C8 2 4 4 3 5v14c3-2 6-2 9 0 3-2 6-2 9 0V5c-3-2-6-2-9 0Zm0 0v14M6 8l3 1m6 0 3-1"/></svg>';
 const leafIcon='<svg class="morning-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20c2-5 6-8 13-13M7 17C1 8 10 3 21 3c-1 11-5 17-14 14Z"/></svg>';
 const dialog=document.getElementById('reflectionDialog');let knowledgeOpener=null;
 function openKnowledge(index,opener){knowledgeOpener=opener;window.HelpCards?.open(index,opener);}
 dialog.addEventListener('close',()=>{window.WakeV3?.syncSound();if(knowledgeOpener?.isConnected)knowledgeOpener.focus({preventScroll:true});});
 window.Morning={openKnowledge};
 function footer(index){
  if(index===0)return;
  const f=document.createElement('div');f.className='morning-footer';f.innerHTML=`<button type="button" aria-label="帮帮卡">${bookIcon}帮帮卡</button><button type="button" aria-label="继续故事">${leafIcon}轻点继续</button>`;
  f.children[0].addEventListener('click',()=>openKnowledge(index,f.children[0]));f.children[1].addEventListener('click',()=>goToSlide(index+1));if(index===0)f.children[1].remove();slides[index].append(f);
 }
 for(let i=0;i<=5;i++){slides[i].classList.add('morning-page');if(i!==2)footer(i);}
 const wakeLearn=$('.v3-learn');wakeLearn.innerHTML=bookIcon+'帮帮卡';wakeLearn.setAttribute('aria-label','帮帮卡');const wakeNext=$('.v3-next');wakeNext.innerHTML=leafIcon+'轻点继续';wakeNext.setAttribute('aria-label','继续故事');
 // 环境交互音与持续轻音乐分别管理；不再使用设备试读。
 let musicOn=false,musicTimer=null,musicStep=0;const musicNodes=new Set(),fxNodes=new Set();
 function context(){if(!audioCtx)audioCtx=new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume();return audioCtx;}
 function stopSet(set){for(const n of set){try{n.stop();}catch{}}set.clear();}
 function noise(kind){return window.SceneAudio?.effect(kind);}

 function stopMusic(){clearInterval(musicTimer);musicTimer=null;stopSet(musicNodes);}
 function musicPhrase(){
  if(!musicOn||document.hidden)return;
  const ctx=context();
  window.playStoryMusicPhrase(ctx,ctx.destination,musicNodes,musicStep++,currentSlide===2||currentSlide===5);
 }
 function syncMusic(){stopMusic();if(musicOn&&!document.hidden){musicPhrase();musicTimer=setInterval(musicPhrase,6800);}}
 soundToggle.addEventListener('click',()=>{musicOn=soundOn;syncMusic();if(!soundOn)stopSet(fxNodes);});document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSet(fxNodes);syncMusic();});window.addEventListener('blur',()=>{stopSet(fxNodes);stopMusic();});window.addEventListener('focus',()=>{if(musicOn)syncMusic();});
 window.MorningMusic={resume(){if(soundOn&&!musicTimer){musicOn=true;syncMusic();}}};
 const oldGo=goToSlide;goToSlide=function(n){if(n!==currentSlide)stopSet(fxNodes);oldGo(n);document.body.classList.toggle('morning-active',currentSlide<=5);};
 // 封面：小纸签进入，独立光影层。
 slides[0].classList.add('morning-cover');const light=document.createElement('div');light.className='morning-cover-light';light.setAttribute('aria-hidden','true');const enter=document.createElement('button');enter.type='button';enter.className='morning-enter';enter.innerHTML=leafIcon+'和我走一走';enter.addEventListener('click',()=>goToSlide(1));slides[0].append(light,enter);
 // 序章：有限声音线索，不要求通关。
 slides[1].querySelector('.info-card-btn')?.remove();
 const introHints=['人群里的声音，挤在了一起。','声音远一点，我就能慢慢听见自己。','声音停下来了。我想在这里，安静一会儿。'];let introPhase=0;
 const introButtons=[];
 [[360/1080,754/1920],[794/1080,1149/1920]].forEach(([x,y],i)=>{const b=document.createElement('button');b.type='button';b.className='intro-note intro-note-on-symbol';b.dataset.introSymbol=String(i);b.style.left=(x*100)+'%';b.style.top=(y*100)+'%';b.innerHTML='<span class="v3-object-label">'+(i===0?'听听人群':'让声音远一点')+'</span>';b.setAttribute('aria-label',i===0?'听听人群':'让声音远一点');b.hidden=i===1;
  b.addEventListener('click',()=>{b.classList.add('is-heard');if(i===0){introPhase=1;delete slides[1].dataset.introComplete;window.StoryFlow?.reset(1);introButtons[1].hidden=false;introButtons[1].removeAttribute('aria-disabled');introButtons[1].querySelector('span').textContent='让声音远一点';introButtons[1].setAttribute('aria-label','让声音远一点');window.SceneAudio.intro('near');}else if(introPhase===1){introPhase=2;b.querySelector('span').textContent='再点一下，让声音停下';b.setAttribute('aria-label','让声音停下');window.SceneAudio.intro('far');}else if(introPhase===2){introPhase=3;slides[1].dataset.introComplete='true';b.querySelector('span').textContent='声音停下来了';b.setAttribute('aria-label','人群声已停止');b.setAttribute('aria-disabled','true');window.SceneAudio.intro('off');}else return;
  slides[1].dataset.crowdState=String(introPhase);
  slides[1].querySelector('.slide-text .dialogue').textContent=introHints[introPhase===1?0:introPhase===2?1:2];});introButtons.push(b);slides[1].append(b);
 });
 function placeIntroNotes(){const w=slides[1].clientWidth,h=slides[1].clientHeight;if(!w||!h)return;const scale=Math.max(w/1080,h/1920),ox=(w-1080*scale)/2,oy=(h-1920*scale)/2;[[360,754],[794,1149]].forEach(([x,y],i)=>{introButtons[i].style.left=(ox+x*scale)+'px';introButtons[i].style.top=(oy+y*scale)+'px';});}
 new ResizeObserver(placeIntroNotes).observe(slides[1]);placeIntroNotes();
 const firstLine=slides[1].querySelector('.slide-text .dialogue');
 const invitation=firstLine.textContent;
 function resetIntro(){
  introPhase=0;
  delete slides[1].dataset.crowdState;
  delete slides[1].dataset.introComplete;
  firstLine.textContent=invitation;
  introButtons[1].hidden=true;
  introButtons[1].removeAttribute('aria-disabled');
  introButtons[1].querySelector('span').textContent='让声音远一点';
  introButtons[1].setAttribute('aria-label','让声音远一点');
  introButtons.forEach(button=>button.classList.remove('is-heard'));
 }
 window.Morning.resetIntro=resetIntro;
 // 穿衣：门把手上操作，独立衣服与近景观察。
 const wardrobe=slides[3],wardrobeButton=document.getElementById('wardrobeToggle');
 ['left','right'].forEach(side=>{const door=document.createElement('div');door.className='wardrobe-door '+side;door.setAttribute('aria-hidden','true');wardrobe.append(door);});
 const pick=document.createElement('button');pick.type='button';pick.className='wardrobe-pick';pick.hidden=true;pick.setAttribute('aria-label','拿近看看这件衣服');pick.innerHTML='<span>拿近看看</span>';
 const inspection=document.createElement('section');inspection.className='shirt-inspection';inspection.hidden=true;inspection.setAttribute('aria-label','衣服局部观察');inspection.innerHTML=`<img class="shirt-object" src="assets/morning-shirt.webp" alt="独立的柔软浅蓝上衣"><button class="shirt-collar" type="button">看看领口</button><p aria-live="polite">拿近看看，也可以放回去。</p><div class="shirt-actions"><button type="button" class="morning-paper">放回衣柜</button><button type="button" class="morning-paper">就选这件</button></div>`;wardrobe.append(pick,inspection);
 function updateWardrobe(){const open=wardrobe.classList.contains('wardrobe-is-open');wardrobeButton.style.left=open?'84%':'53%';wardrobeButton.style.top='36%';wardrobeButton.style.width=open?'84px':'112px';wardrobeButton.textContent=open?'合上衣柜':'拉开衣柜';pick.hidden=!open;wardrobeButton.setAttribute('aria-label',open?'合上衣柜':'拉开衣柜');}
 wardrobeButton.addEventListener('click',()=>{inspection.hidden=true;updateWardrobe();noise('door');document.getElementById('wardrobeHint').textContent=wardrobe.classList.contains('wardrobe-is-open')?'点点浅蓝衣服，拿近看看。':'点点门把手，打开衣柜。';});
 pick.addEventListener('click',()=>{inspection.hidden=false;inspection.inert=false;inspection.classList.remove('is-close');$('p',inspection).textContent='拿近看看，也可以放回去。';noise('cloth');});
 $('.shirt-collar',inspection).addEventListener('click',()=>{inspection.classList.toggle('is-close');$('p',inspection).textContent='这里是领口和缝线。穿着是否舒服，要听我自己的感受。';noise('cloth');});
 const shirtActions=inspection.querySelectorAll('.shirt-actions button');shirtActions[0].addEventListener('click',()=>{inspection.hidden=true;noise('cloth');pick.focus();});shirtActions[1].addEventListener('click',()=>{inspection.hidden=true;document.getElementById('wardrobeLine1').textContent='今天，就穿这件。';document.getElementById('wardrobeLine2').textContent='慢慢选，也能选到自己喜欢的。';document.getElementById('wardrobeHint').textContent='你也可以再看看，或继续出门。';noise('cloth');});updateWardrobe();
 // 课堂：有限声源、对应反馈，书页有独立动作。
 const classroom=slides[5];const openingLines=classroom.querySelectorAll('.slide-text>.dialogue');openingLines[0].textContent='翻书声、椅子声，都挤在一起。';openingLines[1].textContent='老师刚才说到哪儿了？';classroom.querySelectorAll('.sound-bubble,.slider-container').forEach(el=>el.remove());
 function updateClassPerspective(){
  const ready=Object.values(window.SceneAudio.levels).every(level=>level===0);
  classExplorer.toggle.hidden=!ready&&!classroom.classList.contains('is-reversed');
 }
 updateClassPerspective();
 const configs=[['翻书',18,23,'paper'],['椅子',24,45,'chair'],['风扇',71,25,'fan']];
 document.getElementById('classHint').textContent='点点声音所在的地方，让它一点点轻下来。';
 configs.forEach(([name,x,y,sound])=>{
  const b=document.createElement('button');b.type='button';b.className='class-child-sound';b.style.left=x+'%';b.style.top=y+'%';b.dataset.level='3';b.innerHTML='<span>'+name+'声</span>';b.setAttribute('aria-label','让'+name+'声小一点');
  b.addEventListener('click',()=>{
   if(b.dataset.level==='0')return;
   const level=window.SceneAudio.soften(sound);b.dataset.level=String(level);b.classList.add('is-soft');
   b.querySelector('span').textContent=name+'声'+(level===0?' · 停了':' · 轻一些');b.setAttribute('aria-label',level?'继续让'+name+'声小一点':name+'声已停');
   if(!level)b.setAttribute('aria-disabled','true');
   const remaining=Object.values(window.SceneAudio.levels).reduce((a,b)=>a+b,0);
   updateClassPerspective();
   if(remaining===0){const lines=classroom.querySelectorAll('.slide-text>.dialogue');lines[0].textContent='周围安静了一些。';lines[1].textContent='现在能听见了，可是要翻到哪一页呢？';}
   document.getElementById('classHint').textContent=remaining===0?'现在能听见了，可是要翻到哪一页呢？':remaining<=3?'安静了一些，我能把注意放回这页书。':'少一点，再少一点。我想听清老师的话。';
  });classroom.append(b);
 });
 classExplorer.toggle.addEventListener('click',()=>{updateClassPerspective();window.SceneAudio?.sync();});
 classExplorer.action.addEventListener('click',()=>window.SceneAudio?.sync());
 classExplorer.panel.querySelector('.wake-restart').addEventListener('click',()=>window.SceneAudio?.sync());

 const replayClass=document.createElement('button');replayClass.type='button';replayClass.className='class-sound-replay v3-reset';replayClass.textContent='再听一遍';
 replayClass.addEventListener('click',()=>{window.SceneAudio.resetClass();updateClassPerspective();classroom.querySelectorAll('.class-child-sound').forEach((b,i)=>{b.dataset.level='3';b.classList.remove('is-soft');b.removeAttribute('aria-disabled');b.querySelector('span').textContent=configs[i][0]+'声';b.setAttribute('aria-label','让'+configs[i][0]+'声小一点');});document.getElementById('classHint').textContent='点点声音所在的地方，让它一点点轻下来。';});classroom.append(replayClass);
 const pageLeaf=document.createElement('div');pageLeaf.className='morning-book-leaf';pageLeaf.setAttribute('aria-hidden','true');classExplorer.panel.append(pageLeaf);
 classExplorer.second.addEventListener('click',()=>{pageLeaf.classList.remove('is-turning');void pageLeaf.offsetWidth;pageLeaf.classList.add('is-turning');noise('page');});classExplorer.action.addEventListener('click',()=>{if(classStep===2)window.SceneAudio?.sync();});
 const requested=new URLSearchParams(location.search).get('scene');const routes={cover:0,intro:1,wakeup:2,wardrobe:3,outside:4,class:5};if(requested&&requested in routes)goToSlide(routes[requested]);else document.body.classList.toggle('morning-active',currentSlide<=5);
})();
