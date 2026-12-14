/* Mobile submenus of the shared header (src/_includes/components/header.njk).
   Opening Services, Industries or Resources sizes the menu block to that
   submenu, lets it scroll when it is taller than the screen, and hides the
   menu's Contact us button; Back restores the main list.
   One implementation for every page with the shared header: js/global/main.js
   calls it, and so does About us, which drives the same header with its own
   adapter (about-us-redesign/site-interactions.js) instead of main.js.
   The caller sets data-menu-active on .menu and opens or closes the menu.

   window.haloHeaderSubmenu(type, root?)
     type — 'services' | 'industries' | 'source'; empty for the main list.
     root — optional element containing the header menu; default document.
   Example: window.haloHeaderSubmenu('industries', menuElement); */
(() => {
  const restHeights = new WeakMap();

  function haloHeaderSubmenu(type, root = document) {
    const wrap = root.querySelector('[data-menu-wrap]');
    if (!wrap) return;
    // The main list keeps the block's resting height from the header CSS.
    if (!restHeights.has(wrap) && !wrap.style.height && wrap.offsetHeight) {
      restHeights.set(wrap, wrap.offsetHeight);
    }
    const blocks = [...root.querySelectorAll('[data-submenu-block]')];
    const main = root.querySelector('[data-menu-block]');
    const contact = root.querySelector('[data-menu-btn-contact]');
    const block = type ? blocks.find(item => item.dataset.submenuBlock === type) : null;

    if (block) {
      block.classList.remove('anim');
      if (type === 'services') wrap.style.overflowY = 'auto';
      else if (type === 'industries') wrap.style.overflowY = window.innerWidth <= 767 ? 'auto' : 'hidden';
      if (contact) contact.style.display = 'none';
      wrap.style.height = `${block.offsetHeight}px`;
      if (main) main.style.opacity = '0';
    } else {
      blocks.forEach(item => item.classList.add('anim'));
      wrap.style.overflowY = 'hidden';
      if (contact) contact.style.display = 'flex';
      const rest = restHeights.get(wrap);
      if (rest) wrap.style.height = `${rest}px`;
      else wrap.style.removeProperty('height');
      if (main) main.style.opacity = '1';
    }
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { haloHeaderSubmenu };
  if (typeof window !== 'undefined') window.haloHeaderSubmenu = haloHeaderSubmenu;
})();
