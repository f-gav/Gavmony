import test from 'node:test';
import assert from 'node:assert/strict';
import {blankState,validateState} from '../model.js';
import {mergeState,cloudPayload,isSameState} from '../cloud-core.js';
test('new tracker types are backward compatible with old backups',()=>{const s=blankState();delete s.trackerGroups;assert.deepEqual(validateState(s).trackerGroups,[])});
test('separate edits from two devices merge by item id',()=>{const b=blankState(),l=structuredClone(b),r=structuredClone(b);l.tasks.push({id:'a',name:'A'});r.trackers.push({id:'b',name:'B',showValue:false});const m=mergeState(b,l,r);assert.equal(m.tasks[0].name,'A');assert.equal(m.trackers[0].showValue,false)});
test('remote completion survives unrelated local edit',()=>{const b=blankState();b.tasks.push({id:'a',name:'Old',status:'todo'});const l=structuredClone(b),r=structuredClone(b);l.tasks[0].name='New';r.tasks[0].status='done';const m=mergeState(b,l,r);assert.deepEqual(m.tasks[0],{id:'a',name:'New',status:'done'})});
test('notification permission is device local and object order is irrelevant',()=>{const a=blankState(),b=structuredClone(a);b.settings.notifications=true;assert.ok(isSameState(a,b));assert.equal('notifications' in cloudPayload(b).settings,false);a.tasks=[{id:'1',name:'X'}];b.tasks=[{name:'X',id:'1'}];assert.ok(isSameState(a,b))});
