import {attachClubReleases} from '../utils/discographyIdentity.mjs';
import {mergeOfficialReleases} from '../services/officialArtistCatalog.mjs';
import {commonDiscography} from '../utils/verifiedDiscography.mjs';
import cards from '../utils/catalogCards.cjs';
import editions from '../utils/releaseEditions.cjs';
import reviewChronology from '../utils/reviewChronology.cjs';
import 'server-only';
import { unstable_cache } from 'next/cache';
import { cache } from 'react';
import { createClient } from '@supabase/supabase-js';
import { buildAlbumWithFullStats } from '../services/supabaseClient';
import { PUBLIC_REVIEW_FIELDS, publicData } from '../utils/publicData';
import { slugifyArtist, splitArtists, getReleaseUrl, getCommunityTopAlbum } from '../utils/ratingUtils';
import releaseIdentity from '../utils/releaseIdentity.cjs';
import releaseLookup from '../utils/publicReleaseLookup.cjs';
import { getStoredArtistProfile } from './artistProfile';
import { fetchRecordClubTracks } from '../services/albumEnrichmentService';
import tracklists from '../utils/releaseTracks.cjs';
import {readRelatedRows} from './readRelatedRows.mjs';
import {readCatalogPages} from './catalogPages.mjs';
import {suggestedReleases,sharesReleaseArtist} from '../utils/relatedReleases.mjs';
import visibility from '../utils/catalogVisibility.cjs';
import discovery from '../utils/releaseDiscovery.cjs';
import {drawingRelease} from '../utils/coverDrawingSources.mjs';

const publicDatabaseURL = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.REACT_APP_SUPABASE_URL || process.env.SUPABASE_URL;
const ALBUM_FIELDS = 'id,album_name,artist_name,image_url,release_type,release_year,release_date,tracks,genres,spotify_link,youtube_link,apple_music_link,other_link,reviews_enabled,created_at,total_tracks,label,country,barcode,mbid,public_content_updated_at,canonical_album_id,dominant_colors,palette_image_url';
function client() {
  return createClient(publicDatabaseURL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.REACT_APP_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } });
}
async function allRows(db, table, fields, cached = true) {
  return readCatalogPages(async (from,to) => {
      const result = await db.from(table).select(fields).order('id').range(from,to);
      if (result.error) throw new Error(`No se pudo leer el catálogo público (${table})`);
      return result.data;
    },cached ? (from,read) => unstable_cache(read,['public-catalog-pages-v1291',publicDatabaseURL,table,fields,String(from)],{revalidate:300,tags:['catalog']})() : null);
}
// Share cached public pages across routes without the 2 MB single-entry limit.
async function buildPublicCatalog() {
  const db = client();
  const [albums, reviews, profiles] = await Promise.all([
    allRows(db, 'albums', ALBUM_FIELDS), allRows(db, 'public_reviews', PUBLIC_REVIEW_FIELDS),
    allRows(db, 'public_profiles', 'id,name,avatar_url'),
  ]);
  const byAlbum = new Map();
  for (const review of reviews) {
    if (!byAlbum.has(review.album_id)) byAlbum.set(review.album_id, []);
    byAlbum.get(review.album_id).push(review);
  }
  const detailed = editions.groupReleaseEditions(albums).map(album => publicData({
    ...buildAlbumWithFullStats(album, (album.edition_member_ids || [album.id]).flatMap(id=>byAlbum.get(id)||[]), profiles),
    status: album.status, reviews_enabled: album.reviews_enabled,
    album: album.album_name, artista: album.artist_name, imagen: album.image_url,
    // Collection pages use aggregate statistics. Full reviews/tracks statistics are resolved per detail page.
    reviews: [], track_stats: [],
  }));
  const byId = new Map(detailed.flatMap(a => (a.edition_member_ids || [a.id]).map(id=>[id,a])));
  const listed=visibility.listedReleases(detailed);
  return { albums: listed,  reviews: publicData(reviewChronology.sortReviewsNewestFirst(reviews.map(r => ({ ...r, albums: byId.get(r.album_id) ? {
    id: r.album_id, album_name: byId.get(r.album_id).album_name, artist_name: byId.get(r.album_id).artist_name,
    image_url: byId.get(r.album_id).image_url, release_type: byId.get(r.album_id).release_type,
    release_year: byId.get(r.album_id).release_year, tracks: byId.get(r.album_id).tracks,
  } : null })))),
    stats: { total_reviews: reviews.length, total_albums: listed.length,
      total_reviewed_albums: listed.filter(a => a.review_count > 0).length,
      total_users: profiles.length, top_score: getCommunityTopAlbum(listed)?.final_rating ?? null } };
}
export const getPublicCatalog=cache(buildPublicCatalog);

