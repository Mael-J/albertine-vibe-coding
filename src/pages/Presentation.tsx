import {Link} from 'react-router-dom';
import {Bot,Database,FileText,Plug} from 'lucide-react';
const services=[
  {Icon:Database,title:'Systèmes d’information et développement',text:'Des systèmes complets pour la gestion d’actifs, hébergés dans le cloud ou sur site.',items:['Bases PostgreSQL','Sécurité des données','Python et React','API REST']},
  {Icon:Plug,title:'Intégration des données financières',text:'Connectez votre société de gestion à tout son écosystème.',items:['OMS / PMS','Dépositaires et teneurs de compte','Bloomberg et Morningstar','Fournisseurs de données']},
  {Icon:FileText,title:'Reporting et réglementaire',text:'Des documents produits automatiquement, dans les délais.',items:['Fiches de fonds et tableaux de bord','EPT, EMT, EET, TPT','DIC PRIIPs','SFDR']},
  {Icon:Bot,title:'Intelligence artificielle',text:'Vos outils connectés aux LLM et aux services d’IA.',items:['Automatisation des processus','Extraction et analyse','Productivité','Aide à la décision']},
];
export default function Presentation(){
  return <>
    <section className="hero">
      <video autoPlay muted loop playsInline preload="metadata" aria-hidden="true"><source src="/poppies.mp4" type="video/mp4"/></video>
      <div><h1>Retrouvez du temps pour votre métier de gérant</h1>
        <p>Albertine développe des logiciels sur mesure pour la gestion d’actifs : 10 ans d’expérience, toutes classes d’actifs (fonds, actions, obligations), de l’entrepreneur à l’institution internationale.</p>
        <Link className="btn" to="/contact">Nous contacter</Link> <Link className="btn ghost" to="/fonds">Comparer des fonds</Link></div>
    </section>
    <section><h2>Notre expertise</h2>
      {services.map(({Icon,title,text,items})=><article className="service" key={title}>
        <Icon aria-hidden/><div><h3>{title}</h3><p>{text}</p></div><ul>{items.map(i=><li key={i}>{i}</li>)}</ul></article>)}
    </section>
    <section><h2>Ce que vous y gagnez</h2>
      <ul className="chips">{['Réduction des coûts','Gain de temps','Moins d’erreurs opérationnelles','Meilleures décisions','Conformité renforcée','Tâches répétitives automatisées','Efficacité opérationnelle'].map(b=><li key={b}>{b}</li>)}</ul>
      <p>Pour la direction générale, les gérants, le middle office, la conformité et la gestion des risques.</p>
    </section>
  </>;
}
