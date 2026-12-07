# O primeiro teste

Campanha da VibeSociety com Órbita, a esfera cobalto de anel mandarina. A pergunta “O que você colocou para funcionar?” vem da identidade da comunidade. Esta edição usa um experimento construído para a bancada. O endereço é de demonstração e a pessoa retratada é uma personagem gerada com IA.

## Arquivos para usar

| Uso | Mestre | Saída |
|---|---|---|
| Contar o caso | [Landing](index.html), [estilos](ensaio.css) | HTML navegável com filme e descrição |
| Repetir e devolver o resultado | [Bancada](repetir.html), [regra do caso](caso.js), [interação](bancada.js) | JSON portátil gerado na bancada |
| Publicar no Instagram | [Composição das três telas](carrossel/index.html), [estilos](carrossel/pecas.css) | [Três PNGs de 1080 × 1350](carrossel/pecas.zip) |
| Convidar para a prática | [Mestre do story](oficina.html) | [PNG de 1080 × 1920](oficina.png) |
| Exibir o filme | [Montagem de três planos](filme.html), [fotogramas e prompts](fotogramas/direcao.md) | [MP4 de 12 s, 1280 × 720](primeiro-teste.mp4) |

## Reproduzir as peças

Execute `node exportar.mjs` nesta pasta com Node.js, Playwright, Chrome, FFmpeg e zip. Para usar uma instalação de Playwright existente, defina `PLAYWRIGHT_MODULE` com seu caminho absoluto. `CHROME_BIN` permite escolher o executável do navegador. Os fotogramas em WebP são os mestres fotográficos usados nas composições. O PDF do guia inclui a direção dos três planos na página 21.

## Preparar o post

Use as peças na ordem 01, 02, 03. A legenda pode acompanhar as três peças.

> O formulário chegou. A planilha ficou vazia. Mudamos a leitura de email para email_contato e a primeira linha apareceu. Abra a bancada de O primeiro teste e repita a tentativa. O que aconteceu quando você trocou o campo?
>
> Ensaio da VibeSociety com dados de demonstração e imagens ilustrativas geradas com IA.

Ao publicar, inclua um link acessível à versão hospedada da bancada na legenda ou no adesivo de link do story, conforme o canal. O site deste pacote abre localmente. O filme tem três cortes de quatro segundos e se sustenta sem som.

## Conferência

A leitura de email retorna zero linhas. A leitura de email_contato retorna uma linha com oficina@example.org. A bancada reexecuta o campo de origem ao abrir cada contribuição e rejeita um resultado incompatível. O reconhecimento do gesto e a facilidade de uso por membros da comunidade ainda dependem de observação com participantes.

Para repetir a conferência de interação no computador, execute `node verificar.mjs` nesta pasta com a mesma instalação de Playwright e Chrome usada na exportação. O percurso cobre 390 e 1366 px, seleção por teclado, zero e uma linha, mudança de variável, exportação, reabertura em outra sessão, arquivo inválido e edição do caderno depois da conclusão.

Na revisão visual, o reflexo da grade no primeiro plano localiza o problema. Ao cobrir a grade e as legendas, o visor e o anel continuam identificando Órbita. A inclinação sozinha sugere atenção, mas a causa exata depende do reflexo. A mão no segundo plano atribui o ajuste à pessoa. O cenário, a ferramenta e a pergunta final aproximam a história da prática de mostrar projetos na VibeSociety. Essa leitura é uma avaliação editorial.
