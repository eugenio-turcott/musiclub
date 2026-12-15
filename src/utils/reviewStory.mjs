import {getSortedTrackRatings,getReviewFavoriteTrack,getWeightedReviewScore,getTrackDisplayName} from './ratingUtils.js';
import {reviewCriteriaFor} from './reviewCriteria.mjs';
import scoring from './releaseScoring.cjs';

export function reviewStoryModel(review={},album={},profile={}) {
 const single=scoring.isSingleTrackRelease(album),favorite=single?null:getReviewFavoriteTrack(review,album);
 const tracks=getSortedTrackRatings(review.track_ratings||review.trackRatings||{},album.tracks||[],favorite).filter(row=>row.score>=1&&row.score<=10);
 return {title:album.album_name||album.album||'Tu próxima escucha',artist:album.artist_name||album.artista||'Musiclub',
  author:review.reviewer_name||profile.name||'Un miembro del club',single,tracks,
  favorite:favorite?getTrackDisplayName(favorite,album.tracks||[]):null,
  score:getWeightedReviewScore({...review,albums:album})??review.rating_general??null,
  criteria:single?[]:reviewCriteriaFor(album).map(([key,label,icon,max,color])=>({key,label,icon,max,color,score:review[key]??null})).filter(row=>row.score!=null&&Number.isFinite(Number(row.score))&&Number(row.score)>=1&&Number(row.score)<=row.max),
  comment:String(review.comment||'')};
}

export function reviewCardLayout(W,H) {
 const wide=W/H>1.2,square=W===H,story=H/W>1.6,p=W*.075;
 const size=wide?H*.62:square?W*.39:W*(story?.72:.55);
 const art={x:p,y:H*(wide?.18:square?.17:story?.14:.125),size};
 const text={x:wide?W*.56:square?W*.60:p,y:H*(wide?.26:square?.25:story?.615:.645),w:wide?W*.365:square?W*.325:W-2*p,size:W*(wide?.039:square?.041:story?.067:.055),lines:wide?3:square?5:story?3:2};
 const criteria={x:wide?W*.56:p,y:H*(wide?.74:square?.74:story?.81:.82),w:wide?W*.365:W-2*p};
 // Bound the whole title/artist/favourite group, not just each text line.
 text.bottom=criteria.y-W*(wide?.035:.045);
 return {p,wide,square,story,art,text,criteria,footer:H*(wide?.94:story?.945:.955),score:{x:art.x+size*.73,y:art.y+size*.80,w:W*(wide?.17:square?.20:.25),h:W*(wide?.085:square?.12:.145)}};
}

export function reviewMotionLayout(W,H) {
 const sideBySide=W>=H,p=W*.075;
 const coverSize=Math.min(W*.28,H*.38);
 const thumbnailSize=Math.min(W*.13,H*.17),thumbnail={x:W-p-thumbnailSize,y:H*.14,size:thumbnailSize};
 const contextWidth=thumbnail.x-p-W*.025;
 return {p,sideBySide,context:{x:p,y:H*.18,w:contextWidth,size:W*(sideBySide?.027:.038)},
  heading:{x:p,y:H*.27,w:W*.85,size:W*(sideBySide?.051:.072),height:H*.13},
  trackHeadingWidth:sideBySide?W*.31:contextWidth,
  thumbnail,
  cover:{x:p,y:H*.43,size:coverSize},
  rows:{x:sideBySide?W*.45:p,y:H*.34,w:sideBySide?W*.475:W-2*p,h:H*.46},
  icon:{x:W*(sideBySide?.28:.5),y:H*(sideBySide?.52:.44),size:W*(sideBySide?.23:.31)},
  rating:{x:W*(sideBySide?.70:.5),y:H*(sideBySide?.66:.715),size:W*(sideBySide?.14:.18)},
  progressY:H*.84};
}

// Every rated recording gets a page. No unreviewed tracks or criteria are invented.
export function reviewStoryTimeline(model,{width=1080,height=1920}={}) {
 const perPage=height/width>1.4?8:6,segments=[];let at=0;
 const add=(kind,duration,data={})=>{segments.push({kind,start:at,end:at+duration,...data});at+=duration;};
 if(model.tracks.length)for(let i=0;i<model.tracks.length;i+=perPage)add('tracks',3400,{rows:model.tracks.slice(i,i+perPage),page:Math.floor(i/perPage)+1,pages:Math.ceil(model.tracks.length/perPage)});
 for(const [index,criterion] of model.criteria.entries())add('criterion',1450,{criterion,index});
 add('collapse',1000);add('final',5000);
 return {segments,duration:at};
}
export function reviewStoryFrame(timeline,time) {
 const bounded=Math.max(0,Math.min(time,timeline.duration));
 const segment=timeline.segments.find(item=>bounded<item.end)||timeline.segments.at(-1);
 const index=timeline.segments.indexOf(segment),previous=timeline.segments[index-1]||null;
 return {...segment,previous,elapsed:bounded-segment.start,progress:Math.min(1,(bounded-segment.start)/(segment.end-segment.start)),time:bounded};
}
export function reviewVideoMime(Recorder=globalThis.MediaRecorder) {
 if(!Recorder?.isTypeSupported)return null;
 return ['video/mp4;codecs=avc1.42E01E','video/mp4','video/webm;codecs=vp8','video/webm'].find(mime=>Recorder.isTypeSupported(mime))||null;
}
