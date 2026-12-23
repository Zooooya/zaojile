// 选角只属于第一幕。控件与地图互为兄弟，纸鸢与花枝收不到选角的指针事件。
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const map = byId('map'), relief = byId('relief');
  const trigger = byId('chefSwitch'), face = byId('chefFace'), label = byId('chefName');
  const book = byId('chefBook'), cards = [...book.querySelectorAll('[data-id]')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let smileTimer;
  function current() {
    return cards.find(b => b.dataset.id === window.chefID) || cards[0];
  }
  function refresh(celebrate = false) {
    const selected = current();
    for (const card of cards) {
      const active = card === selected;
      card.setAttribute('aria-pressed', String(active));
      card.toggleAttribute('autofocus', active);
    }
    label.textContent = selected.querySelector('span').textContent;
    trigger.setAttribute('aria-label', '当前掌勺：' + label.textContent + '，切换角色');
    clearTimeout(smileTimer);
    const happy = celebrate && !reduce.matches;
    window.chefPortrait(face, selected.dataset.id, happy ? 7 : 5);
    if (happy) {
      face.getAnimations().forEach(a => a.cancel());
      face.animate([
        {transform:'rotate(0deg)'}, {transform:'translateY(-11%) rotate(-9deg) scale(1.11)'},
        {transform:'rotate(5deg)'}, {transform:'rotate(0deg)'}
      ], {duration: 500, easing:'ease-out'});
      smileTimer = setTimeout(() => window.chefPortrait(face, current().dataset.id, 5), 720);
    }
  }
  function onCover() {
    return !map.hidden && map.classList.contains('titlePage') && relief.hidden &&
      location.hash !== '#map' && location.hash !== '#atlas';
  }
  function visibility() {
    trigger.hidden = !onCover();
    if (trigger.hidden && book.open) book.close();
  }
  const pages = new MutationObserver(visibility);
  pages.observe(map, {attributeFilter:['class', 'hidden']});
  pages.observe(relief, {attributeFilter:['hidden']});
  addEventListener('hashchange', visibility);
  addEventListener('pageshow', e => { if (e.persisted) { refresh(); visibility(); } });
  refresh();
  visibility();

  trigger.addEventListener('click', () => {
    if (!onCover() || book.open) return;
    trigger.setAttribute('aria-expanded', 'true');
    book.showModal();
    current().focus({preventScroll:true});
    window.zaoSound('button')||chime([523.25, 659.25]);
  });
  for (const card of cards) card.addEventListener('click', () => {
    if (!book.open || !onCover()) return;
    window.setChef(card.dataset.id);
    book.close();
    refresh(true);
    window.zaoSound('button')||chime([659.25, 784, 1046.5]);
  });
  byId('chefDismiss').addEventListener('click', () => book.close());
  book.addEventListener('click', e => { if (e.target === book) book.close(); });
  book.addEventListener('close', () => {
    if (book.open) return;
    trigger.setAttribute('aria-expanded', 'false');
    if (onCover()) trigger.focus({preventScroll:true});
  });
  // 原生 dialog 负责焦点约束与 Esc。按住确认键时不重新打开或重复确认。
  function keyboard(e) {
    if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault();
    if (!book.open || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      cards[e.key === 'ArrowLeft' ? 0 : 1].focus({preventScroll:true});
    }
  }
  trigger.addEventListener('keydown', keyboard);
  book.addEventListener('keydown', keyboard);
})();
