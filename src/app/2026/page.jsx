import {AnnualPage} from '../../views/AnnualPage';
import {annualIsPublished} from '../../data/annual2026Launch.mjs';
export const dynamic='force-dynamic';
export const metadata={
  title:'Musiclub 2026 · Nuestro año en música',
  description:'Recorre los álbumes, los rankings y los descubrimientos que marcaron el año de Musiclub.',
  alternates:{canonical:'https://www.musiclub.org/2026'},
  openGraph:{title:'Musiclub 2026 · Nuestro año en música',description:'Nuestro año en música y tu resumen personal.',url:'https://www.musiclub.org/2026',images:[{url:'https://www.musiclub.org/annual-2026-social.png',width:1200,height:630,alt:'Mural de ilustraciones originales de Musiclub 2026'}]},
};
export default function AnnualRoute(){return <AnnualPage initialPublished={annualIsPublished()}/>;}
