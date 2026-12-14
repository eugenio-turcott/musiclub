import test from 'node:test';
import assert from 'node:assert/strict';
import {readAuthProfile,profileForSession,cachedAuthProfile} from '../src/services/authProfile.mjs';
import {rememberAuthReturn,consumeAuthReturn,internalAuthPath,AUTH_RETURN_BOOTSTRAP} from '../src/services/authReturn.mjs';
import vm from 'node:vm';
const account={id:'owner',email:'owner@example.test',user_metadata:{full_name:'Google Name',picture:'google.jpg'}};
const profile={id:'owner',email:account.email,name:'Mi alias',avatar_url:'musiclub.jpg',bio:'Mi bio',favorite_genres:['Rock']};
function fixture(responses){const calls=[];return {calls,from(table){assert.equal(table,'profiles');return {select(){return this;},eq(key,id){calls.push({read:key,id});return this;},async maybeSingle(){return responses.shift();},async upsert(data,options){calls.push({write:data,options});return {error:null};}};}};}
test('returning accounts keep every customized field and are read by immutable ID',async()=>{
 const db=fixture([{data:profile,error:null}]);assert.deepEqual(await readAuthProfile(db,account),profile);
 assert.deepEqual(db.calls,[{read:'id',id:'owner'}]);assert.equal(profileForSession(profile,account).name,'Mi alias');
});
test('a failed or forbidden profile read never writes Google metadata',async()=>{
 for(const message of ['offline','timeout','permission denied']){const db=fixture([{data:null,error:new Error(message)}]);await assert.rejects(readAuthProfile(db,account),new RegExp(message));assert.equal(db.calls.some(x=>x.write),false);}
});
test('new accounts use insert-only conflict handling and reread the winning customized profile',async()=>{
 const db=fixture([{data:null,error:null},{data:profile,error:null}]);assert.deepEqual(await readAuthProfile(db,account),profile);
 const write=db.calls.find(x=>x.write);assert.equal(write.options.ignoreDuplicates,true);assert.equal(write.options.onConflict,'id');assert.equal(write.write.id,account.id);
});
test('a second failed read does not fabricate a registered identity',async()=>{
 const db=fixture([{data:null,error:null},{data:null,error:new Error('offline')}]);await assert.rejects(readAuthProfile(db,account),/offline/);
 assert.throws(()=>profileForSession({...profile,id:'other'},account),/corresponde/);
});
const storage=()=>{const items=new Map();return {getItem:key=>items.get(key)||null,setItem:(key,value)=>items.set(key,value),removeItem:key=>items.delete(key)};};
test('cached profiles are accepted only after the matching authenticated account is known',()=>{
 const s=storage();s.setItem('maquina_musical_user',JSON.stringify({...profile,isRegistered:true}));assert.equal(cachedAuthProfile(s,account).name,'Mi alias');
 assert.equal(cachedAuthProfile(s,{...account,id:'other'}),null);assert.equal(cachedAuthProfile(s,{...account,email:'other@example.test'}),null);
});
for(const path of ['/catalogo?tab=artistas#busqueda','/albumes/artista-release?edition=standard#reviews','/artista/tinashe','/2026#mi-2026','/pool?join=ABC','/grammys#categoria-1'])test('OAuth returns once to '+path,()=>{
 const s=storage(),url=new URL(path,'https://www.musiclub.org');rememberAuthReturn(s,url,1000);assert.equal(consumeAuthReturn(s,url.origin,2000),path);assert.equal(consumeAuthReturn(s,url.origin,2000),null);
});
test('expired, external and malformed login destinations never redirect',()=>{
 const origin='https://www.musiclub.org';
 for(const bad of ['//evil.test','/\\evil.test','https://evil.test','/\n/evil.test','javascript:alert(1)'])assert.equal(internalAuthPath(bad,origin),null);
 const s=storage();rememberAuthReturn(s,new URL('/catalogo',origin),1000);assert.equal(consumeAuthReturn(s,origin,1000+16*60000),null);
 s.setItem('musiclub_login_return','broken');assert.equal(consumeAuthReturn(s,origin),null);
});

test('the pre-paint return screen never exposes Home during a valid callback or consumes its destination',()=>{
 const origin='https://www.musiclub.org',s=storage(),attributes=new Map();
 rememberAuthReturn(s,new URL('/catalogo?view=artistas#mi-lista',origin));
 const context={URL,document:{documentElement:{setAttribute:(key,value)=>attributes.set(key,value)}},sessionStorage:s,location:new URL('/',origin)};
 vm.runInNewContext(AUTH_RETURN_BOOTSTRAP,context);
 assert.equal(attributes.get('data-musiclub-auth-return'),'pending');
 assert.equal(consumeAuthReturn(s,origin),'/catalogo?view=artistas#mi-lista');
 for(const path of ['/artista/tinashe','/?view=home#section']){
  attributes.clear();rememberAuthReturn(s,new URL(path,origin));context.location=new URL(path.startsWith('/artista')?path:'/',origin);
  vm.runInNewContext(AUTH_RETURN_BOOTSTRAP,context);assert.equal(attributes.size,0);
 }
 attributes.clear();s.setItem('musiclub_login_return',JSON.stringify({path:'//evil.test',at:Date.now()}));context.location=new URL('/',origin);
 vm.runInNewContext(AUTH_RETURN_BOOTSTRAP,context);assert.equal(attributes.size,0);
});
