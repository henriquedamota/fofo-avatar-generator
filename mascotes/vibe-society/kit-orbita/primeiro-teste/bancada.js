const {opcoes, executar, registrar, conferir} = globalThis.CasoOrbita;
const byId = id => document.getElementById(id);
const chave = byId('origem');
const nota = byId('nota');
const status = byId('estado');
let registro;
const observacoes = new Map();
nota.oninput = () => observacoes.set(chave.value, nota.value);
function desatualizar() {
  registro = undefined;
  nota.value = observacoes.get(chave.value) || '';
  byId('exportar').disabled = true;
  byId('resultado').hidden = true;
  status.textContent = 'Mudança pronta. Execute para ver a saída.';
}
chave.onchange = desatualizar;
byId('executar').onclick = () => {
  registro = registrar(chave.value);
  const ok = registro.linhas.length > 0;
  byId('total').textContent = ok ? '1 linha recebida' : '0 linhas recebidas';
  byId('valor').textContent = ok ? registro.linhas[0].email : 'Planilha vazia';
  byId('origem-lida').textContent = registro.origem;
  byId('resultado').hidden = false;
  byId('exportar').disabled = false;
  status.textContent = ok ? 'Teste executado. A planilha recebeu o endereço.' : 'Teste executado. Esse campo está ausente na entrada. Experimente email_contato.';
};
byId('exportar').onclick = () => {
  if (!registro) return;
  const dados = registrar(registro.origem, nota.value);
  const url = URL.createObjectURL(new Blob([JSON.stringify(dados, null, 2)], {type:'application/json'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'contribuicao-orbita.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  status.textContent = 'Arquivo preparado. Envie-o a quem iniciou o teste.';
};
byId('arquivo').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  const resposta = byId('leitura');
  try {
    if (file.size > 12000) throw new Error('Escolha o pequeno JSON exportado pela bancada.');
    let dados;
    try { dados = JSON.parse(await file.text()); }
    catch { throw new Error('O arquivo precisa conter JSON válido.'); }
    const lido = conferir(dados);
    resposta.textContent = 'Contribuição conferida. Campo “' + lido.origem + '”. ' +
      (lido.linhas.length ? '1 linha recebida com ' + lido.linhas[0].email + '.' : '0 linhas recebidas.') +
      (lido.nota ? ' Observação de quem repetiu: ' + lido.nota : '');
  } catch (error) {
    resposta.textContent = error.message;
  }
  event.target.value = '';
};
for (const origem of opcoes) chave.add(new Option(origem, origem));
byId('base').textContent = executar('email').length + ' linhas';
