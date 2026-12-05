import { auth } from "../../../auth";
import { redirect } from "next/navigation";
export const dynamic="force-dynamic";
export default async function Banco(){
 const session=await auth();
 if(!session?.user) redirect("/");
 if(!session.user.id || !(process.env.ADMIN_DISCORD_IDS||"").split(",").map(x=>x.trim()).includes(session.user.id)) redirect("/perfil");
 const url=process.env.SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 const results:string[]=[];
 if(!url||!key) results.push("Variáveis Supabase ausentes.");
 else try {
 const base=new URL(url);
 if(base.protocol!=="https:" || !base.hostname.endsWith(".supabase.co")) throw new Error("URL inválida");
 for(const table of ["players","log_files","game_events","player_sessions","kills","deaths","server_status","sync_history"]){
 const response=await fetch(new URL("/rest/v1/"+table+"?select=*&limit=0",base),{headers:{apikey:key,...(key.startsWith("sb_secret_")?{}:{Authorization:"Bearer "+key})},cache:"no-store",redirect:"error",signal:AbortSignal.timeout(8000)});
 results.push(table+" — HTTP "+response.status);
 }
 }catch{results.push("Falha na conexão ou URL inválida.");}
 return <main className="shell"><h1>Banco de dados</h1><ul>{results.map((x,i)=><li key={i}>{x}</li>)}</ul><a href="/perfil" style={{color:"inherit"}}>Voltar</a></main>;
}
