const prefix = 'vibe-design-';

function load(key) {
  try { return localStorage.getItem(prefix + key) || ''; }
  catch { return ''; }
}

function save(key, value) {
  try { localStorage.setItem(prefix + key, value); return true; }
  catch { return false; }
}

const notebook = ['entrada', 'mudanca', 'saida'];
const fields = () => notebook.map(key => load(key).trim());
const complete = () => fields().every(Boolean) && load('concluido') === JSON.stringify(fields());
if (load('concluido') === 'sim' && fields().every(Boolean)) save('concluido', JSON.stringify(fields()));
function refreshMilestone() {
  for (const el of document.querySelectorAll('[data-milestone]')) el.hidden = !complete();
  for (const el of document.querySelectorAll('[data-incomplete]')) el.hidden = complete();
}

for (const box of document.querySelectorAll('[data-choice]')) {
  for (const radio of box.querySelectorAll('input')) {
    radio.checked = radio.value === load(box.dataset.choice);
    radio.onchange = () => save(box.dataset.choice, radio.value);
  }
}

for (const field of document.querySelectorAll('[data-save]')) {
  const key = field.dataset.save;
  field.value = load(key);
  field.oninput = () => {
    const saved = save(key, field.value);
    if (notebook.includes(key)) {
      save('concluido', '');
      document.querySelector('[data-draft-status]').textContent = saved
        ? 'Rascunho salvo neste navegador.' : 'O navegador bloqueou o armazenamento. Copie suas notas antes de sair.';
    }
  };
}
const draft = document.querySelector('[data-draft-status]');
if (draft && fields().some(Boolean)) draft.textContent = 'Rascunho recuperado neste navegador.';
for (const el of document.querySelectorAll('[data-read]')) {
  const value = load(el.dataset.read);
  if (value) el.textContent = value;
}

for (const button of document.querySelectorAll('[data-action]')) {
  const status = button.nextElementSibling;
  const action = button.dataset.action;
  const messages = {rascunho: 'Rascunho guardado neste navegador.', oficina: 'Interesse registrado neste dispositivo.', concluido: 'Etapa registrada neste dispositivo.'};
  if (action === 'concluido' ? complete() : load(action)) status.textContent = messages[action];
  button.onclick = () => {
    if (action === 'rascunho' && !load('pergunta').trim()) {
      status.textContent = 'Descreva a tentativa antes de guardar.';
      return;
    }
    if (action === 'concluido' && !fields().every(Boolean)) {
      const labels = ['entrada usada', 'mudança', 'resultado observado'];
      status.textContent = 'Volte ao caderno e preencha ' + labels.filter((_, index) => !fields()[index]).join(', ') + '.';
      return;
    }
    const saved = save(action, action === 'concluido' ? JSON.stringify(fields()) : 'sim');
    status.textContent = saved ? messages[action] : 'Armazenamento bloqueado. Copie suas notas antes de sair.';
    refreshMilestone();
  };
}
refreshMilestone();
window.addEventListener('pageshow', refreshMilestone);
window.addEventListener('storage', refreshMilestone);
