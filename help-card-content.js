window.HelpCardContent=(()=>{
 const cards=[
  {q:'可以怎样认识我？',image:'slide-01-intro.webp',title:'先认识这个孩子',text:'故事里的我，有自己的感受、兴趣和表达方式。这一天，是一个虚构孩子的个人经验。',tips:['先听听我的表达。','允许我有喜欢的事物和自己的节奏。','不把一个人的经验当作所有人的答案。'],icons:['slide-01-intro.webp','reverse-break.webp','slide-00-cover-new.webp']},
  {q:'人多的时候，我听见什么？',image:'slide-01-intro.webp',cutout:'intro',title:'声音挤在了一起',text:'画面中的交谈声交叠着。“很难忽略”，是这个孩子对这一刻的描述。我们可以先听见他的不舒服。',tips:['留意孩子对声音的反应，也听听他的表达。','如果他愿意，陪他到安静一点的位置。','先问需要什么，不急着要求他适应。'],icons:['slide-01-intro.webp','reverse-wakeup.webp','reverse-break.webp']},
  {q:'他是在赖床吗？',image:'wake-v3-clock.webp',title:'先听听他的感受',text:'这一幕里，闹钟的声音让孩子感到不舒服。靠近耳朵的手，是一条需要结合情境理解的线索。',tips:['先停下刺耳的声音，减少催促。','留一点醒来的时间。','问问他喜欢怎样被叫醒。'],icons:['wake-v3-clock.webp','reverse-wakeup.webp','wake-v3-bedroom.webp']},
  {q:'不想穿，是不配合吗？',image:'morning-shirt.webp',title:'衣服也有自己的感觉',text:'衣领、标签和缝线，可能是这次穿衣时值得留意的细节。是否舒服，仍要听孩子自己的感受。',tips:['问问是哪一处让他不舒服。','提供几件可以选择的衣服。','让他慢慢选，不催着做决定。'],icons:['morning-shirt.webp','wardrobe-open.webp','wardrobe-closed.webp']},
  {q:'熟悉的路变了，怎么办？',image:'help-card-front/road-cutout.png',cutout:'road-object',alt:'橙白施工路障和旁边可绕行的小路',title:'把变化说明白，把选择留给他',text:'今天，平时走的路在施工。突然的变化让这个孩子停了下来。先听他说，再一起把下一步看清。',tips:['先问是否需要帮助，不突然拉动。','指出安全绕行的路，用熟悉的树作参照。','一次说明一小步，允许他按自己的节奏走。'],icons:['road-construction.jpg','road-passerby.jpg','road-construction.jpg']},
  {q:'听得见，就懂下一步吗？',image:'reverse-class.webp',cutout:'class',title:'先听清，再把这一步说清楚',text:'这段故事里，周围的声音安静下来后，老师靠近轻声询问。孩子说还不知道是哪一页，老师便指向课本，陪他一步步找到。',tips:['先听孩子说明卡在哪一步。','减少干扰，再指向同一页书。','一次给一个提示，确认他是否明白。'],icons:['slide-04-class.webp','reverse-class.webp','reverse-class.webp']}
 ];
 const sensory={label:'National Autistic Society · 感觉信息处理',url:'https://www.autism.org.uk/advice-and-guidance/about-autism/sensory-processing'};
 const routine={label:'NHS · 支持环境、沟通与日常变化',url:'https://www.nhsinform.scot/illnesses-and-conditions/brain-nerves-and-spinal-cord/autism/supporting-an-autistic-person/'};
 const visual={label:'NICE CG170 · 环境调整与视觉支持',url:'https://www.nice.org.uk/guidance/cg170/evidence/full-guideline-248641453'};
 const theories=[null,
  {name:'感觉信息处理差异',text:'相同的声音，带给不同人的感受可能不同。有些孤独症人士会对声音更敏感，或更难忽略交叠的刺激；这种感受也会随环境和状态变化。',sources:[sensory]},
  {name:'感觉敏感与恢复时间',text:'突然的声响可能带来强烈的不适。停止声源只是第一步；减少额外信息，并留出恢复的时间，也是对个人感觉需要的支持。',sources:[sensory]},
  {name:'触觉差异与自主选择',text:'布料、缝线或标签的触感，可能成为一些人的不适来源。先听孩子的表达，再提供可比较、可试穿的选择，比仅凭外观判断更合适。',sources:[sensory]},
  {name:'可预期性与变化支持',text:'熟悉的日常能让接下来更容易预期。遇到施工等变化时，提前说明、借助看得见的参照、把新路线分成小步，能提供更清楚的信息。',sources:[routine,visual]},
  {name:'环境支持与清晰沟通',text:'噪声干扰和指令不清是需要分别确认的问题。先减少环境干扰，再用具体、分步的语言与视觉线索说明当前任务，并确认孩子的理解。不能只凭未动笔判断原因。',sources:[visual,routine]}
 ];
 function markup(index,assetBase='assets/'){
 const c=cards[index],theory=theories[index];
 return `<h2 id="helpTitle" class="story-accessible">帮帮卡：${c.q}</h2><button type="button" class="help-close" aria-label="关闭帮帮卡">×</button><div class="help-stack"><div class="help-flip"><button type="button" class="help-front help-face" aria-label="翻开帮帮卡，看看可以怎样陪伴"><span class="help-badge">帮帮卡</span><span class="help-question">${c.q}</span><img class="help-illustration" data-card-cutout="${c.cutout ?? ''}" src="${assetBase}${c.image}" alt="${c.alt ?? '这一幕的插画'}"><span class="help-flip-hint">轻点翻面</span></button><section class="help-back help-face" aria-hidden="true" inert><div class="help-reading">${theory?`<div class="help-theory"><h4>理论解释 · ${theory.name}</h4><p>${theory.text}</p></div>`:''}<h3>${c.title}</h3><p class="help-explanation">${c.text}</p><h4>可以试着这样做</h4><div class="help-tips">${c.tips.map((t,i)=>`<div><img src="${assetBase}${c.icons[i]}" alt=""><p>${t}</p></div>`).join('')}</div><p class="help-note">个体经验，不代表所有孤独症儿童。</p>${theory?`<details class="help-references"><summary>查看理论依据</summary>${theory.sources.map(r=>`<a href="${r.url}" target="_blank" rel="noopener noreferrer">${r.label} ↗</a>`).join('')}</details>`:''}</div><button type="button" class="help-turn-back">翻回正面</button></section></div></div>`;
 }
 return {markup};
})();
