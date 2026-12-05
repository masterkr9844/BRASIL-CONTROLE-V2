import { auth, signIn } from "../auth";
import Link from "next/link";
async function playerCount():Promise<number|null>{
 try{
 const base=new URL(process.env.SUPABASE_URL||"");
 const key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!key||base.protocol!=="https:"||!base.hostname.endsWith(".supabase.co"))return null;
 const res=await fetch(new URL("/rest/v1/players?select=id",base),{method:"HEAD",headers:{apikey:key,...(key.startsWith("sb_secret_")?{}:{Authorization:"Bearer "+key}),Prefer:"count=exact",Range:"0-0"},cache:"no-store",redirect:"error",signal:AbortSignal.timeout(5000)});
 const count=res.headers.get("content-range")?.split("/").pop();
 return res.ok&&count&&/^\d+$/.test(count)?Number(count):null;
 }catch{return null;}
}
const modules = [
 ["Ranking PVP","Eliminações, mortes e K/D"],
 ["Tempo online","Atividade dos sobreviventes"],
 ["Killfeed","Últimas eliminações"],
 ["Recordes","Marcas da comunidade"],
 ["Facções","Grupos e classificação"],
 ["Loja","Itens e equipamentos"],
 ["Diamantes","Economia do servidor"],
 ["VIP","Benefícios e fila prioritária"],
 ["Eventos","Programação da comunidade"],
 ["Regras","Regulamento do servidor"]
];
export default async function Home() {
 const session = await auth();
 const count = await playerCount();
 return <main className="portal">
 <nav className="portal-nav"><Link className="brand" href="/">BRASIL <b>+</b> CONTROLE<small>DAYZ • XBOX</small></Link><div className="navlinks"><a href="#inicio">Início</a><a href="#servidores">Servidores</a><a href="#comunidade">Comunidade</a><a href="#modulos">Funcionalidades</a></div>{session?.user ? <Link className="portal-btn" href="/perfil">Meu perfil</Link> : <form action={async()=>{"use server";await signIn("discord",{redirectTo:"/perfil"});}}><button className="discord" type="submit">Entrar com Discord</button></form>}</nav>
 <section id="inicio" className="portal-hero"><div className="portal-wrap"><p className="eyebrow">DAYZ XBOX / CHERNARUS / BRASIL</p><h1>BEM-VINDO<br/><em>BRASIL + CONTROLE</em></h1><p>Uma comunidade brasileira de DayZ. Sobrevivência, PvP e eventos em Chernarus, exclusivamente no controle.</p><div className="portal-actions"><a className="portal-btn primary" href="https://discord.gg/masterkr" target="_blank" rel="noreferrer">Junte-se ao Discord</a><a className="portal-btn" href="#servidores">Conheça o servidor</a></div></div></section>
 <div className="portal-wrap"><section id="comunidade" className="portal-section"><p className="eyebrow">COMUNIDADE EM NÚMEROS</p><h2>Números que impressionam</h2><div className="stat-grid">{["Jogadores registrados","Online agora","Horas de jogo","Eliminações"].map(x=><article className="portal-card" key={x}><strong>{x==="Jogadores registrados"&&count!==null?count.toLocaleString("pt-BR"):"—"}</strong><p>{x}</p><small>{x==="Jogadores registrados"&&count!==null?"Jogadores identificados nos logs":"Aguardando sincronização"}</small></article>)}</div></section>
 <section id="servidores" className="portal-section"><p className="eyebrow">NOSSOS SERVIDORES</p><h2>Nossos servidores</h2><article className="server-card"><div><p className="eyebrow">XBOX • CONTROLE</p><h3>BRASIL + CONTROLE</h3><p>Chernarus · Sobrevivência PvP</p></div><span className="pending">Status aguardando integração</span></article></section>
 <section id="modulos" className="portal-section"><p className="eyebrow">EXPLORE A PLATAFORMA</p><h2>Explore a plataforma</h2><div className="module-grid">{modules.map(([name,desc],i)=><article key={name} className="portal-card module"><small>{String(i+1).padStart(2,"0")} / MÓDULO</small><h3>{name}</h3><p>{desc}</p><span className="pending">Em desenvolvimento</span></article>)}</div></section>
 <section className="portal-section activity-grid"><article className="portal-card"><p className="eyebrow">DESTAQUES</p><h2>Top jogadores</h2><p>O ranking será exibido após a importação dos logs.</p></article><article className="portal-card"><p className="eyebrow">ATIVIDADE RECENTE</p><h2>Killfeed</h2><p>Aguardando registros do servidor.</p></article></section>
 <section className="portal-cta"><h2>Pronto para sobreviver?</h2><a className="portal-btn primary" href="https://discord.gg/masterkr" target="_blank" rel="noreferrer">Entrar na comunidade</a></section></div>
 <footer className="portal-footer"><strong>BRASIL + CONTROLE</strong><span>DayZ Xbox · Comunidade brasileira</span><Link href="/perfil">Meu perfil</Link></footer></main>;
}
