import CoverDrawingGame from '../../components/CoverDrawingGame';
import {DRAWING_ID} from '../../utils/pintadiscoDrawingDraft.mjs';

export const metadata = {
  title: 'Pintadisco — Musiclub',
  description: 'Explora portadas reseñadas, captura un disco y recrea su arte en computadora. Visita el Museo de Pintadisco y suma XP.',
  alternates: {canonical: 'https://www.musiclub.org/pintadisco'},
};

export default async function PintadiscoPage({searchParams}) {
  const {genero,continuar} = await searchParams;
  const genre = typeof genero === 'string' ? genero.trim().slice(0, 120) : '';
  const resume = typeof continuar === 'string' && DRAWING_ID.test(continuar) ? continuar : '';
  return <CoverDrawingGame key={`${genre}:${resume}`} genre={genre} resume={resume}/>;
}
