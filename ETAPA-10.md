Etapa 10 — correção de cadastro e e-mail.
Duplicidade no Authentication retorna already-exists e a tela mostra Email já cadastrado. Não cria outro parceiro nem dispara outro e-mail. Essa mensagem pública revela existência de conta; manter App Check e avaliar limitação de tentativas antes de ampliar a operação.
Cadastro novo continua pendente; resposta distingue aceitação pelo Brevo de falha ou status desconhecido. Firestore registra tentativa, horário, ID e erro HTTP sem expor credenciais. Reenvio master não retorna sucesso quando o provedor falha. Aceitação não garante entrega. Não há retry automático para evitar duplicidade de envio.
Deploy seletivo: firebase deploy --only functions:registerPendingPartner,functions:resendPartnerWelcome --project sexta-marcha-app
Testar frontend com npm ci e npm start; build com npm run build. Publicar hosting apenas após validar. Testar novo e-mail, repetir o mesmo, verificar logs Brevo e Firestore, testar reenvio master. Não excluir contas reais.
