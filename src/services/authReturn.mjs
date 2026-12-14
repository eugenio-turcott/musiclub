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
  const path=peekAuthReturn(storage,origin,now);storage.removeItem(KEY);
  // Previous Pool-only returns must not override a later login.
  storage.removeItem('musiclub_pool_return');
  return path;
}
export function peekAuthReturn(storage,origin,now=Date.now()) {
  try {const saved=JSON.parse(storage.getItem(KEY));return saved&&Number.isFinite(saved.at)&&now>=saved.at&&now-saved.at<MAX_AGE ? internalAuthPath(saved.path,origin):null;}catch{return null;}
}

// Runs in <head>, before the callback's server-rendered home can paint.
// It only controls presentation; Supabase still verifies the session first.
function prepareAuthReturn() {
  try {
    if(location.pathname!=='/')return;
    // Keep every dependency inside this function: bundlers rename module locals.
    const saved=JSON.parse(sessionStorage.getItem('musiclub_login_return')),now=Date.now();
    if(!saved||!Number.isFinite(saved.at)||now<saved.at||now-saved.at>=15*60*1000)return;
    const path=saved.path;
    if(typeof path!=='string'||!path.startsWith('/')||path.startsWith('//')||/[\\\u0000-\u0020]/.test(path))return;
    const target=new URL(path,location.origin);
    if(target.origin===location.origin&&target.pathname!=='/')document.documentElement.setAttribute('data-musiclub-auth-return','pending');
  }catch{}
}
export const AUTH_RETURN_BOOTSTRAP=`(${prepareAuthReturn.toString()})()`;
