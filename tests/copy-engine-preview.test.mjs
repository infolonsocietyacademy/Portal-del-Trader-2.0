import test from 'node:test';
import assert from 'node:assert/strict';
import {initialCopyEngine,readCopyEngine,copySummary,addCopyMaster,addCopyFollower,findFollower,validateCopySettings,simulateCopy} from '../design-proposals/copy-engine-model.mjs';
import {initialState,getTrades} from '../design-proposals/portal-model.mjs';

test('preview counts only assigned accounts and pausing a master retains each follower preference',()=>{
 const e=initialCopyEngine();assert.deepEqual(copySummary(e),{balanceCents:4000000,masters:1,followers:3,active:2});
 e.masters[0].enabled=false;assert.equal(copySummary(e).active,0);assert.deepEqual(e.masters[0].followers.map(f=>f.enabled),[true,true,false]);
 e.masters[0].enabled=true;assert.equal(copySummary(e).active,2);
});
test('a follower cannot repeat or become a master; newly added assignments start paused',()=>{
 const e=initialCopyEngine();assert.throws(()=>addCopyFollower(e,'demo-mt5','demo-mt5'));assert.throws(()=>addCopyFollower(e,'demo-mt5','copy-demo-1'));assert.throws(()=>addCopyMaster(e,'copy-demo-1'));
 addCopyMaster(e,'demo-empty');assert.equal(e.masters[1].enabled,false);assert.equal(copySummary(e).balanceCents,4500000);
 assert.throws(()=>addCopyFollower(e,'demo-mt5','demo-empty'));
 const other=initialCopyEngine();addCopyFollower(other,'demo-mt5','demo-empty');assert.equal(findFollower(other,'demo-mt5','demo-empty').enabled,false);
});
test('risk sizing, precision, SL requirements, loss limits and symbol mappings reject invalid input',()=>{
 const base=initialCopyEngine().masters[0].followers[0];
 for(const value of [0,-1,Infinity,NaN,0.001,1001])assert.throws(()=>validateCopySettings({...base,value}));
 assert.throws(()=>validateCopySettings({...base,method:'riskPercent',value:101}));
 assert.throws(()=>validateCopySettings({...base,method:'riskPercent',copySL:false}));
 for(const lossLimitCents of [0,-5,1.5])assert.throws(()=>validateCopySettings({...base,lossLimitCents}));
 assert.throws(()=>validateCopySettings({...base,method:'__proto__'}));
 assert.throws(()=>validateCopySettings({...base,mapping:'XAUUSD = GOLD\nxauusd = GOLD2'}));
 assert.throws(()=>validateCopySettings({...base,mapping:'XAUUSD > GOLD'}));
 assert.throws(()=>validateCopySettings({...base,symbols:'<script>'}));
 assert.equal(validateCopySettings({...base,value:.75,mapping:'XAUUSD = GOLD\nNAS100 = USTEC',symbols:'xauusd, eurusd'}).symbols,'XAUUSD, EURUSD');
});
test('settings and mapping persist independently for each follower through JSON storage',()=>{
 const e=initialCopyEngine(),f=findFollower(e,'demo-mt5','copy-demo-1');Object.assign(f,validateCopySettings({...f,value:.75,lossLimitCents:15000,mapping:'XAUUSD = GOLD',symbols:'XAUUSD',side:'buy'}));
 const restored=readCopyEngine(JSON.parse(JSON.stringify(e)));assert.deepEqual(restored,e);
 assert.equal(findFollower(restored,'demo-mt5','copy-demo-2').value,.01);assert.equal(findFollower(restored,'demo-mt5','copy-demo-2').mapping,'');
});
test('corrupt saved relationships are rejected and changed legacy simulation is retained',()=>{
 const e=initialCopyEngine();e.masters[0].followers.push({...e.masters[0].followers[0]});assert.deepEqual(readCopyEngine(e),initialCopyEngine());
 const legacy={master:'demo-empty',follower:'demo-mt5',enabled:false};const migrated=readCopyEngine(null,legacy);assert.equal(migrated.masters[0].accountId,'demo-empty');assert.equal(migrated.masters[0].enabled,false);assert.equal(migrated.masters[0].followers[0].accountId,'demo-mt5');
});
test('simulation logs active followers only and never changes account histories or other portal data',()=>{
 const state=initialState(),before=JSON.stringify(state),trades=JSON.stringify(getTrades('demo-mt5')),e=initialCopyEngine();
 assert.equal(simulateCopy(e,'demo-mt5'),2);assert.equal(e.logs.length,2);assert.ok(e.logs.every(l=>l.text.includes('Sin enviar órdenes')));
 e.masters[0].enabled=false;assert.throws(()=>simulateCopy(e,'demo-mt5'));assert.equal(e.logs.length,2);assert.equal(JSON.stringify(state),before);assert.equal(JSON.stringify(getTrades('demo-mt5')),trades);
});