// The annual recap builds its own aggregates. Do not compute detail-page stats
// for every catalog entry or attach a copy of its tracklist to every review.
export const getAnnualCatalog=cache(async()=>{
  const db=client();
  const [albums,reviews]=await Promise.all([
    allRows(db,'albums',ALBUM_FIELDS),allRows(db,'public_reviews',PUBLIC_REVIEW_FIELDS),
  ]);
  const grouped=editions.groupReleaseEditions(albums),byId=new Map(grouped.flatMap(a=>(a.edition_member_ids||[a.id]).map(id=>[id,a])));
  return {albums:visibility.listedReleases(grouped),reviews:reviewChronology.sortReviewsNewestFirst(reviews).map(r=>({...r,albums:byId.get(r.album_id)||null}))};
});

const INDEX_FIELDS='id,album_name,artist_name,release_type,total_tracks,canonical_album_id';
const getReleaseIndex=unstable_cache(()=>allRows(client(),'albums',INDEX_FIELDS,false),['release-index-v1278',publicDatabaseURL],{revalidate:300,tags:['catalog']});
const getPublicProfiles=unstable_cache(()=>allRows(client(),'public_profiles','id,name,avatar_url',false),['public-profiles-v1291',publicDatabaseURL],{revalidate:300,tags:['catalog']});
const getReleaseDetails=unstable_cache(async ids=>{
  const db=client();
  const [albums,reviews,profiles]=await Promise.all([
    readRelatedRows(db,'albums',ALBUM_FIELDS,'id',ids),
    readRelatedRows(db,'public_reviews',PUBLIC_REVIEW_FIELDS,'album_id',ids),
    getPublicProfiles(),
  ]);
  return editions.groupReleaseEditions(albums).map(album=>publicData({
    ...buildAlbumWithFullStats(album,reviews.filter(r=>(album.edition_member_ids || [album.id]).includes(r.album_id)),profiles),
    reviews_enabled:album.reviews_enabled,album:album.album_name,artista:album.artist_name,imagen:album.image_url,
  }));
},['release-details-v1278',publicDatabaseURL],{revalidate:60,tags:['catalog']});

export const getPublicCollection = unstable_cache(async () => cards.catalogCards(discovery.collapseReleaseDiscovery((await getPublicCatalog()).albums,{keepAll:true})), ['public-collection-cards-v1293', publicDatabaseURL], { revalidate:300,tags:['catalog'] });

const COVER_DRAWING_FIELDS = 'id,album_name,artist_name,image_url,release_type,release_year,release_date,total_tracks,spotify_link,apple_music_link,youtube_link,other_link,canonical_album_id,dominant_colors,palette_image_url,genres';
export const getCoverDrawingCollection = cache(async (reviewedOnly = false) => {
  const today = new Date().toISOString().slice(0, 10);
  const db = client();
  const [albums, reviews] = await Promise.all([
    allRows(db, 'albums', COVER_DRAWING_FIELDS),
    reviewedOnly ? allRows(db, 'public_reviews', 'id,album_id') : [],
  ]);
  const aliases = new Map(albums.filter(album=>album.canonical_album_id).map(album=>[album.id,album.canonical_album_id]));
  const reviewed = new Set();
  for (const review of reviews) {
    for (let id = review.album_id; id && !reviewed.has(id); id = aliases.get(id)) reviewed.add(id);
  }
  return albums.filter(album => !reviewedOnly || reviewed.has(album.id))
    .map(album => drawingRelease(album, today)).filter(Boolean);
});

export async function getCoverDrawingRelease(id) {
  const {data,error} = await client().from('albums').select(COVER_DRAWING_FIELDS).eq('id', id).maybeSingle();
  if (error) throw error;
  return data ? drawingRelease(data, new Date().toISOString().slice(0, 10)) : null;
}

// Musical metadata only: suggestions do not read reviews or user preferences.
export const getPublicRelatedReleases=unstable_cache(async id=>{
 const db=client(),index=await getReleaseIndex(),source=index.find(a=>a.id===id);
 if(!source)return [];
 const ids=index.filter(a=>a.id===id||sharesReleaseArtist(source,a)).map(a=>a.id);
 const rows=await readRelatedRows(db,'albums',ALBUM_FIELDS,'id',ids);
 const album=rows.find(a=>a.id===id);
 return album?suggestedReleases(album,rows).map(a=>({...cards.catalogCard(a),relationship:a.relationship})):[];
},['related-releases-v1240',publicDatabaseURL],{revalidate:300,tags:['catalog']});

