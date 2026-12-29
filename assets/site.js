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
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click', e => {if (!menu.contains(e.target)) toggleMenu(false)});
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
