const menuButton = document.querySelector('.menu-toggle');
const menu = document.querySelector('.sidebar-content');
const mobile = window.matchMedia('(max-width: 760px)');

if (menuButton && menu) {
  menuButton.hidden = false;
  document.documentElement.classList.add('has-js');
  function setMenu(open) {
    menuButton.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('is-open', open);
  }
  menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobile.matches && menuButton.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menuButton.focus();
    }
  });
  mobile.addEventListener('change', () => setMenu(false));
}
