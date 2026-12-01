// Documentaries without an independently published audio release must not
// send people to a same-name album or a catalogue search.
export function grammyViewingLink(nominee,category){
 if(category.id!=='best-music-film'||nominee.album_id||nominee.albums)return null;
 return ({
  'e1123bbe-30e8-466f-84ff-202053d5e44f':{url:'https://press.wbd.com/us/property/earth-wind-fire-be-celestial-vs-thats-weight-world',label:'Ver información oficial'},
  '440a3b4a-1610-41ee-8c05-4db2950ba581':{url:'https://www.hulu.com/movie/39b2e939-b465-402b-96b7-ec1c4716adcd',label:'Ver documental'},
 })[nominee.id]||null;
}
