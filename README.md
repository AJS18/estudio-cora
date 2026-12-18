# Estúdio Cora: landing page com agendamento automático

Projeto demonstrativo de portfólio. Landing page de um salão de beleza fictício na Tijuca (RJ), com formulário de agendamento que grava cada pedido numa planilha Google e avisa a equipe por e-mail.

## Estrutura

```
index.html            página
styles.css            estilos (sem framework)
script.js             validação, máscara de telefone e envio do formulário
fonts/                Fraunces e Karla (hospedadas no próprio site)
apps-script/Codigo.gs automação no Google Apps Script
```

## Como funciona

1. A cliente preenche nome, WhatsApp, serviço, dia e período.
2. O `script.js` valida os dados (telefone, data futura, dias de funcionamento) e envia em JSON para o Web App do Apps Script.
3. O `Codigo.gs` valida de novo, descarta spam (campo invisível), grava a linha na aba `Agendamentos` com status "Aguardando confirmação" e envia um e-mail para a equipe com link direto para o WhatsApp da cliente.

## Implantação

1. Crie uma planilha Google e abra **Extensões → Apps Script**.
2. Cole o conteúdo de `apps-script/Codigo.gs` e troque `EMAIL_EQUIPE`.
3. Rode a função `configurar` uma vez e autorize o acesso.
4. **Implantar → Nova implantação → App da Web**, executar como "Eu", acesso "Qualquer pessoa". Copie a URL.
5. Cole a URL na constante `ENDPOINT` do `script.js`.
6. Publique a pasta no GitHub Pages, Netlify ou qualquer hospedagem estática.

Sem a URL configurada, o formulário funciona em modo de demonstração (valida e mostra a confirmação, sem enviar).

## Tecnologias

HTML, CSS, JavaScript, Google Apps Script, Google Sheets, Gmail.
