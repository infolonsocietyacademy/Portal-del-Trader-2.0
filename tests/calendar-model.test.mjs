import test from 'node:test';
import assert from 'node:assert/strict';
import {DEMO_TRADES,summarize,monthCells,shiftMonth,rowsForMonth,todayPR,money} from '../design-proposals/calendar-model.mjs';
test('monthly totals and weekly totals reconcile with the actual sample trades',()=>{
 const rows=rowsForMonth(DEMO_TRADES,2026,10),s=summarize(rows);
 assert.equal(s.count,24);assert.equal(s.netCents,124000);assert.equal(s.wins,15);assert.equal(s.losses,8);assert.equal(s.breakeven,1);assert.equal(s.winRate,62.5);assert.equal(s.activeDays,15);assert.equal(s.positiveDays,11);assert.equal(s.negativeDays,4);assert.deepEqual(s.bestDay,{date:'2026-11-16',netCents:22000});
 const cells=monthCells(2026,10);let weeklySum=0,weeklyCount=0;
 for(let i=0;i<cells.length;i+=7){const dates=new Set(cells.slice(i,i+7).filter(c=>c.inMonth).map(c=>c.date));const week=summarize(rows.filter(t=>dates.has(t.date)));weeklySum+=week.netCents;weeklyCount+=week.count;}
 assert.equal(weeklySum,s.netCents);assert.equal(weeklyCount,s.count);
});
test('the month grid starts on Monday, covers all days once and handles leap years',()=>{
 const november=monthCells(2026,10);assert.equal(november.length,42);assert.equal(november[0].date,'2026-10-26');assert.equal(november[6].date,'2026-11-01');assert.equal(november.filter(c=>c.inMonth).length,30);assert.equal(new Set(november.map(c=>c.date)).size,42);
 const leap=monthCells(2028,1).filter(c=>c.inMonth);assert.equal(leap.length,29);assert.equal(leap.at(-1).date,'2028-02-29');assert.equal(monthCells(2027,1).filter(c=>c.inMonth).length,28);
});
test('December and January navigation crosses years without leaking sample data',()=>{
 assert.deepEqual(shiftMonth(2026,11,1),{year:2027,month:0});assert.deepEqual(shiftMonth(2026,0,-1),{year:2025,month:11});
 const s=summarize(rowsForMonth(DEMO_TRADES,2026,11));assert.equal(s.count,0);assert.equal(s.netCents,0);assert.equal(s.winRate,0);assert.equal(s.bestDay,null);
});
test('empty days and break-even trades remain distinct, with exact cents',()=>{
 const empty=summarize([]),be=summarize([{date:'2026-11-01',netCents:0}]);assert.equal(empty.count,0);assert.equal(be.count,1);assert.equal(be.breakeven,1);assert.equal(be.activeDays,1);assert.equal(be.positiveDays,0);
 assert.equal(money(-1234),'−$12.34');assert.equal(money(0,true),'$0.00');assert.equal(money(124000,true),'+$1,240.00');
 assert.equal(summarize([{date:'2026-11-01',netCents:10},{date:'2026-11-01',netCents:-3}]).netCents,7);
});
test('today follows Puerto Rico rather than UTC midnight',()=>{
 assert.equal(todayPR(new Date('2026-11-23T03:30:00Z')),'2026-11-22');assert.equal(todayPR(new Date('2026-11-23T04:30:00Z')),'2026-11-23');
});
