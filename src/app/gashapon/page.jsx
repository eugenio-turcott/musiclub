import React from 'react';
import { GashaponPage } from '../../views/GashaponPage';
import { readSoundRouteCollection } from '../../server/soundRoutes';

export const revalidate = 300;

export const metadata = {
  title: 'Órbita Sonora — La viniloteca de Musiclub',
  description:
    'Explora todos los géneros en sus propios vinilos. Cruza sonidos, encuentra discos y abre tu próximo descubrimiento en Musiclub.',
  alternates: {
    canonical: 'https://www.musiclub.org/gashapon',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function GashaponRoutePage() {
  let albums=[];
  try{albums=await readSoundRouteCollection();}catch{/* The client offers a recoverable collection load. */}
  return <GashaponPage initialAlbums={albums} />;
}
