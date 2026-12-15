# Etapa 09 — Atendimento comercial assistido

Alterações limitadas ao painel Master: mensagem de catálogo baseada nos cursos internos habilitados e precificados, prévia/cópia e abertura do WhatsApp mediante consentimento, atalho para gerar oferta do curso solicitado e card de teste preto/laranja. O operador escolhe o curso pelo nome após receber a resposta. A numeração é apenas informativa e não é interpretada automaticamente. Não há envio automático nem webhook nesta versão. Nenhuma alteração nas Functions ou integração ICETRAN.

## Teste local
Na raiz: npm ci (se necessário), npm start. Entrar como master, abrir Parceiros, selecionar parceiro ativo com consentimento, Atendimento, Preparar catálogo WhatsApp. Se vazio, habilitar e precificar cursos em Cursos. Conferir prévia, copiar e abrir WhatsApp; enviar manualmente. Selecionar Gerar link do curso solicitado, escolher pelo nome, gerar link de teste, baixar card e conferir checkout. Testar parceiro pendente e sem consentimento. Executar npm run build antes de publicar. Se aprovado, firebase deploy --only hosting.

O ambiente permanece sandbox; não usar links de teste para cobranças reais. A automação oficial depende do número, configuração Meta e webhook. Build não executado neste ambiente: dependências indisponíveis no cache npm.
