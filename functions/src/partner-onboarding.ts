import { whatsappToken } from './whatsapp';
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { defineString, defineSecret } from 'firebase-functions/params';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { randomBytes } from 'node:crypto';

const sender = defineString('WELCOME_EMAIL', { default: '' });
const group = defineString('PARTNER_GROUP_URL', { default: 'https://chat.whatsapp.com/Gu5Pa1Sbd6wH3O8gRw0Czu' });
const mailKey = defineSecret('WELCOME_EMAIL_API_KEY');
const opts = { region: 'southamerica-east1', enforceAppCheck: true, maxInstances: 5 } as const;
const clean = (v: unknown, max: number) => typeof v === 'string' ? v.trim().slice(0, max) : '';
const db = () => getFirestore();
async function master(uid?: string) {
  if (!uid) throw new HttpsError('unauthenticated', 'Entre na sua conta.');
  const p = (await db().collection('partners').doc(uid).get()).data();
  if (p?.role !== 'master' || p.status !== 'active') throw new HttpsError('permission-denied', 'Acesso master necessário.');
}
function groupUrl() { const url = group.value() || 'https://chat.whatsapp.com/Gu5Pa1Sbd6wH3O8gRw0Czu'; return /^https:\/\/chat\.whatsapp\.com\/[\w-]+$/.test(url) ? url : ''; }
const escapeHtml=(v:unknown)=>String(v??'').replace(/[&<>"']/g,c=>(({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'} as Record<string,string>)[c]||c));
async function welcome(uid: string) {
  const ref = db().collection('partners').doc(uid);
  const p = (await ref.get()).data();
  if (!p) throw new HttpsError('not-found', 'Parceiro não encontrado.');
  await ref.update({'notifications.welcomeEmailAttemptAt':FieldValue.serverTimestamp(), 'notifications.welcomeEmailAttempts':FieldValue.increment(1)});
  try {
    if (!sender.value() || !mailKey.value()) throw new Error('Email não configurado');
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST', headers: {'api-key': mailKey.value(), 'content-type': 'application/json'},
      body: JSON.stringify({sender:{name:'6ª Marcha',email:sender.value()},to:[{email:p.email}],subject:'Bem-vindo à 6ª Marcha!',htmlContent:`<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#222"><div style="background:#151515;color:white;padding:24px;border-bottom:5px solid #ff3b0a;font-size:26px;font-weight:bold"><img src="https://a6marcha.com.br/images/logo-sexta-marcha.png" alt="6ª MARCHA" width="200" style="max-width:100%;height:auto"><br><span style="font-size:12px">PROGRAMA DE PARCEIROS</span></div><div style="padding:24px"><h1>Bem-vindo à Sexta Marcha!</h1><p>Olá, ${escapeHtml(p.name)}.</p><p>Seu cadastro foi recebido! Vamos ajudar seu estabelecimento a ampliar o portfólio de serviços.</p><h2 style="font-size:18px">Próximos passos</h2><p>1. Nossa equipe entrará em contato em até 24 horas.<br>2. Novidades e preparação da rede de parceiros.<br>3. Recebimento dos links de indicação pelo WhatsApp após a integração.</p><p><strong>Status:</strong> aguardando ativação comercial.</p>${groupUrl()?`<p><a href="${groupUrl()}">Entrar no grupo de parceiros</a></p>`:''}<p>Equipe Sexta Marcha</p><a href="https://a6marcha.com.br">a6marcha.com.br</a></div></div>`,textContent:`Olá, ${p.name}! Seu cadastro foi recebido. Nossa equipe entrará em contato em até 24 horas para explicar o funcionamento. ${groupUrl() ? 'Grupo de parceiros: '+groupUrl() : ''}\nEquipe 6ª Marcha`})
    });
    if (!response.ok) throw new Error(`Brevo HTTP ${response.status}`);
    const result = await response.json() as {messageId?: string};
    await ref.update({'notifications.welcomeEmail':'sent','notifications.welcomeEmailMessageId':result.messageId || null,'notifications.welcomeEmailSentAt':FieldValue.serverTimestamp(),'notifications.welcomeEmailError':FieldValue.delete()});
    return 'sent' as const;
  } catch (error) {
    const reason = error instanceof Error && /^Brevo HTTP \d+$/.test(error.message) ? error.message : 'Falha de configuração, comunicação ou registro do envio';
    console.error('welcomeEmail failed', {uid, reason});
    await ref.update({'notifications.welcomeEmail':'failed','notifications.welcomeEmailError':reason});
    return 'failed' as const;
  }
}
export const registerPendingPartner = onCall({...opts,secrets:[mailKey,whatsappToken]}, async request => {
  const d = request.data || {};
  const name=clean(d.name,120), business=clean(d.business,120), city=clean(d.city,120), email=clean(d.email,180).toLowerCase(), phoneDigits=clean(d.phone,25).replace(/\D/g,''), phone=/^55\d{10,11}$/.test(phoneDigits)?phoneDigits.slice(2):phoneDigits, crdd=clean(d.crdd,60), cnpj=clean(d.cnpj,20).replace(/\D/g,'');
  if(name.length<3 || business.length<2 || city.length<3 || !/^\S+@\S+\.\S+$/.test(email) || !/^\d{10,11}$/.test(phone) || (cnpj && !/^\d{14}$/.test(cnpj)) || d.consent!==true) throw new HttpsError('invalid-argument','Confira os dados obrigatórios.');
  let uid: string;
  try { uid=(await getAuth().createUser({email,password:randomBytes(32).toString('base64url'),disabled:true})).uid; }
  catch(e: any) { if(e.code==='auth/email-already-exists') throw new HttpsError('already-exists','Email já cadastrado'); throw new HttpsError('internal','Não foi possível concluir o cadastro.'); }
  try { await db().collection('partners').doc(uid).create({uid,email,name,business,city,phone,crdd,cnpj,role:'partner',status:'pending',accessEnabled:false,relationshipStatus:'new',commissionRate:null,consent:true,whatsappConsent:d.whatsappConsent===true,consentVersion:'2026-12',source:'cadastro-parceiros',createdAt:FieldValue.serverTimestamp(),notifications:{welcomeEmail:'pending',welcomeWhatsApp:d.whatsappConsent===true?'manual_pending':'not_authorized'}}); }
  catch { await getAuth().deleteUser(uid).catch(()=>{}); throw new HttpsError('internal','Não foi possível salvar o cadastro.'); }
  const welcomeEmail = await welcome(uid).catch(() => { console.error('welcomeEmail status unavailable', {uid}); return 'unknown' as const; });
  const welcomeWhatsApp = d.whatsappConsent===true ? 'manual_pending' : 'not_authorized';
  return {ok:true,groupUrl:groupUrl(),welcomeEmail,welcomeWhatsApp};
});
export const releasePartnerPortal = onCall(opts, async request => {
  await master(request.auth?.uid);
  const uid=clean(request.data?.partnerId,128), ref=db().collection('partners').doc(uid), p=(await ref.get()).data();
  if(p?.role!=='partner'||p.status!=='active') throw new HttpsError('failed-precondition','Ative comercialmente o parceiro primeiro.');
  await getAuth().updateUser(uid,{disabled:false});
  await ref.update({accessEnabled:true,updatedAt:FieldValue.serverTimestamp()});
  return {ok:true};
});
export const updatePartnerRelationship = onCall(opts, async request => {
  await master(request.auth?.uid);
  const uid=clean(request.data?.partnerId,128), ref=db().collection('partners').doc(uid), p=(await ref.get()).data();
  if(p?.role!=='partner') throw new HttpsError('not-found','Parceiro não encontrado.');
  await ref.update({relationshipStatus:'contacted',relationshipNotes:clean(request.data?.notes,1000),lastContactAt:FieldValue.serverTimestamp(),assignedTo:request.auth!.uid});
  return {ok:true};
});
export const resendPartnerWelcome = onCall({...opts,secrets:[mailKey]}, async request => {
  await master(request.auth?.uid); const uid=clean(request.data?.partnerId,128);
  if((await db().collection('partners').doc(uid).get()).data()?.role!=='partner') throw new HttpsError('not-found','Parceiro não encontrado.');
  if(await welcome(uid)!=='sent') throw new HttpsError('unavailable','Não foi possível enviar o e-mail. Confira o status e os logs.');
  return {ok:true};
});
export const createPartnerCourseRequest = onCall(opts, async request => {
  await master(request.auth?.uid);
  const uid=clean(request.data?.partnerId,128), courseId=clean(request.data?.courseId,120);
  const p=(await db().collection('partners').doc(uid).get()).data();
  if(p?.role!=='partner'||p.status!=='active'||!courseId) throw new HttpsError('failed-precondition','Parceiro ativo e curso são necessários.');
  const ref=await db().collection('courseRequests').add({partnerId:uid,courseId,status:'awaiting_integration',createdBy:request.auth!.uid,createdAt:FieldValue.serverTimestamp()});
  return {ok:true,id:ref.id};
});
