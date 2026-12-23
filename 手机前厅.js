// 沿用试搭单原有的按钮、选中状态和订单链接，只在横屏手机里分成双页。
(() => {
  if (!document.documentElement.hasAttribute('data-phone')) return;
  // 骑楼、茶杯和蒸气同属远景，单独布满横屏。标题、锅和三羊沿用前景的时间轴。
  if (window.marketMorning && document.documentElement.classList.contains('kindling')) {
    const originalMorning = window.marketMorning;
    window.marketMorning = art => {
      const paint = originalMorning(art);
      const panorama = document.createElement('canvas');
      panorama.className = 'tea-panorama';
      const ctx = panorama.getContext('2d', {alpha:false});
      const w = Math.min(2304,Math.max(1152,Math.round(devicePixelRatio*innerWidth/3)*3));
      panorama.width = w;
      panorama.height = w*2/3;
      ctx.setTransform(w/1536,0,0,w/1536,0,0);
      return (front,t) => {
        if (!panorama.parentNode) front.canvas.before(panorama);
        paint(ctx,t);
      };
    };
  }
  const menu = document.getElementById('menu');
  if (!menu) return;
  const ticket = document.getElementById('ticket');
  ticket.querySelector('.ticketTop').append(document.getElementById('new'));
  const paper = document.createElement('div');
  paper.className = 'phone-ticket';
  const launch = ticket.querySelector('.launch');
  while (ticket.firstChild && ticket.firstChild !== launch) paper.append(ticket.firstChild);
  ticket.prepend(paper);
  const story = document.createElement('section');
  const details = document.getElementById('sources');
  story.append(details, document.querySelector('footer'));
  menu.append(story);
  const pages = [...menu.children];
  const nav = document.createElement('nav');
  nav.id = 'steps';
  nav.setAttribute('aria-label', '试搭步骤');
  menu.prepend(nav);
  function open(page) {
    pages.forEach((section,i) => {
      const active = i === page;
      section.classList.toggle('phone-open', active);
      nav.children[i].setAttribute('aria-pressed', String(active));
    });
    if (page === 3) details.open = true;
  }
  ['招牌', '加馅', '调味', '街坊'].forEach((label,i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.onclick = () => open(i);
    nav.append(button);
  });
  open(0);
})();
