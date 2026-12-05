# Pré-lançamento comercial
Preserve functions/.env.sexta-marcha-app e os secrets existentes. No arquivo .env existente ajuste PARTNER_GROUP_URL=https://chat.whatsapp.com/Gu5Pa1Sbd6wH3O8gRw0Czu (sem query). O disparo automático de template no cadastro foi desativado temporariamente. Envio de texto pelo master exige consentimento e janela de 24h aberta por mensagem individual do parceiro; entrar no grupo não abre essa janela. Status accepted não confirma entrega.

Na raiz: npm ci; npm run build -- --configuration production --base-href /
Em functions: npm ci; npm run build
Na raiz: firebase deploy --only functions:registerPendingPartner,functions:resendPartnerWelcome,functions:sendCommercialWhatsApp --project sexta-marcha-app
firebase deploy --only hosting --project sexta-marcha-app
No console Firebase Hosting adicione www.a6marcha.com.br e siga os registros DNS fornecidos; preserve registros de email. Adicione também a6marcha.com.br como redirecionamento se necessário. Autorize domínio em Authentication e no provedor App Check/reCAPTCHA. Teste cadastro, email, grupo, atendimento e QR em celular. Não use links de homologação com clientes reais.
