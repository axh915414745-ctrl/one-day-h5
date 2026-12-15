const chapters = [
  { time:null, name:'封面', id:'cover' },
  { time:null, name:'绪音', id:'intro' },
  { time:'07:00', name:'起床', id:'wakeup' },
  { time:'07:10', name:'穿衣', id:'wardrobe' },
  { time:'07:40', name:'出门', id:'outside' },
  { time:'08:30', name:'课堂', id:'class' },
  { time:'12:00', name:'食堂', id:'lunch' },
  { time:'15:00', name:'操场', id:'playground' },
  { time:'16:30', name:'阅读', id:'corner' },
  { time:'18:00', name:'公交', id:'bus' },
  { time:'21:00', name:'睡前', id:'night' },
  { time:null, name:'尾声', id:'epilogue' }
];

document.addEventListener('DOMContentLoaded', () => {
  const stage = document.querySelector('#stage');
  const morningEntries = {cover:0, intro:1, wakeup:2, wardrobe:3, outside:4, class:5};
  const afternoonEntries = {lunch:0, playground:7, corner:12, bus:13, night:14, epilogue:15};
  const entries = stage ? afternoonEntries : morningEntries;
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'chapters-toggle';
  toggle.textContent = '章节';
  toggle.setAttribute('aria-controls','chapterMenu');
  const panel = document.createElement('dialog');
  panel.id = 'chapterMenu';
  panel.setAttribute('aria-labelledby','chapterTitle');
  panel.innerHTML = '<header><h2 id="chapterTitle">故事目录</h2><form method="dialog"><button aria-label="关闭章节目录">×</button></form></header><ul class="chapter-list"></ul>';
  const list = panel.querySelector('ul');
  const badge = document.createElement('p');
  badge.className = 'chapter-start-label';
  badge.setAttribute('aria-hidden','true');

  let pendingJump;

  function openChapter(id) {
    cancelAnimationFrame(pendingJump);
    panel.close();
    const index = entries[id];
    if (index !== undefined) {
      if (stage) {
        const jumpWhenReady = () => {
          if (transitioning) pendingJump = requestAnimationFrame(jumpWhenReady);
          else go(index);
        };
        jumpWhenReady();
      } else goToSlide(index, {skipPreface:true});
    } else if (stage) {
      location.href = '../index.html?scene='+id;
    } else {
      const params = new URLSearchParams({sound:soundOn?'on':'off'});
      if (id !== 'lunch') params.set('preview',id);
      location.href = 'part2/index.html?'+params;
    }
  }
  const rows = chapters.map(chapter => {
    const li = document.createElement('li');
    const item = document.createElement('button');
    item.type = 'button';
    const dot = document.createElement('span');
    dot.className = 'chapter-dot';
    dot.setAttribute('aria-hidden','true');
    const name = document.createElement('span');
    name.className = 'chapter-name';
    name.textContent = chapter.name;
    const time = document.createElement(chapter.time ? 'time' : 'span');
    time.className = 'chapter-time';
    time.textContent = chapter.time ?? '';
    if (chapter.time) time.dateTime = chapter.time;
    item.append(dot,name,time);
    item.addEventListener('click', () => openChapter(chapter.id));
    li.append(item);
    list.append(li);
    return {chapter,item};
  });

  const tail = stage?.querySelector('.ep-scroll');
  function syncChapter() {
    const index = stage ? Number(stage.dataset.current) : currentSlide;
    const active = chapters.filter(chapter => entries[chapter.id] <= index).pop();
    for (const {chapter,item} of rows) {
      if (chapter === active) item.setAttribute('aria-current','step');
      else item.removeAttribute('aria-current');
    }
    const first = active && !['cover','intro'].includes(active.id) && entries[active.id] === index && !(active.id==='epilogue' && tail?.scrollTop > 12);
    if (first) badge.textContent = active.time ? active.time+' · '+active.name : active.name;
    badge.classList.toggle('is-visible',Boolean(first));
    badge.setAttribute('aria-hidden',String(!first));
  }
  toggle.addEventListener('click', () => {syncChapter();panel.showModal();});
  panel.addEventListener('close', () => toggle.focus({preventScroll:true}));
  document.body.append(toggle,panel,badge);
  const observer = new MutationObserver(syncChapter);
  if (stage) {
    observer.observe(stage,{attributes:true,attributeFilter:['data-current']});
    tail?.addEventListener('scroll',syncChapter,{passive:true});
    const entry = {playground:7, corner:12};
    const preview = new URLSearchParams(location.search).get('preview');
    if (Object.hasOwn(entry,preview)) requestAnimationFrame(() => go(entry[preview]));
  } else {
    document.querySelectorAll('.slide').forEach(slide=>observer.observe(slide,{attributes:true,attributeFilter:['aria-hidden']}));
  }
  syncChapter();
});
