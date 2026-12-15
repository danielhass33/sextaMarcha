"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.saveAdminCatalog = exports.listAdminCatalog = exports.catalogRef = void 0;
const https_1 = require("firebase-functions/v2/https");
const firestore_1 = require("firebase-admin/firestore");
const course_offers_1 = require("./course-offers");
const opts = { region: 'southamerica-east1', enforceAppCheck: true, maxInstances: 10 };
const db = () => (0, firestore_1.getFirestore)();
async function master(uid) { if (!uid)
    throw new https_1.HttpsError('unauthenticated', 'Faça login.'); const p = (await db().collection('partners').doc(uid).get()).data(); if (p?.role !== 'master' || p.status !== 'active')
    throw new https_1.HttpsError('permission-denied', 'Acesso master necessário.'); }
const catalogRef = (id) => db().collection('adminCourseCatalog').doc(id);
exports.catalogRef = catalogRef;
exports.listAdminCatalog = (0, https_1.onCall)(opts, async (r) => { await master(r.auth?.uid); const docs = await db().collection('adminCourseCatalog').get(); return { items: course_offers_1.COURSE_OFFERS.map(o => { const d = docs.docs.find(x => x.id === o.id)?.data(); return { id: o.id, title: o.title, courseId: o.courseId, enabled: d?.enabled === true, amountCents: d?.amountCents ?? 0, icetranCostCents: d?.icetranCostCents ?? 0, commissionCents: d?.commissionCents ?? 0, state: d?.state ?? o.state ?? '', officialCode: d?.officialCode ?? '', image: d?.image ?? '', configured: !!d }; }) }; });
exports.saveAdminCatalog = (0, https_1.onCall)(opts, async (r) => { await master(r.auth?.uid); const d = r.data || {}, id = String(d.id || ''); const offer = (0, course_offers_1.getActiveOffer)(id); const a = d.amountCents, c = d.icetranCostCents, m = d.commissionCents; const state = String(d.state || '').trim().toUpperCase(), officialCode = String(d.officialCode || '').trim(), image = String(d.image || '').trim(); if (!offer || typeof d.enabled !== 'boolean' || ![a, c, m].every(Number.isSafeInteger) || a < 0 || a > 1000000 || c < 0 || m < 0 || c + m > a || (d.enabled && a === 0) || !/^([A-Z]{2})?$/.test(state) || (state && !('AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ').includes(state))) || (offer.state && state !== offer.state) || officialCode.length > 100 || image.length > 300 || (image && !/^images\/courses\/[a-zA-Z0-9_.-]+$/.test(image)))
    throw new https_1.HttpsError('invalid-argument', 'Confira os dados comerciais.'); await (0, exports.catalogRef)(id).set({ enabled: d.enabled, amountCents: a, icetranCostCents: c, commissionCents: m, state, officialCode, image, environment: 'sandbox', updatedAt: firestore_1.FieldValue.serverTimestamp(), updatedBy: r.auth.uid }); return { ok: true }; });
