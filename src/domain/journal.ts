import type {PublicPlayer} from '../api/contract.js';
export const modes=['In-house','Mawo Cup','Exhibition','Solo/Duo','Flex','Normal','ARAM','Custom'] as const;
export const lanes=['Top','Jungle','Mid','Bot','Support','Fill'] as const;
export type Visibility='private'|'members'|'public';
export type ScoreRow={name:string;hero:string;k:number|null;d:number|null;a:number|null;lane:typeof lanes[number];cs:number|null;damage:number|null;gold:number|null;vision:number|null;items:string};
export type Box=[number,number,number,number];
export type Game={masks?:Box[];format?:import("./club.js").Format;round?:number;rows:ScoreRow[];seat:number;win:boolean;playedAt:string;mode:typeof modes[number];region:string;duration:string;note:string;matchId:string|null};
export type BookEntry=Game&{unmatched?:boolean;id:string;owner:string;version:number;excluded:boolean;createdAt:string};
export type Entry=BookEntry&{image?:string;player:PublicPlayer};
export type Scan={rows:(Pick<ScoreRow,'name'|'hero'|'k'|'d'|'a'>&{seat:number;uncertain:boolean;candidates?:string[];low?:('name'|'hero'|'k'|'d'|'a')[];box?:[number,number,number,number]})[];crop?:[number,number,number,number];playedAt?:string;outcome:'win'|'loss'|null;duration:string};
export type JournalView={entries:Entry[];radar?:import('./insights.js').Axis[];relations?:import('./insights').Bond[];player?:PublicPlayer;mine?:boolean;aliases?:string[];visibility?:Visibility;hidden?:boolean;id?:string;matchId?:string|null};
export type JournalAction=
 | {op:'read';target?:string;admin?:boolean;summary?:boolean}
 | {op:'privacy';visibility:Visibility}
 | {op:'create';game:Game;confirmed:true;publish:boolean;uploadId:string}
 | {op:'rename';account:string;password:string}
 | ({id:string;version:number;reason?:string}&({op:'update';game:Game;confirmed:true}|{op:'delete'}|{op:'exclude';excluded:boolean}|{op:'merge';keep:string}));
export const blank=():ScoreRow=>({name:'',hero:'',k:null,d:null,a:null,cs:null,damage:null,gold:null,vision:null,items:'',lane:'Fill'});
export const personal=(g:Game)=>g.rows[g.seat]!;
export const complete=(r:ScoreRow)=>!!(r?.name.trim()&&r.hero.trim()&&[r.k,r.d,r.a].every(n=>n!==null&&Number.isInteger(n)&&n>=0));
export const cnTime=()=>new Date(Date.now()+28800000).toISOString().slice(0,16);
export function stats(list:Entry[]){
 const valid=list.filter(g=>!g.excluded&&!g.unmatched).sort((a,b)=>b.playedAt.localeCompare(a.playedAt)||b.createdAt.localeCompare(a.createdAt));
 let wins=0,run=0,best=0,k=0,d=0,a=0;
 for(const g of valid){
  const r=personal(g);
  wins+=Number(g.win);run=g.win?run+1:0;best=Math.max(run,best);
  k+=r.k??0;d+=r.d??0;a+=r.a??0;
 }
 const n=valid.length;
 return {valid,n,wins,losses:n-wins,best,current:valid.findIndex(g=>!g.win)===-1?n:valid.findIndex(g=>!g.win),rate:n?Math.round(wins*1000/n)/10:0,kda:n?((k+a)/Math.max(1,d)).toFixed(2):'—'};
}
