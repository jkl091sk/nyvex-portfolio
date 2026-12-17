type Env = { TELEGRAM_BOT_TOKEN?: string; TELEGRAM_CHAT_ID?: string; TURNSTILE_SECRET_KEY?: string };
type Context = { request: Request; env: Env };
export async function onRequestPost({request,env}:Context):Promise<Response>{
 const json=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}});
 if(!env.TELEGRAM_BOT_TOKEN||!env.TELEGRAM_CHAT_ID)return json({error:'Telegram delivery is not configured'},503);
 const origin=request.headers.get('origin');if(origin&&new URL(origin).host!==new URL(request.url).host)return json({error:'Origin not allowed'},403);
 if(!request.headers.get('content-type')?.includes('application/json'))return json({error:'JSON required'},415);
 const length=Number(request.headers.get('content-length')||0);if(length>15000)return json({error:'Payload too large'},413);
 let data:Record<string,unknown>;try{data=await request.json() as Record<string,unknown>}catch{return json({error:'Invalid JSON'},400)}
 const clean=(k:string,max:number)=>typeof data[k]==='string'?(data[k] as string).trim().slice(0,max):'';
 const name=clean('name',100),email=clean('email',180),subject=clean('subject',180),message=clean('message',5000),website=clean('website',100);
 if(website)return json({ok:true});
 if(!name||!email||!subject||!message||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return json({error:'Invalid fields'},400);
 if(env.TURNSTILE_SECRET_KEY){const token=clean('turnstile',2048);if(!token)return json({error:'Challenge required'},403);const c=new FormData();c.set('secret',env.TURNSTILE_SECRET_KEY);c.set('response',token);const verify=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:c});const result=await verify.json() as {success:boolean};if(!result.success)return json({error:'Challenge failed'},403)}
 const esc=(v:string)=>v.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]||c));
 const text='<b>New NYVEX website message</b>\n\n<b>Name:</b> '+esc(name)+'\n<b>Email:</b> '+esc(email)+'\n<b>Subject:</b> '+esc(subject)+'\n\n'+esc(message);
 const response=await fetch('https://api.telegram.org/bot'+env.TELEGRAM_BOT_TOKEN+'/sendMessage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:env.TELEGRAM_CHAT_ID,text,parse_mode:'HTML',disable_web_page_preview:true})});
 const result=await response.json() as {ok?:boolean};
 return response.ok&&result.ok?json({ok:true}):json({error:'Telegram delivery failed'},502);
}
