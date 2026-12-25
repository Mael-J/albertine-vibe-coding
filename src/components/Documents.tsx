import {useState} from 'react';
import {Download,FileText} from 'lucide-react';
import {downloadFundDocument,getPdf,useFundData,type Fund} from '../api/client';

function savePdf(blob:Blob,filename:string){
  const url=URL.createObjectURL(blob);
  const link=document.createElement('a');
  link.href=url;link.download=filename;document.body.append(link);link.click();link.remove();
  window.setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function safeFilename(value:string){return value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9._-]+/g,'-').replace(/^-|-$/g,'')}
function readableType(value?:string|null){return value?.includes('/')?value.split('/').pop()?.toUpperCase()??'Document':value??'Document'}

export default function Documents({funds}:{funds:Fund[]}){
  const queries=useFundData('fund-document-information',funds);
  const [loading,setLoading]=useState<string|null>(null),[error,setError]=useState<string|null>(null);

  async function downloadFactsheet(fund:Fund){
    const key=`factsheet-${fund.securityID}`;setLoading(key);setError(null);
    try{savePdf(await getPdf(`/api/fund/factsheet/${encodeURIComponent(fund.securityID)}`),`${safeFilename(fund.name)}-fiche.pdf`)}
    catch(e){setError(e instanceof Error?e.message:'Téléchargement impossible.')}
    finally{setLoading(null)}
  }
  async function downloadDocument(fund:Fund,name:string,language:string){
    const key=`${fund.securityID}-${name}-${language}`;setLoading(key);setError(null);
    try{savePdf(await downloadFundDocument({code:fund.securityID,lang:'fr',doc_type:name,doc_lang:language}),`${safeFilename(fund.name)}-${safeFilename(name)}-${language}.pdf`)}
    catch(e){setError(e instanceof Error?e.message:'Téléchargement impossible.')}
    finally{setLoading(null)}
  }

  return <div className="documents-view">
    <p className="documents-intro">Fiches et documents communiqués pour chaque fonds. Choisissez la langue disponible pour lancer le téléchargement PDF.</p>
    {error&&<p className="download-error" role="alert">{error}</p>}
    <div className="document-funds">{funds.map((fund,index)=>{
      const query=queries[index];
      const docs=query?.data?.components?.documents?.payload??[];
      return <section className="data-panel document-panel" key={fund.securityID}>
        <div className="panel-heading"><div><h2>{fund.name}</h2><p>{fund.isin}</p></div></div>
        <div className="document-list">
          <article className="document-item">
            <FileText size={22} aria-hidden="true"/>
            <div className="document-copy"><strong>Fiche du fonds</strong><small>PDF généré à partir des données du fonds</small></div>
            <button type="button" className="download-btn" disabled={loading!==null} onClick={()=>void downloadFactsheet(fund)}>
              <Download size={16} aria-hidden="true"/>{loading===`factsheet-${fund.securityID}`?'Préparation…':'Télécharger'}
            </button>
          </article>
          {query?.isLoading?<div className="skeleton document-skeleton"/>:query?.isError?<div className="document-error" role="alert">Documents indisponibles. <button onClick={()=>void query.refetch()}>Réessayer</button></div>:docs.length===0?<p className="empty-state">Aucun document réglementaire disponible.</p>:docs.map((doc,docIndex)=>{
            const file=doc.documents?.[0];
            const languages=file?.languages?.length?file.languages:['fr'];
            return <article className="document-item" key={`${doc.id??doc.name}-${docIndex}`}>
              <FileText size={22} aria-hidden="true"/>
              <div className="document-copy"><strong>{doc.name??'Document du fonds'}</strong>
                <small>{doc.categoryID??'Document'} · {readableType(file?.mimeType??doc.mimeType)}{file?.effectiveDate?` · En vigueur au ${new Date(file.effectiveDate).toLocaleDateString('fr-FR')}`:''}</small>
              </div>
              <div className="document-actions">{languages.map(language=>{
                const key=`${fund.securityID}-${doc.name}-${language}`;
                return <button type="button" className="download-btn" key={language} disabled={loading!==null} onClick={()=>void downloadDocument(fund,doc.name??'Document',language)}>
                  <Download size={16} aria-hidden="true"/>{loading===key?'Préparation…':`Télécharger · ${language.toUpperCase()}`}
                </button>;
              })}</div>
            </article>;
          })}
        </div>
      </section>;
    })}</div>
  </div>;
}
