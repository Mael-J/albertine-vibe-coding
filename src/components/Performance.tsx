import {useMemo,useState} from 'react';
import {CartesianGrid,Legend,Line,LineChart,ResponsiveContainer,Tooltip,XAxis,YAxis} from 'recharts';
import {useFundData,type Fund} from '../api/client';
import {fmt,fmtDate,num,rankClass,rebase} from '../lib/finance';
const COLORS=['#162e5a','#c0609f','#6f65bd'];

function PeriodTable({title,periods,values,funds,rank=false,loading=false}:{
  title:string;periods:string[];values:(number|null)[][];funds:Fund[];rank?:boolean;loading?:boolean;
}){
  return <section className="performance-table-panel">
    <h3>{title}</h3>
    {loading?<div className="skeleton performance-skeleton"/>:periods.length===0?<p className="empty-state">Aucune donnée disponible.</p>:
      <div className="scroll"><table className="period-table"><thead><tr><th>Période</th>{funds.map(f=><th key={f.securityID}>{f.name}</th>)}</tr></thead>
        <tbody>{periods.map((period,rowIndex)=>{
          const row=funds.map((_,fundIndex)=>values[fundIndex]?.[rowIndex]??null);
          return <tr key={`${period}-${rowIndex}`}><th>{period}</th>{row.map((value,index)=><td key={funds[index].securityID} className={rankClass(value,row,rank?'low':'high')}>
            {rank?(value===null?'N/D':`${Math.round(value)} / 100`):fmt(value,' %')}
          </td>)}</tr>;
        })}</tbody>
      </table></div>}
  </section>;
}

export default function Performance({funds}:{funds:Fund[]}){
  const history=useFundData('fund-historical-data',funds);
  const table=useFundData('fund-performance-table',funds);
  const trailing=useFundData('fund-trailing-return',funds);
  const [start,setStart]=useState(''),[end,setEnd]=useState(''),[hidden,setHidden]=useState<string[]>([]);

  const series=history.flatMap((q,i)=>{
    const g=q.data?.graphData,main={id:funds[i].securityID,name:funds[i].name,points:g?.fund??g?.fundNav??[]};
    return funds.length>1?[main]:[main,
      {id:'index',name:q.data?.indexName??'Indice',points:g?.index??[]},
      {id:'category',name:q.data?.categoryName??'Catégorie',points:g?.category??[]}];
  }).filter(s=>s.points.length);
  const key=history.map(q=>q.dataUpdatedAt).join()+funds.map(f=>f.securityID).join();
  const data=useMemo(()=>rebase(series.filter(s=>!hidden.includes(s.id)),start,end),[key,start,end,hidden]);

  const calendarPeriods=table.flatMap(q=>q.data?.table?.columnDefs??[]).filter((period,index,all)=>all.indexOf(period)===index);
  const calendarValues=funds.map((_,i)=>{
    const rows=table[i]?.data?.table?.growth10KReturnData??[];
    const row=rows.find(item=>item.label.toLowerCase()==='fund');
    const columns=table[i]?.data?.table?.columnDefs??[];
    return calendarPeriods.map(period=>{const index=columns.indexOf(period);return index<0?null:num(row?.datum[index])});
  });
  const rankValues=funds.map((_,i)=>{
    const rows=table[i]?.data?.table?.growth10KReturnData??[];
    const row=rows.find(item=>/percentile.?rank/i.test(item.label));
    const columns=table[i]?.data?.table?.columnDefs??[];
    return calendarPeriods.map(period=>{const index=columns.indexOf(period);return index<0?null:num(row?.datum[index])});
  });
  const trailingPeriods=trailing.flatMap(q=>q.data?.columnDefs??[]).filter((period,index,all)=>all.indexOf(period)===index);
  const trailingValues=funds.map((_,i)=>{
    const columns=trailing[i]?.data?.columnDefs??[];
    return trailingPeriods.map(period=>{const index=columns.indexOf(period);return index<0?null:num(trailing[i]?.data?.totalReturnNAV?.[index])});
  });
  const all=[...history,...table,...trailing];

  return <div className="performance-view">
    <section className="data-panel performance-chart-panel">
      <div className="panel-heading"><div><h2>Historique des performances</h2><p>Base 100 à la première date disponible dans la période sélectionnée.</p></div></div>
      <div className="date-range" aria-label="Période du graphique">
        <label>Début<input type="date" value={start} max={end||undefined} onChange={e=>setStart(e.target.value)}/></label>
        <label>Fin<input type="date" value={end} min={start||undefined} onChange={e=>setEnd(e.target.value)}/></label>
        {(start||end)&&<button type="button" className="reset-dates" onClick={()=>{setStart('');setEnd('')}}>Réinitialiser</button>}
      </div>
      {history.some(q=>q.isError)&&<p className="inline-error" role="alert">L’historique n’a pas pu être chargé. <button onClick={()=>history.filter(q=>q.isError).forEach(q=>void q.refetch())}>Réessayer</button></p>}
      {history.some(q=>q.isLoading)?<div className="skeleton chart"/>:!series.length?<p className="empty-state">Aucun historique de performance disponible.</p>:
        <ResponsiveContainer width="100%" height={380}><LineChart data={data} margin={{top:12,right:18,left:6,bottom:4}}>
          <CartesianGrid strokeDasharray="3 3"/>
          <XAxis dataKey="date" tickFormatter={fmtDate} minTickGap={48}/>
          <YAxis domain={['auto','auto']} tickFormatter={(value:number)=>value.toFixed(0)} width={48}/>
          <Tooltip labelFormatter={fmtDate} formatter={(value:number)=>fmt(value)}/>
          <Legend onClick={entry=>{const id=String(entry.dataKey);setHidden(current=>current.includes(id)?current.filter(x=>x!==id):[...current,id])}}/>
          {series.map((item,index)=><Line key={item.id} dataKey={item.id} name={item.name} hide={hidden.includes(item.id)} stroke={COLORS[index%COLORS.length]} dot={false} isAnimationActive={false}/>) }
        </LineChart></ResponsiveContainer>}
    </section>
    {all.some(q=>q.isError)&&<p className="inline-error" role="alert">Certaines données complémentaires n’ont pas pu être chargées. <button onClick={()=>all.filter(q=>q.isError).forEach(q=>void q.refetch())}>Réessayer</button></p>}
    <div className="performance-tables">
      <PeriodTable title="Performances calendaires" periods={calendarPeriods} values={calendarValues} funds={funds} loading={table.some(q=>q.isLoading)}/>
      <PeriodTable title="Classement percentile par année" periods={calendarPeriods} values={rankValues} funds={funds} rank loading={table.some(q=>q.isLoading)}/>
      <p className="table-note">Pour le rang percentile Morningstar, une valeur plus faible correspond à un meilleur classement.</p>
      <PeriodTable title="Performances glissantes" periods={trailingPeriods} values={trailingValues} funds={funds} loading={trailing.some(q=>q.isLoading)}/>
    </div>
  </div>;
}
