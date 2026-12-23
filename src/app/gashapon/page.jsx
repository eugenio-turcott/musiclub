import React from 'react';
import { GashaponPage } from '../../views/GashaponPage';
import { readSoundRouteCollection } from '../../server/soundRoutes';

export const revalidate = 300;

export const metadata = {
  title: 'Rutas Sonoras — Gashapon Musical',
  description:
    'Descubre discos conectados con tus gustos, explora el mapa musical y abre cápsulas en las Rutas Sonoras de Musiclub.',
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
