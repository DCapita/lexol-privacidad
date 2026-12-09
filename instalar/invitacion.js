const invitation = document.getElementById('invitation');
const code = document.getElementById('invite-code');
const copyButton = document.getElementById('copy-code');
const status = document.getElementById('copy-status');
const storageKey = 'lexol.invitacion';

function showSharedCode() {
  const params = new URLSearchParams(location.hash.slice(1));
  const sharedCode = params.get('invitacion');
  let value = (sharedCode ?? code.textContent).trim().toUpperCase();
  // Conserva la invitación en esta pestaña al volver de la guía ilustrada.
  try {
    if (sharedCode === null && !value) value = sessionStorage.getItem(storageKey) ?? '';
  } catch { /* El navegador puede bloquear el almacenamiento. */ }
  const valid = /^LX-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(value);
  if (sharedCode !== null) {
    try {
      if (valid) sessionStorage.setItem(storageKey, value);
      else sessionStorage.removeItem(storageKey);
    } catch { /* El enlace también funciona sin almacenamiento. */ }
  }
  code.textContent = valid ? value : '';
  invitation.hidden = !valid;
  status.textContent = '';
}

showSharedCode();
window.addEventListener('hashchange', showSharedCode);
copyButton.hidden = false;
copyButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(code.textContent);
    status.textContent = 'Código copiado.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(code);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = 'Código seleccionado. Usa la opción Copiar de tu dispositivo.';
  }
});
