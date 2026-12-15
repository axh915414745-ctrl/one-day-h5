/* 上午篇：在场景里观察、作出回应，再看见孩子的反馈。 */
(()=>{
 const dialog=document.getElementById('reflectionDialog'),$=(s,r=document)=>r.querySelector(s);
 function sound(name){window.SceneAudio?.effect(name,{volume:name==='step'?.65:name==='page'?.45:.3});}
 function refresh(){window.StoryFlow?.refresh();}
 function choices({index,title,options,correct,feedback,complete,opener}){
  dialog.className='v3-knowledge morning-choice';dialog.setAttribute('aria-labelledby','choiceTitle');
  dialog.innerHTML=`<button class="choice-close" type="button" aria-label="暂时收起选择题">×</button><h2 id="choiceTitle">${title}</h2><p class="choice-intro">如果你也在这一刻，可以怎样回应？</p><div class="choice-options">${options.map((t,i)=>`<button type="button" data-option="${i}"><span>${String.fromCharCode(65+i)}.</span><span>${t}</span><span class="choice-result" aria-hidden="true"></span></button>`).join('')}</div><p class="choice-feedback" role="status">可以慢慢想一想。</p>`;
  $('.choice-close',dialog).addEventListener('click',()=>dialog.close());
  dialog.querySelectorAll('[data-option]').forEach((b,i)=>b.addEventListener('click',()=>{
   if(dialog.dataset.answered==='true')return;
   b.classList.add(i===correct?'is-supportive':'try-again');window.ChoiceFeedback?.show(b,i===correct);
   $('.choice-feedback',dialog).textContent=feedback[i];
   if(i!==correct)return;
   dialog.dataset.answered='true';dialog.querySelectorAll('[data-option]').forEach(n=>n.disabled=true);
   setTimeout(()=>{
    if(currentSlide!==index||!dialog.open||!dialog.classList.contains('morning-choice'))return;
    const fade=dialog.animate([{opacity:1},{opacity:0}],{
     duration:matchMedia('(prefers-reduced-motion: reduce)').matches?0:120,
     fill:'forwards'
    });
    fade.finished.then(()=>{
     if(currentSlide===index&&dialog.open&&dialog.classList.contains('morning-choice')){
      dialog.close();complete();refresh();window.SceneAudio?.sync();
     }
     fade.cancel();
    }).catch(()=>{});

   },1100);
  }));
  dialog.dataset.answered='false';dialog.showModal();window.SceneAudio?.sync();
 }
 window.StoryChoices={mother(opener,complete){choices({index:2,title:'声音停下了，接下来呢？',options:['马上催他起来，免得迟到。','直接替他决定接下来做什么。','先留一点时间，再轻声问问。'],correct:2,feedback:['先别急着催促。看看他的不舒服有没有缓下来。','可以提供帮助，也要留给孩子表达需要的机会。','给他一点时间，再听听他的需要。'],complete,opener});}};

 // 衣服的差异落在可观察的细节上；每一件都允许被选择。
 const wardrobe=slides[3],inspection=$('.shirt-inspection',wardrobe),wardrobeButton=$('#wardrobeToggle');
 const garments=[
  {name:'浅蓝棉衫',collar:'这件领口没有翻折。我要摸摸这里的缝线。',cuff:'袖口平平的。我想试试它贴在手腕上的感觉。'},
  {name:'绿色针织衫',collar:'这里有纽扣，也能看见一针一针的纹理。',cuff:'袖口有细细的罗纹。我可以试试，也可以换一件。'},
  {name:'奶油色翻领衫',collar:'领子后面有一小块标签。我想先看看它的位置。',cuff:'这是短袖。今天我想穿长袖，还是短袖呢？'}
 ];
 const rack=document.createElement('div');rack.className='outfit-rack';rack.hidden=true;rack.setAttribute('aria-label','选择想拿近看看的衣服');
 rack.innerHTML=garments.map((g,i)=>`<button class="outfit-option outfit-${i}" data-outfit="${i}" type="button" aria-label="拿近看看${g.name}"><span class="outfit-swatch" aria-hidden="true"></span><span>${g.name}</span></button>`).join('');wardrobe.append(rack);
 inspection.innerHTML='<div class="shirt-object outfit-object" role="img"></div><button class="outfit-feature outfit-neck" type="button">看看领口</button><button class="outfit-feature outfit-cuff" type="button">看看袖口</button><p class="outfit-feedback" aria-live="polite"></p><div class="shirt-actions"><button class="morning-paper" type="button">放回去，再看看</button><button class="morning-paper" type="button">就选这件</button></div>';
 let selected=0;const confirm=$('.shirt-actions button:last-child',inspection);
 function examine(i){delete wardrobe.dataset.outfitChosen;window.StoryFlow?.reset(3);selected=i;inspection.hidden=false;inspection.style.setProperty('--outfit-position',(i*50)+'%');$('.outfit-object',inspection).setAttribute('aria-label',garments[i].name);$('.outfit-feedback',inspection).textContent='先看看领口和袖口，再想想我今天想穿哪件。';confirm.disabled=true;sound('cloth');}
 rack.querySelectorAll('[data-outfit]').forEach((b,i)=>b.addEventListener('click',()=>examine(i)));
 wardrobeButton.addEventListener('click',()=>{rack.hidden=!wardrobe.classList.contains('wardrobe-is-open');$('#wardrobeHint').textContent=rack.hidden?'点点门把手，打开衣柜。':'有三件可以拿近看看。不用急着选。';});
 ['neck','cuff'].forEach(part=>$('.outfit-'+part,inspection).addEventListener('click',()=>{inspection.classList.toggle('is-close',part==='neck');$('.outfit-feedback',inspection).textContent=garments[selected][part==='neck'?'collar':'cuff'];confirm.disabled=false;sound('cloth');}));
 $('.shirt-actions button:first-child',inspection).addEventListener('click',()=>{inspection.hidden=true;sound('cloth');rack.querySelectorAll('button')[selected].focus({preventScroll:true});});
 confirm.addEventListener('click',()=>{inspection.hidden=true;wardrobe.dataset.outfitChosen='true';$('#wardrobeLine1').textContent='今天，我想穿这件'+garments[selected].name+'。';$('#wardrobeLine2').textContent='先看看，再试试。我也可以自己选择。';$('#wardrobeHint').textContent='如果想换一件，还可以再看看。';rack.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));sound('cloth');refresh();});

 // 出门：施工打断熟悉路线；观察、征询、指路，最后由孩子迈出下一步。
 const road=slides[4];road.classList.add('road-story','has-perspective');
 road.querySelectorAll('.morning-feet,.road-point,.road-shadow,.hotspot').forEach(e=>e.remove());
 const camera=document.createElement('div');camera.className='road-camera';camera.setAttribute('aria-hidden','true');
 const block=document.createElement('button');block.type='button';block.className='episode-dot road-barrier';block.innerHTML='<span>看看前面的围挡</span>';block.setAttribute('aria-label','看看前面的施工围挡');
 const helper=document.createElement('section');helper.className='reverse-scene road-helper';helper.setAttribute('aria-hidden','true');helper.inert=true;
 helper.innerHTML='<div class="perspective-label">路人视角</div><button type="button" class="episode-dot road-observe"><span>看看他停下来的样子</span></button><p class="episode-thought road-helper-thought" data-story-order="1">他停在围挡前，抓紧了书包带。</p><p class="class-response road-response" data-story-order="2" hidden></p><button type="button" class="episode-dot road-offer" hidden><span>先问问需不需要帮助</span></button><button type="button" class="episode-dot road-tree" hidden><span>先指向那棵熟悉的树</span></button>';
 const switcher=document.createElement('button');switcher.type='button';switcher.className='perspective-toggle';switcher.textContent='换个角度 · 路人 ↻';switcher.hidden=true;
 const step=document.createElement('button');step.type='button';step.className='episode-dot road-detour';step.innerHTML='<span>沿着安全的小路，走向树旁</span>';step.hidden=true;
 const replay=document.createElement('button');replay.type='button';replay.className='v3-reset episode-reset';replay.textContent='重新看看';
 road.prepend(camera);road.append(block,helper,switcher,step,replay);
 const roadText=road.querySelector('.slide-text .dialogue'),roadHint=$('#walkHint');let helped=false,treeShown=false,walkToken=0;
 function roadView(reverse){road.classList.toggle('is-reversed',reverse);helper.inert=!reverse;helper.setAttribute('aria-hidden',String(!reverse));switcher.textContent=reverse?'回到我的视角 ↶':'换个角度 · 路人 ↻';switcher.setAttribute('aria-expanded',String(reverse));road.querySelector('.slide-text').inert=reverse;refresh();}
 function roadReset(){window.StoryFlow?.reset(4);walkToken++;delete road.dataset.roadComplete;camera.classList.remove('is-walking','has-arrived');helped=false;treeShown=false;block.hidden=false;step.hidden=true;step.disabled=false;switcher.hidden=true;$('.road-tree',helper).hidden=true;$('.road-observe',helper).hidden=false;$('.road-offer',helper).hidden=true;$('.road-response',helper).hidden=true;roadText.textContent='每天，我都从这棵树旁走过。';roadHint.textContent='点点前面的围挡，看看今天有什么不同。';$('.road-helper-thought',helper).textContent='他停在围挡前，抓紧了书包带。';roadView(false);}
 block.addEventListener('click',()=>{block.hidden=true;switcher.hidden=false;roadText.textContent='今天，这条路怎么被挡住了？';roadHint.textContent='我还不知道，接下来该往哪里走。';});
 switcher.addEventListener('click',()=>roadView(!road.classList.contains('is-reversed')));
 $('.road-observe',helper).addEventListener('click',()=>{$('.road-observe',helper).hidden=true;$('.road-offer',helper).hidden=false;$('.road-helper-thought',helper).textContent='我先停下来，看看他在担心什么。';const r=$('.road-response',helper);r.textContent='“平时不是这样。我不知道该往哪儿走了。”';r.hidden=false;refresh();});
 $('.road-offer',helper).addEventListener('click',()=>choices({index:4,title:'熟悉的路变了，可以怎么帮？',options:['直接拉着他绕过去。','催他赶紧跟上，别停在这里。','先问是否需要帮助，再指清安全的路。'],correct:2,feedback:['可以先征询他的意愿，突然拉动可能让他更不安。','先让他看明白发生了什么，再一起找下一步。','先问一问，再把新的路线说明白。'],opener:$('.road-observe',helper),complete(){helped=true;$('.road-offer',helper).hidden=true;$('.road-response',helper).hidden=true;$('.road-observe',helper).hidden=true;$('.road-tree',helper).hidden=false;$('.road-helper-thought',helper).textContent='“前面在修路。左边有安全的小路，能绕到那棵树旁。”';}}));
 $('.road-tree',helper).addEventListener('click',()=>{treeShown=true;step.hidden=false;roadView(false);roadText.textContent='先到那棵树旁，再去蓝色的校门。';roadHint.textContent='点左边的小路，试着走向那棵树。';});
 step.addEventListener('click',()=>{
  if(!helped||!treeShown||step.disabled)return;step.disabled=true;const token=++walkToken;camera.classList.remove('is-walking');void camera.offsetWidth;camera.classList.add('is-walking');roadText.textContent='我想按自己的节奏，试着向前走。';
  [0,520,1080,1640].forEach(delay=>setTimeout(()=>{if(token===walkToken&&currentSlide===4)sound('step');},delay));
  setTimeout(()=>{if(token!==walkToken)return;camera.classList.remove('is-walking');camera.classList.add('has-arrived');step.hidden=true;road.dataset.roadComplete='true';roadText.textContent='路变了，但现在，我又能慢慢向前走了。';roadHint.textContent='有人把变化说明白，也把选择留给了我。';refresh();},2250);
 });replay.addEventListener('click',roadReset);roadReset();

 // 课堂：孩子视角处理声音；老师只询问需要，再陪他完成当前这一步。
 const panel=classExplorer.panel;
 panel.innerHTML='<img class="wake-bg" src="assets/reverse-class.webp" alt="老师与孩子看着同一本书"><div class="perspective-label">老师视角</div><button type="button" class="episode-reset wake-restart">重新看看</button><button class="episode-dot class-observe" type="button"><span>靠近一点，轻声问问</span></button><p class="episode-thought class-thought" data-story-order="1"></p><button class="episode-dot class-open-book" type="button" hidden><span>一起找到这页书</span></button><div class="class-response" data-story-order="2" hidden></div><section class="book-closeup" aria-label="一起找到这页书" hidden><button class="book-close" type="button" hidden>听听他的回应 ↗</button><div class="book-surface"><img class="book-base" src="assets/class-book-closeup.jpg" alt="有书脊、纸页厚度与植物插图的打开的课本"><div class="book-next-page" aria-hidden="true"></div><div class="book-leaf" aria-hidden="true"><div class="book-leaf-front"></div><div class="book-leaf-back"></div></div><button type="button" class="book-turn" aria-label="捏住书角，轻轻翻页"><span>捏住书角，轻轻翻页</span></button></div><p class="book-instruction">“先翻到有叶子图的这一页。”</p></section>';
 const thought=$('.class-thought',panel),response=$('.class-response',panel),book=$('.book-closeup',panel),openBook=$('.class-open-book',panel),observe=$('.class-observe',panel);let bookToken=0;
 function classReset(){
  bookToken++;classStep=2;delete slides[5].dataset.teacherComplete;window.StoryFlow?.reset(5);observe.hidden=false;openBook.hidden=true;book.hidden=true;response.hidden=true;panel.classList.remove('teacher-near');panel.insertBefore(thought,response);thought.dataset.storyOrder='1';response.dataset.storyOrder='2';
  $('.book-close',book).hidden=true;$('.book-turn',book).hidden=false;$('.book-turn',book).disabled=false;$('.book-surface',book).classList.remove('is-turning','is-turned');$('.book-instruction',book).textContent='“先翻到有叶子图的这一页。”';thought.textContent='他握着笔，还没有翻页。';window.SceneAudio?.sync();refresh();
 }
 observe.addEventListener('click',()=>{
  observe.hidden=true;panel.classList.add('teacher-near');thought.textContent='老师轻声问：“需要我再说一遍吗？”';response.textContent='“老师，我还不知道要翻到哪一页。”';response.hidden=false;openBook.hidden=false;refresh();
 });
 openBook.addEventListener('click',()=>{openBook.hidden=true;response.hidden=true;book.hidden=false;classStep=3;window.SceneAudio?.sync();refresh();});
 $('.book-turn',book).addEventListener('click',e=>{const button=e.currentTarget;if(button.disabled||book.hidden)return;button.disabled=true;const token=++bookToken;$('.book-surface',book).classList.add('is-turning');sound('page');setTimeout(()=>{if(token!==bookToken)return;classStep=4;$('.book-surface',book).classList.add('is-turned');button.hidden=true;$('.book-close',book).hidden=false;$('.book-instruction',book).textContent='书页翻到了。不急，等他自己看一看。';},1650);});
 $('.book-close',book).addEventListener('click',()=>{if(classStep!==4||book.hidden)return;book.hidden=true;classStep=5;slides[5].dataset.teacherComplete='true';panel.insertBefore(response,thought);response.dataset.storyOrder='1';thought.dataset.storyOrder='2';response.textContent='“我找到这一页了。先看叶子，对吗？”';response.hidden=false;thought.textContent='“对，我们先看叶子。你可以慢慢来。”';refresh();});
 $('.episode-reset',panel).addEventListener('click',classReset);slides[5].querySelector('.class-sound-replay').addEventListener('click',classReset);classReset();
 const previousGo=goToSlide;goToSlide=function(n){if(currentSlide===4&&n!==4&&step.disabled&&!road.dataset.roadComplete){walkToken++;camera.classList.remove('is-walking');step.disabled=false;}previousGo(n);};
 window.Episodes={roadReset,classReset};
})();
