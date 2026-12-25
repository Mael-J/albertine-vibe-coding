import {useQueries} from '@tanstack/react-query';
// In development, route API calls through Vite so the browser stays same-origin.
// Production requests continue to use the configured API URL.
const BASE=import.meta.env.DEV?'':(import.meta.env.VITE_API_URL as string).replace(/\/$/,'');

export interface Fund{securityID:string;name:string;isin:string}
export interface Point{date:string;value:number}
type N=number|null;
export interface Payloads{
  'fund-sector':{assetType?:string;EQUITY?:{assetType?:string};FIXEDINCOME?:{assetType?:string}};
  'fund-investment-strategy':{investmentStrategy?:string};
  'fund-investment-fee':{actualInvestmentFees?:{managementFee?:N;ongoingCost?:N}};
  'fund-fee-mifid':{Mifid?:{MaximumEntryCostAcquired?:N;MaximumExistCostAcquired?:N}};
  'fund-fee-level':{morningstarFeeLevelPercentileRank?:N;median?:N;fundFee?:N};
  'fund-trailing-return':{columnDefs?:string[];netReturn?:(number|string|null)[]};
  'fund-esg-data':{esgData?:{fundSustainabilityScore?:N;portfolioSovereignsustainabilityscore?:N}};
  'fund-carbon-metrics':{portfolioCarbonRiskScore?:N};
  'fund-historical-data':{indexName?:string;categoryName?:string;graphData?:{fund?:Point[];fundNav?:Point[];index?:Point[];category?:Point[]}};
  'fund-performance-table':{table?:{columnDefs?:string[];growth10KReturnData?:{label:string;datum:(string|null)[]}[]}};
}
export type Endpoint=keyof Payloads;

export async function get<T>(path:string,signal?:AbortSignal):Promise<T>{
  const r=await fetch(BASE+path,{signal});
  if(!r.ok) throw new Error(r.status===405?'Morningstar est momentanément indisponible.':`Erreur de l’API (${r.status}).`);
  return r.json() as Promise<T>;
}
export async function searchFunds(term:string,signal?:AbortSignal):Promise<Fund[]>{
  const rows=await get<{value?:Partial<Fund>}[]>(`/api/fund/fund-list/${encodeURIComponent(term)}?pageSize=10`,signal);
  return Array.isArray(rows)?rows.flatMap(({value:v})=>v?.securityID?[{securityID:v.securityID,name:v.name??v.securityID,isin:v.isin??'N/A'}]:[]):[];
}
/** Une requête par (endpoint, fonds), en parallèle et mise en cache entre les onglets. */
export function useFundData<E extends Endpoint>(endpoint:E,funds:Fund[]){
  return useQueries({queries:funds.map(f=>({
    queryKey:[endpoint,f.securityID],
    queryFn:({signal}:{signal:AbortSignal})=>get<Payloads[E]>(`/api/fund/${endpoint}/${encodeURIComponent(f.securityID)}`,signal),
  }))});
}
