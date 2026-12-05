import { onCall, onRequest, HttpsError } from 'firebase-functions/v2/https';
import { defineSecret, defineString } from 'firebase-functions/params';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { createHmac, timingSafeEqual } from 'node:crypto';
const token = defineSecret('WHATSAPP_ACCESS_TOKEN');
const verify = defineSecret('WHATSAPP_VERIFY_TOKEN');
const appSecret = defineSecret('WHATSAPP_APP_SECRET');
const phoneId = defineString('WHATSAPP_PHONE_ID',{default:'1566724403183020'});
const template = defineString('WHATSAPP_WELCOME_TEMPLATE',{default:''});
const enabled = defineString('WHATSAPP_ENABLED',{default:'false'});
const region = 'southamerica-east1';
const db = () => getFirestore();
async function requireMaster(uid?: string) {
  if (!uid) throw new HttpsError('unauthenticated','Entre na sua conta.');
  const p=(await db().collection('partners').doc(uid).get()).data();
  if(p?.role!=='master'||p.status!=='active') throw new HttpsError('permission-denied','Acesso master necessário.');
}
export async function sendPartnerWhatsApp(uid:string, test=false) {
  const ref=db().collection('partners').doc(uid);
  const key=test?'whatsappTest':'welcomeWhatsApp';
  if(enabled.value()!=='true'||(!test&&!template.value())) return 'not_configured';
  const attempt=await db().runTransaction(async tx=>{
    const p=(await tx.get(ref)).data();
    if(p?.role!=='partner'||p.whatsappConsent!==true) return null;
    if(!/^\d{10,11}$/.test(p.phone||'')) return null;
    if(['sending','accepted','sent','delivered','read','unknown'].includes(p.notifications?.[key])) return null;
    tx.update(ref,{[`notifications.${key}`]:'sending',[`notifications.${key}AttemptAt`]:FieldValue.serverTimestamp()});
    return {to:'55'+p.phone};
  });
  if(!attempt) return 'skipped';
  let status='unknown', id:string|null=null, errorCode:number|null=null;
  try {
    const body=test?{type:'text',text:{body:'Teste de integração oficial — Sexta Marcha.'}}:{type:'template',template:{name:template.value(),language:{code:'pt_BR'}}};
    const response=await fetch(`https://graph.facebook.com/v25.0/${phoneId.value()}/messages`,{method:'POST',headers:{Authorization:`Bearer ${token.value()}`,'Content-Type':'application/json'},body:JSON.stringify({messaging_product:'whatsapp',to:attempt.to,...body}),signal:AbortSignal.timeout(15000)});
    const result=await response.json() as {messages?:{id:string}[];error?:{code:number}};
    id=result.messages?.[0]?.id||null; errorCode=result.error?.code||null;
    status=response.ok&&id?'accepted':response.status>=500?'unknown':response.ok?'unknown':'failed';
  } catch { status='unknown'; }
  await db().runTransaction(async tx=>{
    const event=id?await tx.get(db().collection('whatsappEvents').doc(id)):null;
    const finalStatus=event?.data()?.status||status;
    tx.update(ref,{[`notifications.${key}`]:finalStatus,[`notifications.${key}MessageId`]:id,[`notifications.${key}ErrorCode`]:errorCode});
    if(id) tx.set(db().collection('whatsappEvents').doc(id),{partnerId:uid,key,status:finalStatus},{merge:true});
  });
  return status;
}
export const sendWhatsAppTest=onCall({region,enforceAppCheck:true,secrets:[token]},async request=>{
  await requireMaster(request.auth?.uid);
  const uid=request.data?.partnerId;
  if(typeof uid!=='string'||!uid||uid.includes('/')) throw new HttpsError('invalid-argument','Parceiro inválido.');
  return {status:await sendPartnerWhatsApp(uid,true)};
});
export const sendCommercialWhatsApp=onCall({region,enforceAppCheck:true,secrets:[token]},async request=>{
  await requireMaster(request.auth?.uid);
  const uid=request.data?.partnerId, body=request.data?.message;
  if(typeof uid!=='string'||!uid||uid.includes('/')||typeof body!=='string'||!body.trim()||body.length>4096) throw new HttpsError('invalid-argument','Mensagem inválida.');
  const p=(await db().collection('partners').doc(uid).get()).data();
  if(p?.role!=='partner'||p.whatsappConsent!==true||!/^\d{10,11}$/.test(p.phone||'')) throw new HttpsError('failed-precondition','Parceiro sem consentimento ou telefone válido.');
  if(enabled.value()!=='true') throw new HttpsError('failed-precondition','WhatsApp desabilitado.');
  const response=await fetch(`https://graph.facebook.com/v25.0/${phoneId.value()}/messages`,{method:'POST',headers:{Authorization:`Bearer ${token.value()}`,'Content-Type':'application/json'},body:JSON.stringify({messaging_product:'whatsapp',to:'55'+p.phone,type:'text',text:{body}}),signal:AbortSignal.timeout(15000)});
  const result=await response.json() as {messages?:{id:string}[];error?:{code:number}};
  const id=result.messages?.[0]?.id;
  if(!response.ok||!id) throw new HttpsError('failed-precondition','Meta não aceitou o envio. Confira a janela de atendimento.');
  const ref=db().collection('whatsappEvents').doc(id);
  await db().runTransaction(async tx=>{const old=(await tx.get(ref)).data();tx.set(ref,{partnerId:uid,key:'commercial',status:old?.status||'accepted',body,createdAt:FieldValue.serverTimestamp()},{merge:true});});
  return {status:'accepted'};
});
export const whatsappWebhook=onRequest({region,secrets:[verify,appSecret]},async(req,res)=>{
  if(req.method==='GET') {
    if(req.query['hub.mode']==='subscribe'&&req.query['hub.verify_token']===verify.value()){res.status(200).send(String(req.query['hub.challenge']||''));return;}
    res.sendStatus(403);return;
  }
  if(req.method!=='POST'){res.sendStatus(405);return;}
  const expected=Buffer.from('sha256='+createHmac('sha256',appSecret.value()).update(req.rawBody).digest('hex'));
  const supplied=Buffer.from(req.get('x-hub-signature-256')||'');
  if(expected.length!==supplied.length||!timingSafeEqual(expected,supplied)){res.sendStatus(403);return;}
  const rank:Record<string,number>={accepted:0,sent:1,failed:2,delivered:3,read:4};
  for(const entry of req.body?.entry||[]) for(const change of entry.changes||[]) {
    if(change.value?.metadata?.phone_number_id!==phoneId.value()) continue;
    for(const s of change.value?.statuses||[]) {
      if(typeof s.id!=='string'||s.id.includes('/')||!['sent','delivered','read','failed'].includes(s.status)) continue;
      const ref=db().collection('whatsappEvents').doc(s.id);
      await db().runTransaction(async tx=>{
        const old=(await tx.get(ref)).data();
        if((rank[old?.status]??-1)>rank[s.status]) return;
        const partner=old?.partnerId?await tx.get(db().collection('partners').doc(old.partnerId)):null;
        tx.set(ref,{status:s.status,updatedAt:FieldValue.serverTimestamp(),errorCode:s.errors?.[0]?.code||null},{merge:true});
        if(old?.partnerId&&['welcomeWhatsApp','whatsappTest'].includes(old.key)&&partner?.data()?.notifications?.[old.key+'MessageId']===s.id) tx.update(db().collection('partners').doc(old.partnerId),{[`notifications.${old.key}`]:s.status,[`notifications.${old.key}ErrorCode`]:s.errors?.[0]?.code||null});
      });
    }
  }
  res.sendStatus(200);
});
export { token as whatsappToken };
