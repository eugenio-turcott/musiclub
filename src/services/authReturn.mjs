const KEY='musiclub_login_return',MAX_AGE=15*60*1000;
export function internalAuthPath(value,origin) {
  if(typeof value!=='string'||!value.startsWith('/')||value.startsWith('//')||/[\\\u0000-\u0020]/.test(value))return null;
  try {const url=new URL(value,origin);return url.origin===origin ? url.pathname+url.search+url.hash:null;}catch{return null;}
}
export function rememberAuthReturn(storage,location,now=Date.now()) {
  const path=internalAuthPath(location.pathname+location.search+location.hash,location.origin);
  if(path)storage.setItem(KEY,JSON.stringify({path,at:now}));
}
export function consumeAuthReturn(storage,origin,now=Date.now()) {
  const raw=storage.getItem(KEY);storage.removeItem(KEY);
  // Previous Pool-only returns must not override a later login.
  storage.removeItem('musiclub_pool_return');
  try {const saved=JSON.parse(raw);return saved&&Number.isFinite(saved.at)&&now>=saved.at&&now-saved.at<MAX_AGE ? internalAuthPath(saved.path,origin):null;}catch{return null;}
}
