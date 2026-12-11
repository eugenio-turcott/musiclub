// Export geometry is independent of the dialog's preview size.
export function annualCardLayout(width,height,{artFirst=false}={}){
 const wide=width/height>1.2,short=!wide&&height/width<1.6,p=width*.065;
 return {wide,short,p,footerY:height*.945,
  titleSize:width*(wide?.046:short?.071:.088),bodySize:width*(wide?.023:short?.034:.041),captionSize:width*(wide?.02:.031),
  tx:wide?width*.53:p,tw:wide?width*.4:width-p*2,
  eyebrowY:height*(wide?.23:short?.17:artFirst?.54:.14),
  titleY:height*(wide?.33:short?.25:artFirst?.60:.195),
  artX:wide?p:short?width*.08:width*.1,artY:height*(wide?.22:short?.48:artFirst?.15:.40),
  artWidth:width*(wide?.39:short?.44:.80),artBottom:height*(wide?.82:short?.83:artFirst?.47:.76),
  metricsY:height*(wide?.81:short?.63:.845),metricSize:width*(wide?.052:short?.075:.096)};
}

export function wrapAnnualText(ctx,value,width,size,{font='sans-serif',weight=850,maxLines=3,minSize=size*.72}={}){
 const linesAt=px=>{ctx.font=`${weight} ${px}px ${font}`;const result=[];let line='';for(const word of String(value||'').split(/\s+/)){if(line&&ctx.measureText(line+' '+word).width>width){result.push(line);line=word;}else line=line?line+' '+word:word;}if(line)result.push(line);return result;};
 let current=size,lines=linesAt(current);while(lines.length>maxLines&&current>minSize){current=Math.max(minSize,current-2);lines=linesAt(current);}
 return {size:current,lines:lines.slice(0,maxLines),truncated:lines.length>maxLines};
}
