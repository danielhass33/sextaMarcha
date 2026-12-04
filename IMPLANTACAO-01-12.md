# Implantação — credenciamento Sexta Marcha

Primeira versão de código, não homologada. Preserve uma cópia do projeto original.

## CMD — raiz do projeto

```
npm ci
cd functions
npm ci
npm run build
cd ..
npm run build
```

O envio de boas-vindas usa Brevo API (decisão técnica provisória, sem dependência npm adicional). Crie uma conta Brevo e valide o endereço remetente pessoal, se aceito pelo provedor. Não use a senha pessoal. Configure a chave API no Secret Manager:

```
firebase functions:secrets:set WELCOME_EMAIL_API_KEY
```

Crie `functions/.env.sexta-marcha-app` localmente com `WELCOME_EMAIL=seu-email-verificado` e `PARTNER_GROUP_URL=https://chat.whatsapp.com/SEU_CONVITE`. Não publique credenciais. Depois de compilar e testar:

```
firebase deploy --only functions:registerPendingPartner,functions:releasePartnerPortal,functions:updatePartnerRelationship,functions:resendPartnerWelcome,functions:createPartnerCourseRequest
firebase deploy --only hosting
```

O App Check existente precisa estar funcional no domínio e no localhost. Não desative a proteção para contornar erros.

## Teste

1. Abra /parceiros (redireciona para /cadastro-despachante). Cadastre um e-mail de teste novo.
2. Confirme Auth desabilitado e partners/{uid} pending, accessEnabled false. Confira notifications.welcomeEmail.
3. Repita o e-mail: não deve criar outro perfil. A resposta é genérica para não revelar contas existentes.
4. No master, confira dados, registre contato, abra WhatsApp manualmente quando autorizado.
5. Aprove comercialmente; a conta nova continua desabilitada. Libere portal separadamente: o master dispara reset de senha pelo Firebase Auth. Teste recebimento e login.
6. Solicite curso para parceiro ativo: registro courseRequests com awaiting_integration. Ainda não há listagem dedicada nem link real.

## Limitações

WhatsApp automático não implementado; botão manual apenas. Brevo exige configuração e remetente verificado; nenhum envio real foi testado. A página de confirmação mostra o grupo somente quando configurado. O checkout sandbox anterior foi preservado e não representa venda real. A integração ICETRAN, listagem de solicitações e acompanhamento de matrículas reais permanecem pendentes. Dependências não estavam disponíveis no cache do ambiente de edição; builds e deploy não executados com sucesso. Não use em produção sem homologação.
