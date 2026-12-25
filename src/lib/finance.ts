import type {Point} from '../api/client';
export const num=(v:unknown):number|null=>{
  if(v===null||v===undefined||v==='') return null;
  const n=Number(v);return Number.isFinite(n)?n:null;
};
const nf=new Intl.NumberFormat('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2});
export const fmt=(v:number|null,unit='')=>v===null?'N/A':nf.format(v)+unit;
export const fmtDate=(d:string)=>new Date(d).toLocaleDateString('fr-FR');
/** Couleur relative ; les valeurs absentes ne sont pas classées. */
export function rankClass(v:number|null,all:(number|null)[],better?:'low'|'high'){
  const set=all.filter((x):x is number=>x!==null);
  if(!better||v===null||set.length<2) return '';
  const best=better==='low'?Math.min(...set):Math.max(...set);
  const worst=better==='low'?Math.max(...set):Math.min(...set);
  return best===worst?'':v===best?'good':v===worst?'bad':'mid';
}
/** Base 100 : calendrier commun, dernière valeur connue reportée les jours sans cotation. */
export function rebase(series:{id:string;points:Point[]}[],start:string,end:string){
  const live=series.filter(s=>s.points.length);
  if(!live.length) return [];
  const sorted=live.map(s=>({id:s.id,p:[...s.points].sort((a,b)=>a.date.localeCompare(b.date))}));
  const from=[start,...sorted.map(s=>s.p[0].date)].sort().pop()!;
  const dates=[...new Set([from,...sorted.flatMap(s=>s.p.map(x=>x.date))])].filter(d=>d>=from&&(!end||d<=end)).sort();
  const cur=sorted.map(()=>0), base:number[]=[];
  return dates.map(date=>{
    const row:Record<string,string|number>={date};
    sorted.forEach((s,i)=>{
      while(cur[i]+1<s.p.length&&s.p[cur[i]+1].date<=date) cur[i]++;
      const v=s.p[cur[i]].value;
      base[i]??=v;
      if(base[i]) row[s.id]=v/base[i]*100;
    });
    return row;
  });
}
