(() => {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const storageKey = 'tnf-prehero-seen';
  if (preference.matches || !HTMLDialogElement.prototype.showModal) return;
  try {
    if (sessionStorage.getItem(storageKey)) return;
    sessionStorage.setItem(storageKey, '1');
  } catch {
    // The intro remains dismissible when browser storage is unavailable.
  }

  const intro = document.createElement('dialog');
  intro.className = 'prehero';
  intro.setAttribute('aria-label', 'Introdução The North Face');
  intro.innerHTML = `
    <img class="prehero__logo" src="assets/tnf.png" alt="">
    <button type="button" autofocus>Saltar introdução</button>
  `;

  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  const previousFocus = document.activeElement;
  let deadline;
  function finish() {
    clearTimeout(deadline);
    listeners.abort();
    intro.close();
    intro.remove();
    if (previousFocus instanceof HTMLElement && previousFocus !== document.body) {
      previousFocus.focus({ preventScroll: true });
    }
  }

  intro.querySelector('button').addEventListener('click', finish, options);
  intro.addEventListener('cancel', event => {
    event.preventDefault();
    finish();
  }, options);
  intro.addEventListener('keydown', event => event.stopPropagation(), options);
  intro.addEventListener('animationend', event => {
    if (event.animationName === 'prehero-exit') finish();
  }, options);
  preference.addEventListener('change', event => {
    if (event.matches) finish();
  }, options);
  window.addEventListener('pagehide', finish, options);

  document.body.append(intro);
  intro.showModal();
  deadline = setTimeout(finish, 1950);
})();
