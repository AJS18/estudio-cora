// URL do Web App do Google Apps Script (veja apps-script/Codigo.gs).
// Enquanto estiver vazia, o formulário funciona em modo de demonstração.
const ENDPOINT = "https://script.google.com/macros/s/AKfycbw4nY1izoN0YdZUnlRs3gxUsqD4xC6QyAfc7gA2lyUtTxguz_BFujrPcs87Gja0zhhs/exec";

const form = document.getElementById("booking-form");
const statusEl = form.querySelector(".form__status");
const btn = form.querySelector("button[type=submit]");
const phone = form.whatsapp;
const dateInput = form.data;

// Não deixa escolher datas passadas
const hoje = new Date();
hoje.setMinutes(hoje.getMinutes() - hoje.getTimezoneOffset());
dateInput.min = hoje.toISOString().slice(0, 10);

// Máscara simples de telefone: (21) 99999-9999
phone.addEventListener("input", () => {
  const d = phone.value.replace(/\D/g, "").slice(0, 11);
  let v = d;
  if (d.length > 2) v = `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length > 7) v = `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  phone.value = v;
});

function setStatus(msg, type) {
  statusEl.textContent = msg;
  statusEl.className = "form__status" + (type ? " " + type : "");
}

function validate() {
  let ok = true;
  form.querySelectorAll(".is-invalid").forEach(el => el.classList.remove("is-invalid"));
  const mark = el => { el.classList.add("is-invalid"); ok = false; };

  if (form.nome.value.trim().length < 2) mark(form.nome);
  if (phone.value.replace(/\D/g, "").length < 10) mark(phone);
  if (!form.servico.value) mark(form.servico);
  if (!dateInput.value || dateInput.value < dateInput.min) mark(dateInput);
  else if (new Date(dateInput.value + "T12:00").getDay() <= 1) {
    mark(dateInput);
    setStatus("Não abrimos domingo e segunda. Escolha outro dia.", "err");
    return false;
  }
  if (!form.querySelector("input[name=periodo]:checked")) {
    form.querySelectorAll(".chips span").forEach(s => s.classList.add("is-invalid"));
    ok = false;
  }
  if (!form.consentimento.checked) ok = false;

  if (!ok) setStatus("Confira os campos destacados e a autorização.", "err");
  return ok;
}

form.addEventListener("change", e => {
  if (e.target.name === "periodo") form.querySelectorAll(".chips span").forEach(s => s.classList.remove("is-invalid"));
});

form.addEventListener("submit", async e => {
  e.preventDefault();
  if (!validate()) return;

  const dados = {
    nome: form.nome.value.trim(),
    whatsapp: phone.value,
    servico: form.servico.value,
    data: dateInput.value,
    periodo: form.querySelector("input[name=periodo]:checked").value,
    obs: form.obs.value.trim(),
    empresa: form.empresa.value // campo anti-spam, deve ficar vazio
  };

  btn.disabled = true;
  setStatus("Enviando…");

  try {
    if (ENDPOINT) {
      // text/plain evita a verificação CORS; o Apps Script lê o corpo como JSON
      const r = await fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(dados) });
      const res = await r.json();
      if (!res.ok) throw new Error(res.erro || "Falha no envio");
    } else {
      await new Promise(r => setTimeout(r, 600));
      console.info("Modo demonstração. Dados que seriam enviados:", dados);
    }
    form.reset();
    setStatus(`Pedido recebido, ${dados.nome.split(" ")[0]}! Vamos confirmar seu horário pelo WhatsApp.`, "ok");
  } catch (err) {
    setStatus("Não conseguimos enviar agora. Tente de novo ou chame no WhatsApp.", "err");
  } finally {
    btn.disabled = false;
  }
});
