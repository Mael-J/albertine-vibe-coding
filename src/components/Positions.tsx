import {useMemo,useState} from 'react';
import {Bar,BarChart,CartesianGrid,Legend,ResponsiveContainer,Tooltip,XAxis,YAxis} from 'recharts';
import {ChevronDown} from 'lucide-react';
import {useFundData,type Fund,type Holding} from '../api/client';
import {fmt,num} from '../lib/finance';

const COLORS=['#162e5a','#a59fd3','#d39fc3','#6987bb','#a9719b'];
const LABELS:Record<string,string>={
  basicMaterials:'Matériaux de base',consumerCyclical:'Consommation cyclique',financialServices:'Services financiers',
  realEstate:'Immobilier',communicationServices:'Services de communication',energy:'Énergie',industrials:'Industrie',
  technology:'Technologie',consumerDefensive:'Consommation défensive',healthcare:'Santé',utilities:'Services aux collectivités',
  government:'État',municipal:'Collectivités',corporate:'Entreprises',securitized:'Titrisés',
  cashAndEquivalents:'Trésorerie',derivative:'Dérivés',
};
const EQUITY_KEYS=Object.keys(LABELS).slice(0,11);
const FIXED_KEYS=Object.keys(LABELS).slice(11);
type HoldingKind='Tous'|'Actions'|'Obligations'|'Autres';
type SortField='securityName'|'sector'|'country'|'weighting';

function displayWeight(value:number|null){return value===null?'N/D':`${fmt(value)} %`}

type AllocationKind='equity'|'fixed';
function AllocationChart({kind,funds,queries}:{kind:AllocationKind;funds:Fund[];queries:ReturnType<typeof useFundData<'fund-sector'>>}){
  const keys=kind==='equity'?EQUITY_KEYS:FIXED_KEYS;
  const type=kind==='equity'?'EQUITY':'FIXEDINCOME';
  const applicable=funds.map((fund,index)=>({fund,index,data:queries[index]?.data}))
    .filter(item=>item.data?.assetType==='ALLOCATION'||item.data?.assetType===type);
  if(!applicable.length)return null;

  const rows=keys.map(key=>({key,label:LABELS[key]??key})) as (Record<string,string|number>&{key:string;label:string})[];
  const series:{id:string;name:string}[]=[];
  applicable.forEach(({fund,index,data})=>{
    const sources:[string,'fundPortfolio'|'categoryPortfolio'|'indexPortfolio'][]=[['fund','fundPortfolio']];
    if(funds.length===1){
      const breakdown=data?.[type];
      if(breakdown?.indexName)sources.push(['indice','indexPortfolio']);
      if(breakdown?.categoryName)sources.push(['catégorie','categoryPortfolio']);
    }
    sources.forEach(([source,portfolio])=>{
      const id=`allocation-${kind}-${index}-${source}`;
      const breakdown=data?.[type];
      const name=source==='fund'?fund.name:source==='indice'?(breakdown?.indexName??'Indice'):(breakdown?.categoryName??'Catégorie');
      const values=keys.map(key=>num(breakdown?.[portfolio]?.[key]));
      if(!values.some(value=>value!==null))return;
      series.push({id,name});
      values.forEach((value,rowIndex)=>{if(value!==null)rows[rowIndex][id]=value});
    });
  });
  if(!series.length)return null;

  return <div className="allocation-chart">
    <h3>{kind==='equity'?'Actions (EQUITY)':'Obligations et liquidités (FIXEDINCOME)'}</h3>
    <ResponsiveContainer width="100%" height={360}>
      <BarChart data={rows} margin={{top:12,right:16,left:4,bottom:78}}>
        <CartesianGrid strokeDasharray="3 3" vertical={false}/>
        <XAxis dataKey="label" interval={0} angle={-35} textAnchor="end" height={90} tick={{fontSize:11}}/>
        <YAxis tickFormatter={(value:number)=>`${value}%`} width={48}/>
        <Tooltip formatter={(value:number)=>`${fmt(value)} %`}/>
        <Legend formatter={(id:string)=>series.find(item=>item.id===id)?.name??id}/>
        {series.map((item,index)=><Bar key={item.id} dataKey={item.id} name={item.id} fill={COLORS[index%COLORS.length]} maxBarSize={28}/>)}
      </BarChart>
    </ResponsiveContainer>
  </div>;
}

function AllocationCharts({funds,queries}:{funds:Fund[];queries:ReturnType<typeof useFundData<'fund-sector'>>}){
  if(queries.some(query=>query.isLoading))return <div className="skeleton allocation-skeleton"/>;
  const assetTypes=queries.map(query=>query.data?.assetType);
  const showEquity=assetTypes.some(type=>type==='EQUITY'||type==='ALLOCATION');
  const showFixed=assetTypes.some(type=>type==='FIXEDINCOME'||type==='ALLOCATION');
  if(!showEquity&&!showFixed)return <p className="empty-state">Aucune répartition sectorielle disponible pour ces fonds.</p>;
  return <div className="allocation-charts">
    {showEquity&&<AllocationChart kind="equity" funds={funds} queries={queries}/>}
    {showFixed&&<AllocationChart kind="fixed" funds={funds} queries={queries}/>}
  </div>;
}

