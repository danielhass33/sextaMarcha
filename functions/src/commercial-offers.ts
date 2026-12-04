import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { randomBytes, createHash } from 'node:crypto';
import { catalogRef } from './admin-catalog';
import { getActiveOffer } from './course-offers';
const db = () => getFirestore();
const opts = {region:'southamerica-east1', enforceAppCheck:true,maxInstances:10} as const;
const hash = (s:string) => createHash('sha256').update(s).digest('hex');
async function master(uid?:string) { if(!uid) throw new HttpsError('unauthenticated','Faça login.'); const p=(await db().collection('partners').doc(uid).get()).data(); if(p?.role!=='master'||p.status!=='active') throw new HttpsError('permission-denied','Acesso master necessário.'); }
export async function resolveOffer(token:string) {
 if(!/^[a-f0-9]{64}$/.test(token)) throw new HttpsError('not-found','Oferta indisponível.');
 const id=hash(token), d=(await db().collection('commercialOffers').doc(id).get()).data();
 if(!d || d.expiresAt.toMillis()<Date.now() || d.environment!=='sandbox') throw new HttpsError('not-found','Oferta indisponível.');
 const p=(await db().collection('partners').doc(d.partnerId).get()).data();
 if(p?.role!=='partner'||p.status!=='active') throw new HttpsError('failed-precondition','Oferta indisponível.');
 return {id,partnerId:String(d.partnerId),courseId:String(d.courseId),courseTitle:String(d.courseTitle),amountCents:Number(d.amountCents),commissionCents:Number(d.commissionCents),icetranCostCents:Number(d.icetranCostCents),business:String(p.business||'')};
}
export const createCommercialOffer=onCall(opts,async r=>{
 await master(r.auth?.uid); const d=r.data||{}; const partnerId=String(d.partnerId||''); if(!partnerId||partnerId.includes('/')) throw new HttpsError('invalid-argument','Parceiro inválido.');
 const p=(await db().collection('partners').doc(partnerId).get()).data(), offer=getActiveOffer(String(d.courseId||''));
 if(!offer) throw new HttpsError('invalid-argument','Curso inválido.');
 const config=(await catalogRef(offer.id).get()).data();
 if(!config || config.enabled!==true || config.environment!=='sandbox') throw new HttpsError('failed-precondition','Configure e habilite o curso no catálogo.');
 const amount=Number(config.amountCents), cost=Number(config.icetranCostCents), commission=Number(config.commissionCents);
 if(d.amountCents!==amount||d.icetranCostCents!==cost||d.commissionCents!==commission) throw new HttpsError('failed-precondition','Valores alterados. Atualize o catálogo.');
 if(p?.role!=='partner'||p.status!=='active'||!offer||offer.environment!=='sandbox'||![amount,cost,commission].every(Number.isSafeInteger)||amount<=0||amount>1000000||cost<0||commission<0||cost+commission>amount) throw new HttpsError('invalid-argument','Confira parceiro, curso e valores.');
 const token=randomBytes(32).toString('hex'); await db().collection('commercialOffers').doc(hash(token)).create({partnerId,courseId:offer.id,courseTitle:offer.title,amountCents:amount,icetranCostCents:cost,commissionCents:commission,environment:'sandbox',createdBy:r.auth!.uid,createdAt:FieldValue.serverTimestamp(),expiresAt:new Date(Date.now()+30*86400000)}); return {token};
});
export const getCommercialOffer=onCall(opts,async r=>{const d=await resolveOffer(String(r.data?.token||''));return {courseTitle:d.courseTitle,amountCents:d.amountCents,business:d.business};});
export const savePartnerFinance=onCall(opts,async r=>{await master(r.auth?.uid);const d=r.data||{},id=String(d.partnerId||''),key=String(d.pixKey||'').trim(),holder=String(d.holder||'').trim();if(!id||id.includes('/')||!key||key.length>150||!holder||holder.length>120)throw new HttpsError('invalid-argument','Dados inválidos.');const p=(await db().collection('partners').doc(id).get()).data();if(p?.role!=='partner')throw new HttpsError('not-found','Parceiro inválido.');await db().collection('partnerFinance').doc(id).set({pixKey:key,holder,status:'pending_verification',updatedAt:FieldValue.serverTimestamp(),updatedBy:r.auth!.uid});return {ok:true};});
export const confirmTestEnrollment=onCall(opts,async r=>{await master(r.auth?.uid);const id=String(r.data?.orderId||'');if(!/^[a-f0-9]{64}$/.test(id))throw new HttpsError('invalid-argument','Pedido inválido.');const ref=db().collection('orders').doc(id),en=db().collection('enrollments').doc(id);await db().runTransaction(async tx=>{const d=(await tx.get(ref)).data();if(d?.environment!=='sandbox'||d.paymentStatus!=='paid')throw new HttpsError('failed-precondition','Pagamento de teste necessário.');tx.update(ref,{enrollmentStatus:'simulated_confirmed'});tx.update(en,{status:'simulated_confirmed',submittedToIcetran:false});});return {ok:true};});
