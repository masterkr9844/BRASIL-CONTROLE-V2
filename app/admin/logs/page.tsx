import { auth } from "../../../auth";
import { redirect } from "next/navigation";
export const dynamic = "force-dynamic";
export default async function Logs() {
 const session = await auth();
 if (!session?.user) redirect("/");
 if (!session.user.id || !(process.env.ADMIN_DISCORD_IDS || "").split(",").map(x=>x.trim()).includes(session.user.id)) redirect("/perfil");
 const id = process.env.NITRADO_SERVICE_ID?.trim();
 const token = process.env.NITRADO_API_TOKEN;
 let status = "";
 let files: string[] = [];
 let diagnostics: string[] = [];
 if (!id || !/^\d+$/.test(id) || !token) status = "Configure NITRADO_SERVICE_ID e NITRADO_API_TOKEN.";
 else try {
 for (const dir of ["/", "/dayzxb", "/dayzxb/config", "/dayzxb/","/dayzxb_missions"]) {
 const url = new URL("https://api.nitrado.net/services/"+id+"/gameservers/file_server/list");
 url.searchParams.set("dir",dir);
 const res = await fetch(url,{headers:{Authorization:"Bearer "+token,Accept:"application/json"},cache:"no-store",redirect:"error",signal:AbortSignal.timeout(15000)});
 status = "Diagnóstico de diretórios";
 diagnostics.push(dir+" — HTTP "+res.status);
 if(res.ok){
 const json = await res.json();
 const entries = json?.data?.entries ?? json?.data?.files ?? json?.data?.file_server?.entries;
 if(Array.isArray(entries)) { diagnostics.push("Entradas: "+entries.length); files.push(...entries.map((x: unknown)=>typeof x==="string"?x: x && typeof x==="object" && "name" in x ? String(x.name):"Entrada sem nome").map((name: string)=>dir+" : "+name)); }
 else diagnostics.push("Formato não reconhecido. Campos data: "+Object.keys(json?.data || {}).join(", "));
 }
 }
 } catch { status = "Falha na conexão com o serviço de arquivos."; }
 return <main className="shell"><header><strong>BRASIL + CONTROLE</strong><a href="/admin/servidores" style={{color:"inherit"}}>Servidores</a></header><section style={{padding:"32px 0"}}><h1>Logs — diagnóstico</h1><p>Service ID: {id || "Não configurado"}</p><p>{status}</p><p>Listagem inicial de arquivos e pastas (somente leitura).</p><ul>{diagnostics.map((d,i)=><li key={i}>{d}</li>)}</ul><ul>{files.map((name,i)=><li key={i}>{name}</li>)}</ul><a href="/admin/logs" style={{color:"inherit"}}>Atualizar</a></section></main>;
}
