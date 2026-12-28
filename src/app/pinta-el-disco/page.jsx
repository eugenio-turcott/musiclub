import CoverDrawingGame from '../../components/CoverDrawingGame';

export const metadata = {
  title: 'Pinta el disco — Musiclub',
  description: 'Escucha un disco al azar, usa los colores de su portada y vuelve a dibujarla.',
  alternates: {canonical: 'https://www.musiclub.org/pinta-el-disco'},
};

export default function CoverDrawingPage() {
  return <CoverDrawingGame/>;
}
