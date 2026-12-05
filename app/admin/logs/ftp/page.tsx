import { auth } from "../../../../auth";
import { redirect } from "next/navigation";
import { Client } from "basic-ftp";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;
export default async function FtpLogs(){
 const session = await auth();
 if(!session?.user) redirect("/");
 if(!session.user.id || !(process.env.ADMIN_DISCORD_IDS || "").split(",").map(x=>x.trim()).filter(Boolean).includes(session.user.id)) redirect("/perfil");
 const host=process.env.NITRADO_FTP_HOST?.trim(), user=process.env.NITRADO_FTP_USER, password=process.env.NITRADO_FTP_PASS;
 let status=""; let diagnostics:string[]=[]; let files:{name:string,size:number}[]=[];
 if(!host || !user || !password) status="Credenciais FTP incompletas.";
 else {
 const client=new Client(12000);
 let stage="conexão e autenticação";
 try {
 await client.access({host,port:21,user,password,secure:false});
 for(const dir of ["/dayzxb_missions/dayzOffline.chernarusplus","/dayzxb/config","/dayzxb_missions","/"]){
 stage="listagem de "+dir;
 try {
 const list=await client.list(dir);
 diagnostics.push(dir+" — "+list.length+" entradas");
 for(const entry of list) diagnostics.push(dir+"/"+entry.name+(entry.isDirectory?" (pasta)":""));
 files.push(...list.filter(f=>f.isFile && /\.adm$/i.test(f.name)).map(f=>({name:dir+"/"+f.name,size:f.size})));
 } catch { diagnostics.push(dir+" — falha na listagem"); if(client.closed) break; }
 }
 files.sort((a,b)=>b.name.localeCompare(a.name));
 status="FTP conectado. "+files.length+" arquivos ADM encontrados.";
 } catch(e) {
 const code=e && typeof e==="object" && "code" in e ? String(e.code):"";
 status="Falha na etapa: "+stage+ (/^[A-Z0-9_]{1,30}$/.test(code)?" ("+code+")":"");
 } finally {client.close();}
 }
 return <main className="shell"><header><strong>BRASIL + CONTROLE</strong><a href="/admin/logs" style={{color:"inherit"}}>Diagnóstico API</a></header><section style={{padding:"32px 0"}}><h1>Logs FTP</h1><p>{status}</p><p>Diretórios consultados:</p><ul>{diagnostics.map((d,i)=><li key={i}>{d}</li>)}</ul><ul>{files.map(f=><li key={f.name}>{f.name} — {Math.ceil(f.size/1024)} KB</li>)}</ul><a href="/admin/logs/ftp" style={{color:"inherit"}}>Atualizar</a></section></main>;
}
