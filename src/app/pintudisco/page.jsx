import CoverDrawingGame from '../../components/CoverDrawingGame';

export const metadata = {
  title: 'Pintudisco — Musiclub',
  description: 'Explora hasta 200 portadas, captura un disco y recrea su arte en computadora. Comparte tu dibujo y suma XP.',
  alternates: {canonical: 'https://www.musiclub.org/pintudisco'},
};

export default async function PintudiscoPage({searchParams}) {
  const {genero} = await searchParams;
  const genre = typeof genero === 'string' ? genero.trim().slice(0, 120) : '';
  return <CoverDrawingGame key={genre} genre={genre}/>;
}
