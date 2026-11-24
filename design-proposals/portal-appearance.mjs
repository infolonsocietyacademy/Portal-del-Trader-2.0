import {state} from './portal-store.mjs';
import {prepareImage,readImages,storeImage} from './profile-media.mjs';
const THEME_KEY='olon.portal.v2.theme',images={avatar:null,cover:null},urls={avatar:null,cover:null};
let theme=document.documentElement.dataset.theme==='dark'?'dark':'light',busy=false,message='',tone='';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sun='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg>';
const moon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M20.5 13.1A8.8 8.8 0 0 1 10.9 3.5a8.8 8.8 0 1 0 9.6 9.6Z"/></svg>';
function notify(text,error=false){message=text;tone=error?'error':'';const status=document.getElementById('appearance-status');status.textContent=text;status.dataset.tone=tone;status.hidden=false;clearTimeout(notify.timer);notify.timer=setTimeout(()=>status.hidden=true,7000);}
function initials(){return state.profile.name.trim().slice(0,2).toUpperCase()||'OL';}
function profileCard(){return `<div class="member-profile-card"><div class="member-cover" data-member-cover><span class="cover-placeholder"></span></div><div class="member-identity"><span class="member-avatar-large" data-member-avatar>${esc(initials())}</span><div><h2>${esc(state.profile.name)}</h2><p>${esc(state.profile.realName)}</p></div></div></div>`;}
function drawImages(){
  const header=document.querySelector('.profile-button>span');header.classList.add('header-member-avatar');header.dataset.memberAvatar='';
  document.querySelectorAll('[data-member-avatar]').forEach(node=>{node.replaceChildren();if(urls.avatar){const img=document.createElement('img');img.src=urls.avatar;img.alt='Foto de perfil de '+state.profile.name;node.append(img);}else node.textContent=initials();});
  document.querySelectorAll('[data-member-cover]').forEach(node=>{node.querySelector('img')?.remove();const placeholder=node.querySelector('.cover-placeholder');placeholder.hidden=!!urls.cover;if(urls.cover){const img=document.createElement('img');img.src=urls.cover;img.alt='Portada del perfil de '+state.profile.name;node.prepend(img);}});
}
function render(){
  const root=document.documentElement;root.dataset.theme=theme;root.style.colorScheme=theme;
  const toggle=document.getElementById('theme-toggle');toggle.innerHTML=theme==='dark'?sun:moon;toggle.setAttribute('aria-label',theme==='dark'?'Activar modo claro':'Activar modo oscuro');toggle.title=theme==='dark'?'Cambiar a claro':'Cambiar a oscuro';toggle.setAttribute('aria-pressed',String(theme==='dark'));document.querySelector('meta[name="theme-color"]')?.setAttribute('content',theme==='dark'?'#101216':'#ffffff');
  const host=document.querySelector('[data-profile-editor]');
  if(host)host.innerHTML=profileCard()+`<article class="module-panel"><h2>Imágenes</h2><div class="profile-media-inputs"><div><label for="avatar-upload">Foto de perfil<input id="avatar-upload" data-media-upload="avatar" type="file" accept="image/jpeg,image/png,image/webp" ${busy?'disabled':''}></label><small>Recorte circular centrado.</small><button class="module-button" type="button" data-remove-media="avatar" ${!images.avatar||busy?'disabled':''}>Quitar foto de perfil</button></div><div><label for="cover-upload">Imagen de portada<input id="cover-upload" data-media-upload="cover" type="file" accept="image/jpeg,image/png,image/webp" ${busy?'disabled':''}></label><small>Formato horizontal. Recorte centrado.</small><button class="module-button" type="button" data-remove-media="cover" ${!images.cover||busy?'disabled':''}>Quitar portada</button></div></div><p class="module-note">JPG, PNG o WebP · Máximo 12 MB por imagen. Las fotos se ajustan y guardan automáticamente en este navegador de la versión privada.</p><p class="media-feedback" role="status" aria-live="polite">${busy?'Preparando imagen…':''}</p></article>`;
  document.querySelectorAll('[data-open-media]').forEach(button=>button.disabled=busy);
  drawImages();
}
function setTheme(value){if(!['dark','light'].includes(value))return;theme=value;let stored=true;try{localStorage.setItem(THEME_KEY,theme);}catch{stored=false;}render();notify((theme==='dark'?'Modo oscuro':'Modo claro')+(stored?' guardado.':' activado para esta sesión.'));}
function replaceImage(kind,blob){if(urls[kind])URL.revokeObjectURL(urls[kind]);images[kind]=blob;urls[kind]=blob?URL.createObjectURL(blob):null;}
document.querySelector('.header-actions').insertAdjacentHTML('afterbegin','<button class="theme-toggle" id="theme-toggle" type="button" aria-label="Activar modo oscuro"></button>');

document.body.insertAdjacentHTML('beforeend','<div id="appearance-status" role="status" aria-live="polite" hidden></div>');
document.getElementById('theme-toggle').addEventListener('click',()=>setTheme(theme==='dark'?'light':'dark'));
document.addEventListener('click',async event=>{
  const opener=event.target.closest('[data-open-media]');if(opener){if(!busy)document.getElementById('home-'+opener.dataset.openMedia+'-upload')?.click();return;}
  const button=event.target.closest('[data-set-theme],[data-remove-media]');if(!button||button.disabled)return;
  if(button.dataset.setTheme){const value=button.dataset.setTheme;setTheme(value);document.querySelector(`[data-set-theme="${value}"]`)?.focus({preventScroll:true});return;}
  const kind=button.dataset.removeMedia;busy=true;render();let persisted=true;
  try{await storeImage(kind,null);}catch{persisted=false;}
  replaceImage(kind,null);busy=false;notify((kind==='avatar'?'Foto de perfil eliminada':'Portada eliminada')+(persisted?'.':' de esta sesión; no se pudo actualizar el guardado del navegador.'),!persisted);render();
});
document.addEventListener('change',async event=>{
  const input=event.target.closest('[data-media-upload]');if(!input||!input.files[0]||busy)return;
  const kind=input.dataset.mediaUpload,file=input.files[0];busy=true;render();
  try{const blob=await prepareImage(file,kind);let persisted=true;try{await storeImage(kind,blob);}catch{persisted=false;}replaceImage(kind,blob);notify((kind==='avatar'?'Foto de perfil actualizada':'Portada actualizada')+(persisted?' y guardada en este navegador.':' solo para esta sesión; el navegador no permite guardarla.'),!persisted);}
  catch(error){notify(error.message,true);}finally{input.value='';busy=false;render();}
});
window.addEventListener('portal:change',render);
window.addEventListener('storage',event=>{if(event.key===THEME_KEY){theme=event.newValue==='dark'?'dark':'light';render();}});
render();
readImages().then(result=>{for(const kind of ['avatar','cover'])if(result[kind])replaceImage(kind,result[kind]);render();}).catch(()=>{});
