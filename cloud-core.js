import {blankState} from './model.js';
const COLLECTIONS=['groups','categories','tasks','events','reminders','trackers','trackerGroups','logs','reminderHistory'];
const normalized=x=>Array.isArray(x)?x.map(normalized):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().filter(k=>x[k]!==undefined).map(k=>[k,normalized(x[k])])):x;
const equal=(a,b)=>JSON.stringify(normalized(a))===JSON.stringify(normalized(b));
const copy=x=>x===undefined?undefined:structuredClone(x);
function mergeObject(base={},local={},remote={}){
  const result={};for(const k of new Set([...Object.keys(base||{}),...Object.keys(local||{}),...Object.keys(remote||{})])){
    const b=base?.[k],l=local?.[k],r=remote?.[k];let x;
    if(equal(l,b))x=r;else if(equal(r,b)||equal(l,r))x=l;else if(l&&r&&b&&[l,r,b].every(v=>typeof v==='object'&&!Array.isArray(v)))x=mergeObject(b,l,r);else x=l;
    if(x!==undefined)result[k]=copy(x);
  }return result;
}
function mergeItems(base,local,remote){const bm=new Map(base.map(x=>[x.id,x])),lm=new Map(local.map(x=>[x.id,x])),rm=new Map(remote.map(x=>[x.id,x]));const result=[];
  for(const id of new Set([...rm.keys(),...lm.keys(),...bm.keys()])){const b=bm.get(id),l=lm.get(id),r=rm.get(id);let x;
    if(equal(l,b))x=r;else if(equal(r,b)||equal(l,r))x=l;else if(l&&r)x=mergeObject(b||{},l,r);else x=l;
    if(x!==undefined)result.push(copy(x));
  }return result;
}
// Device-specific settings are deliberately excluded from the cloud payload.
export function cloudPayload(state){const s=copy(state);delete s.settings.notifications;return s}
export function hasContent(state){return COLLECTIONS.some(k=>(state[k]||[]).length)}
export function mergeState(base=blankState(),local=blankState(),remote=blankState()){
  const result={...remote,...local,version:1,settings:mergeObject(base.settings,local.settings,remote.settings)};
  for(const k of COLLECTIONS)result[k]=mergeItems(base[k]||[],local[k]||[],remote[k]||[]);
  return result;
}
export const isSameState=(a,b)=>equal(cloudPayload(a),cloudPayload(b));
