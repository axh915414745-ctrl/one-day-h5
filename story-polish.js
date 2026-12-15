/* 封面说明、答题表情与提示音：独立于场景的情绪反馈。 */
(()=>{
 const dialog=document.getElementById('reflectionDialog');
 slides[0].querySelector('.morning-footer')?.remove();
 const info=document.createElement('button');info.type='button';info.className='cover-info';info.textContent='i';info.setAttribute('aria-label','作品说明');slides[0].append(info);
 function showAbout(opener){
  dialog.className='morning-about';dialog.setAttribute('aria-labelledby','aboutTitle');
  dialog.innerHTML='<button type="button" class="about-close" aria-label="关闭作品说明">×</button><h2 id="aboutTitle">关于这部作品</h2><p>这是一段从虚构孩子的感受出发的互动故事。你会遇见他的日常，也会换个角度，看看身边的人可以怎样回应。</p><p>点击画面里的小点慢慢探索。有些故事结束后会出现帮帮卡；没有反转视角的页面，可以点左下角的帮帮卡，再了解这一刻。</p><p class="about-note">故事呈现个体经验，不代表所有孤独症儿童。音效和轻音乐可分别开关。</p><button type="button" class="about-return">回到封面</button>';
  const back=dialog.querySelector('.about-return');
  if(opener!==info)back.textContent='继续阅读';
  const sources=document.createElement('nav');sources.className='opening-sources';sources.setAttribute('aria-label','开篇引文出处');
  sources.innerHTML='<a target="_blank" rel="noopener noreferrer" href="https://www.xinhuanet.com/edu/20250213/086193f9cfb7473792dacc6675bac32c/c.html">人数估计 ·《北京青年报》引述 2024 年行业报告（新华网刊载）</a><a target="_blank" rel="noopener noreferrer" href="https://www.moe.gov.cn/srcsite/A06/s3331/202608/t20260831_1448305.html">政策原文 · 教育部等七部门《特殊教育发展提升“十五五”行动计划》第五项</a>';
  back.before(sources);
  dialog.querySelector('.about-close').onclick=()=>dialog.close();back.onclick=()=>dialog.close();dialog.showModal();window.SceneAudio?.sync();
 }
 info.addEventListener('click',()=>showAbout(info));
 window.Morning.showAbout=showAbout;
 function face(happy){
  return `<img class="choice-child-face" src="assets/${happy?'answer-happy':'answer-uncomfortable'}.webp" alt="${happy?'孩子开心的表情':'孩子难受的表情'}"><span class="choice-result-mark">${happy?'✓':'×'}</span>`;
 }
 window.ChoiceFeedback={show(button,happy){
  const result=button.querySelector('.choice-result');result.innerHTML=face(happy);result.classList.toggle('is-relieved',happy);result.classList.toggle('is-thinking',!happy);button.setAttribute('aria-label',button.querySelectorAll(':scope>span')[1].textContent.replace(/[。！？]$/,'')+(happy?'，这个回应更能提供支持':'，可以再想一想'));window.SceneAudio?.feedback(happy);
 }};
})();
