import {useQueries} from '@tanstack/react-query';
// In development, route API calls through Vite so the browser stays same-origin.
// Production requests continue to use the configured API URL.
const BASE=import.meta.env.DEV?'':(import.meta.env.VITE_API_URL as string).replace(/\/$/,'');

export interface Fund{securityID:string;name:string;isin:string}
export interface Point{date:string;value:number}
type N=number|null;
export interface Holding{
  securityName?:string|null;isin?:string|null;ticker?:string|null;weighting?:N;holdingType?:string|null;
  sector?:string|null;country?:string|null;currency?:string|null;maturityDate?:string|null;coupon?:N;
}
interface HoldingPage{holdingList?:Holding[]|null}
export interface PositionData{
  portfolioSuppression?:string|null;portfolioLastestDateFooter?:string|null;
  equityHoldingPage?:HoldingPage|null;boldHoldingPage?:HoldingPage|null;otherHoldingPage?:HoldingPage|null;
}
interface SectorPortfolio{portfolioDate?:string|null;[key:string]:string|number|null|undefined}
interface SectorBreakdown{fundPortfolio?:SectorPortfolio|null;categoryPortfolio?:SectorPortfolio|null;indexPortfolio?:SectorPortfolio|null;categoryName?:string|null;indexName?:string|null;assetType?:string|null}
export interface SectorData{EQUITY?:SectorBreakdown|null;FIXEDINCOME?:SectorBreakdown|null;assetType?:string|null}
interface DocumentFile{effectiveDate?:string|null;postedDate?:string|null;mimeType?:string|null;languages?:string[]|null;markets?:string[]|null}
interface DocumentCategory{id?:string|null;name?:string|null;categoryID?:string|null;mimeType?:string|null;documents?:DocumentFile[]|null}
export interface DocumentsData{components?:{documents?:{status?:number|null;payload?:DocumentCategory[]|null}|null}|null}
export interface Payloads{
  'fund-sector':SectorData;
  'fund-investment-strategy':{investmentStrategy?:string};
  'fund-investment-fee':{actualInvestmentFees?:{managementFee?:N;ongoingCost?:N}};
  'fund-fee-mifid':{Mifid?:{MaximumEntryCostAcquired?:N;MaximumExistCostAcquired?:N}};
  'fund-fee-level':{morningstarFeeLevelPercentileRank?:N;median?:N;fundFee?:N};
  'fund-trailing-return':{columnDefs?:string[];totalReturnNAV?:(number|string|null)[]};
  'fund-esg-data':{esgData?:{fundSustainabilityScore?:N;portfolioSovereignsustainabilityscore?:N}};
  'fund-carbon-metrics':{portfolioCarbonRiskScore?:N};
  'fund-historical-data':{indexName?:string;categoryName?:string;graphData?:{fund?:Point[];fundNav?:Point[];index?:Point[];category?:Point[]}};
  'fund-performance-table':{table?:{columnDefs?:string[];growth10KReturnData?:{label:string;datum:(string|null)[]}[]}};
  'fund-position':PositionData;
  'fund-document-information':DocumentsData;
}
export type Endpoint=keyof Payloads;

export async function get<T>(path:string,signal?:AbortSignal):Promise<T>{
  const r=await fetch(BASE+path,{signal});
  if(!r.ok) throw new Error(r.status===405?'Morningstar est momentanément indisponible.':`Erreur de l’API (${r.status}).`);
  return r.json() as Promise<T>;
}
export async function getPdf(path:string,signal?:AbortSignal):Promise<Blob>{
  const r=await fetch(BASE+path,{signal});
  if(!r.ok) throw new Error(`Impossible de télécharger le document (${r.status}).`);
  return r.blob();
}
export async function downloadFundDocument(body:{code:string;lang:string;doc_type:string;doc_lang:string}):Promise<Blob>{
  const r=await fetch(`${BASE}/api/fund/fund-download-document/`,{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),
  });
  if(!r.ok) throw new Error(`Impossible de télécharger ce document (${r.status}).`);
  return r.blob();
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
