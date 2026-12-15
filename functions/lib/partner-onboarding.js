"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createPartnerCourseRequest = exports.resendPartnerWelcome = exports.updatePartnerRelationship = exports.releasePartnerPortal = exports.registerPendingPartner = void 0;
const whatsapp_1 = require("./whatsapp");
const https_1 = require("firebase-functions/v2/https");
const params_1 = require("firebase-functions/params");
const auth_1 = require("firebase-admin/auth");
const firestore_1 = require("firebase-admin/firestore");
const node_crypto_1 = require("node:crypto");
const sender = (0, params_1.defineString)('WELCOME_EMAIL', { default: '' });
const group = (0, params_1.defineString)('PARTNER_GROUP_URL', { default: 'https://chat.whatsapp.com/Gu5Pa1Sbd6wH3O8gRw0Czu' });
const mailKey = (0, params_1.defineSecret)('WELCOME_EMAIL_API_KEY');
const opts = { region: 'southamerica-east1', enforceAppCheck: true, maxInstances: 5 };
const clean = (v, max) => typeof v === 'string' ? v.trim().slice(0, max) : '';
const db = () => (0, firestore_1.getFirestore)();
async function master(uid) {
    if (!uid)
        throw new https_1.HttpsError('unauthenticated', 'Entre na sua conta.');
    const p = (await db().collection('partners').doc(uid).get()).data();
    if (p?.role !== 'master' || p.status !== 'active')
        throw new https_1.HttpsError('permission-denied', 'Acesso master necessário.');
}
function groupUrl() { const url = group.value() || 'https://chat.whatsapp.com/Gu5Pa1Sbd6wH3O8gRw0Czu'; return /^https:\/\/chat\.whatsapp\.com\/[\w-]+$/.test(url) ? url : ''; }
const escapeHtml = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] || c));
async function welcome(uid) {
    const ref = db().collection('partners').doc(uid);
    const p = (await ref.get()).data();
    if (!p)
        throw new https_1.HttpsError('not-found', 'Parceiro não encontrado.');
    await ref.update({ 'notifications.welcomeEmailAttemptAt': firestore_1.FieldValue.serverTimestamp(), 'notifications.welcomeEmailAttempts': firestore_1.FieldValue.increment(1) });
    try {
        if (!sender.value() || !mailKey.value())
            throw new Error('Email não configurado');
        const response = await fetch('https://api.brevo.com/v3/smtp/email', {
            method: 'POST', headers: { 'api-key': mailKey.value(), 'content-type': 'application/json' },
            body: JSON.stringify({ sender: { name: '6ª Marcha', email: sender.value() }, to: [{ email: p.email }], subject: 'Bem-vindo à 6ª Marcha!', htmlContent: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#222"><div style="background:#151515;color:white;padding:24px;border-bottom:5px solid #ff3b0a;font-size:26px;font-weight:bold"><img src="https://a6marcha.com.br/images/logo-sexta-marcha.png" alt="6ª MARCHA" width="200" style="max-width:100%;height:auto"><br><span style="font-size:12px">PROGRAMA DE PARCEIROS</span></div><div style="padding:24px"><h1>Bem-vindo à Sexta Marcha!</h1><p>Olá, ${escapeHtml(p.name)}.</p><p>Seu cadastro foi recebido! Vamos ajudar seu estabelecimento a ampliar o portfólio de serviços.</p><h2 style="font-size:18px">Próximos passos</h2><p>1. Nossa equipe entrará em contato em até 24 horas.<br>2. Novidades e preparação da rede de parceiros.<br>3. Recebimento dos links de indicação pelo WhatsApp após a integração.</p><p><strong>Status:</strong> aguardando ativação comercial.</p>${groupUrl() ? `<p><a href="${groupUrl()}">Entrar no grupo de parceiros</a></p>` : ''}<p>Equipe Sexta Marcha</p><a href="https://a6marcha.com.br">a6marcha.com.br</a></div></div>`, textContent: `Olá, ${p.name}! Seu cadastro foi recebido. Nossa equipe entrará em contato em até 24 horas para explicar o funcionamento. ${groupUrl() ? 'Grupo de parceiros: ' + groupUrl() : ''}\nEquipe 6ª Marcha` })
        });
        if (!response.ok)
            throw new Error(`Brevo HTTP ${response.status}`);
        const result = await response.json();
        await ref.update({ 'notifications.welcomeEmail': 'sent', 'notifications.welcomeEmailMessageId': result.messageId || null, 'notifications.welcomeEmailSentAt': firestore_1.FieldValue.serverTimestamp(), 'notifications.welcomeEmailError': firestore_1.FieldValue.delete() });
        return 'sent';
    }
    catch (error) {
        const reason = error instanceof Error && /^Brevo HTTP \d+$/.test(error.message) ? error.message : 'Falha de configuração, comunicação ou registro do envio';
        console.error('welcomeEmail failed', { uid, reason });
        await ref.update({ 'notifications.welcomeEmail': 'failed', 'notifications.welcomeEmailError': reason });
        return 'failed';
    }
}
exports.registerPendingPartner = (0, https_1.onCall)({ ...opts, secrets: [mailKey, whatsapp_1.whatsappToken] }, async (request) => {
    const d = request.data || {};
    const name = clean(d.name, 120), business = clean(d.business, 120), city = clean(d.city, 120), email = clean(d.email, 180).toLowerCase(), phoneDigits = clean(d.phone, 25).replace(/\D/g, ''), phone = /^55\d{10,11}$/.test(phoneDigits) ? phoneDigits.slice(2) : phoneDigits, crdd = clean(d.crdd, 60), cnpj = clean(d.cnpj, 20).replace(/\D/g, '');
    if (name.length < 3 || business.length < 2 || city.length < 3 || !/^\S+@\S+\.\S+$/.test(email) || !/^\d{10,11}$/.test(phone) || (cnpj && !/^\d{14}$/.test(cnpj)) || d.consent !== true)
        throw new https_1.HttpsError('invalid-argument', 'Confira os dados obrigatórios.');
    let uid;
    try {
        uid = (await (0, auth_1.getAuth)().createUser({ email, password: (0, node_crypto_1.randomBytes)(32).toString('base64url'), disabled: true })).uid;
    }
    catch (e) {
        if (e.code === 'auth/email-already-exists')
            throw new https_1.HttpsError('already-exists', 'Email já cadastrado');
        throw new https_1.HttpsError('internal', 'Não foi possível concluir o cadastro.');
    }
    try {
        await db().collection('partners').doc(uid).create({ uid, email, name, business, city, phone, crdd, cnpj, role: 'partner', status: 'pending', accessEnabled: false, relationshipStatus: 'new', commissionRate: null, consent: true, whatsappConsent: d.whatsappConsent === true, consentVersion: '2026-12', source: 'cadastro-parceiros', createdAt: firestore_1.FieldValue.serverTimestamp(), notifications: { welcomeEmail: 'pending', welcomeWhatsApp: d.whatsappConsent === true ? 'manual_pending' : 'not_authorized' } });
    }
    catch {
        await (0, auth_1.getAuth)().deleteUser(uid).catch(() => { });
        throw new https_1.HttpsError('internal', 'Não foi possível salvar o cadastro.');
    }
    const welcomeEmail = await welcome(uid).catch(() => { console.error('welcomeEmail status unavailable', { uid }); return 'unknown'; });
    const welcomeWhatsApp = d.whatsappConsent === true ? 'manual_pending' : 'not_authorized';
    return { ok: true, groupUrl: groupUrl(), welcomeEmail, welcomeWhatsApp };
});
exports.releasePartnerPortal = (0, https_1.onCall)(opts, async (request) => {
    await master(request.auth?.uid);
    const uid = clean(request.data?.partnerId, 128), ref = db().collection('partners').doc(uid), p = (await ref.get()).data();
    if (p?.role !== 'partner' || p.status !== 'active')
        throw new https_1.HttpsError('failed-precondition', 'Ative comercialmente o parceiro primeiro.');
    await (0, auth_1.getAuth)().updateUser(uid, { disabled: false });
    await ref.update({ accessEnabled: true, updatedAt: firestore_1.FieldValue.serverTimestamp() });
    return { ok: true };
});
exports.updatePartnerRelationship = (0, https_1.onCall)(opts, async (request) => {
    await master(request.auth?.uid);
    const uid = clean(request.data?.partnerId, 128), ref = db().collection('partners').doc(uid), p = (await ref.get()).data();
    if (p?.role !== 'partner')
        throw new https_1.HttpsError('not-found', 'Parceiro não encontrado.');
    await ref.update({ relationshipStatus: 'contacted', relationshipNotes: clean(request.data?.notes, 1000), lastContactAt: firestore_1.FieldValue.serverTimestamp(), assignedTo: request.auth.uid });
    return { ok: true };
});
exports.resendPartnerWelcome = (0, https_1.onCall)({ ...opts, secrets: [mailKey] }, async (request) => {
    await master(request.auth?.uid);
    const uid = clean(request.data?.partnerId, 128);
    if ((await db().collection('partners').doc(uid).get()).data()?.role !== 'partner')
        throw new https_1.HttpsError('not-found', 'Parceiro não encontrado.');
    if (await welcome(uid) !== 'sent')
        throw new https_1.HttpsError('unavailable', 'Não foi possível enviar o e-mail. Confira o status e os logs.');
    return { ok: true };
});
exports.createPartnerCourseRequest = (0, https_1.onCall)(opts, async (request) => {
    await master(request.auth?.uid);
    const uid = clean(request.data?.partnerId, 128), courseId = clean(request.data?.courseId, 120);
    const p = (await db().collection('partners').doc(uid).get()).data();
    if (p?.role !== 'partner' || p.status !== 'active' || !courseId)
        throw new https_1.HttpsError('failed-precondition', 'Parceiro ativo e curso são necessários.');
    const ref = await db().collection('courseRequests').add({ partnerId: uid, courseId, status: 'awaiting_integration', createdBy: request.auth.uid, createdAt: firestore_1.FieldValue.serverTimestamp() });
    return { ok: true, id: ref.id };
});
