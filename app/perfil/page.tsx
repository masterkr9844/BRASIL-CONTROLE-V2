import { auth, signOut } from "../../auth";
import { redirect } from "next/navigation";
export default async function Profile() {
  const session = await auth();
  if (!session?.user) redirect("/");
  const user = session.user;
  const isAdmin = !!user.id && (process.env.ADMIN_DISCORD_IDS || '').split(',').map(x => x.trim()).includes(user.id);
  return <main className="shell"><header><strong>BRASIL <span>+</span> CONTROLE</strong><small>ÁREA DO JOGADOR</small></header><section className="hero"><p className="eyebrow">PERFIL DO SOBREVIVENTE</p>{user.image && <img className="avatar" src={user.image} alt="Avatar Discord" referrerPolicy="no-referrer"/>}<h1>{user.name || "Sobrevivente"}</h1><p>Discord ID: {user.id}</p>{isAdmin && <a href="/admin/servidores" style={{color:'inherit'}}>Gerenciar servidores Nitrado</a>}<form action={async () => { "use server"; await signOut({ redirectTo: "/" }); }}><button type="submit">Sair da conta</button></form></section><footer>BRASIL + CONTROLE — DAYZ XBOX</footer></main>;
}
