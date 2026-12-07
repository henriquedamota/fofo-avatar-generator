// Execute no pacote extraído ou na pasta original usando Node.js, Playwright e Chrome.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const pasta = dirname(fileURLToPath(import.meta.url));
const alvo = arquivo => pathToFileURL(join(pasta, arquivo)).href;
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch(process.env.CHROME_BIN ? {executablePath:process.env.CHROME_BIN} : {channel:'chrome'});
try {
  for (const width of [390, 1366]) {
    const contexto = await browser.newContext({viewport:{width,height:850},reducedMotion:'reduce'});
    const pagina = await contexto.newPage();
    pagina.setDefaultTimeout(4500);
    const erros = [];
    pagina.on('pageerror', error => erros.push(error.message));
    for (const arquivo of ['../entrega.html', 'index.html', 'carrossel/index.html', 'repetir.html']) {
      await pagina.goto(alvo(arquivo));
      await pagina.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.images].map(img => img.decode()));
        if (document.documentElement.scrollWidth > innerWidth) throw Error('Rolagem horizontal em ' + location.pathname);
      });
    }

    await pagina.goto(alvo('carrossel/index.html'));
    await pagina.getByRole('link', {name:'Repetir este teste',exact:true}).focus();
    await pagina.keyboard.press('Enter');
    await pagina.getByRole('heading', {name:'Faça a linha chegar.'}).waitFor();
    const campo = pagina.getByLabel('Campo lido na origem');
    const botao = pagina.getByRole('button', {name:'Executar teste'});
    const exportar = pagina.getByRole('button', {name:'Baixar contribuição'});
    assert(await exportar.isDisabled());
    await botao.click();
    assert.equal(await pagina.locator('#total').textContent(), '0 linhas recebidas');
    await pagina.getByLabel('Sua observação').fill('Campo ausente');
    await campo.selectOption('email_contato');
    assert(await exportar.isDisabled());
    assert.equal(await pagina.getByLabel('Sua observação').inputValue(), '');
    await botao.click();
    assert.equal(await pagina.locator('#valor').textContent(), 'oficina@example.org');
    await pagina.getByLabel('Sua observação').fill('Linha conferida');
    const baixando = pagina.waitForEvent('download');
    await exportar.click();
    const arquivo = readFileSync(await (await baixando).path());
    await campo.selectOption('email');
    assert.equal(await pagina.getByLabel('Sua observação').inputValue(), 'Campo ausente');

    const outro = await browser.newContext();
    const autor = await outro.newPage();
    await autor.goto(alvo('repetir.html'));
    await autor.getByText('Recebi uma contribuição').click();
    const enviar = buffer => autor.locator('#arquivo').setInputFiles({name:'contribuicao.json',mimeType:'application/json',buffer});
    await enviar(Buffer.from('{'));
    await autor.getByText('O arquivo precisa conter JSON válido.').waitFor();
    const alterado = JSON.parse(arquivo);
    alterado.linhas = [];
    await enviar(Buffer.from(JSON.stringify(alterado)));
    await autor.getByText('A saída do arquivo difere da repetição local.').waitFor();
    await enviar(arquivo);
    await autor.locator('#leitura').filter({hasText:'Linha conferida'}).waitFor();
    await outro.close();

    const telas = '../app/screens/';
    await pagina.goto(alvo(telas + 'marco.html'));
    assert(await pagina.locator('[data-milestone]').isHidden());
    await pagina.goto(alvo(telas + 'conclusao.html'));
    await pagina.getByText('Registrar conclusão local').click();
    await pagina.getByText('Volte ao caderno', {exact:false}).first().waitFor();
    assert(await pagina.getByText('Ver o marco do projeto').isHidden());
    await pagina.getByText('Voltar ao caderno').click();
    for (const [id, value] of Object.entries({entrada:'Formulário',mudanca:'Li email_contato',saida:'1 linha'})) {
      await pagina.locator('[data-save="' + id + '"]').fill(value);
    }
    await pagina.reload();
    assert.equal(await pagina.locator('[data-save="saida"]').inputValue(), '1 linha');
    await pagina.getByText('Revisar conclusão').click();
    await pagina.getByText('Registrar conclusão local').click();
    await pagina.getByText('Ver o marco do projeto').click();
    await pagina.getByRole('heading', {name:'Um teste documentado.'}).waitFor();
    await pagina.getByText('Abrir meu registro').click();
    await pagina.locator('[data-save="saida"]').fill('');
    await pagina.goto(alvo(telas + 'marco.html'));
    assert(await pagina.locator('[data-milestone]').isHidden());
    assert.deepEqual(erros, []);
    await contexto.close();
    console.log(width + ' px · navegação, devolução entre sessões, recuperação de erro, rascunho e acesso ao marco passaram.');
  }
} finally {
  await browser.close();
}
