# Etapa 03 — revisão incremental

- Ficha de parceiro, pedidos vinculados, ações agrupadas e status traduzidos.
- Aviso manual ao parceiro via WhatsApp (consentimento existente); aviso ao aluno por cópia, sem envio automático.
- Prévia diária/mensal somente sandbox, baseada nos até 100 pedidos carregados e data de confirmação. Não é saldo nem fechamento persistido. Não transfere dinheiro.
- Cadastro neutro responsivo, seleção de UF e CNH, consulta ViaCEP opcional (envia apenas CEP ao serviço externo), erros específicos do backend, moeda pt-BR e contraste checkout.
- Mantido único curso homologado 118sc-icetran. Não inventamos ofertas ICETRAN, preços ou links educacionais. Card visual, histórico completo, gateway, repasses e fechamento persistido ainda pendentes.

Preserve functions/.env.sexta-marcha-app. Execute npm ci na raiz e em functions; npm run build em ambos. Depois publique somente createTestCourseOrder e listCourseOrders. Não alteramos regras nem segredos. Teste com dados fictícios. Não publicar checkout real antes da homologação externa.
