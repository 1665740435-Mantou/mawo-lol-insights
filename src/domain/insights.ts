import {personal,type BookEntry} from './journal.js';
import {idKey,validId} from './profile.js';
import type {PublicPlayer} from '../api/contract.js';

export type Axis={name:string;label:string;score:number|null;samples:number;rule:string};
export type Bond={title:'Nemesis'|'Duo'|'BestMatchup'|'ToughPairing'|'Rival';player:PublicPlayer;total:number;wins:number;streak:number};
type Game=BookEntry;
function seconds(g:Game){
 if(!/^\d{1,3}:[0-5]\d$/.test(g.duration))return 0;
 const [m,s]=g.duration.split(':').map(Number);
 return m!==undefined&&s!==undefined&&s<60?(m*60+s):0;
}
export function radar(games:Game[]):Axis[]{
 if(games.length<10)return [];
 function rate(name:string,values:(number|null)[],standard:number,rule:string,invert=false):Axis{
   const a=values.filter((n):n is number=>n!==null&&Number.isFinite(n));
   if(!a.length)return {name,label:'No data',score:null,samples:0,rule};
   const avg=a.reduce((s,v)=>s+v,0)/a.length;
   const ratio=Math.min(1,Math.max(0,avg/standard));
   return {name,label:avg.toFixed(1),score:Math.round((invert?1-ratio:ratio)*100),samples:a.length,rule};
 }
 const perMinute=(key:'cs'|'damage')=>games.map(g=>{
    const n=personal(g)[key],t=seconds(g);return n!==null&&t>0?n*60/t:null;
 });
 const participation=games.map(g=>{
   const start=g.seat<5?0:5,team=g.rows.slice(start,start+5);
   const p=personal(g),k=team.reduce((s,x)=>s+(x.k??0),0);
   if(team.length!==5||!k||team.some(x=>x.k===null||!Number.isSafeInteger(x.k)||x.k<0))return null;
   if(p.k===null||p.a===null||!Number.isSafeInteger(p.a)||p.a<0||p.k+p.a>k)return null;
   return 100*(p.k+p.a)/k;
 });
 const heroes=new Set(games.map(g=>personal(g).hero).filter(Boolean)).size;
 return [
  rate('Kills',games.map(g=>personal(g).k),12,'Average kills, capped at 12'),
  rate('Survival',games.map(g=>personal(g).d),10,'Average deaths, from full credit at zero to zero credit at ten',true),
  rate('Participation',participation,100,'Mean kill participation (%) for games with complete team kills'),
  rate('Damage',perMinute('damage'),1000,'Damage per minute, capped at 1,000'),
  rate('Farming',perMinute('cs'),10,'CS per minute, capped at ten'),
  {name:'Champion pool',score:Math.min(100,heroes*10),samples:games.length,label:heroes+' champions',rule:'Unique champions, capped at ten'}
 ];
}
type Rival={player:PublicPlayer;wins:number;total:number;streak:number};
export function relations(games:Game[],uid:string,lookup:Map<string,PublicPlayer>):Bond[]{
 const rivals=new Map<string,Rival>(),duos=new Map<string,Rival>();
 const ordered=[...games].sort((a,b)=>a.playedAt.localeCompare(b.playedAt)||a.createdAt.localeCompare(b.createdAt));
 for(const g of ordered){
   const seen=new Set<string>([uid]);
   for(const [i,row] of g.rows.entries()){
     if(i===g.seat||!validId(row.name))continue;
     const user=lookup.get(idKey(row.name));
     if(!user||seen.has(user.publicId))continue;
     seen.add(user.publicId);
     const list=(i<5)===(g.seat<5)?duos:rivals;
     const stat=list.get(user.publicId)??{player:user,total:0,wins:0,streak:0};
     stat.total++;stat.wins+=Number(g.win);stat.streak=g.win?Math.max(0,stat.streak)+1:Math.min(0,stat.streak)-1;
     list.set(user.publicId,stat);
   }
 }
 const foes=Array.from(rivals.values()),mates=Array.from(duos.values());
 const answer:Bond[]=[];
 const best=(title:Bond['title'],rows:Rival[],weight:(r:Rival)=>number,second:(r:Rival)=>number=r=>r.total)=>{
   const item=[...rows].sort((a,b)=>weight(b)-weight(a)||second(b)-second(a)||a.player.publicId.localeCompare(b.player.publicId))[0];
   if(item)answer.push({title,...item});
   return item;
 };
 best('Nemesis',foes.filter(r=>r.total>r.wins),r=>r.total-r.wins);
 const top=best('Duo',mates.filter(r=>r.wins>0),r=>r.total,r=>r.wins/r.total);
 best('BestMatchup',foes.filter(r=>r.wins>0),r=>r.wins);
 best('ToughPairing',mates.filter(r=>r!==top&&r.total>r.wins),r=>r.total,r=>-r.wins/r.total);
 best('Rival',foes,r=>r.total,r=>Math.min(r.wins,r.total-r.wins));
 return answer;
}
