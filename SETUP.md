# BRASIL + CONTROLE V2

Primeira versão: login Discord OAuth2 e perfil protegido por sessão JWT. Não inclui banco de dados, verificação de membro do servidor ou painel administrativo ainda.

## Configuração
1. Instale Node.js 22 e execute npm install.
2. Copie .env.example para .env.local.
3. Crie uma aplicação em https://discord.com/developers/applications e configure OAuth2.
4. Copie Client ID e Client Secret para AUTH_DISCORD_ID e AUTH_DISCORD_SECRET.
5. Gere AUTH_SECRET com openssl rand -base64 32.
6. Cadastre o redirect URI http://localhost:3000/api/auth/callback/discord.
7. Execute npm run dev.

## Vercel
Importe o repositório, configure as três variáveis de ambiente e cadastre no Discord o redirect URI https://SEU-DOMINIO/api/auth/callback/discord. Não publique segredos no GitHub.

## Testes pendentes
npm run typecheck, npm run build, login válido, cancelamento OAuth, acesso anônimo a /perfil, logout. Fixar dependências via lockfile após instalação e revisar avisos de segurança antes de publicar.
