(() => {
  let theme='light';
  try { if(localStorage.getItem('olon.portal.v2.theme')==='dark') theme='dark'; } catch {}
  document.documentElement.dataset.theme=theme;
  document.documentElement.style.colorScheme=theme;
})();
