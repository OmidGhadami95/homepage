// Only the Prism variant splits identity and biography across two columns.
if (document.documentElement.dataset.design === 'prism') {
  const intro=document.querySelector('.intro');
  const bio=document.createElement('div');
  bio.className='intro bio';
  bio.append(...intro.querySelectorAll(':scope > p, .interests, .profiles'));
  intro.after(bio);
  document.querySelector('.lab-note').hidden=false;
}
