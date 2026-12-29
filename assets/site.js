const root = document.documentElement;
const nav = document.querySelector('#nav');
const menu = document.querySelector('#menu');
const theme = document.querySelector('#theme');
function syncTheme() {
  const dark = root.dataset.theme === 'dark';
  theme.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  theme.firstElementChild.className = dark ? 'bi bi-sun' : 'bi bi-moon';
}
syncTheme();
theme.onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try {localStorage.setItem('og-theme', root.dataset.theme)} catch {}
  syncTheme();
};
function toggleMenu(show) {
  nav.classList.toggle('open', show);
  menu.setAttribute('aria-expanded', String(show));
  menu.firstElementChild.className = show ? 'bi bi-x-lg' : 'bi bi-list';
  if (show) nav.querySelector('a').focus({preventScroll:true});
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'));
function closeOutside(event) {
  if (nav.classList.contains('open') && !menu.contains(event.target) && !nav.contains(event.target)) toggleMenu(false);
}
document.addEventListener('focusin', closeOutside);
document.addEventListener('click', closeOutside);
nav.addEventListener('click', e => { if (e.target.closest('a')) toggleMenu(false) });
matchMedia('(min-width: 841px)').addEventListener('change',()=>toggleMenu(false));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {toggleMenu(false); menu.focus()}
});

const filters = document.querySelector('.filters');
const papers = Array.from(document.querySelectorAll('[data-topics]'));
filters.hidden=false;
filters.addEventListener('click',event=>{
  const selected=event.target.closest('button');
  if(!selected) return;
  const field=selected.dataset.filter;
  filters.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===selected)));
  for (const paper of papers) paper.hidden = field!=='all' && !paper.dataset.topics.split(' ').includes(field);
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
const sections = Array.from(nav.querySelectorAll('a')).map(link=>[link,document.querySelector(link.hash)]);
function highlight(){
  const nearEnd = window.scrollY + window.innerHeight > document.documentElement.scrollHeight-3;
  let active = sections[0][0];
  for(const [link,section] of sections) {
    if (nearEnd || section.getBoundingClientRect().top < 140) active=link;
  }
  for(const [link] of sections){
    if(link===active) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll',highlight,{passive:true});
window.addEventListener('resize',highlight);
highlight();
