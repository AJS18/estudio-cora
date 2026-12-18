/**
 * Estúdio Cora: recebe os pedidos de agendamento do site,
 * grava na planilha e avisa a equipe por e-mail.
 *
 * Implantação: veja README.md, na raiz do projeto.
 */

// ===== Configuração =====
const CONFIG = {
  ABA: 'Agendamentos',
  EMAIL_EQUIPE: 'seu-email@gmail.com',   // troque pelo e-mail que recebe os avisos
  NOME_NEGOCIO: 'Estúdio Cora',
  FUSO: 'America/Sao_Paulo',
  PLANILHA_ID: '', // vazio = planilha a que o script está vinculado
};

const CABECALHO = ['Recebido em', 'Nome', 'WhatsApp', 'Serviço', 'Dia preferido', 'Período', 'Observações', 'Status'];

/** Rode uma vez pelo editor para criar a aba e o cabeçalho. */
function configurar() {
  const aba = obterAba_();
  aba.getRange(1, 1, 1, CABECALHO.length).setValues([CABECALHO]).setFontWeight('bold');
  aba.setFrozenRows(1);
  aba.autoResizeColumns(1, CABECALHO.length);
}

/** Recebe o POST do formulário do site. */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const dados = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    // Campo invisível preenchido = robô de spam. Responde ok e descarta.
    if (dados.empresa) return resposta_({ ok: true });

    const erro = validar_(dados);
    if (erro) return resposta_({ ok: false, erro: erro });

    const linha = [
      new Date(),
      limpar_(dados.nome, 80),
      limpar_(dados.whatsapp, 20),
      limpar_(dados.servico, 60),
      formatarData_(dados.data),
      limpar_(dados.periodo, 20),
      limpar_(dados.obs, 500),
      'Aguardando confirmação',
    ];
    obterAba_().appendRow(linha);
    avisarEquipe_(linha);

    return resposta_({ ok: true });
  } catch (err) {
    console.error(err);
    return resposta_({ ok: false, erro: 'Erro interno' });
  } finally {
    lock.releaseLock();
  }
}

/** Permite testar no navegador se o Web App está no ar. */
function doGet() {
  return resposta_({ ok: true, servico: CONFIG.NOME_NEGOCIO });
}

// ===== Funções auxiliares =====

function validar_(d) {
  if (!d.nome || String(d.nome).trim().length < 2) return 'Nome inválido';
  const fone = String(d.whatsapp || '').replace(/\D/g, '');
  if (fone.length < 10 || fone.length > 11) return 'WhatsApp inválido';
  if (!d.servico) return 'Serviço não informado';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(d.data || ''))) return 'Data inválida';
  if (['Manhã', 'Tarde', 'Fim do dia'].indexOf(d.periodo) === -1) return 'Período inválido';
  return null;
}

// Remove espaços extras e impede fórmulas na planilha (ex.: =HYPERLINK)
function limpar_(valor, max) {
  let v = String(valor || '').replace(/\s+/g, ' ').trim().slice(0, max);
  if (/^[=+\-@]/.test(v)) v = "'" + v;
  return v;
}

function formatarData_(iso) {
  const p = String(iso).split('-');
  return p[2] + '/' + p[1] + '/' + p[0];
}

function planilha_() {
  return CONFIG.PLANILHA_ID ? SpreadsheetApp.openById(CONFIG.PLANILHA_ID) : SpreadsheetApp.getActiveSpreadsheet();
}

function obterAba_() {
  const planilha = planilha_();
  return planilha.getSheetByName(CONFIG.ABA) || planilha.insertSheet(CONFIG.ABA);
}

function avisarEquipe_(l) {
  const fone = String(l[2]).replace(/\D/g, '');
  const corpo = [
    'Novo pedido de horário pelo site:',
    '',
    'Nome: ' + l[1],
    'WhatsApp: ' + l[2] + '  (https://wa.me/55' + fone + ')',
    'Serviço: ' + l[3],
    'Dia preferido: ' + l[4] + ', ' + l[5],
    'Observações: ' + (l[6] || '-'),
    '',
    'Confirme o horário com a cliente e atualize o status na planilha:',
    planilha_().getUrl(),
  ].join('\n');
  MailApp.sendEmail({
    to: CONFIG.EMAIL_EQUIPE,
    subject: '[' + CONFIG.NOME_NEGOCIO + '] Pedido: ' + l[3] + ', ' + l[4] + ' (' + l[1] + ')',
    body: corpo,
  });
}

function resposta_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
