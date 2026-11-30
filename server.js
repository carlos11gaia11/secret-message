import 'dotenv/config';
import express from 'express';
import {rateLimit} from 'express-rate-limit';
import {GoogleAuth, OAuth2Client} from 'google-auth-library';
import {fileURLToPath} from 'node:url';
const app=express();
const {GOOGLE_CLIENT_ID='212133681037-3prks2nvh6pdc8hn5lnp658nqterbd4d.apps.googleusercontent.com',SPREADSHEET_ID='1u7xWBuH8MoQPUvOw54iVw6OHRLewc7Ij1TW60fIYVnU',SHEET_NAME='Página1',RECIPIENT_HANDLE='@myllena_mantovani',GOOGLE_SERVICE_ACCOUNT_JSON,PRIVACY_CONTACT,RETENTION_DAYS,PORT=3000}=process.env;
const PUBLIC_ORIGIN=process.env.PUBLIC_ORIGIN||(process.env.VERCEL?'https://secret-message-inky-iota.vercel.app':'http://localhost:3000');
const verifier=new OAuth2Client(GOOGLE_CLIENT_ID);
const scopes=['https://www.googleapis.com/auth/spreadsheets'];
const ready=Boolean(GOOGLE_CLIENT_ID&&SPREADSHEET_ID&&PRIVACY_CONTACT&&Number.isInteger(Number(RETENTION_DAYS))&&Number(RETENTION_DAYS)>0&&(GOOGLE_SERVICE_ACCOUNT_JSON||process.env.GOOGLE_APPLICATION_CREDENTIALS));
function sheetsAuth(){return new GoogleAuth({scopes,...(GOOGLE_SERVICE_ACCOUNT_JSON?{credentials:JSON.parse(GOOGLE_SERVICE_ACCOUNT_JSON)}:{})});}
const tab="'"+SHEET_NAME.replaceAll("'","''")+"'";
app.disable('x-powered-by');
app.use((req,res,next)=>{res.set('X-Content-Type-Options','nosniff');res.set('Referrer-Policy','no-referrer-when-downgrade');res.set('Cross-Origin-Opener-Policy','same-origin-allow-popups');res.set('Cache-Control','no-store');next();});
app.use(express.json({limit:'16kb'}));
app.get('/api/config',(_,res)=>res.json({clientId:GOOGLE_CLIENT_ID||'',configured:ready,setupStatus:ready?'ready':!GOOGLE_CLIENT_ID?'oauth_pending':(!SPREADSHEET_ID||!(GOOGLE_SERVICE_ACCOUNT_JSON||process.env.GOOGLE_APPLICATION_CREDENTIALS))?'storage_pending':'privacy_pending',recipient:RECIPIENT_HANDLE,privacyContact:PRIVACY_CONTACT||'',retentionDays:ready?Number(RETENTION_DAYS):null}));
app.post('/api/messages',rateLimit({windowMs:60000,limit:5,standardHeaders:true,legacyHeaders:false,message:{error:'Muitas tentativas. Tente novamente em um minuto.'}}),async(req,res)=>{
 if(req.get('origin')!==PUBLIC_ORIGIN||!req.is('application/json'))return res.status(403).json({error:'Origem não autorizada.'});
 if(!ready)return res.status(503).json({error:'Integração ainda não configurada.'});
 const {message,credential,consent}=req.body||{};
 if(consent!==true||typeof message!=='string'||!message.trim()||message.trim().length>1000||typeof credential!=='string')return res.status(400).json({error:'Preencha a mensagem, entre com Google e autorize o registro.'});
 let profile;
 try{profile=(await verifier.verifyIdToken({idToken:credential,audience:GOOGLE_CLIENT_ID})).getPayload();}catch{return res.status(401).json({error:'Login expirado ou inválido. Entre novamente.'});}
 if(!profile?.sub||!profile.name)return res.status(400).json({error:'A conta não disponibilizou um nome de perfil.'});
 try{
  const expected=['Data e hora (UTC)','Nome do remetente','Mensagem'];
  const client=await sheetsAuth().getClient();
  const base='https://sheets.googleapis.com/v4/spreadsheets/'+encodeURIComponent(SPREADSHEET_ID)+'/values/';
  const header=await client.request({url:base+encodeURIComponent(tab+'!A1:C1')});
  const actual=header.data.values?.[0]||[];
  if(actual.length!==expected.length||expected.some((v,i)=>actual[i]!==v))return res.status(503).json({error:'A planilha precisa dos cabeçalhos especificados no README.'});
  await client.request({url:base+encodeURIComponent(tab+'!A:C')+':append',method:'POST',params:{valueInputOption:'RAW',insertDataOption:'INSERT_ROWS'},data:{values:[[new Date().toISOString(),profile.name,message.trim()]]}});
  return res.status(201).json({ok:true});
 }catch{ return res.status(502).json({error:'Não foi possível gravar a mensagem. Tente novamente mais tarde.'}); }
});
app.get('/',(_,res)=>res.sendFile(fileURLToPath(new URL('./index.html',import.meta.url))));
app.get('/index.html',(_,res)=>res.sendFile(fileURLToPath(new URL('./index.html',import.meta.url))));
app.use((err,req,res,next)=>res.status(400).json({error:'Solicitação inválida.'}));
if(!process.env.VERCEL)app.listen(PORT,()=>console.log('Secret Message — porta '+PORT));
export default app;
