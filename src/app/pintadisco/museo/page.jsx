import {PintadiscoMuseum} from '../../../components/PintadiscoMuseum';
import {readPintadiscoMuseum} from '../../../server/pintadiscoMuseum';

export const metadata = {
  title:'Museo de Pintadisco — Musiclub',
  description:'Recorre la galería 3D de dibujos exhibidos por integrantes del club, con sus calificaciones y modos.',
  alternates:{canonical:'https://www.musiclub.org/pintadisco/museo'},
};

export default async function PintadiscoMuseumPage({searchParams}) {
  const {sala} = await searchParams;
  let room = typeof sala==='string' && /^[1-9]\d{0,3}$/.test(sala) ? Number(sala)-1 : 0;
  let gallery;
  try {
    gallery = await readPintadiscoMuseum(room);
    if (room && !gallery.releases.length) {
      room = 0;
      gallery = await readPintadiscoMuseum(room);
    }
  } catch {gallery = null;}
  return <PintadiscoMuseum key={room} room={room} gallery={gallery}/>;
}
