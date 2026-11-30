# Secret Message — GitHub + Vercel

Formulário mobile de mensagens privadas, login explícito Google, consentimento para registrar o nome de perfil e gravação no Google Sheets. Não promete anonimato diante de quem pode acessar a planilha.

## Publicar

1. Importe este repositório privado no Vercel, com preset Express (detecção automática) e Node.js 22. Não é necessário comando de build personalizado.
2. Em Settings > Environment Variables, configure:

| Variável | Valor |
| --- | --- |
| GOOGLE_CLIENT_ID | ID do cliente OAuth web |
| GOOGLE_SERVICE_ACCOUNT_JSON | Conteúdo JSON da conta de serviço, apenas no ambiente seguro do Vercel |
| SPREADSHEET_ID | ID da planilha privada indicada pelo responsável |
| SHEET_NAME | Página1 |
| RECIPIENT_HANDLE | @ do destinatário |
| PUBLIC_ORIGIN | URL HTTPS de produção sem barra final |
| PRIVACY_CONTACT | Contato do responsável para pedidos de acesso/exclusão |
| RETENTION_DAYS | Prazo real de retenção em dias; o responsável deve cumprir esse prazo (exclusão não automatizada) |

3. No Google Cloud, habilite a Sheets API e crie uma conta de serviço. Compartilhe a planilha privada com o e-mail da conta como editora. Cabeçalhos A1:C1: Data e hora (UTC) | Nome do remetente | Mensagem. Prefira credenciais federadas quando disponíveis; se usar chave JSON, proteja e rotacione. Nunca envie chaves por chat ou GitHub.
4. No cliente OAuth, adicione a origem HTTPS definitiva do Vercel às origens JavaScript autorizadas (sem caminho). Configure público externo e usuários de teste, conforme necessário.
5. Faça redeploy após inserir variáveis e teste com uma conta que autorize o registro. Confira a planilha e apague a mensagem de teste.

## Local

Node 22, npm install, copie .env.example para .env e preencha os valores. Use GOOGLE_APPLICATION_CREDENTIALS com caminho para arquivo local protegido. Execute npm start e abra http://localhost:3000. A página aberta diretamente como arquivo HTML é apenas demonstração.

## Segurança e privacidade

- O servidor verifica token de identidade e consentimento, e grava somente nome do perfil, mensagem e data. O nome de perfil não comprova identidade civil.
- Dados não são públicos; o administrador com acesso à planilha pode identificar o nome. O formulário deixa isso explícito.
- A API grava com RAW, não interpreta mensagens como fórmulas. O limitador atual é por instância; para uso público, configure limitação compartilhada e/ou Vercel Firewall.
- Configure e cumpra os procedimentos de exclusão e retenção antes de liberar o envio. Não há exclusão automática, painel administrativo ou múltiplos destinatários nesta versão.
- Integração real depende das credenciais; não foi testada com Google/Vercel.

Documentação: https://vercel.com/docs/frameworks/backend/express
