export function initHeaderMenu(): void {
  const header = document.querySelector('header');
  const toggle = document.getElementById('mobile-menu-toggle');
  const panel = document.getElementById('mobile-menu-panel');
  const backdrop = document.getElementById('mobile-menu-backdrop');
  const openIcon = document.getElementById('mobile-menu-icon-open');
  const closeIcon = document.getElementById('mobile-menu-icon-close');

  if (!toggle || !panel || !openIcon || !closeIcon) return;

  const setOpen = (nextOpen: boolean, restoreFocus: boolean) => {
    toggle.setAttribute('aria-expanded', String(nextOpen));
    toggle.setAttribute('aria-label', nextOpen ? 'Закрыть меню' : 'Открыть меню');
    panel.dataset.open = String(nextOpen);

    if (nextOpen) {
      panel.removeAttribute('aria-hidden');
      panel.removeAttribute('inert');
      panel.inert = false;
    } else {
      panel.setAttribute('aria-hidden', 'true');
      panel.setAttribute('inert', '');
      panel.inert = true;
    }

    if (backdrop) {
      backdrop.dataset.open = String(nextOpen);
      if (nextOpen) {
        backdrop.removeAttribute('inert');
        backdrop.inert = false;
      } else {
        backdrop.setAttribute('inert', '');
        backdrop.inert = true;
      }
    }

    openIcon.classList.toggle('opacity-0', nextOpen);
    openIcon.classList.toggle('scale-90', nextOpen);
    openIcon.classList.toggle('opacity-100', !nextOpen);
    openIcon.classList.toggle('scale-100', !nextOpen);

    closeIcon.classList.toggle('opacity-100', nextOpen);
    closeIcon.classList.toggle('scale-100', nextOpen);
    closeIcon.classList.toggle('opacity-0', !nextOpen);
    closeIcon.classList.toggle('scale-90', !nextOpen);

    if (!nextOpen && restoreFocus) {
      toggle.focus();
    }
  };

  toggle.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    setOpen(!isOpen, false);
  });

  panel.querySelectorAll('[data-mobile-nav-link]').forEach((link) => {
    link.addEventListener('click', () => {
      setOpen(false, false);
    });
  });

  if (backdrop) {
    backdrop.addEventListener('click', () => {
      setOpen(false, false);
    });
  }

  document.addEventListener('click', (event: MouseEvent) => {
    if (toggle.getAttribute('aria-expanded') !== 'true') return;
    if (header && event.target instanceof Node && !header.contains(event.target)) {
      setOpen(false, false);
    }
  });

  document.addEventListener('keydown', (event: KeyboardEvent) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false, true);
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 768 && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false, false);
    }
  });
}
