import {useMemo,useState} from 'react';
import {CartesianGrid,Legend,Line,LineChart,ResponsiveContainer,Tooltip,XAxis,YAxis} from 'recharts';
import {useFundData,type Fund} from '../api/client';
import {fmt,fmtDate,num,rankClass,rebase} from '../lib/finance';
const COLORS=['#162e5a','#c0609f','#6f65bd'];

export default function Performance({funds}:{funds:Fund[]}){
  const history=useFundData('fund-historical-data',funds);
  const table=useFundData('fund-performance-table',funds);
  const trailing=useFundData('fund-trailing-return',funds);
  const [start,setStart]=useState(''),[end,setEnd]=useState(''),[hidden,setHidden]=useState<string[]>([]);

  const series=history.flatMap((q,i)=>{
    const g=q.data?.graphData, main={id:funds[i].securityID,name:funds[i].name,points:g?.fund??g?.fundNav??[]};
    return funds.length>1?[main]:[main,
      {id:'index',name:q.data?.indexName??'Indice',points:g?.index??[]},
      {id:'category',name:q.data?.categoryName??'Catégorie',points:g?.category??[]}];
  }).filter(s=>s.points.length);
  const key=history.map(q=>q.dataUpdatedAt).join()+funds.map(f=>f.securityID).join();
  const data=useMemo(()=>rebase(series.filter(s=>!hidden.includes(s.id)),start,end),[key,start,end,hidden]);

  const rows=new Map<string,(number|null)[]>();
  const add=(label:string,i:number,v:unknown)=>{
    const r=rows.get(label)??funds.map(()=>null);r[i]=num(v);rows.set(label,r);
  };
  table.forEach((q,i)=>q.data?.table?.growth10KReturnData?.forEach(line=>
    line.datum.forEach((v,j)=>add(`${line.label} · ${q.data?.table?.columnDefs?.[j]??j+1}`,i,v))));
  trailing.forEach((q,i)=>q.data?.netReturn?.forEach((v,j)=>add(`Glissante · ${q.data?.columnDefs?.[j]??j+1}`,i,v)));
  const all=[...history,...table,...trailing];

  return <>
    <div className="dates"><label>Début <input type="date" value={start} onChange={e=>setStart(e.target.value)}/></label>
      <label>Fin <input type="date" value={end} min={start} onChange={e=>setEnd(e.target.value)}/></label></div>
    {all.some(q=>q.isError)&&<p role="alert">Certaines données n’ont pas pu être chargées. <button onClick={()=>all.filter(q=>q.isError).forEach(q=>void q.refetch())}>Réessayer</button></p>}
    {history.some(q=>q.isLoading)?<div className="skeleton chart"/>:!series.length?<p>Aucun historique disponible.</p>:
    <ResponsiveContainer width="100%" height={380}><LineChart data={data}>
      <CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="date" tickFormatter={fmtDate} minTickGap={50}/>
      <YAxis domain={['auto','auto']} tickFormatter={(v:number)=>v.toFixed(0)}/>
      <Tooltip labelFormatter={fmtDate} formatter={(v:number)=>fmt(v)}/>
      <Legend onClick={e=>{const id=String(e.dataKey);setHidden(h=>h.includes(id)?h.filter(x=>x!==id):[...h,id])}}/>
      {series.map((s,i)=><Line key={s.id} dataKey={s.id} name={s.name} hide={hidden.includes(s.id)} stroke={COLORS[i%3]} dot={false} isAnimationActive={false}/>)}
    </LineChart></ResponsiveContainer>}
    <h3>Performances calendaires, classements et glissantes</h3>
    <div className="scroll"><table><thead><tr><th>Période</th>{funds.map(f=><th key={f.securityID}>{f.name}</th>)}</tr></thead>
      <tbody>{[...rows].map(([label,v])=>{
        const isRank=/rank|quartile|percentile/i.test(label);
        return <tr key={label}><th>{label}</th>{v.map((x,i)=><td key={i} className={rankClass(x,v,isRank?'low':'high')}>{fmt(x,isRank?'':' %')}</td>)}</tr>;
      })}</tbody></table></div>
  </>;
}
