import {useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {Bot,Database,FileText,Plug,Volume2,VolumeX} from 'lucide-react';
const services=[
  {Icon:Database,title:'Systèmes d’information et développement',text:'Des systèmes complets pour la gestion d’actifs, hébergés dans le cloud ou sur site.',items:['Bases PostgreSQL','Sécurité des données','Python et React','API REST']},
  {Icon:Plug,title:'Intégration des données financières',text:'Connectez votre société de gestion à tout son écosystème.',items:['OMS / PMS','Dépositaires et teneurs de compte','Fournisseurs de données', 'Outils de risques']},
  {Icon:FileText,title:'Reporting et réglementaire',text:'Des documents produits automatiquement, dans les délais.',items:['Fiches de fonds et tableaux de bord','EPT, EMT, EET, TPT','DIC PRIIPs','SFDR']},
  {Icon:Bot,title:'Intelligence artificielle',text:'Vos outils connectés à toutes les IA.',items:['Automatisation des processus','Extraction et analyse','Productivité','Aide à la décision']},
];
export default function Presentation(){
  const videoRef=useRef<HTMLVideoElement>(null);
  const [soundOn,setSoundOn]=useState(false);

  function toggleSound(){
    const video=videoRef.current;
    if(!video)return;
    video.muted=soundOn;
    setSoundOn(!soundOn);
  }

  return <>
    <section className="hero">
      <video ref={videoRef} autoPlay muted loop playsInline preload="metadata"><source src="/poppies.mp4" type="video/mp4"/></video>
      <button className="sound-btn" type="button" onClick={toggleSound} aria-pressed={soundOn} aria-label={soundOn?'Désactiver le son de la vidéo':'Activer le son de la vidéo'} title={soundOn?'Désactiver le son':'Activer le son'}>
        {soundOn?<Volume2 size={20} aria-hidden="true"/>:<VolumeX size={20} aria-hidden="true"/>}
      </button>
      <div><h1>Le temps retrouvé pour ce qui importe vraiment</h1>
        <p>Albertine développe des logiciels sur mesure pour la gestion d’actifs : 10 ans d’expérience en Asset Management, toutes classes d’actifs (fonds, actions, obligations), de l’entrepreneur à l’institution internationale.</p>
        <div className="hero-actions"><Link className="btn" to="/contact">Nous contacter</Link><Link className="btn ghost" to="/fonds">Comparer des fonds</Link></div></div>
    </section>
    <section><h2>Notre expertise</h2>
      {services.map(({Icon,title,text,items})=><article className="service" key={title}>
        <Icon aria-hidden/><div><h3>{title}</h3><p>{text}</p></div><ul>{items.map(i=><li key={i}>{i}</li>)}</ul></article>)}
    </section>
    <section><h2>Ce que vous y gagnez</h2>
      <ul className="chips">{['Réduction des coûts','Gain de temps','Réduction du risque opérationnel','Meilleures décisions','Conformité renforcée','Tâches répétitives automatisées','Efficacité opérationnelle'].map(b=><li key={b}>{b}</li>)}</ul>
      <p>Pour la direction générale, les gérants, le middle office, la conformité et la gestion des risques.</p>
    </section>
  </>;
}
