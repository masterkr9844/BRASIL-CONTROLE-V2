import { auth } from "../../../auth";
import { redirect } from "next/navigation";
export const dynamic = "force-dynamic";
type Service = { id: number; status?: string; type?: string; details?: { name?: string; game?: string } };
export default async function Servers() {
 const session = await auth();
 if (!session?.user) redirect("/");
 const admins = (process.env.ADMIN_DISCORD_IDS || "").split(",").map(x => x.trim()).filter(Boolean);
 if (!session.user.id || !admins.includes(session.user.id)) redirect("/perfil");
 let services: Service[] = [];
 let error = "";
 const token = process.env.NITRADO_API_TOKEN;
 if (!token) error = "Token Nitrado não configurado.";
 else {
  try {
   const response = await fetch("https://api.nitrado.net/services", { headers: { Authorization: "Bearer " + token, Accept: "application/json" }, cache: "no-store", signal: AbortSignal.timeout(15000) });
   if (!response.ok) error = "Nitrado retornou HTTP " + response.status;
   else {
    const data = await response.json();
    if (!Array.isArray(data?.data?.services)) error = "Resposta inesperada da Nitrado.";
    else services = data.data.services;
   }
  } catch { error = "Não foi possível conectar à Nitrado."; }
 }
 return <main className="shell"><header><strong>BRASIL + CONTROLE</strong><a href="/perfil" style={{color:"inherit"}}>Voltar ao perfil</a></header><section style={{padding:"40px 0",flex:1}}><p className="eyebrow">ADMINISTRAÇÃO</p><h1>Servidores</h1><p>{error || "Conexão com a Nitrado estabelecida."}</p>{!error && services.length === 0 && <p>Nenhum serviço encontrado.</p>}{services.map(s => <article key={s.id} style={{border:"1px solid #353d30",padding:20,marginBottom:12,borderRadius:8}}><h2>{s.details?.name || s.details?.game || s.type || "Serviço Nitrado"}</h2><p>Service ID: {s.id}</p><p>Status: {s.status || "Não informado"}</p></article>)}<a href="/admin/servidores" style={{color:"inherit"}}>Atualizar lista</a></section></main>;
}
