'use strict';
// Local adapter for the reused Halo Lab header. The source markup, assets,
// classes and styles are retained; no analytics, forms or Webflow runtime load.
const header = document.getElementById('original-header');
const menu = header.querySelector('.menu');
const animated = [...header.querySelectorAll('[data-menu-anim]')];
const triggers = [...header.querySelectorAll('[data-menu-open]')];
const desktop = () => window.innerWidth > 991;
let activeTrigger = null;
function submenu(type = '') {
  menu.setAttribute('data-menu-active', type);
  window.haloHeaderSubmenu?.(type, header);
}
function closeMenu(restoreFocus = false) {
  animated.forEach(el => el.classList.add('anim'));
  menu.inert = true;
  triggers.forEach(el => { el.classList.remove('active'); el.setAttribute('aria-expanded', 'false'); });
  header.classList.remove('is-menu-open');
  header.querySelectorAll('[data-menu-open] [data-anim]').forEach(el => el.classList.add('anim'));
  document.documentElement.classList.remove('remodal-is-locked');
  if (!desktop()) submenu();
  if (restoreFocus) activeTrigger?.focus();
}
function openMenu(trigger) {
  activeTrigger = trigger;
  const sourceHeader = trigger.closest('.section.mod--header');
  header.querySelector('.container.mod--menu').style.top = `${sourceHeader.getBoundingClientRect().bottom}px`;
  if (desktop()) menu.setAttribute('data-menu-active', trigger.dataset.menuOpen || 'services');
  else submenu();
  animated.forEach(el => el.classList.remove('anim'));
  menu.inert = false;
  triggers.forEach(el => {el.classList.toggle('active', el === trigger); el.setAttribute('aria-expanded', String(el === trigger));});
  header.classList.add('is-menu-open');
  if (!desktop()) {
    header.querySelectorAll('[data-menu-open] [data-anim]').forEach(el => el.classList.remove('anim'));
    document.documentElement.classList.add('remodal-is-locked');
  }
}
function activateWithKeyboard(el, fn) {
  if (!el.matches('a,button')) { el.setAttribute('role','button'); el.tabIndex = 0; }
  el.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {event.preventDefault(); fn();}
  });
}
triggers.forEach(trigger => {
  trigger.setAttribute('aria-expanded','false');
  if (!trigger.textContent.trim()) trigger.setAttribute('aria-label','Open navigation');
  const toggle = () => menu.classList.contains('anim') || activeTrigger !== trigger ? openMenu(trigger) : closeMenu();
  trigger.addEventListener('mouseenter', () => {if (desktop()) openMenu(trigger);});
  trigger.addEventListener('click', () => desktop() ? openMenu(trigger) : toggle());
  activateWithKeyboard(trigger,toggle);
});
header.querySelectorAll('[data-menu-close]').forEach(el => el.addEventListener('click', () => closeMenu(true)));
header.querySelectorAll('.header__nav-link:not([data-menu-open])').forEach(el => el.addEventListener('mouseenter', () => {if(desktop()) closeMenu();}));
header.querySelector('.menu__block').addEventListener('mouseleave', () => {if(desktop()) closeMenu();});
header.querySelectorAll('[data-submenu-button]').forEach(el => {
  const action = () => submenu(el.dataset.submenuButton);
  el.addEventListener('click',action); activateWithKeyboard(el,action);
});
header.querySelectorAll('[data-submenu-back]').forEach(el => {
  const action = () => submenu();
  el.addEventListener('click',action); activateWithKeyboard(el,action);
});
header.querySelectorAll('.w-dropdown').forEach(dropdown => {
  const toggle = dropdown.querySelector('.w-dropdown-toggle');
  const list = dropdown.querySelector('.w-dropdown-list');
  if(!toggle || !list) return;
  const set = open => {toggle.classList.toggle('w--open',open); list.classList.toggle('w--open',open); toggle.setAttribute('aria-expanded',String(open)); list.inert=!open;};
  toggle.setAttribute('aria-expanded','false'); list.inert=true;
  dropdown.addEventListener('mouseenter',()=>{if(desktop())set(true);});
  dropdown.addEventListener('mouseleave',()=>set(false));
  const action=()=>set(!list.classList.contains('w--open'));
  toggle.addEventListener('click',action); activateWithKeyboard(toggle,action);
  dropdown.addEventListener('focusout',event=>{if(!dropdown.contains(event.relatedTarget))set(false);});
});
document.addEventListener('keydown',event=>{if(event.key==='Escape'){closeMenu(true);header.querySelectorAll('.w--open').forEach(el=>el.classList.remove('w--open'));header.querySelectorAll('.w-dropdown-list').forEach(el=>el.inert=true);header.querySelectorAll('.w-dropdown-toggle').forEach(el=>el.setAttribute('aria-expanded','false'));}});
document.addEventListener('click',event=>{if(!header.contains(event.target))closeMenu();});

