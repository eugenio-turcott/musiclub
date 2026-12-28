import React from 'react';
import { GashaponPage } from '../../views/GashaponPage';
import { readSoundRouteCollection } from '../../server/soundRoutes';

export const revalidate = 300;

export const metadata = {
  title: 'Órbita Sonora — Prensa tu vinilo en Musiclub',
  description:
    'Mueve la aguja, abre cápsulas y prensa tres géneros en un vinilo propio para compartir.',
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
