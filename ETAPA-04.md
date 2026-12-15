# Etapa 04 — primeira atualização comercial (homologação)
- Ficha com abas, seleção dos 12 cursos do catálogo para ofertas fictícias, formulário de valores, prévia de mensagem e link, confirmação de cópia, aviso ao parceiro detalhado e email HTML.
- Cursos demo não possuem identificadores ICETRAN reais e não são expostos no catálogo de ofertas do portal. Somente links gerados pelo master permitem pedidos demo.
- Preserve functions/.env.sexta-marcha-app local e o segredo Brevo existente. Não sobrescreva com credenciais de teste.
- Execute npm ci na raiz e em functions, npm run build em ambos. Depois deploy seletivo das funções createCommercialOffer,getCommercialOffer,createTestCourseOrder,registerPendingPartner,resendPartnerWelcome,listCourseOffers. Teste local com npm start. Não publicar antes de testar.
- Valide oferta de curso diferente, valor, matrícula fictícia, comissão, cópia e email. Links localhost só funcionam no computador local.
- Pendente: cards com imagem e preview WhatsApp, histórico persistido, lotes de fechamento persistidos, limpeza segura, integração real, testes concorrentes e validação CEP. Nenhum pagamento real.
- Verificação realizada: parsing TypeScript dos arquivos principais. Build integral não realizado: dependências não disponíveis no cache do ambiente.
