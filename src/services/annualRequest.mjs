const unavailable='No pudimos cargar Musiclub 2026. Inténtalo de nuevo en un momento.';
const messages={401:'Tu sesión venció. Vuelve a iniciar sesión para abrir tu edición.',403:'Esta edición todavía no está disponible para tu cuenta.',429:'Espera un momento antes de volver a cargar tu edición.'};
const transient=new Set([500,502,503,504,520,522,524]);

// A proxy/Worker failure can be HTML even when the application normally sends
// JSON. Never expose its HTML, SyntaxError or a provider's internal error text.
export async function readAnnualResponse(url,{fetcher=fetch,validate=()=>true,attempts=2,timeoutMs=20000,wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))}={}){
  for(let attempt=0;attempt<attempts;attempt++){
    let response;
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeoutMs);
    try{
      response=await fetcher(url,{signal:controller.signal,headers:{Accept:'application/json'}});
      const isJSON=/\bapplication\/(?:[\w.-]+\+)?json\b/i.test(response.headers.get('content-type')||'');
      const result=isJSON?await response.json().catch(()=>null):null;
      if(response.ok&&result&&typeof result==='object'&&!Array.isArray(result)&&validate(result))return result;
      if(!transient.has(response.status)||attempt===attempts-1)throw new Error(messages[response.status]||unavailable);
    }catch(error){
      if((response&&!transient.has(response.status))||attempt===attempts-1)throw new Error(messages[response?.status]||unavailable);
    }finally{clearTimeout(timer);}
    await wait(450);
  }
  throw new Error(unavailable);
}
