# Etapa 11 — WhatsApp Cloud API
Preserva Brevo e cadastro. Disparo automático desativado por padrão. Teste master somente para parceiro com consentimento e conversa aberta nas últimas 24 horas. Use um cadastro próprio de homologação. Não há reenvio automático após resultado incerto.

Na raiz do projeto, PowerShell:
```
firebase functions:secrets:set WHATSAPP_ACCESS_TOKEN --project sexta-marcha-app
firebase functions:secrets:set WHATSAPP_VERIFY_TOKEN --project sexta-marcha-app
firebase functions:secrets:set WHATSAPP_APP_SECRET --project sexta-marcha-app
```
Cole os valores apenas no prompt local. Revogue o token anteriormente exposto. VERIFY_TOKEN é uma senha aleatória criada por você; APP_SECRET vem das configurações básicas do aplicativo Meta, não é o access token.
O arquivo functions/.env.sexta-marcha-app já está incluído:
```
WHATSAPP_ENABLED=true
WHATSAPP_PHONE_ID=1566724403183020
```
O nome do modelo está em uma linha comentada no arquivo. Após aprovação, remova o # dessa linha antes do deploy para habilitar boas-vindas. O teste master funciona sem modelo; cadastro não dispara mensagem enquanto o modelo estiver vazio.
```
cd functions
npm ci
npm run build
cd ..
firebase deploy --only functions:sendWhatsAppTest,functions:whatsappWebhook,functions:registerPendingPartner --project sexta-marcha-app
npm ci
npm start
```
Use a URL de whatsappWebhook exibida no deploy na Meta, com o mesmo VERIFY_TOKEN. Assine messages e a conta oficial. Publicação do app pode ser necessária para eventos reais. Webhook verifica assinatura HMAC e registra apenas status de entrega; não implementa atendimento de mensagens recebidas. Não publique o frontend antes de testar.
No master, abra um parceiro de teste com consentimento, envie um Olá do celular dele ao número oficial e clique Testar WhatsApp API. accepted significa aceitação, não entrega. Confira o celular e status. Para testar boas-vindas automáticas depois, crie um modelo pt_BR sem variáveis, configure WHATSAPP_WELCOME_TEMPLATE com o nome aprovado e redeploy registerPendingPartner. Faça um novo cadastro próprio. Não altere o status manualmente para repetir envios incertos.
Build e deploy não executados neste ambiente; valide localmente.
