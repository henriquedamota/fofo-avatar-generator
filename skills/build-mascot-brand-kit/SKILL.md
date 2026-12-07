---
name: build-mascot-brand-kit
description: Cria moodboard e brand book autorais para uma marca com mascote aprovado, e produz kits integrais com inventário Esh, arquivos por canal, produto, painel de mercado e ZIP verificado.
---

Para **kit completo, entrega integral ou paridade com o Esh**, abra o [fluxo de entrega integral](references/entrega-integral.md) antes de planejar a execução. O brand book e a prancha são duas partes desse inventário. Use o perfil para iniciar a produção, conferir e empacotar todas as famílias na mesma tarefa.

Recupere o mascote aprovado, a identidade em uso e o público do guia. Verifique quais decisões o próximo designer precisa tomar, por exemplo quando usar o símbolo ou o rosto do mascote, como anunciar um encontro ou como reconhecer o personagem em tamanho pequeno. Se houver uma referência de qualidade, compare os documentos renderizados. Reabra o kit existente quando a tarefa for uma revisão.

1. **Direção e peças.** Use [direct-mascot-brand](../direct-mascot-brand/SKILL.md) para construir a direção e a prancha. Com [produce-mascot-assets](../produce-mascot-assets/SKILL.md), componha os exemplos necessários para os canais atuais. Uma aplicação futura pode entrar como estudo identificado. Distinga escolhas aprovadas, padrões já em uso no produto e propostas desta edição.
2. **Roteiro do guia.** Para cada seção, escreva a decisão que ela ensina e escolha a prova visual. Uma regra de respiro pode ser medida em uma assinatura real. Um par entre um recorte correto e outro que corta o acessório explica o tamanho mínimo. Mostre uma escala tipográfica com textos do produto e a fonte carregada, uma combinação de cores aplicada e uma mensagem no momento em que o público a recebe. Para estados, associe cada gesto ao que aconteceu no canal. Adapte as seções ao briefing e ao acervo.
3. **Edição.** Preencha o [manifesto](references/manifest.md). Em um guia autoral, componha as páginas em `editorial.brandBook`, a prancha em `editorial.moodboard` e os estilos em `editorial.stylesheet`. O exportador reutiliza a ficha, as imagens e a paleta. O layout padrão serve para inventários rápidos e conferência. Organize capa, regras, demonstrações e aplicações segundo sua função; reserve espaço para ver as provas em escala útil. Disponibilize as fontes editáveis das peças produzidas e indique como recriá-las.
4. **Exportação.** Na raiz do Fofo, execute `npm run brand:kit -- caminho/brand.json --pdf` e `npm run brand:kit -- caminho/brand.json --check`. O PDF usa Chrome/Chromium local, configurável por `CHROME_BIN`. O comando sem essas opções gera HTML e tokens.
5. **Crítica e entrega.** Abra o HTML em desktop e celular e examine também as páginas rasterizadas do PDF. Confira a fonte realmente usada, os recortes, o contraste das combinações exibidas, a correspondência entre 3D e vetor e a legibilidade no canal. Tente reproduzir uma peça com o guia e seus editáveis. Se uma decisão depender de adivinhação, acrescente a demonstração que falta. Entregue links diretos para prancha e guia, atualizando galeria e pacote existentes se o pedido incluir o kit entregue.

O fluxo pode ser realizado por um único agente. Reaproveite as fontes do projeto ao revisar uma edição.

Para uma edição integral ou uma revisão de UI, UX e direção de arte, execute [produce-mascot-campaign](../produce-mascot-campaign/SKILL.md) a partir de um caso da marca. Faça o kit abrir pelas tarefas de quem o recebe e vincule o piloto ao guia. Confira que uma pessoa consegue localizar tanto o editável quanto a saída final.
