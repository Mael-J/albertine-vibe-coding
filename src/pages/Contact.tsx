import {Linkedin,Mail} from 'lucide-react';
export default function Contact(){
  return <section className="contact"><h1>Contact</h1><p>Parlons de votre projet.</p>
    <p><a href="mailto:mael.jourdain@albertine.io"><Mail aria-hidden/> mael.jourdain@albertine.io</a></p>
    <p><a href="https://www.linkedin.com/in/maeljourdain/" target="_blank" rel="noreferrer"><Linkedin aria-hidden/> Profil LinkedIn</a></p>
  </section>;
}
