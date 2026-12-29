import {createCoverZones} from './coverZones.mjs';
import {numberedCover} from './pintadiscoGuides.mjs';

self.onmessage = ({data}) => {
  try {
    const zones = data.density?numberedCover(data,data.palette,data.density)
      :createCoverZones(data,value=>self.postMessage({progress:value}),data.detail);
    self.postMessage({zones}, [zones.labels.buffer, zones.borders.buffer]);
  } catch {
    self.postMessage({error: true});
  }
};
