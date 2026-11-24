// Explicit fictional examples. No API, account or production data is read here.
const examples={2:[155,-35],3:[-65],4:[120,60],5:[90],6:[140],9:[-115,35],10:[230,-30],11:[105,45],12:[-40],13:[130],16:[170,50],17:[-70],18:[165,-55],19:[90,-30],20:[95,0]};
const symbols=['XAUUSD','EURUSD','NAS100'];
let sequence=0;
export const DEMO_TRADES=Object.freeze(Object.entries(examples).flatMap(([day,results])=>results.map((net,index)=>Object.freeze({
 id:'DEMO-'+String(++sequence).padStart(4,'0'),date:`2026-11-${String(day).padStart(2,'0')}`,symbol:symbols[(Number(day)+index)%symbols.length],side:index%2?'Venta':'Compra',time:index?'10:05':'09:15',netCents:net*100
}))));
export function summarize(trades){
 const result={netCents:0,count:trades.length,wins:0,losses:0,breakeven:0,winRate:0,activeDays:0,positiveDays:0,negativeDays:0,bestDay:null};
 const days=new Map();
 for(const trade of trades){
  if(!Number.isSafeInteger(trade.netCents))throw new TypeError('Net amounts must use integer cents.');
  result.netCents+=trade.netCents;
  if(trade.netCents>0)result.wins++;else if(trade.netCents<0)result.losses++;else result.breakeven++;
  days.set(trade.date,(days.get(trade.date)||0)+trade.netCents);
 }
 result.winRate=result.count?result.wins/result.count*100:0;result.activeDays=days.size;
 for(const [date,netCents] of days){
  if(netCents>0)result.positiveDays++;else if(netCents<0)result.negativeDays++;
  if(!result.bestDay||netCents>result.bestDay.netCents)result.bestDay={date,netCents};
 }
 return result;
}
export function dateKey(date){return date.toISOString().slice(0,10);}
export function monthKey(year,month){return `${year}-${String(month+1).padStart(2,'0')}`;}
export function shiftMonth(year,month,delta){const date=new Date(Date.UTC(year,month+delta,1));return {year:date.getUTCFullYear(),month:date.getUTCMonth()};}
export function monthCells(year,month){
 const first=new Date(Date.UTC(year,month,1)),offset=(first.getUTCDay()+6)%7,days=new Date(Date.UTC(year,month+1,0)).getUTCDate(),length=Math.ceil((offset+days)/7)*7;
 return Array.from({length},(_,index)=>{const date=new Date(Date.UTC(year,month,index-offset+1));return {date:dateKey(date),day:date.getUTCDate(),inMonth:date.getUTCMonth()===month&&date.getUTCFullYear()===year};});
}
export function todayPR(now=new Date()){
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Puerto_Rico',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).map(p=>[p.type,p.value]));
 return `${parts.year}-${parts.month}-${parts.day}`;
}
export function rowsForMonth(trades,year,month){const prefix=monthKey(year,month)+'-';return trades.filter(t=>t.date.startsWith(prefix));}
export function money(cents,decimals=false){const amount=(Math.abs(cents)/100).toLocaleString('en-US',{minimumFractionDigits:decimals?2:0,maximumFractionDigits:2});return `${cents>0?'+':cents<0?'−':''}$${amount}`;}
