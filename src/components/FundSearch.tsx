import {useEffect,useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {X} from 'lucide-react';
import {searchFunds,type Fund} from '../api/client';
export default function FundSearch({funds,setFunds}:{funds:Fund[];setFunds:(f:Fund[])=>void}){
  const [text,setText]=useState(''),[term,setTerm]=useState('');
  useEffect(()=>{const t=setTimeout(()=>setTerm(text.trim()),350);return()=>clearTimeout(t)},[text]);
  const q=useQuery({queryKey:['search',term],queryFn:({signal})=>searchFunds(term,signal),enabled:term.length>=3});
  const full=funds.length>=3;
  return <div className="search">
    <input aria-label="Rechercher un fonds" value={text} disabled={full} onChange={e=>setText(e.target.value)}
      placeholder={full?'Maximum de 3 fonds atteint':'Nom du fonds ou ISIN (3 caractères minimum)'}/>
    {text&&term.length>=3&&<ul className="results">
      {q.isLoading&&<li>Recherche en cours…</li>}
      {q.isError&&<li>{q.error.message} <button onClick={()=>q.refetch()}>Réessayer</button></li>}
      {q.data?.length===0&&<li>Aucun fonds trouvé.</li>}
      {q.data?.map(f=><li key={f.securityID}><button disabled={funds.some(s=>s.securityID===f.securityID)}
        onClick={()=>{setFunds([...funds,f]);setText('');setTerm('')}}>{f.name} <small>{f.isin}</small></button></li>)}
    </ul>}
    <div className="selected">{funds.map(f=><span key={f.securityID}><b>{f.name}</b> <small>{f.isin}</small>
      <button aria-label={`Retirer ${f.name}`} onClick={()=>setFunds(funds.filter(s=>s!==f))}><X size={16}/></button></span>)}</div>
  </div>;
}
