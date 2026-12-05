# Green Hill — terreno e sensores (0.5.0)

`web/terrain.js` lê a ROM REV00 qualificada. Nenhum dado gráfico ou ROM é distribuído no repositório.

| Dado | Offset ROM |
|---|---|
| Layout FG / BG | 0x68C7E / 0x68F62 |
| Blocos Enigma / chunks Kosinski | 0x3BCF2 / 0x3F09A |
| Arte Nemesis principal / secundária | 0x3C692 / 0x3DCF2 |
| Paleta GHZ / Sonic | 0x23A8 / 0x2388 |
| Índice de colisão | 0x64A00 |
| Ângulos | 0x62900 |
| Alturas normais / rotacionadas | 0x62A00 / 0x63A00 |

O layout possui 48×5 chunks de 256 pixels. O compositor aplica blocos de 16 pixels, tiles, flips, paletas e prioridade; compõe planos e sprite no Canvas. Parallax e câmera são uma implementação parcial, sem comparação independente de framebuffer. A animação de tiles decorativos está incompleta.

## Comparação independente

`verify-terrain.py` executa FindFloor (0x149CE), FindFloor2 (0x14A74), FindWall (0x14B0C), FindWall2 (0x14BB4) e FindNearestTile (0x1495C) da ROM original em Unicorn/M68000. Carrega chunks e layout nos endereços de RAM originais e compara distância assinada e ângulo com JavaScript. Não substitui as rotinas de colisão do oráculo.

26.939 consultas determinísticas cobrem varreduras normais/invertidas, bordas e coordenadas amostradas ao longo da GHZ. Zero divergências. Houve 3.361 consultas de chão e 166 de parede com ângulo escrito. Isso não é cobertura exaustiva. O flag do objeto para passar atrás de loops não foi implementado.

Solidez superior (bit 13) e lateral/inferior (bit 14) são distintas. O primeiro trecho tem muito terreno sólido apenas por cima; não acrescentamos paredes onde os dados originais não as definem.

## Integração candidata

`play.js` integra dois sensores nos pés, sensores laterais e superiores, projeção de velocidade por ângulo e colisão horizontal em subpassos. O início é X=80,Y=944. Há limite artificial em X=1012 para encerrar os primeiros 1024 pixels, antes dos obstáculos que dependem de objetos ainda ausentes. A câmera acompanha e uma queda fora do mapa reinicia o trecho.

`verify-section.mjs` verifica caminhada e pulos em 600 ticks, contato dos pés, estados finitos, limite, altura variável e repetibilidade. Não executa o motor original: esses testes são regressões da integração. O marco 0.6 acrescenta a comparação de movimento por tick descrita abaixo; câmera e animação ainda não têm essa validação. Não há adesão a loops, plataformas/objetos, inimigos ou áudio. Anéis e HUD de estudo estão disponíveis (RINGS.md). O marco não constitui um port completo nem uma recompilação automática do jogo.

## Enquadramento (0.5.1)

A câmera posiciona o centro do Sonic no chão a 136 pixels do topo, 40 pixels abaixo do marco anterior (cerca de 18% da altura). A câmera inicial passa a Y=808. O limite superior de acompanhamento aéreo passa de 40 para 80 pixels, preservando a folga inicial no pulo. Isso altera o enquadramento, sem mudar coordenadas do terreno ou física; continua uma câmera parcial, sem alegar equivalência à original.

## Atualização de movimento (0.6.0)

A integração agora também possui comparação independente em 17 replays (3.740 estados), descrita em PLAY.md. Isso substitui a ausência de comparação integrada do marco 0.5 para esses cenários específicos; não altera os limites de cobertura de loops, plataformas e motor completo.

## Ampliação (0.7.0)

O trecho atual vai a 1856 pixels, com ponte flexível e Motobug. Isso substitui o limite de 1024 do marco 0.5 descrito acima. A física de loops continua ausente, por isso a seção para antes da parede curva. Veja OBJECTS.md.
