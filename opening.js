/* 绪音画面上的两段引文。场景编号与后续分支共用原来的导航。 */
(() => {
  const intro = slides[1];
  const leaf = intro.querySelector('.opening-leaf');
  const estimate = leaf.querySelector('.opening-estimate');
  const policy = leaf.querySelector('.opening-policy');
  const next = leaf.querySelector('.opening-advance');
  const dialog = document.getElementById('reflectionDialog');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let phase = '';
  let timer;
  let deadline;
  let remaining;

  function resume() {
    clearTimeout(timer);
    if (!phase || document.hidden || dialog.open) return;
    deadline = performance.now() + remaining;
    timer = setTimeout(advance, remaining);
  }

  function pause() {
    if (!phase || deadline === undefined) return;
    remaining = Math.max(0, deadline - performance.now());
    deadline = undefined;
    clearTimeout(timer);
  }

  function finish() {
    clearTimeout(timer);
    deadline = undefined;
    phase = '';
    leaf.hidden = true;
    leaf.classList.remove('is-leaving');
    delete intro.dataset.preface;
    window.StoryFlow.refresh();
  }

  function advance() {
    if (!phase || dialog.open) return;
    if (phase === 'quiet') { finish(); return; }
    if (phase === 'estimate') {
      phase = 'policy';
      estimate.hidden = true;
      policy.hidden = false;
      remaining = 5500;
    } else {
      phase = 'quiet';
      leaf.classList.add('is-leaving');
      remaining = reducedMotion ? 150 : 700;
    }
    resume();
  }

  function begin() {
    window.Morning.resetIntro();
    intro.classList.add('intro-invitation');
    intro.dataset.preface = '';
    leaf.hidden = false;
    leaf.classList.remove('is-leaving');
    estimate.hidden = false;
    policy.hidden = true;
    phase = 'estimate';
    remaining = 5200;
    resume();
    window.StoryFlow.refresh();
  }

  next.addEventListener('click', advance);
  leaf.querySelector('.opening-info').addEventListener('click', event => {
    pause();
    window.Morning.showAbout(event.currentTarget);
  });
  dialog.addEventListener('close', resume);
  document.addEventListener('visibilitychange', () => document.hidden ? pause() : resume());

  const navigate = goToSlide;
  goToSlide = function (target, {skipPreface=false}={}) {
    if (dialog.open || document.getElementById("chapterMenu")?.open) return;
    const previous = currentSlide;
    if (previous === 1 && phase && target === 2 && !skipPreface) { advance(); return; }
    if (previous === 1 && target !== 1 && phase) finish();
    if (target === 1 && previous === 0) begin();
    navigate(target);
    if (target === 1 && previous > 1) {
      window.Morning.resetIntro();
      window.StoryFlow.refresh();
    }
  };
  if (currentSlide === 1) begin();
})();
