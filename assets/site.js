// Keep shared URLs clean without reloading or losing a section link.
if (location.search) {
  const url = new URL(location.href);
  for (const key of [...url.searchParams.keys()]) {
    if (key.startsWith('utm_')) url.searchParams.delete(key);
  }
  if (url.searchParams.get('v') === 'clean3') url.searchParams.delete('v', 'clean3');
  if (url.href !== location.href) history.replaceState(history.state, '', url);
}

const root = document.documentElement;
const nav = document.querySelector('#nav');
const theme = document.querySelector('#theme');
function syncTheme() {
  const dark = root.dataset.theme === 'dark';
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--paper').trim();
  theme.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  theme.firstElementChild.className = dark ? 'bi bi-sun' : 'bi bi-moon';
}
syncTheme();
const canMove=()=>!root.hasAttribute('data-still') && !matchMedia('(prefers-reduced-motion:reduce)').matches;
function swapTheme() {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try {localStorage.setItem('og-theme', root.dataset.theme)} catch {}
  syncTheme();
}
let reveal;
theme.onclick=()=>{
  if (!document.startViewTransition || !canMove()) return swapTheme();
  reveal?.skipTransition();
  const rect=theme.getBoundingClientRect();
  root.style.setProperty('--reveal-x',rect.left+rect.width/2+'px');
  root.style.setProperty('--reveal-y',rect.top+rect.height/2+'px');
  reveal=document.startViewTransition(swapTheme);
  reveal.ready.catch(()=>{});
};
const filters = document.querySelector('.filters');
const papers = Array.from(document.querySelectorAll('[data-topics]'));
filters.hidden=false;
filters.addEventListener('click',event=>{
  const selected=event.target.closest('button');
  if(!selected) return;
  if (selected.getAttribute('aria-pressed')==='true') return;
  const positions=papers.map(p=>p.hidden ? null : p.getBoundingClientRect().top);
  const field=selected.dataset.filter;
  filters.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===selected)));
  for (const paper of papers) paper.hidden = field!=='all' && !paper.dataset.topics.split(' ').includes(field);
  if (canMove() && Element.prototype.animate) {
    papers.forEach((row,i)=>{
      if(row.hidden) return;
      const dy=positions[i]===null?10:positions[i]-row.getBoundingClientRect().top;
      row.animate([{opacity:positions[i]===null?0:.55,transform:'translateY('+Math.max(-34,Math.min(34,dy))+'px)'},{opacity:1,transform:'translateY(0)'}],
        {duration:300,easing:'cubic-bezier(.23,1,.32,1)'});
    });
  }
  const count=papers.filter(e=> !e.hidden && e.tagName==='ARTICLE').length;
  document.querySelector('#count').textContent = count+' published '+(count===1?'paper':'papers')+
    (document.querySelector('.submission').hidden?'':' and one submitted manuscript');
});

const copyButton = document.querySelector('#copy');
const copied = document.querySelector('#copied');
if (navigator.clipboard?.writeText) copyButton.hidden=false;
let clearFeedback;
copyButton.onclick = async () => {
  try {
    await navigator.clipboard.writeText(document.querySelector('.address a').textContent);
    copied.textContent='Copied';
  } catch {
    copied.textContent='Select the address to copy it manually.';
  }
  clearTimeout(clearFeedback);
  clearFeedback=setTimeout(()=>{copied.textContent=''},3500);
};

// Let the browser handle anchors, history and scroll-padding. Follow the
// visible section even when a short footer cannot reach the sticky header.
(() => {
  const header = document.querySelector('header');
  const sections = Array.from(nav.querySelectorAll('a[href^="#"]'), link =>
    [link, document.getElementById(link.hash.slice(1))]
  ).filter(([, section]) => section);
  let current = nav.querySelector('[aria-current]');
  let pending = false;

  function update() {
    pending = false;
    const viewport = root.clientHeight;
    const range = root.scrollHeight - viewport;
    const top = Math.max(0, window.scrollY);
    const atEnd = range > 0 && top >= range - 2;
    const edge = header.getBoundingClientRect().bottom;
    const marker = edge + Math.min(105, (viewport - edge) * 0.16);
    let active;
    for (const [link, section] of sections) {
      const rect = section.getBoundingClientRect();
      if (!rect.height || section.hidden) continue;
      if (!active || atEnd || rect.top <= marker) active = link;
    }

    const progress = range <= 0 ? 0 : atEnd ? 1 : top / range;
    header.style.setProperty('--progress', progress.toFixed(5));
    if (active === current) return;
    if (active && current) {
      nav.style.setProperty('--arrival',current.offsetLeft<active.offsetLeft?'-10px':'10px');
    }
    current?.removeAttribute('aria-current');
    active?.setAttribute('aria-current', 'location');
    current = active;
  }

  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(update);
  }
  window.addEventListener('scroll', schedule, {passive: true});
  for (const event of ['resize', 'hashchange', 'pageshow', 'load']) {
    window.addEventListener(event, schedule);
  }
  if ('ResizeObserver' in window) {
    const layout = new ResizeObserver(schedule);
    layout.observe(header);
    for (const [, section] of sections) layout.observe(section);
  } else {
    filters.addEventListener('click', schedule);
    document.addEventListener('toggle', schedule, true);
  }
  update();
})();
