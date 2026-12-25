import {useState} from 'react';
import {NavLink,Route,Routes} from 'react-router-dom';
import Presentation from './pages/Presentation';
import Compare from './pages/Compare';
import Contact from './pages/Contact';
import type {Fund} from './api/client';

const d=new Date();
const festive=d.getMonth()===11||(d.getMonth()===0&&d.getDate()<=6);

export default function App(){
  const [funds,setFunds]=useState<Fund[]>([]);
  return <>
    <header><img src={festive?'/logo_albertine_noel.png':'/logo_albertine.png'} alt="Albertine"/>
      <nav><NavLink to="/" end>Présentation Albertine</NavLink><NavLink to="/fonds">Comparaison de fonds</NavLink><NavLink to="/contact">Contact</NavLink></nav></header>
    <main><Routes>
      <Route path="/fonds" element={<Compare funds={funds} setFunds={setFunds}/>}/>
      <Route path="/contact" element={<Contact/>}/>
      <Route path="*" element={<Presentation/>}/>
    </Routes></main>
    <footer>
      <p>Les données présentées proviennent d’informations publiques de Morningstar.com, collectées par web scraping. Ni Albertine ni ce rapport ne sont affiliés à Morningstar, approuvés par elle ou commercialement associés à elle.</p>
      <p>Ce rapport est fourni uniquement à titre d’information et de démonstration des capacités du système de reporting. Il ne constitue ni un conseil en investissement, ni une recommandation, ni une offre d’achat ou de vente d’un instrument financier.</p>
      <p>Albertine ne donne aucune garantie, expresse ou implicite, quant à l’exactitude, l’exhaustivité ou l’actualité des données et décline toute responsabilité en cas d’erreur ou d’omission.</p>
      <p className="credits">Crédits : « Les Coquelicots » · d’après Claude Monet, 1873 ; « Arabesque 1 » · d’après Claude Debussy, 1890 ; « Code » · d’après Claude Anthropic, {d.getFullYear()}.</p>
    </footer>
  </>;
}
