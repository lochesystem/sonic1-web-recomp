# Green Hill Diorama — 0.15.0

Experimento isolado em [#diorama-lab](https://lochesystem.github.io/sonic1-web-recomp/#diorama-lab). Serve para decidir se vale seguir com uma apresentação 3D antes de investir em modelos ou converter uma fase inteira. Não altera a campanha nem representa avanço na fidelidade do port original.

## O que experimentar

Carregue a ROM habitual e clique em **Iniciar / reiniciar teste** na seção **Green Hill Diorama**. Compare **Diorama inclinado**, **Lateral** e **Outro ângulo**, inclusive com a partida pausada. Ande, pule, colete anéis, atravesse a ponte e ataque Motobugs. O percurso usa os primeiros 2.112 pixels do Act 1. Tela cheia e os controles de toque continuam disponíveis. No painel de controle externo, escolha **Green Hill Diorama 3D**; Start inicia/pausa e o botão de pulo mantém o mapeamento salvo.

## Como foi feito

Renderizador WebGL próprio, sem bibliotecas/CDNs adicionais. Tiles, chunks, paletas e sprites vêm da ROM local validada. As bordas expostas de uma grade visual de 8 pixels recebem 112 pixels de profundidade; a arte original compõe frente e verso. O teste mantém Sonic, anéis, Motobugs e ponte em quads com os sprites originais, animação e transparência. Três câmeras ortográficas mostram a profundidade. A câmera segue Sonic, com fundo distante obtido dos tiles da Green Hill.

A simulação continua em `PlayLab`/`newGame('opening')`, incluindo colisões, velocidades, coleta, ponte, dano e áudio. A grade de 8 pixels só produz geometria; não substitui os sensores de colisão. Uma única seção recebe comandos por vez. O botão de transformação só atua na seção Super Sonic. Sem WebGL, o trecho permanece em 2D; perda de contexto também retorna ao 2D e pede recarregamento para tentar 3D novamente.

Inspiração: [DramaticShapeVoxelMod](https://github.com/absol89/DramaticShapeVoxelMod), um mod Lua/LÖVE do Pokémon Gen1Recomp. A ideia reaproveitada é dar volume ao terreno e preservar personagens como sprites; este protótipo não usa seu código nem é uma integração com o mod.

## Limites e decisão

Não é Sonic totalmente modelado em voxels: personagens, palmeiras e decoração são planos. Sem movimentação no eixo de profundidade, câmera livre, iluminação física, modelos de árvores ou conversão dos atos completos. A profundidade uniforme e as bordas de 8 pixels são escolhas de protótipo, sujeitas à avaliação visual. A montagem ocorre localmente no carregamento da ROM; a velocidade depende do aparelho. A versão 2D original permanece disponível para comparação.

Se não agradar, é possível remover a seção e `web/diorama.js`, retirando o hook de apresentação e o registro do terceiro laboratório, sem refazer física, fases ou extração de recursos.

## Evidências reproduzíveis

- `node tools/verify-diorama.mjs caminho/sonic1.bin`: 1.001 células sólidas amostradas, 634 faces expostas, 3.816 vértices; dados finitos, UVs limitadas, atlas e texturas dentro dos orçamentos, 90 chamadas de desenho nas três câmeras e liberação de recursos. Usa adaptador WebGL; não comprova compilação em GPU nem qualidade visual.
- `node tools/verify-gamepad.mjs caminho/sonic1.bin`: roteamento exclusivo das três seções, Start/movimento/pausa no diorama, transformação restrita ao Super Sonic, remapeamento, foco e desconexão com amostras simuladas da Gamepad API.
- `node tools/verify-practice.mjs caminho/sonic1.bin`: regressões do controlador, ponte, combate, pausa, seleção de atos/especiais e cenários de loop.
- `npm run check` e `npm run progress:check`.

A avaliação estética e o teste no GameSir físico/celular pertencem ao aceite do experimento.
