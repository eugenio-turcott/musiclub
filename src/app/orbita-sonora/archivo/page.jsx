import {GashaponPage} from '../../../views/GashaponPage';
import {readSoundRouteCollection} from '../../../server/soundRoutes';

export const revalidate = 300;
export const metadata = {
  title: 'Archivo de Órbita Sonora',
  alternates: {canonical: 'https://www.musiclub.org/orbita-sonora/archivo'},
  robots: {index: false, follow: true},
};

export default async function OrbitArchive() {
  let albums = [];
  try {albums = await readSoundRouteCollection();} catch { /* The client can retry catalog loading. */ }
  return <GashaponPage initialAlbums={albums}/>;
}
