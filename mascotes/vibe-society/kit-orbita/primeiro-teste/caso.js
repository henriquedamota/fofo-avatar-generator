// O formulário da bancada é fixo. A única variável é a chave lida na origem.
globalThis.CasoOrbita = (() => {
  const caso = 'orbita/formulario-planilha/v1';
  const formulario = Object.freeze({email_contato: 'oficina@example.org'});
  const opcoes = Object.freeze(['email', 'email_contato', 'endereco']);
  function executar(origem) {
    if (!opcoes.includes(origem)) throw new Error('Escolha um campo disponível.');
    const valor = formulario[origem];
    return valor ? [{email: valor}] : [];
  }
  function registrar(origem, nota = '') {
    if (typeof nota !== 'string' || nota.length > 280) throw new Error('Use até 280 caracteres na observação.');
    return {caso, origem, linhas: executar(origem), nota: nota.trim()};
  }
  function conferir(dados) {
    if (!dados || dados.caso !== caso) throw new Error('Escolha uma contribuição de O primeiro teste.');
    if (typeof dados.nota !== 'string') throw new Error('A contribuição precisa de uma observação de texto.');
    const prova = registrar(dados.origem, dados.nota);
    if (JSON.stringify(dados.linhas) !== JSON.stringify(prova.linhas)) throw new Error('A saída do arquivo difere da repetição local.');
    return prova;
  }
  return Object.freeze({caso, formulario, opcoes, executar, registrar, conferir});
})();
