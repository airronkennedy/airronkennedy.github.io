(() => {
'use strict';
const LEGAL = 'Garten name and logo are trademarks of Garten Services, Inc. Personal internal-use tool; not an official Garten product.';
const LOCKUP = '/ops/brand/garten-lockup.svg?v=20261203wp';
const ALT = 'Garten — By Airron for Airron only';

function mount(){
  if(!document.body || !document.body.dataset.workplanet) return;
  let slot = document.getElementById('wp-brand-slot');
  if(!slot){
    slot = document.createElement('div');
    slot.id = 'wp-brand-slot';
    const header = document.querySelector('header.top, header.mission-header, header');
    if(header) header.insertAdjacentElement('afterbegin', slot);
    else document.body.insertAdjacentElement('afterbegin', slot);
  }
  slot.classList.add('wp-brand-slot');
  if(!slot.querySelector('.wp-lockup')){
    const img = document.createElement('img');
    img.className = 'wp-lockup';
    img.src = LOCKUP;
    img.alt = ALT;
    img.width = 800;
    img.height = 286;
    img.decoding = 'async';
    slot.appendChild(img);
  }
  if(!document.getElementById('wp-legal')){
    const p = document.createElement('p');
    p.id = 'wp-legal';
    p.className = 'wp-legal';
    p.textContent = LEGAL;
    const footer = document.querySelector('footer');
    (footer || document.body).appendChild(p);
  }
}

function boot(){
  if(document.body.classList.contains('unlocked')) mount();
}
window.addEventListener('workplanet-unlocked', mount);
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
})();
