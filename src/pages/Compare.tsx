import {useState} from 'react';
import FundSearch from '../components/FundSearch';
import {Fees,Overview} from '../components/Metrics';
import Performance from '../components/Performance';
import Positions from '../components/Positions';
import Documents from '../components/Documents';
import type {Fund} from '../api/client';
const TABS={'Vue d’ensemble':Overview,Performances:Performance,Frais:Fees,Positions,Documents};
type Tab=keyof typeof TABS;
export default function Compare({funds,setFunds}:{funds:Fund[];setFunds:(f:Fund[])=>void}){
  const [tab,setTab]=useState<Tab>('Vue d’ensemble');
  const View=TABS[tab];
  return <section><h1>Comparaison de fonds</h1>
    <FundSearch funds={funds} setFunds={setFunds}/>
    {!funds.length?<p>Recherchez un fonds par nom ou ISIN pour commencer. Vous pouvez en comparer jusqu’à trois.</p>:<>
      <div className="tabs" role="tablist">{(Object.keys(TABS) as Tab[]).map(t=><button role="tab" aria-selected={t===tab} key={t} onClick={()=>setTab(t)}>{t}</button>)}</div>
      <View funds={funds}/></>}
  </section>;
}
