import {InputError,validateProject} from './validation.mjs';

interface Env { DB:D1Database; ASSETS:Fetcher; SUBMIT_LIMITER:RateLimit; }
export const headers:Record<string,string>={
  'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
  'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'strict-origin-when-cross-origin',
  'Permissions-Policy':'camera=(), microphone=(), geolocation=(), payment=()',
  'Strict-Transport-Security':'max-age=31536000; includeSubDomains',
  'Cross-Origin-Opener-Policy':'same-origin',
};
function secure(response:Response){const result=new Response(response.body,response);for(const [name,value]of Object.entries(headers))result.headers.set(name,value);return result;}
function json(value:unknown,status=200,extra:Record<string,string>={}){return secure(new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...extra}}));}
async function limitedBody(request:Request){
  const length=request.headers.get('Content-Length');if(length&&Number(length)>16384)throw new InputError('Your request is too large.');
  if(!request.body)throw new InputError('Your project details are missing.');
  const reader=request.body.getReader();const chunks:Uint8Array[]=[];let size=0;
  while(true){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>16384){await reader.cancel();throw new InputError('Your request is too large.');}chunks.push(value);}
  const all=new Uint8Array(size);let offset=0;for(const chunk of chunks){all.set(chunk,offset);offset+=chunk.length;}
  try{return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(all));}catch{throw new InputError('Your project details could not be read.');}
}
async function digest(value:string){const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));return [...new Uint8Array(bytes)].map(n=>n.toString(16).padStart(2,'0')).join('');}
export default {async fetch(request:Request,env:Env):Promise<Response>{
  const url=new URL(request.url);
  try{
    if(url.pathname==='/api/requests'){
      if(request.method!=='POST')return json({error:'Method not allowed.'},405,{Allow:'POST'});
      if(request.headers.get('Origin')!==url.origin)return json({error:'This request must come from Cyventura’s website.'},403);
      if(request.headers.get('Sec-Fetch-Site')==='cross-site')return json({error:'Cross-site submission is not allowed.'},403);
      if(request.headers.get('Content-Type')?.split(';')[0].trim()!=='application/json')return json({error:'Use the project request form.'},415);
      if(!env.SUBMIT_LIMITER||!env.DB)return json({error:'Requests are temporarily unavailable. Please try again later.'},503);
      const {success}=await env.SUBMIT_LIMITER.limit({key:'cyventura:'+ (request.headers.get('CF-Connecting-IP')??'local')});
      if(!success)return json({error:'A few requests arrived close together. Please wait a minute and try again.'},429,{'Retry-After':'60'});
      const project=validateProject(await limitedBody(request));
      const hash=await digest(JSON.stringify(project));
      const reference='CYV-'+project.requestId.replaceAll('-','').slice(0,12).toUpperCase();
      const existing=await env.DB.prepare('SELECT reference,payload_hash FROM project_requests WHERE id = ?').bind(project.requestId).first<{reference:string;payload_hash:string}>();
      if(existing){if(existing.payload_hash!==hash)return json({error:'This request has changed. Start a new request and try again.'},409);return json({reference:existing.reference},201);}
      const now=new Date().toISOString();
      await env.DB.prepare(`INSERT INTO project_requests (id,reference,created_at,service,project_name,description,timeline,budget,contact_name,company,email,payload_hash,status,is_test) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,'new',0) ON CONFLICT(id) DO NOTHING`).bind(project.requestId,reference,now,project.service,project.projectName,project.description,project.timeline,project.budget,project.contactName,project.company,project.email,hash).run();
      // A simultaneous retry may have won the insertion. Confirm ownership of its payload.
      const stored=await env.DB.prepare('SELECT reference,payload_hash FROM project_requests WHERE id = ?').bind(project.requestId).first<{reference:string;payload_hash:string}>();
      if(!stored)throw new Error('Persistence failed');
      if(stored.payload_hash!==hash)return json({error:'This request has changed. Start a new request and try again.'},409);
      return json({reference:stored.reference},201);
    }
    if(url.pathname==='/api/health')return ['GET','HEAD'].includes(request.method)?json({status:'ok'}):json({error:'Method not allowed.'},405);
    if(url.pathname.startsWith('/api/'))return json({error:'Not found.'},404);
    if(!['GET','HEAD'].includes(request.method))return json({error:'Method not allowed.'},405);
    let pathname:string;try{pathname=decodeURIComponent(url.pathname);}catch{return json({error:'Not found.'},404);}
    if(pathname.split('/').some(p=>p.startsWith('.'))||pathname.includes('\\')||/\.(?:json|toml|ts|tsx|sql|map|env)$/i.test(pathname))return json({error:'Not found.'},404);
    if(pathname==='/'||pathname==='/request'||pathname==='/privacy')return secure(await env.ASSETS.fetch(new Request(new URL('/',url.origin),request)));
    if(pathname==='/favicon.svg'||pathname==='/robots.txt'||pathname.startsWith('/assets/')||pathname==='/architecture.png')return secure(await env.ASSETS.fetch(request));
    return new Response('Page not found. Return to Cyventura’s home page.',{status:404,headers:{...headers,'Content-Type':'text/plain; charset=utf-8'}});
  }catch(error){if(error instanceof InputError)return json({error:error.message,field:error.field},400);console.error('cyventura_request_failed');return json({error:'We could not save your request. Your form is still here—please try again.'},503);}
}};
