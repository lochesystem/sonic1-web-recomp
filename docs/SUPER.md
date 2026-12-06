# Experimento Super Sonic — 0.11.3

Seção separada **Super Sonic — teste dourado**, acessível em `#super-lab`. Usa a ROM local já validada, sem exigir Sonic 2 nem modificar o arquivo. A partida original, o título e o extrator continuam azuis.

A referência enviada mostra Super Sonic de Sonic 2, em folha creditada a Grim. Foi usada como referência de aparência; a imagem e seus recortes não foram incorporados ao site. Esta entrega aplica uma paleta experimental aos sprites de Sonic 1: troca apenas as quatro entradas azuis (2–5) por três rampas amarelo/dourado/creme, animadas. Mantém preto, branco, pele e vermelho. Preserva os 88 quadros, transparência, origem e dimensões originais. Não replica os espinhos erguidos, poses exclusivas ou mecânicas do Super Sonic de Sonic 2.

## Como experimentar

1. Carregue sua ROM ou use a cópia validada neste navegador.
2. Role até **Super Sonic — teste dourado**. Compare original e recolorido em caminhada, corrida, pulo/bola ou todos os quadros.
3. Clique **Jogar com esta aparência** para iniciar Green Hill Act 1 nessa seção; também há dois cenários de loop.
4. Use o botão **Voltar ao Sonic azul** / **Transformar em Super Sonic**, inclusive durante o movimento. A cor transita e uma onda de luz acompanha a troca. Partículas orbitam a aparência dourada.
5. Setas, Espaço/Z e botões de toque controlam o Sonic; P ou o botão de pausa congela a partida e os efeitos. Iniciar outra seção troca o controlador ativo e começa sua partida. A partida anterior fica parada até ser reiniciada.

Enquanto dourado, Sonic recebe o poder do monitor de invencibilidade: estrelinhas, proteção contra inimigos/projéteis/espinhos e derrota de inimigos ao contato, inclusive andando. Abismos e limite de tempo continuam fatais. Voltar ao azul remove somente a proteção da transformação; um monitor temporário mantém seu próprio tempo restante. Não concede velocidade extra, esmeraldas, voo, novas hitboxes ou consumo de anéis. O HUD e os demais personagens mantêm suas cores originais. O efeito visual se desliga quando Sonic está morto e acompanha a visibilidade durante a proteção de dano.

## Implementação e validação

`web/super-sprites.js` define as rampas e o recolor por índice de paleta, reconstruindo a arte a partir dos mesmos DPLC/mapas. `web/super-lab.js` controla comparação, transição e a partida experimental. `PlayLab` aceita prefixo de controles e um renderizador de personagem; cada instância tem seus próprios estados, tela e entradas. O aplicativo ativa somente um controlador por vez.

```sh
npm run check
npm run progress:check
node tools/verify-super.mjs /caminho/sonic1.bin
node tools/verify-super-power.mjs /caminho/sonic1.bin
node tools/verify-practice.mjs /caminho/sonic1.bin
node tools/verify-ghz1.mjs /caminho/sonic1.bin
```

[Verificação do experimento](../evidence/super-verification.json): 88 quadros × 3 fases de paleta, com transparência/geometria preservadas e todos os pixels fora dos quatro azuis intactos. Mistura zero corresponde exatamente ao original; ROM e renderizador padrão permanecem iguais. Integração em adaptador DOM/Canvas verifica separação de partidas/teclado, troca de aparência sem alterar física/recursos, foco, pausa/retomada, retorno ao original e limpeza de eventos.

Os testes em Node não comprovam layout, áudio ou desempenho em celular. A aparência é experimental; não é validação de equivalência ao Super Sonic original. Este teste não altera os pontos do plano de port.

[Regressão do poder](../evidence/super-power-verification.json): contatos com cinco famílias, projéteis e espinhos; forma azul vulnerável; proteção além de 1.300 ticks; monitor temporário independente; estrelas e morte por abismo/tempo. Fixtures de integração com estados iniciais injetados, sem alegar equivalência ao motor inteiro.


## Spin Dash experimental (0.11.3)

Disponível nas duas aparências desta seção. Parado no chão, segure ↓ e aperte Espaço/Z para começar a girar. Cada novo toque aumenta a carga; manter pulo apertado não repete a carga. Soltar ↓ dispara rolando no sentido para o qual Sonic estava olhando. No celular, segure ▼ e toque Pular com outro dedo. O status mostra a carga. Pulo volta a funcionar normalmente depois de soltar e apertar novamente.

Carga máxima 8 unidades, com decaimento gradual, e saída de 8 a 12 px/quadro antes do atrito. Não começa no ar, ferido, em movimento rápido ou nas paredes/teto. Pausa, troca de seção e perda de foco cancelam a carga, evitando um disparo involuntário ao voltar. Morte/reinício limpam a carga. O tempo do ato continua contando durante o carregamento.

Usa animação de bola e som de rolamento já presentes na ROM de Sonic 1. É uma mecânica opcional inspirada no Spin Dash; não executa código nem contém sprites, poeira ou som de Sonic 2. A seção original permanece com rolamento do Sonic 1, sem Spin Dash.

```sh
node tools/verify-spin-dash.mjs /caminho/sonic1.bin
```

[Regressão de Spin Dash](../evidence/spin-dash-verification.json): carregamento estacionário, carga por novos toques/cap, lançamento nos dois sentidos, bola/raios, pulo após disparo, cancelamento, inelegibilidade no ar/em movimento/ferido, morte/tempo e reinício. Integração de toque e cancelamento por perda de foco no teste de dois controladores. Fixtures no terreno da ROM; não é comparação de equivalência com o Spin Dash de Sonic 2.
