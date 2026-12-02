import { auth, signIn } from "../auth";
import { redirect } from "next/navigation";
export default async function Home() {
  const session = await auth();
  if (session?.user) redirect("/perfil");
  return <main className="shell"><header><strong>BRASIL <span>+</span> CONTROLE</strong><small>DAYZ / XBOX</small></header><section className="hero"><p className="eyebrow">CHERNARUS • SOBREVIVÊNCIA</p><h1>O seu próximo<br/> desafio começa aqui.</h1><p>Entre com sua conta Discord para acessar a comunidade Brasil + Controle.</p><form action={async () => { "use server"; await signIn("discord", { redirectTo: "/perfil" }); }}><button className="discord" type="submit">Entrar com Discord</button></form><small>Autenticação segura. Nenhuma senha do Discord é armazenada.</small></section><footer>BRASIL + CONTROLE — DAYZ XBOX</footer></main>;
}
