import CoverDrawingGame from '../../components/CoverDrawingGame';

export const metadata = {
  title: 'Pintudisco — Musiclub',
  description: 'Juega en computadora. Escucha un disco al azar, recrea su portada y comparte el resultado.',
  alternates: {canonical: 'https://www.musiclub.org/pintudisco'},
};

export default async function PintudiscoPage({searchParams}) {
  const {genero} = await searchParams;
  const genre = typeof genero === 'string' ? genero.trim().slice(0, 120) : '';
  return <CoverDrawingGame key={genre} genre={genre}/>;
}
