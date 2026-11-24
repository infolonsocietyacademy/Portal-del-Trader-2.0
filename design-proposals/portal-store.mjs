import {readState,getTrades,ACCOUNTS,STORAGE_KEY} from './portal-model.mjs';
let storage;try{storage=window.localStorage;}catch{}
export const state=readState(storage);
export const activeTrades=()=>getTrades(state.accountId);
export const activeAccount=()=>ACCOUNTS.find(a=>a.id===state.accountId);
export function save(){let persisted=false;try{storage?.setItem(STORAGE_KEY,JSON.stringify(state));persisted=!!storage;}catch{}window.dispatchEvent(new CustomEvent('portal:change',{detail:{persisted}}));return persisted;}
export function selectAccount(id){if(!ACCOUNTS.some(a=>a.id===id))return;state.accountId=id;save();window.dispatchEvent(new Event('portal:account'));}
