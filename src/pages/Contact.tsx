import {ArrowUpRight,Linkedin,Mail} from 'lucide-react';

export default function Contact(){
  return <section className="contact-page">
    <div className="contact-layout">
      <div className="contact-copy">
        <p className="contact-eyebrow">Albertine · Contact</p>
        <h1>Commençons à retrouver le temps.</h1>
        <p className="contact-intro">Nous pouvons parler ensemble de votre projet.</p>
        <div className="contact-options">
          <a className="contact-option" href="mailto:mael.jourdain@albertine.io">
            <span className="contact-icon"><Mail size={21} aria-hidden="true"/></span>
            <span className="contact-option-copy"><small>Écrivez-moi</small><strong>mael.jourdain@albertine.io</strong></span>
            <ArrowUpRight className="contact-arrow" size={19} aria-hidden="true"/>
          </a>
          <a className="contact-option" href="https://www.linkedin.com/in/maeljourdain/" target="_blank" rel="noreferrer">
            <span className="contact-icon"><Linkedin size={21} aria-hidden="true"/></span>
            <span className="contact-option-copy"><small>Retrouvons-nous sur</small><strong>LinkedIn</strong></span>
            <ArrowUpRight className="contact-arrow" size={19} aria-hidden="true"/>
          </a>
        </div>
        <p className="contact-signoff">Au plaisir d’échanger avec vous.</p>
      </div>
      <figure className="contact-artwork">
        <img src="/monet_coquelicot.jpg" alt="Champ de coquelicots peint par Claude Monet"/>
        <figcaption><span className="artwork-mark" aria-hidden="true">A.</span></figcaption>
      </figure>
    </div>
  </section>;
}