closeMenu();
const chapters=[...document.querySelectorAll('.case-nav a')];
function updateChapter(){
 const active=chapters.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top<=130).pop()||chapters[0];
 if(active.hasAttribute('aria-current'))return;
 chapters.forEach(a=>a.removeAttribute('aria-current'));
 active.setAttribute('aria-current','location');
 const row=active.parentElement;
 row.scrollLeft+=active.getBoundingClientRect().left-row.getBoundingClientRect().left-(row.clientWidth-active.offsetWidth)/2;
}
window.addEventListener('scroll',updateChapter,{passive:true});
window.addEventListener('resize',updateChapter);
updateChapter();
$(function(){
 document.querySelectorAll('.project-new__drops .dropdown').forEach(drop=>{
 const trigger=drop.querySelector('.dropdown-toggle');
 trigger.tabIndex=0;trigger.setAttribute('role','button');
 function set(open){drop.dataset.dropdownState=open?'open':'closed';trigger.setAttribute('aria-expanded',String(open));trigger.classList.toggle('w--open',open);}
 set(false);
 const toggle=()=>set(drop.dataset.dropdownState!=='open');
 trigger.addEventListener('click',toggle);activateWithKeyboard(trigger,toggle);
 });
});
document.querySelectorAll('form').forEach(form=>form.addEventListener('submit',e=>{e.preventDefault();location.href='https://www.halo-lab.com/projects/wealthtrace#footer';}));

const viewer=document.querySelector('.c-viewer');
const slides=[
 ['assets/wealthtrace-hero.avif','WealthTrace — product design and branding'],
 ['assets/wealthtrace-product-guidance.svg','Guided setup'],
 ['assets/wealthtrace-product-dashboard.avif','Dashboard'],
 ['assets/wealthtrace-product-financial-profile.avif','Financial Profile'],
 ['assets/wealthtrace-product-responsive.avif','Responsive design'],
 ['assets/wealthtrace-branding-identity.svg','Brand identity'],
 ['assets/wealthtrace-branding-guidelines.avif','Brand guidelines']
];
let deck=slides,index=0,viewerTrigger;
function renderSlide(){const [src,title]=deck[index];document.querySelector('#c-slide').src=src;document.querySelector('#c-slide').alt=title;document.querySelector('#c-slide-title').textContent=title;document.querySelector('#c-count').textContent=`${index+1} / ${deck.length}`;document.querySelector('#c-prev').disabled=index===0;document.querySelector('#c-next').disabled=index===deck.length-1;}
function openViewer(items,trigger){deck=items;index=0;viewerTrigger=trigger;renderSlide();viewer.querySelector('.c-viewer-bar:last-child').hidden=deck.length===1;viewer.showModal();document.body.style.overflow='hidden';}
document.querySelector('.wt-presentation-button').addEventListener('click',e=>openViewer(slides,e.currentTarget));
document.querySelector('#c-close').addEventListener('click',()=>viewer.close());
viewer.addEventListener('close',()=>{document.body.style.overflow='';viewerTrigger?.focus();});
document.querySelector('#c-prev').addEventListener('click',()=>{if(index>0){index--;renderSlide();}});
document.querySelector('#c-next').addEventListener('click',()=>{if(index<deck.length-1){index++;renderSlide();}});
viewer.addEventListener('keydown',e=>{if(e.key==='ArrowRight'&&index<deck.length-1){index++;renderSlide();}if(e.key==='ArrowLeft'&&index>0){index--;renderSlide();}});

document.querySelectorAll('.story-screen').forEach(button=>{
 button.addEventListener('click',()=>{
  const image=button.querySelector('img');
  openViewer([[image.getAttribute('src'),image.alt]],button);
 });
});

$(function(){
 document.querySelectorAll('[fs-richtext-component="dropdowns-1"],[fs-richtext-component="dropdowns-2"]').forEach(setupPreview);
});
function setupPreview(group){
 const frames=[...group.querySelectorAll('.dropdown img')].map(source=>{
   const image=new Image();
   image.alt='';
   image.src=source.src;
   return image;
 });
 if(!frames.length)return;
 const gallery=document.createElement('div');
 gallery.className='brand-preview';
 gallery.setAttribute('aria-hidden','true');
 let current=0;
 gallery.append(frames[current]);
 setInterval(()=>{
   current=(current+1)%frames.length;
   gallery.replaceChildren(frames[current]);
 },1000);
 function place(){
   const section=group.closest('.project-new__sticky-section');
   if(section)section.append(gallery);
   else group.before(gallery);
 }
 place();
 matchMedia('(min-width:992px)').addEventListener('change',()=>requestAnimationFrame(place));
}
