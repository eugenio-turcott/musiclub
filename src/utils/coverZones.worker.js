import {createCoverZones} from './coverZones.mjs';

self.onmessage = ({data}) => {
  try {
    const zones = createCoverZones(data, value => self.postMessage({progress: value}));
    self.postMessage({zones}, [zones.labels.buffer, zones.borders.buffer]);
  } catch {
    self.postMessage({error: true});
  }
};
