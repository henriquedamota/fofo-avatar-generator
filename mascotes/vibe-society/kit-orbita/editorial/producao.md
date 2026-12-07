# Produção do Órbita

A esfera cobalto, o anel mandarina e a referência de personagem foram escolhidos por Henrique. As quatro cenas da edição 02 e as oito acrescentadas na edição 03 compõem a biblioteca. Os novos usos são propostas editoriais. A conversa e os conteúdos de curso e evento são ilustrativos.

## Imagens

Cada PNG em `poses/` é um mestre da cena, acompanhado do WebP de mesmo nome. Os mestres são de 1254 × 1254 ou 1536 × 1024 px. Receber, Examinar, Ajustar e Celebrar têm cenário. Para uma composição transparente, use o recorte de referência em `site/`. Para reproduzir a direção de uma cena, envie a imagem `identidade/orbita/render.png` como referência e combine a orientação comum e o prompt específico em `poses/direcao.json`.

Os SVGs em `movimento/` são os estados editoriais desta edição. Para a documentação técnica do gerador, a ficha e seus SVGs originais permanecem em `identidade/orbita/`. A página principal do kit oferece os arquivos de uso.

## Fonte e marca

Os dados de marca vieram do projeto VibeSociety, nos arquivos `src/brand/theme.json`, `src/brand/identity.ts` e `public/mark.svg`. A Satoshi é de Deni Anggara / Indian Type Foundry. Os PDFs, os PNGs e o espécime vetorial preservam o desenho da fonte. Para editar em outro computador, use a sua instalação da Satoshi ou coloque o WOFF2 oficial em `marca/fontes/Satoshi-Variable.woff2`. O projeto VibeSociety guarda o arquivo original em `public/fonts/`. A licença acompanha o kit. O ZIP distribui as peças e os editáveis. O arquivo instalável da fonte é obtido separadamente em [Fontshare](https://www.fontshare.com/fonts/satoshi). O HTML usa a fonte do sistema como alternativa de leitura.

## Recriar os arquivos

1. Ajuste `aplicacoes/landing.html`, `aplicacoes/whatsapp.html`, `instagram/post.html` ou `instagram/story.html`. O estilo das quatro peças está em `aplicacoes/canais.css`. Na raiz do kit, rode `node editorial/exportar-pecas.mjs` com Playwright e Google Chrome locais. Se o Playwright estiver em outro projeto, indique o caminho absoluto da instalação em `PLAYWRIGHT_MODULE`. O script aguarda a fonte e as imagens.
2. Edite `editorial/livro.html`, `editorial/prancha.html`, `editorial/edicao.css` ou `brand.json`. Na raiz do Fofo, rode os comandos abaixo.
3. Refaça a prévia da prancha com Poppler, na raiz do kit. As prévias são imagens de consulta. O HTML preserva o texto selecionável e a animação dos vetores.

```sh
npm run brand:kit -- mascotes/vibe-society/kit-orbita/brand.json --pdf
npm run brand:kit -- mascotes/vibe-society/kit-orbita/brand.json --check
```

```sh
pdftoppm -png -singlefile -scale-to 1800 moodboard.pdf moodboard
```

O feed é exportado em 1080 × 1350, o story em 1080 × 1920, a landing em 1440 × 850 e 390 × 844, e o estudo de conversa em 390 × 720. Confira no celular o rosto dentro da máscara circular, a mensagem ao lado da imagem e o respiro na chamada do story.

## Entrega integral · edição 03

Abra `entrega.html` para navegar pelas nove famílias. Os capítulos 7 a 10 do guia atual compõem a prancha das doze poses. As quatro primeiras têm cenário; os demais mestres foram dirigidos como recortes para composição. A coleção em `figurinhas/serie/` tem doze reações com seus próprios rótulos. As três figurinhas da edição anterior continuam disponíveis.

O símbolo vigente vem da marca do portal. O logotipo foi composto em Satoshi e convertido em curvas. Os SVGs de `logo/` são os mestres editáveis das assinaturas desta edição. Os PNGs preservam a proporção desses desenhos. O manifesto PWA contém a configuração de instalação para integração a um site. Telas, canais adicionais e cenários de oficina são propostas de design.

Com Chrome, Playwright, Python 3, ImageMagick e librsvg locais, na raiz do kit rode `node editorial/exportar-pecas.mjs` para os 24 templates e os exemplos anteriores, `python3 editorial/exportar-plataformas.py` para logos e dispositivos e `node editorial/exportar-figurinhas.mjs` para as reações. O arquivo `editorial/formatos.json` relaciona os templates, dimensões e saídas. Os dois comandos Node aceitam `PLAYWRIGHT_MODULE`. Para regenerar a prancha, extraia as páginas 7, 8, 9 e 10 do PDF do guia e reúna-as nessa ordem.

Na raiz do Fofo, execute `npm run brand:entrega -- mascotes/vibe-society/kit-orbita/entrega.json --pack mascotes/vibe-society/kit-orbita.zip`. O arquivo da fonte de uso local está excluído da distribuição. Para verificar um pacote existente, use `--zip` no lugar de `--pack`.

A edição de campanha acrescenta o [piloto O primeiro teste](../primeiro-teste/index.html). Seus [mestres e instruções de exportação](../primeiro-teste/producao.md) acompanham a entrega. A direção dos planos está na página 21 do guia.
