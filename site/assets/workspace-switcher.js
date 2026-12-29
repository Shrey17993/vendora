(() => {
  'use strict';
  const menus = Array.from(document.querySelectorAll('.workspace-menu'));
  if (!menus.length) return;
  const closeOthers = (current) => menus.forEach((menu) => {
    if (menu !== current) menu.open = false;
  });
  menus.forEach((menu) => {
    menu.addEventListener('toggle', () => { if (menu.open) closeOthers(menu); });
    menu.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menu.open) {
        menu.open = false;
        menu.querySelector('summary')?.focus();
      }
    });
  });
  document.addEventListener('click', (event) => {
    menus.forEach((menu) => { if (!menu.contains(event.target)) menu.open = false; });
  });
})();