export const getPublicAlbum = cache(async (slug,typePrefix='') => {
  let index=await getReleaseIndex();
  const found=await releaseLookup.resolvePublicRelease(slug,[...editions.groupReleaseEditions(index),...index],async()=>{
    index=await allRows(client(),'albums',INDEX_FIELDS,false);
    return [...editions.groupReleaseEditions(index),...index];
  },typePrefix);
  if(found?.album) {
    const ids=editions.groupReleaseEditions(index).find(a=>(a.edition_member_ids || [a.id]).includes(found.album.id))?.edition_member_ids || [found.album.id];
    return (await getReleaseDetails(ids.sort()))[0] || null;
  }
  // Existing anticipated releases remain readable without creating database records.
  const { data, error } = await client().from('record_club_upcoming').select('*').eq('slug', slug).maybeSingle();
  if (error) throw new Error('No se pudieron consultar los próximos estrenos');
  if (!data) return null;
  const storedTracks = Array.isArray(data.tracks) ? data.tracks : [];
  const announcedTracks = await unstable_cache(
    () => fetchRecordClubTracks(data.id), ['upcoming-tracks-v916', data.id], { revalidate: 900 }
  )();
  const tracks = tracklists.mergeTracklist(storedTracks, tracklists.selectTracklist(storedTracks,announcedTracks));
  const future = Boolean(data.release_date && data.release_date.slice(0,10) > new Date().toISOString().slice(0,10));
  return publicData({ ...data, id: data.id, reviews: [], review_count: 0, final_rating: null,
    tracks, track_stats: tracks, criteria_averages: {},
    total_tracks: Math.max(Number(data.total_tracks) || 0, tracks.length),
    is_upcoming: future, is_anticipated: future, reviews_enabled: future ? false : data.reviews_enabled });
});

export const getPublicArtist = cache(async slug => {
  const index=await getReleaseIndex();
  const canonicalSlug = releaseIdentity.decodeRouteSlug(slug).toLowerCase();
  const ids=index.filter(a=>slugifyArtist(a.artist_name)===canonicalSlug || splitArtists(a.artist_name).some(artist=>artist.slug===canonicalSlug)).map(a=>a.id).sort();
  const clubAlbums=ids.length?await getReleaseDetails(ids):[];
  const sample = clubAlbums[0];
  const { data: upcoming } = await client().from('record_club_upcoming').select('*').eq('artist_slug', canonicalSlug);
  const name = sample ? (splitArtists(sample.artist_name).find(a => a.slug === canonicalSlug)?.name || sample.artist_name) : upcoming?.[0]?.artist_name || canonicalSlug.replace(/-/g, ' ');
  const external = await getStoredArtistProfile(client(), canonicalSlug, name, Boolean(sample || upcoming?.length));
  if (!sample && !external && !upcoming?.length) return null;
  const discography = attachClubReleases(mergeOfficialReleases([],external?.discography || [],{artistName:external?.artist?.name||name}),clubAlbums);
  for (const release of upcoming || []) {
    const match = discography.find(d => d.name.toLowerCase().trim() === release.album_name.toLowerCase().trim());
    const metadata = { image: release.image_url, totalTracks: release.total_tracks, clubUrl: `/albumes/${release.slug}`, isUpcoming: true };
    if (match) Object.assign(match, metadata);
    else discography.push({ id: release.id, name: release.album_name, releaseDate: release.release_date || '', releaseYear: Number(release.release_date?.slice(0,4)) || null, release_type: release.release_type || 'ALBUM', ...metadata });
  }
  const groupedDiscography=commonDiscography(editions.groupReleaseEditions(discography).map(({editionVariants,...release})=>release));
  return { albums: visibility.listedReleases(clubAlbums), profile: { ...external, success: true, artist: {
    ...external?.artist, name: external?.artist?.name || name,
    image: external?.artist?.image || '',
    genres: [...new Set([...(external?.artist?.genres || []), ...clubAlbums.flatMap(a => a.genres || [])])],
  }, topTracks: external?.topTracks || [], discography:groupedDiscography,
    albums: groupedDiscography.filter(a => a.release_type === 'ALBUM'), eps: groupedDiscography.filter(a => a.release_type === 'EP'),
    singles: groupedDiscography.filter(a => /SINGLE|SENCILLO/.test(a.release_type)), compilations: groupedDiscography.filter(a => a.release_type === 'COMPILACION') } };
});
