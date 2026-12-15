(() => {
  const android = document.getElementById('android');
  const rail = android.querySelector('.step-rail');
  const panels = Array.from(android.querySelectorAll('[data-step]'));
  const help = document.getElementById('ayuda-play');

  function linkedStep() {
    const target = document.getElementById(location.hash.slice(1));
    return target?.closest('[data-step]')?.dataset.step;
  }

  function showStep(requested, moveFocus = false) {
    const current = panels.find(panel => panel.dataset.step === requested) || panels[0];
    for (const panel of panels) panel.hidden = panel !== current;
    for (const link of rail.querySelectorAll('[data-go]')) {
      if (link.dataset.go === current.dataset.step) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
    }
    // Keep progress only on this history entry. A new link may be for a different account.
    // An instruction is never proof of membership or enrolment.
    try {
      const state = { ...history.state, lexolStep: current.dataset.step };
      const hash = moveFocus && linkedStep() ? '#' + current.id : location.href;
      history.replaceState(state, '', hash);
    } catch { /* The guide also works without history access. */ }
    if (moveFocus) {
      current.querySelector('h3').focus({ preventScroll: true });
      rail.scrollIntoView({ block: 'start' });
    }
  }

  android.addEventListener('click', event => {
    const link = event.target.closest('a[data-go]');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    showStep(link.dataset.go, true);
  });
  function followLink(initial = false) {
    const step = linkedStep();
    if (location.hash === '#' + help.id) help.open = true;
    if (initial || step || !location.hash || new URLSearchParams(location.hash.slice(1)).has('invitacion')) {
      showStep(step || history.state?.lexolStep);
    }
  }
  window.addEventListener('hashchange', () => followLink());

  const listing = document.getElementById('abrir-play-store');
  // Copy the ordinary HTTPS listing, never the Android intent or a private invitation.
  const webAddress = listing.href;
  const copy = document.getElementById('copiar-play');
  const address = document.getElementById('direccion-play');
  const status = document.getElementById('estado-play');
  address.textContent = webAddress;
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(webAddress);
      status.textContent = 'Dirección copiada. Pégala en la barra de Chrome.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(address);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      status.textContent = 'Mantén pulsada la dirección y elige Copiar.';
    }
  });
  if (navigator.userAgentData?.platform === 'Android' || /Android/i.test(navigator.userAgent)) {
    const packageId = new URL(listing.href).searchParams.get('id');
    const fallback = new URL('https://accounts.google.com/AccountChooser');
    fallback.searchParams.set('continue', listing.href);
    listing.href = 'intent://details?id=' + encodeURIComponent(packageId) +
      '#Intent;scheme=market;package=com.android.vending;S.browser_fallback_url=' +
      encodeURIComponent(fallback.href) + ';end';
  }
  if (/iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
    android.before(document.getElementById('iphone'));
  }

  rail.hidden = false;
  followLink(true);
})();
