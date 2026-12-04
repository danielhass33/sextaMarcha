# Etapa 02 — homologação comercial

Copie os arquivos desta versão para o projeto atual preservando functions/.env.sexta-marcha-app e demais configurações locais. Não substitua secrets. No CMD:

```
npm ci
cd functions
npm ci
npm run build
cd ..
firebase deploy --only functions:createCommercialOffer,functions:getCommercialOffer,functions:savePartnerFinance,functions:confirmTestEnrollment,functions:createTestCourseOrder,functions:listCourseOrders,functions:confirmSandboxCheckout --project sexta-marcha-app
npm start
```

Teste em /master: parceiro ativo comercialmente, sem liberar portal; gerar oferta de teste (único curso configurado: reciclagem SC); copiar link e abrir no navegador; preencher dados fictícios válidos; confirmar pagamento simulado; atualizar pedidos e simular matrícula; consultar comissões. Link localhost funciona apenas localmente. Para teste externo, publique frontend após validar build. Dados Pix são registrados em coleção privada, sem validação bancária. Nenhum pagamento, matrícula externa, repasse ou fechamento real é executado. Valores da oferta são exemplos editáveis, não tabela oficial. O WhatsApp abre mensagem para envio humano; não dispara automaticamente. Não há card de imagem, portal educacional real, nem rotina de fechamento diário/mensal nesta versão. Pedidos legados mantêm comissão de 10%. A listagem existente é limitada a 100 pedidos, não é conciliação financeira completa. Não use dados reais na homologação.

Build não executado: dependências npm não disponíveis no cache do ambiente.
