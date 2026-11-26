'use strict';

const menuButton = document.querySelector('.menu-toggle');
const menu = document.querySelector('#menu');
const compact = window.matchMedia('(max-width: 1110px)');

function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('is-open', open);
}

function syncMenu() {
  menuButton.hidden = !compact.matches;
  setMenu(false);
}

menuButton.addEventListener('click', () => {
  setMenu(menuButton.getAttribute('aria-expanded') !== 'true');
});

menu.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!compact.matches || !link) return;
  setMenu(false);
  if (link.hash) {
    const section = document.querySelector(link.hash);
    section?.setAttribute('tabindex', '-1');
    section?.focus({preventScroll: true});
  } else {
    menuButton.focus();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || menuButton.getAttribute('aria-expanded') !== 'true') return;
  setMenu(false);
  menuButton.focus();
});

compact.addEventListener('change', syncMenu);
document.documentElement.classList.add('menu-ready');
syncMenu();
