import {auth} from "../../../auth";
import {redirect} from "next/navigation";
import {Client} from "basic-ftp";
import {Writable} from "node:stream";
import {createHash} from "node:crypto";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export const maxDuration=60;
async function guard(){
 const s=await auth();
 if(!s?.user) redirect("/");
 if(!s.user.id||!(process.env.ADMIN_DISCORD_IDS||"").split(",").map(x=>x.trim()).filter(Boolean).includes(s.user.id)) redirect("/perfil");
}
async function run(form:FormData){
 "use server";
 await guard();
 let result="Falha na importação";
 const client=new Client(10000);
 try{
 const base=new URL(process.env.SUPABASE_URL||"");
 const key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(base.protocol!=="https:"||!base.hostname.endsWith(".supabase.co")||!key) throw Error("config");
 async function save(table:string,rows:object[],conflict:string,ignore=false){
 if(!rows.length)return;
 const url=new URL("/rest/v1/"+table,base);url.searchParams.set("on_conflict",conflict);
 const res=await fetch(url,{method:"POST",headers:{apikey:key!,...(key!.startsWith("sb_secret_")?{}:{Authorization:"Bearer "+key}),"Content-Type":"application/json",Prefer:"resolution="+(ignore?"ignore":"merge")+"-duplicates,return=minimal"},body:JSON.stringify(rows),redirect:"error",signal:AbortSignal.timeout(10000)});
 if(!res.ok)throw Error(table+" HTTP "+res.status);
 }
 const host=process.env.NITRADO_FTP_HOST,user=process.env.NITRADO_FTP_USER,password=process.env.NITRADO_FTP_PASS;
 if(!host||!user||!password)throw Error("config");
 await client.access({host,port:21,user,password,secure:false});
 const dir="/dayzxb/config";
 const selected=String(form.get("arquivo")||"");
 const available=(await client.list(dir)).filter(f=>f.isFile&&/^[a-zA-Z0-9_.-]+\.adm$/i.test(f.name)&&f.size<=2*1024*1024).sort((a,b)=>b.name.localeCompare(a.name)).filter(f=>!selected||f.name===selected);
 const batch=form.get("modo")==="lote";
 let candidates=available;
 if(batch){const u=new URL("/rest/v1/log_files?select=name,processed_bytes&limit=1000",base);const res=await fetch(u,{headers:{apikey:key,...(key.startsWith("sb_secret_")?{}:{Authorization:"Bearer "+key})},cache:"no-store",redirect:"error",signal:AbortSignal.timeout(8000)});if(!res.ok)throw Error("log_files HTTP "+res.status);const done=new Map<string,number>((await res.json()).map((x:{name:string,processed_bytes:number})=>[x.name,Number(x.processed_bytes)]));candidates=available.filter(f=>done.get(f.name)!==f.size).reverse();}
 let completed=0, records=0;const started=Date.now();
 for(const file of candidates.slice(0,batch?3:1)){
 if(completed && Date.now()-started>25000)break;
 const chunks:Buffer[]=[];let total=0;
 await client.downloadTo(new Writable({write(chunk,enc,cb){total+=chunk.length;if(total>2*1024*1024)return cb(Error("limit"));chunks.push(Buffer.from(chunk));cb();}}),dir+"/"+file.name);
 const raw=Buffer.concat(chunks).toString("utf8");
 const lines=raw.split(/\r?\n/);if(!raw.endsWith("\n"))lines.pop();
 const players=new Map<string,{id:string,gamertag:string,first_seen:string,last_seen:string}>();
 const events:object[]=[];
 const now=new Date().toISOString();
 for(const [i,line] of lines.entries()){
 const m=line.match(/Player "([^"]+)"(?: \(DEAD\))? \(id=([a-zA-Z0-9_=-]+)/);
 if(!m)continue;
 const id=m[2];players.set(id,{id,gamertag:m[1],first_seen:now,last_seen:now});
 const type=/has been disconnected/i.test(line)?"disconnect":/is connected/i.test(line)?"connect":/committed suicide/i.test(line)?"suicide":/\bdied\./i.test(line)?"death":/\bhit by\b/i.test(line)?"hit":"other";
 events.push({id:createHash("sha256").update(file.name+":"+i).digest("hex"),file_name:file.name,line_number:i+1,event_type:type,player_id:id,raw_line:line});
 }
 await save("players",[...players.values()],"id",true);
 await save("log_files",[{name:file.name,processed_bytes:0}],"name",true);
 for(let i=0;i<events.length;i+=200)await save("game_events",events.slice(i,i+200),"file_name,line_number",true);
 await save("log_files",[{name:file.name,processed_bytes:total,updated_at:now}],"name");
 completed++;records+=events.length;
 }
 result="Importação concluída: "+completed+" arquivos processados, "+records+" registros analisados. "+(batch?Math.max(0,candidates.length-completed)+" arquivos pendentes neste levantamento.":"");
 }catch(e){const m=e instanceof Error?e.message:"";if(/^[a-z_]+ HTTP [0-9]+$/.test(m))result+=": "+m;}finally{client.close();}
 redirect("/admin/importar?resultado="+encodeURIComponent(result));
}
export default async function Importar({searchParams}:{searchParams:Promise<{resultado?:string}>}){
 await guard();const p=await searchParams;
 const client=new Client(10000);let files:string[]=[];let error="";
 try{const host=process.env.NITRADO_FTP_HOST,user=process.env.NITRADO_FTP_USER,password=process.env.NITRADO_FTP_PASS;if(!host||!user||!password)throw Error("config");await client.access({host,port:21,user,password,secure:false});files=(await client.list("/dayzxb/config")).filter(f=>f.isFile&&/^[a-zA-Z0-9_.-]+\.adm$/i.test(f.name)&&f.size<=2*1024*1024).map(f=>f.name).sort().reverse();}catch{error="Não foi possível listar arquivos.";}finally{client.close();}
 return <main className="shell"><h1>Importar logs</h1><p>Importação individual de arquivos ADM de até 2 MB.</p><p>{p.resultado}</p><p>{files.length} arquivos disponíveis. {error}</p><form action={run}><label htmlFor="arquivo">Arquivo ADM</label><select id="arquivo" name="arquivo" style={{display:"block",maxWidth:"100%",padding:12,margin:"12px 0",background:"#18181b",color:"white"}}>{files.map(name=><option key={name} value={name}>{name}</option>)}</select><button type="submit" disabled={!files.length}>Importar arquivo ADM</button></form><form action={run}><input type="hidden" name="modo" value="lote"/><button type="submit" disabled={!files.length}>Importar próximo lote (até 3 arquivos)</button></form><a href="/admin/banco" style={{color:"inherit"}}>Banco de dados</a></main>;
}
