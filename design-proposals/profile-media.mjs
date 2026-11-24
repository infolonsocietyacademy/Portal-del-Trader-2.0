// Images stay in this private preview's browser. No remote upload or production API.
const DATABASE='olon-portal-v2-media';
export const MAX_FILE_BYTES=12*1024*1024;
export function validateImageFile(file){
  if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Selecciona una imagen JPG, PNG o WebP.');
  if(!file.size||file.size>MAX_FILE_BYTES)throw Error('La imagen debe pesar un máximo de 12 MB.');
}
export function cropRectangle(width,height,targetWidth,targetHeight){
  if(![width,height,targetWidth,targetHeight].every(n=>Number.isFinite(n)&&n>0))throw Error('Dimensiones de imagen no válidas.');
  const ratio=Math.max(targetWidth/width,targetHeight/height),sw=targetWidth/ratio,sh=targetHeight/ratio;
  return {sx:(width-sw)/2,sy:(height-sh)/2,sw,sh};
}
export async function prepareImage(file,kind){
  validateImageFile(file);
  if(!['avatar','cover'].includes(kind))throw Error('Tipo de imagen no válido.');
  const url=URL.createObjectURL(file),image=new Image();
  try{
    await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=()=>reject(Error('No se pudo abrir la imagen. Prueba con otra foto JPG, PNG o WebP.'));image.src=url;});
    const width=image.naturalWidth,height=image.naturalHeight;
    if(!width||!height||width*height>60000000)throw Error('La resolución de la imagen es demasiado grande. Usa una copia más pequeña.');
    const canvas=document.createElement('canvas');canvas.width=kind==='avatar'?512:1600;canvas.height=kind==='avatar'?512:560;
    const c=cropRectangle(width,height,canvas.width,canvas.height),ctx=canvas.getContext('2d');
    if(!ctx)throw Error('Este navegador no pudo procesar la imagen.');
    ctx.drawImage(image,c.sx,c.sy,c.sw,c.sh,0,0,canvas.width,canvas.height);
    return await new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('No se pudo preparar la imagen.')),'image/webp',0.85));
  }finally{URL.revokeObjectURL(url);}
}
async function openDatabase(){
  if(!globalThis.indexedDB)throw Error('El navegador no permite guardar imágenes.');
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open(DATABASE,1);
    request.onupgradeneeded=()=>request.result.createObjectStore('images');
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error||Error('No se pudo guardar la imagen.'));
    request.onblocked=()=>reject(Error('Cierra otras pestañas de esta prueba e inténtalo de nuevo.'));
  });
}
export async function readImages(){
  const db=await openDatabase();
  try{return await new Promise((resolve,reject)=>{
    const tx=db.transaction('images','readonly'),store=tx.objectStore('images'),result={};
    for(const kind of ['avatar','cover']){const request=store.get(kind);request.onsuccess=()=>{const blob=request.result;if(blob instanceof Blob&&['image/jpeg','image/png','image/webp'].includes(blob.type))result[kind]=blob;};}
    tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
  });}finally{db.close();}
}
export async function storeImage(kind,blob){
  if(!['avatar','cover'].includes(kind))throw Error('Tipo de imagen no válido.');
  const db=await openDatabase();
  try{await new Promise((resolve,reject)=>{
    const tx=db.transaction('images','readwrite'),store=tx.objectStore('images');
    if(blob)store.put(blob,kind);else store.delete(kind);
    tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
  });}finally{db.close();}
}
