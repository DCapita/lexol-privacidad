(() => {
  const android = document.getElementById('android');
  const rail = android.querySelector('.step-rail');
  const panels = Array.from(android.querySelectorAll('[data-step]'));
  const storageKey = 'lexol.android.paso';

  function linkedStep() {
    const target = document.getElementById(location.hash.slice(1));
    return target?.closest('[data-step]')?.dataset.step;
  }

  function savedStep() {
    try { return localStorage.getItem(storageKey); }
    catch { return null; }
  }

  function showStep(requested, moveFocus = false) {
    const current = panels.find(panel => panel.dataset.step === requested) || panels[0];
    for (const panel of panels) panel.hidden = panel !== current;
    for (const link of rail.querySelectorAll('[data-go]')) {
      if (link.dataset.go === current.dataset.step) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
    }
    // Remember the displayed instruction only. Google manages membership and enrolment.
    try { localStorage.setItem(storageKey, current.dataset.step); } catch { /* Optional. */ }
    if (moveFocus) {
      current.querySelector('h3').focus({ preventScroll: true });
      rail.scrollIntoView({ block: 'start' });
    }
  }

  android.addEventListener('click', event => {
    const link = event.target.closest('a[data-go]');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    // Keep a private invitation fragment intact; update only an existing step permalink.
    if (linkedStep()) history.replaceState(history.state, '', link.hash);
    showStep(link.dataset.go, true);
  });
  window.addEventListener('hashchange', () => {
    const requested = linkedStep();
    if (requested) showStep(requested, true);
  });

  const listing = document.getElementById('abrir-play-store');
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
  showStep(linkedStep() || savedStep());
})();
