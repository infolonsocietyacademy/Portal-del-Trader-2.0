// Private preview only. This module has no broker, network or order API.
export const COPY_METHODS = Object.freeze({lotMultiplier:'Multiplicador de lotes',fixedLot:'Lote fijo',balanceMultiplier:'Proporción de balance',riskPercent:'Riesgo por operación'});
const freshFollower = accountId => ({accountId,enabled:true,method:'lotMultiplier',value:1,copySL:true,copyTP:true,side:'all',symbols:'',mapping:'',lossLimitCents:20000});
export function initialCopyEngine(legacy){
  const accounts=[{id:'demo-mt5',name:'OLFX · Nolo PR10',number:'DEMO-1001',balanceCents:1000000},{id:'demo-empty',name:'Segunda cuenta',number:'DEMO-1002',balanceCents:500000},...Array.from({length:3},(_,i)=>({id:'copy-demo-'+(i+1),name:'Cuenta demo 0'+(i+1),number:'COPY-DEMO-00'+(i+1),balanceCents:1000000}))];
  const followers=accounts.slice(2).map(a=>freshFollower(a.id));followers[1].method='fixedLot';followers[1].value=.01;followers[2].value=.5;followers[2].enabled=false;
  const master={accountId:'demo-mt5',enabled:true,followers};
  // Preserve an earlier saved simulation, including its paused state.
  if(legacy&&legacy.master!==legacy.follower&&accounts.some(a=>a.id===legacy.master)&&accounts.some(a=>a.id===legacy.follower)){
    master.accountId=legacy.master;master.enabled=!!legacy.enabled;master.followers=[freshFollower(legacy.follower)];
  }
  return {version:2,accounts,masters:[master],logs:[]};
}
export function readCopyEngine(saved,legacy){
  if(saved?.version!==2||!Array.isArray(saved.accounts)||!Array.isArray(saved.masters))return initialCopyEngine(legacy);
  try{
    const ids=new Set();const accounts=saved.accounts.map(a=>{if(!a||typeof a.id!=='string'||!a.id||ids.has(a.id)||!Number.isSafeInteger(a.balanceCents)||a.balanceCents<=0)throw Error();ids.add(a.id);return {id:a.id,name:String(a.name).slice(0,60),number:String(a.number).slice(0,40),balanceCents:a.balanceCents};});
    const used=new Set();const masters=saved.masters.map(m=>{if(!ids.has(m.accountId)||used.has(m.accountId)||!Array.isArray(m.followers))throw Error();used.add(m.accountId);return {accountId:m.accountId,enabled:!!m.enabled,followers:m.followers.map(f=>{if(!ids.has(f.accountId)||used.has(f.accountId))throw Error();used.add(f.accountId);return {accountId:f.accountId,enabled:!!f.enabled,...validateCopySettings(f)};})};});
    return {version:2,accounts,masters,logs:Array.isArray(saved.logs)?saved.logs.filter(l=>l&&typeof l.text==='string'&&typeof l.at==='string').slice(0,100).map(l=>({at:l.at,text:l.text.slice(0,300)})):[]};
  }catch{return initialCopyEngine(legacy);}
}
export function validateCopySettings(data){
  if(!Object.hasOwn(COPY_METHODS,data.method))throw Error('Selecciona un método de copia.');
  const value=Number(data.value),limit=Number(data.lossLimitCents);
  if(!Number.isFinite(value)||value<=0||value>(data.method==='riskPercent'?100:1000))throw Error('Revisa el valor del método de copia.');
  if(Math.abs(value*100-Math.round(value*100))>1e-7)throw Error('Usa un máximo de dos decimales.');
  if(data.method==='riskPercent'&&!data.copySL)throw Error('El riesgo porcentual requiere copiar el Stop Loss.');
  if(!Number.isSafeInteger(limit)||limit<=0||limit>9999999900)throw Error('La pérdida diaria máxima debe ser mayor que cero.');
  if(!['all','buy','sell'].includes(data.side))throw Error('Selecciona el tipo de operaciones.');
  const symbols=String(data.symbols||'').trim().toUpperCase();
  if(symbols&&!/^[A-Z0-9._#/-]+(?:\s*,\s*[A-Z0-9._#/-]+)*$/.test(symbols))throw Error('Separa los símbolos con comas, por ejemplo XAUUSD, EURUSD.');
  if(symbols.length>300)throw Error('La lista de símbolos es demasiado larga.');
  const mapping=String(data.mapping||'').trim();
  if(mapping.length>1000||mapping.split('\n').filter(Boolean).some(line=>!/^\s*[A-Za-z0-9._#/-]+\s*=\s*[A-Za-z0-9._#/-]+\s*$/.test(line)))throw Error('Usa un mapeo por línea: XAUUSD = GOLD.');
  const origins=mapping.split('\n').filter(Boolean).map(line=>line.split('=')[0].trim().toUpperCase());
  if(new Set(origins).size!==origins.length)throw Error('Cada símbolo de origen debe aparecer una sola vez.');
  return {method:data.method,value,copySL:!!data.copySL,copyTP:!!data.copyTP,side:data.side,symbols,mapping,lossLimitCents:limit};
}
export const findMaster=(engine,id)=>engine.masters.find(m=>m.accountId===id);
export const findFollower=(engine,masterId,id)=>findMaster(engine,masterId)?.followers.find(f=>f.accountId===id);
export function availableCopyAccounts(engine){const used=new Set(engine.masters.flatMap(m=>[m.accountId,...m.followers.map(f=>f.accountId)]));return engine.accounts.filter(a=>!used.has(a.id));}
export function addCopyMaster(engine,accountId){if(!availableCopyAccounts(engine).some(a=>a.id===accountId))throw Error('Esta cuenta ya forma parte de un grupo de copia.');engine.masters.push({accountId,enabled:false,followers:[]});}
export function addCopyFollower(engine,masterId,accountId){const m=findMaster(engine,masterId);if(!m)throw Error('Selecciona una cuenta maestra.');if(!availableCopyAccounts(engine).some(a=>a.id===accountId))throw Error('Selecciona una cuenta distinta que no esté asignada a otro grupo.');m.followers.push({...freshFollower(accountId),enabled:false});}
export function copySummary(engine){const ids=new Set(engine.masters.flatMap(m=>[m.accountId,...m.followers.map(f=>f.accountId)]));return {balanceCents:engine.accounts.filter(a=>ids.has(a.id)).reduce((sum,a)=>sum+a.balanceCents,0),masters:engine.masters.length,followers:engine.masters.reduce((n,m)=>n+m.followers.length,0),active:engine.masters.reduce((n,m)=>n+(m.enabled?m.followers.filter(f=>f.enabled).length:0),0)};}
export function logCopy(engine,text){engine.logs.unshift({at:new Date().toISOString(),text:String(text).slice(0,300)});engine.logs=engine.logs.slice(0,100);}
export function simulateCopy(engine,masterId){const master=findMaster(engine,masterId);if(!master?.enabled)throw Error('Activa primero la maestra en esta simulación.');const active=master.followers.filter(f=>f.enabled);if(!active.length)throw Error('Activa al menos una seguidora.');for(const follower of active){const account=engine.accounts.find(a=>a.id===follower.accountId);logCopy(engine,'Prueba de configuración: '+account.name+' · '+COPY_METHODS[follower.method]+'. Sin enviar órdenes.');}return active.length;}
