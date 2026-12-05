"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.whatsappToken = exports.whatsappWebhook = exports.sendCommercialWhatsApp = exports.sendWhatsAppTest = void 0;
exports.sendPartnerWhatsApp = sendPartnerWhatsApp;
const https_1 = require("firebase-functions/v2/https");
const params_1 = require("firebase-functions/params");
const firestore_1 = require("firebase-admin/firestore");
const node_crypto_1 = require("node:crypto");
const token = (0, params_1.defineSecret)('WHATSAPP_ACCESS_TOKEN');
exports.whatsappToken = token;
const verify = (0, params_1.defineSecret)('WHATSAPP_VERIFY_TOKEN');
const appSecret = (0, params_1.defineSecret)('WHATSAPP_APP_SECRET');
const phoneId = (0, params_1.defineString)('WHATSAPP_PHONE_ID', { default: '1566724403183020' });
const template = (0, params_1.defineString)('WHATSAPP_WELCOME_TEMPLATE', { default: '' });
const enabled = (0, params_1.defineString)('WHATSAPP_ENABLED', { default: 'false' });
const region = 'southamerica-east1';
const db = () => (0, firestore_1.getFirestore)();
async function requireMaster(uid) {
    if (!uid)
        throw new https_1.HttpsError('unauthenticated', 'Entre na sua conta.');
    const p = (await db().collection('partners').doc(uid).get()).data();
    if (p?.role !== 'master' || p.status !== 'active')
        throw new https_1.HttpsError('permission-denied', 'Acesso master necessário.');
}
async function sendPartnerWhatsApp(uid, test = false) {
    const ref = db().collection('partners').doc(uid);
    const key = test ? 'whatsappTest' : 'welcomeWhatsApp';
    if (enabled.value() !== 'true' || (!test && !template.value()))
        return 'not_configured';
    const attempt = await db().runTransaction(async (tx) => {
        const p = (await tx.get(ref)).data();
        if (p?.role !== 'partner' || p.whatsappConsent !== true)
            return null;
        if (!/^\d{10,11}$/.test(p.phone || ''))
            return null;
        if (['sending', 'accepted', 'sent', 'delivered', 'read', 'unknown'].includes(p.notifications?.[key]))
            return null;
        tx.update(ref, { [`notifications.${key}`]: 'sending', [`notifications.${key}AttemptAt`]: firestore_1.FieldValue.serverTimestamp() });
        return { to: '55' + p.phone };
    });
    if (!attempt)
        return 'skipped';
    let status = 'unknown', id = null, errorCode = null;
    try {
        const body = test ? { type: 'text', text: { body: 'Teste de integração oficial — Sexta Marcha.' } } : { type: 'template', template: { name: template.value(), language: { code: 'pt_BR' } } };
        const response = await fetch(`https://graph.facebook.com/v25.0/${phoneId.value()}/messages`, { method: 'POST', headers: { Authorization: `Bearer ${token.value()}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ messaging_product: 'whatsapp', to: attempt.to, ...body }), signal: AbortSignal.timeout(15000) });
        const result = await response.json();
        id = result.messages?.[0]?.id || null;
        errorCode = result.error?.code || null;
        status = response.ok && id ? 'accepted' : response.status >= 500 ? 'unknown' : response.ok ? 'unknown' : 'failed';
    }
    catch {
        status = 'unknown';
    }
    await db().runTransaction(async (tx) => {
        const event = id ? await tx.get(db().collection('whatsappEvents').doc(id)) : null;
        const finalStatus = event?.data()?.status || status;
        tx.update(ref, { [`notifications.${key}`]: finalStatus, [`notifications.${key}MessageId`]: id, [`notifications.${key}ErrorCode`]: errorCode });
        if (id)
            tx.set(db().collection('whatsappEvents').doc(id), { partnerId: uid, key, status: finalStatus }, { merge: true });
    });
    return status;
}
exports.sendWhatsAppTest = (0, https_1.onCall)({ region, enforceAppCheck: true, secrets: [token] }, async (request) => {
    await requireMaster(request.auth?.uid);
    const uid = request.data?.partnerId;
    if (typeof uid !== 'string' || !uid || uid.includes('/'))
        throw new https_1.HttpsError('invalid-argument', 'Parceiro inválido.');
    return { status: await sendPartnerWhatsApp(uid, true) };
});
exports.sendCommercialWhatsApp = (0, https_1.onCall)({ region, enforceAppCheck: true, secrets: [token] }, async (request) => {
    await requireMaster(request.auth?.uid);
    const uid = request.data?.partnerId, body = request.data?.message;
    if (typeof uid !== 'string' || !uid || uid.includes('/') || typeof body !== 'string' || !body.trim() || body.length > 4096)
        throw new https_1.HttpsError('invalid-argument', 'Mensagem inválida.');
    const p = (await db().collection('partners').doc(uid).get()).data();
    if (p?.role !== 'partner' || p.whatsappConsent !== true || !/^\d{10,11}$/.test(p.phone || ''))
        throw new https_1.HttpsError('failed-precondition', 'Parceiro sem consentimento ou telefone válido.');
    if (enabled.value() !== 'true')
        throw new https_1.HttpsError('failed-precondition', 'WhatsApp desabilitado.');
    const response = await fetch(`https://graph.facebook.com/v25.0/${phoneId.value()}/messages`, { method: 'POST', headers: { Authorization: `Bearer ${token.value()}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ messaging_product: 'whatsapp', to: '55' + p.phone, type: 'text', text: { body } }), signal: AbortSignal.timeout(15000) });
    const result = await response.json();
    const id = result.messages?.[0]?.id;
    if (!response.ok || !id)
        throw new https_1.HttpsError('failed-precondition', 'Meta não aceitou o envio. Confira a janela de atendimento.');
    const ref = db().collection('whatsappEvents').doc(id);
    await db().runTransaction(async (tx) => { const old = (await tx.get(ref)).data(); tx.set(ref, { partnerId: uid, key: 'commercial', status: old?.status || 'accepted', body, createdAt: firestore_1.FieldValue.serverTimestamp() }, { merge: true }); });
    return { status: 'accepted' };
});
exports.whatsappWebhook = (0, https_1.onRequest)({ region, secrets: [verify, appSecret] }, async (req, res) => {
    if (req.method === 'GET') {
        if (req.query['hub.mode'] === 'subscribe' && req.query['hub.verify_token'] === verify.value()) {
            res.status(200).send(String(req.query['hub.challenge'] || ''));
            return;
        }
        res.sendStatus(403);
        return;
    }
    if (req.method !== 'POST') {
        res.sendStatus(405);
        return;
    }
    const expected = Buffer.from('sha256=' + (0, node_crypto_1.createHmac)('sha256', appSecret.value()).update(req.rawBody).digest('hex'));
    const supplied = Buffer.from(req.get('x-hub-signature-256') || '');
    if (expected.length !== supplied.length || !(0, node_crypto_1.timingSafeEqual)(expected, supplied)) {
        res.sendStatus(403);
        return;
    }
    const rank = { accepted: 0, sent: 1, failed: 2, delivered: 3, read: 4 };
    for (const entry of req.body?.entry || [])
        for (const change of entry.changes || []) {
            if (change.value?.metadata?.phone_number_id !== phoneId.value())
                continue;
            for (const s of change.value?.statuses || []) {
                if (typeof s.id !== 'string' || s.id.includes('/') || !['sent', 'delivered', 'read', 'failed'].includes(s.status))
                    continue;
                const ref = db().collection('whatsappEvents').doc(s.id);
                await db().runTransaction(async (tx) => {
                    const old = (await tx.get(ref)).data();
                    if ((rank[old?.status] ?? -1) > rank[s.status])
                        return;
                    const partner = old?.partnerId ? await tx.get(db().collection('partners').doc(old.partnerId)) : null;
                    tx.set(ref, { status: s.status, updatedAt: firestore_1.FieldValue.serverTimestamp(), errorCode: s.errors?.[0]?.code || null }, { merge: true });
                    if (old?.partnerId && ['welcomeWhatsApp', 'whatsappTest'].includes(old.key) && partner?.data()?.notifications?.[old.key + 'MessageId'] === s.id)
                        tx.update(db().collection('partners').doc(old.partnerId), { [`notifications.${old.key}`]: s.status, [`notifications.${old.key}ErrorCode`]: s.errors?.[0]?.code || null });
                });
            }
        }
    res.sendStatus(200);
});
