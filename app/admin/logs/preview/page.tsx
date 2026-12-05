import { auth } from "../../../../auth";
import { redirect } from "next/navigation";
import { Client } from "basic-ftp";
import { Writable } from "node:stream";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export const maxDuration=60;
export default async function Preview(){
 const session=await auth();
 if(!session?.user) redirect("/");
 if(!session.user.id || !(process.env.ADMIN_DISCORD_IDS||"").split(",").map(x=>x.trim()).filter(Boolean).includes(session.user.id)) redirect("/perfil");
 const host=process.env.NITRADO_FTP_HOST?.trim(),user=process.env.NITRADO_FTP_USER,password=process.env.NITRADO_FTP_PASS;
 let status="",name="",preview="";
 if(!host||!user||!password) status="Credenciais incompletas.";
 else {
 const client=new Client(12000);
 try {
 await client.access({host,port:21,user,password,secure:false});
 const dir="/dayzxb/config";
 const files=(await client.list(dir)).filter(f=>f.isFile && /^[a-zA-Z0-9_.-]+\.adm$/i.test(f.name)).sort((a,b)=>b.name.localeCompare(a.name));
 const file=files[0];
 if(!file) status="Nenhum ADM encontrado.";
 else {
 name=file.name;
 const chunks:Buffer[]=[]; let total=0;
 const sink=new Writable({write(chunk,encoding,callback){const b=Buffer.from(chunk);total+=b.length;if(total>2*1024*1024){callback(new Error("Limite de leitura"));return;}chunks.push(b);callback();}});
 if(file.size>2*1024*1024) status="Arquivo acima do limite de 2 MB para este teste.";
 else {await client.downloadTo(sink,dir+"/"+name);const raw=Buffer.concat(chunks).toString("utf8");preview=raw.split(/\r?\n/).slice(-80).join("\n");status="Leitura concluída: "+total+" bytes.";}
 }
 }catch{status="Falha na leitura FTP ou limite de tamanho atingido.";}finally{client.close();}
 }
 return <main className="shell"><header><strong>BRASIL + CONTROLE</strong><a href="/admin/logs/ftp" style={{color:"inherit"}}>Voltar</a></header><section><h1>Leitura ADM</h1><p>{status}</p><p>{name}</p><pre style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere",fontSize:12}}>{preview}</pre></section></main>;
}
