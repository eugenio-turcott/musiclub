import React from 'react';
import { GashaponPage } from '../../views/GashaponPage';
import { readSoundRouteCollection } from '../../server/soundRoutes';

export const revalidate = 300;

export const metadata = {
  title: 'Órbita Sonora — La viniloteca de Musiclub',
  description:
    'Elige vinilos de género, salta entre estilos y abre cápsulas. Tu recorrido dibuja un vinilo propio para compartir en Musiclub.',
  alternates: {
    canonical: 'https://www.musiclub.org/orbita-sonora',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function OrbitaSonoraPage() {
  let albums=[];
  try{albums=await readSoundRouteCollection();}catch{/* The client offers a recoverable collection load. */}
  return <GashaponPage initialAlbums={albums} />;
}