export default function Positions({funds}:{funds:Fund[]}){
  const positions=useFundData('fund-position',funds);
  const sectors=useFundData('fund-sector',funds);
  const [search,setSearch]=useState(''),[kind,setKind]=useState<HoldingKind>('Tous');
  const [sortField,setSortField]=useState<SortField>('weighting'),[sortDescending,setSortDescending]=useState(true);
  const filtered=useMemo(()=>positions.map(query=>{
    const d=query.data;
    const term=search.trim().toLocaleLowerCase('fr');
    const groups:[HoldingKind,string, Holding[]][]=[
      ['Actions','Actions',d?.equityHoldingPage?.holdingList??[]],
      ['Obligations','Obligations',d?.boldHoldingPage?.holdingList??[]],
      ['Autres','Autres',d?.otherHoldingPage?.holdingList??[]],
    ];
    return groups.map(([group,title,holdings])=>({group,title,rows:holdings
      .filter(h=>(kind==='Tous'||group===kind)&&(!term||[h.securityName,h.ticker,h.isin,h.sector,h.country].some(v=>v?.toLocaleLowerCase('fr').includes(term))))
      .sort((a,b)=>{
        const left=a[sortField],right=b[sortField];
        const comparison=sortField==='weighting'?(num(left)??-Infinity)-(num(right)??-Infinity):String(left??'').localeCompare(String(right??''),'fr');
        return sortDescending?-comparison:comparison;
      })}));
  }),[positions,search,kind,sortField,sortDescending]);

  function sortBy(field:SortField){
    if(field===sortField)setSortDescending(value=>!value);
    else{setSortField(field);setSortDescending(field==='weighting')}
  }

  return <div className="positions-view">
    <section className="data-panel allocation-panel">
      <div className="panel-heading"><div><h2>Répartition sectorielle</h2><p>Poids des secteurs en portefeuille, comparés à l’indice et à la catégorie lorsqu’ils sont disponibles.</p></div></div>
      <AllocationCharts funds={funds} queries={sectors}/>
    </section>
    <section className="data-panel holdings-panel">
      <div className="panel-heading"><div><h2>Positions en portefeuille</h2><p>Les lignes sont classées par poids décroissant.</p></div></div>
      <div className="holding-controls">
        <input aria-label="Filtrer les positions" placeholder="Rechercher un titre, secteur ou pays" value={search} onChange={e=>setSearch(e.target.value)}/>
        <label className="asset-filter"><span>Afficher les positions</span><span className="asset-filter-control">
          <select aria-label="Filtrer par classe d’actifs" value={kind} onChange={e=>setKind(e.target.value as HoldingKind)}>
            <option>Tous</option><option>Actions</option><option>Obligations</option><option>Autres</option>
          </select><ChevronDown size={17} aria-hidden="true"/>
        </span></label>
      </div>
      {positions.some(q=>q.isError)&&<p role="alert">Certaines positions n’ont pas pu être chargées. {positions.filter(q=>q.isError).map((q,i)=><button key={i} onClick={()=>void q.refetch()}>Réessayer</button>)}</p>}
      <div className="holding-funds">{funds.map((fund,index)=>{
        const query=positions[index];
        if(query?.isLoading)return <article className="holding-card" key={fund.securityID}><h3>{fund.name}</h3><div className="skeleton chart"/></article>;
        const page=query?.data;
        const groups=filtered[index]??[];
        const count=groups.reduce((sum,group)=>sum+group.rows.length,0);
        return <article className="holding-card" key={fund.securityID}>
          <div className="holding-card-heading"><h3>{fund.name}</h3><span>{count} position{count>1?'s':''}{page?.portfolioLastestDateFooter?` · portefeuille au ${new Date(page.portfolioLastestDateFooter).toLocaleDateString('fr-FR')}`:''}</span></div>
          {page?.portfolioSuppression==='ZZZ'?<p>Les positions de ce fonds ne sont pas publiées.</p>:<div className="holding-groups">{groups.map(group=><section className="holding-group" key={group.group}>
            <h4>{group.title}<small>{group.rows.length} position{group.rows.length>1?'s':''}</small></h4>
            <div className="scroll"><table className="holdings-table"><thead><tr>
              <th aria-sort={sortField==='securityName'?(sortDescending?'descending':'ascending'):'none'}><button className="sort-heading" onClick={()=>sortBy('securityName')}>Position</button></th>
              <th>Type</th>
              <th aria-sort={sortField==='sector'?(sortDescending?'descending':'ascending'):'none'}><button className="sort-heading" onClick={()=>sortBy('sector')}>Secteur</button></th>
              <th aria-sort={sortField==='country'?(sortDescending?'descending':'ascending'):'none'}><button className="sort-heading" onClick={()=>sortBy('country')}>Pays</button></th>
              <th aria-sort={sortField==='weighting'?(sortDescending?'descending':'ascending'):'none'}><button className="sort-heading" onClick={()=>sortBy('weighting')}>Poids</button></th>
            </tr></thead>
              <tbody>{group.rows.length===0?<tr><td colSpan={5}>Aucune position ne correspond aux filtres.</td></tr>:group.rows.map((h,i)=><tr key={`${h.isin??h.ticker??h.securityName}-${i}`}>
                <td><strong>{h.securityName??'Position sans nom'}</strong>{(h.ticker||h.isin)&&<small>{[h.ticker,h.isin].filter(Boolean).join(' · ')}</small>}</td>
                <td>{h.holdingType??group.title}</td><td>{h.sector??'N/D'}</td><td>{h.country??'N/D'}</td><td>{displayWeight(num(h.weighting))}</td>
              </tr>)}</tbody>
            </table></div>
          </section>)}</div>}
        </article>;
      })}</div>
    </section>
  </div>;
}
