(() => {
  let rate = 1;
  try { if (sessionStorage.getItem('reading-pace') === '2') rate = 2; } catch {}
  window.readingDelay = milliseconds => milliseconds / rate;
  document.addEventListener('DOMContentLoaded', () => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'reading-pace';
    function render() {
      button.textContent = '节奏 ' + rate + '×';
      button.setAttribute('aria-pressed', String(rate === 2));
      button.setAttribute('aria-label', '阅读节奏 ' + rate + ' 倍，点击切换');
    }
    button.addEventListener('click', event => {
      event.stopPropagation();
      rate = rate === 1 ? 2 : 1;
      try { sessionStorage.setItem('reading-pace', String(rate)); } catch {}
      render();
    });
    for (const type of ['pointerdown', 'pointerup']) {
      button.addEventListener(type, event => event.stopPropagation());
    }
    render();
    document.body.append(button);
  });
})();
