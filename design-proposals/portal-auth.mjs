import {AUTH_PENDING, validateAuth} from './portal-auth-model.mjs';

const screen = document.getElementById('portal-access');
const portal = document.querySelector('.portal-app');
const skip = document.querySelector('.skip-link');
const form = document.getElementById('access-form');
const heading = document.getElementById('access-heading');
const message = document.getElementById('access-message');
const modes = {
  login: ['Bienvenido de nuevo.', 'Continúa tu proceso como trader.', 'Iniciar sesión'],
  signup: ['Tu próximo paso comienza aquí.', 'Crea tu espacio en OLON Society Academy.', 'Crear cuenta'],
  recover: ['Recupera tu acceso.', 'Te ayudaremos a volver a tu cuenta.', 'Enviar enlace de recuperación']
};
let mode = 'login';
function setMode(next, focus = true) {
  mode = next;
  form.reset();
  form.elements.password.type = 'password';
  document.getElementById('access-show-password').setAttribute('aria-pressed', 'false');
  document.getElementById('access-show-password').textContent = 'Mostrar';
  heading.textContent = modes[mode][0];
  document.getElementById('access-description').textContent = modes[mode][1];
  document.getElementById('access-submit').textContent = modes[mode][2];
  document.querySelectorAll('[data-auth-field]').forEach(el => {
    const visible = el.dataset.authField.split(' ').includes(mode);
    el.hidden = !visible;
    el.querySelectorAll('input').forEach(input => {input.disabled = !visible; input.required = visible;});
  });
  form.elements.password.autocomplete = mode === 'signup' ? 'new-password' : 'current-password';
  form.elements.password.minLength = mode === 'signup' ? 8 : 1;
  document.querySelectorAll('[data-auth-mode]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.authMode === mode)));
  document.getElementById('access-recover').hidden = mode !== 'login';
  document.getElementById('access-back').hidden = mode !== 'recover';
  message.textContent = '';
  document.title = modes[mode][2] + ' · Portal del Trader 2.0';
  if (focus) heading.focus();
}
function showAccess(focus = true) {
  portal.hidden = true;
  portal.inert = true;
  skip.hidden = true;
  screen.hidden = false;
  document.body.classList.remove('access-demo');
  setMode('login', focus);
  window.scrollTo(0, 0);
}
document.querySelectorAll('[data-auth-mode]').forEach(button => button.addEventListener('click', () => setMode(button.dataset.authMode)));
document.getElementById('access-recover').addEventListener('click', () => setMode('recover'));
document.getElementById('access-back').addEventListener('click', () => setMode('login'));
document.getElementById('access-show-password').addEventListener('click', event => {
  const show = form.elements.password.type === 'password';
  form.elements.password.type = show ? 'text' : 'password';
  event.currentTarget.textContent = show ? 'Ocultar' : 'Mostrar';
  event.currentTarget.setAttribute('aria-pressed', String(show));
});
form.addEventListener('submit', event => {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(form));
  const invalid = validateAuth(mode, values);
  message.textContent = invalid || AUTH_PENDING;
  message.dataset.tone = invalid ? 'error' : 'info';
  if (!invalid) {
    form.elements.password.value = '';
    form.elements.confirm.value = '';
  }
});
document.getElementById('access-demo').addEventListener('click', () => {
  form.reset();
  message.textContent = '';
  screen.hidden = true;
  portal.hidden = false;
  portal.inert = false;
  skip.hidden = false;
  document.body.classList.add('access-demo');
  window.dispatchEvent(new Event('hashchange'));
  document.getElementById('portal-content').focus();
});
document.getElementById('access-return').addEventListener('click', () => showAccess());
showAccess(false);
