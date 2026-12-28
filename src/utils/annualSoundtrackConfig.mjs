import {ANNUAL_SOUNDTRACK} from '../data/annual2026Soundtrack.mjs';

export const ANNUAL_SOUNDTRACK_API='/api/annual/2026/soundtrack';
export const ANNUAL_SOUNDTRACK_CHANGED='annual-soundtrack-changed';
export const MAX_ANNUAL_TRACKS=5;
export const MAX_ANNUAL_AUDIO_BYTES=20*1024*1024;
const storagePrefix='musiclub-annual/2026/soundtrack';
export const soundtrackKey=`${storagePrefix}/published.json`;
const customPrefix='/annual/2026/audio/custom/';
const uuidPattern='[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}';
const customIdPattern=new RegExp(`^${uuidPattern}$`);
const customPathPattern=new RegExp(`^${customPrefix}(${uuidPattern})[.]mp3$`);
const bundled=new Map(ANNUAL_SOUNDTRACK.map(({id,title,artist,src})=>[id,{id,title,artist,src}]));
export const defaultAnnualTracks=[...bundled.values()];
export const trackStorageKey=id=>`${storagePrefix}/tracks/${id}.mp3`;
export const customTrackId=path=>path.match(customPathPattern)?.[1];

export function annualSoundtrackTrack(input){
  if(bundled.has(input?.id))return bundled.get(input.id);
  if(typeof input?.id!=='string'||!customIdPattern.test(input.id))return null;
  const {id}=input;
  const title=typeof input.title==='string'?input.title.trim().slice(0,120):'';
  const artist=typeof input.artist==='string'?input.artist.trim().slice(0,100):'';
  return title?{id,title,artist,src:`${customPrefix}${id}.mp3`}:null;
}

export function annualSoundtrackTracks(input){
  if(!Array.isArray(input)||input.length>MAX_ANNUAL_TRACKS)return null;
  const tracks=input.map(annualSoundtrackTrack);
  if(tracks.some(track=>!track)||new Set(tracks.map(track=>track.id)).size!==tracks.length)return null;
  return tracks;
}

export async function readAnnualSoundtrack(bucket){
  const entry=await bucket?.get(soundtrackKey);
  if(!entry)return {version:null,tracks:defaultAnnualTracks};
  const tracks=annualSoundtrackTracks(await entry.json());
  if(!tracks)throw new Error('Invalid annual soundtrack');
  return {version:entry.etag,tracks};
}

export async function isAnnualMp3(file){
  const header=new Uint8Array(await file.slice(0,10).arrayBuffer());
  let offset=0;
  if(header[0]===0x49&&header[1]===0x44&&header[2]===0x33){
    if(header.length!==10||header[3]<2||header[3]>4||header.slice(6,10).some(byte=>byte>=128))return false;
    offset=10+header.slice(6,10).reduce((size,byte)=>size*128+byte,0);
    if(header[3]===4&&(header[5]&0x10))offset+=10;
  }
  const frame=new Uint8Array(await file.slice(offset,offset+4).arrayBuffer());
  return frame.length===4&&file.size>offset+24&&frame[0]===0xff&&(frame[1]&0xe0)===0xe0
    &&(frame[1]&0x18)!==8&&(frame[1]&6)===2&&(frame[2]&0xf0)!==0&&(frame[2]&0xf0)!==0xf0&&(frame[2]&12)!==12;
}
