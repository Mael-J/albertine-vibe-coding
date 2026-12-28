import type {ReactNode} from 'react';
import {useFundData,type Endpoint,type Fund,type Payloads} from '../api/client';
import {fmt,num,rankClass} from '../lib/finance';

interface Cell{value:number|null;view:ReactNode;tone?:string}
interface Row{label:string;help?:string;better?:'low'|'high';cells:Cell[];pending:boolean[];failed:(()=>void)[]|(undefined|(()=>void))[]}

function useRow<E extends Endpoint>(funds:Fund[],endpoint:E,label:string,pick:(d:Payloads[E])=>Cell,better?:'low'|'high',help?:string):Row{
  const q=useFundData(endpoint,funds);
  return {label,help,better,
    cells:q.map(r=>r.data?pick(r.data as Payloads[E]):{value:null,view:'N/A'}),
    pending:q.map(r=>r.isLoading),
    failed:q.map(r=>r.isError?()=>void r.refetch():undefined)};
}
const pct=(v:unknown):Cell=>({value:num(v),view:fmt(num(v),' %')});
const txt=(v?:string|null):Cell=>({value:null,view:v||'N/A'});
const scale=(v:unknown,max:number,colors:string):Cell=>{
  const n=num(v);
  return {value:n,view:n===null?'N/A':<>{fmt(n)} / {max}<div className="scale" style={{background:`linear-gradient(90deg,${colors})`}}>
    <i style={{left:`${Math.min(100,Math.max(0,n/max*100))}%`}}/></div></>};
};
const ESG='#82c785,#fbd97a,#f6ab6b,#f47e62', CARBON='#2b033d,#010b7a,#89137f,#f47e62';
const ytd=(d:Payloads['fund-trailing-return'])=>{
  const i=d.columnDefs?.findIndex(c=>/ytd|yeartodate/i.test(c.replace(/[\s-]/g,'')))??-1;
  return pct(i<0?null:d.totalReturnNAV?.[i]);
};

function Table({funds,rows}:{funds:Fund[];rows:Row[]}){
  return <div className="scroll"><table>
    <thead><tr><th>Indicateur</th>{funds.map(f=><th key={f.securityID}>{f.name}</th>)}</tr></thead>
    <tbody>{rows.map((r,index)=><tr key={r.label}><th scope="row">{r.label}{r.help&&<span className="metric-help-wrap">
      <button type="button" className="metric-help-trigger" aria-label={`Information sur ${r.label}`} aria-describedby={`metric-help-${index}`} title={r.help}>ⓘ</button>
      <span className="metric-help-text" id={`metric-help-${index}`} role="tooltip">{r.help}</span>
    </span>}</th>
      {r.cells.map((c,i)=><td key={funds[i].securityID} className={c.tone??rankClass(c.value,r.cells.map(x=>x.value),r.better)}>
        {r.pending[i]?<div className="skeleton"/>:r.failed[i]?<button onClick={r.failed[i]}>Erreur, réessayer</button>:c.view}</td>)}</tr>)}</tbody>
  </table></div>;
}

function useFeeRows(funds:Fund[]){
  return [
    useRow(funds,'fund-investment-fee','Frais de gestion',d=>pct(d.actualInvestmentFees?.managementFee),'low'),
    useRow(funds,'fund-investment-fee','Frais courants',d=>pct(d.actualInvestmentFees?.ongoingCost),'low'),
    useRow(funds,'fund-fee-mifid','Frais d’entrée',d=>pct(d.Mifid?.MaximumEntryCostAcquired),'low'),
    useRow(funds,'fund-fee-mifid','Frais de sortie',d=>pct(d.Mifid?.MaximumExistCostAcquired),'low'),
    useRow(funds,'fund-fee-level','Rang centile des frais',d=>{
      const fee=num(d.fundFee),med=num(d.median),rank=num(d.morningstarFeeLevelPercentileRank);
      const [word,tone]=fee===null||med===null?['','']:fee<med?['sous la médiane','good']:fee>med?['au-dessus de la médiane','bad']:['à la médiane','mid'];
      return {value:rank,view:<>{rank??'N/A'} <small>{word}</small></>,tone};
    },undefined,'Position des frais au sein du groupe comparable Morningstar.'),
  ];
}
export function Fees({funds}:{funds:Fund[]}){
  const rows=useFeeRows(funds);
  const median=useRow(funds,'fund-fee-level','Niveau médian des frais',d=>pct(d.median));
  return <Table funds={funds} rows={[...rows,median]}/>;
}
export function Overview({funds}:{funds:Fund[]}){
  const name:Row={label:'Nom du fonds',cells:funds.map(f=>txt(f.name)),pending:[],failed:[]};
  const type=useRow(funds,'fund-sector','Type de fonds',d=>txt(d.assetType??d.EQUITY?.assetType??d.FIXEDINCOME?.assetType));
  const goal=useRow(funds,'fund-investment-strategy','Objectif d’investissement',d=>txt(d.investmentStrategy?.replace(/<[^>]+>/g,'')));
  const fees=useFeeRows(funds);
  const perf=useRow(funds,'fund-trailing-return','Performance depuis le 1er janvier',ytd,'high');
  const esg=useRow(funds,'fund-esg-data','Risque ESG entreprises',d=>scale(d.esgData?.fundSustainabilityScore,50,ESG),'low','0 : risque le plus faible ; 50 : le plus élevé.');
  const sov=useRow(funds,'fund-esg-data','Risque ESG souverain',d=>scale(d.esgData?.portfolioSovereignsustainabilityscore,50,ESG),'low','0 : risque le plus faible ; 50 : le plus élevé.');
  const co2=useRow(funds,'fund-carbon-metrics','Risque carbone',d=>scale(d.portfolioCarbonRiskScore,100,CARBON),'low','0 : risque le plus faible ; 100 : le plus élevé.');
  return <Table funds={funds} rows={[name,type,goal,...fees,perf,esg,sov,co2]}/>;
}
