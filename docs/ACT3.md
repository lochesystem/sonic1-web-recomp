# Green Hill Act 3, Eggman e cápsula — 0.13.0

> Histórico do incremento 0.13.0. Fases especiais e coleção de esmeraldas foram antecipadas em [0.14.0](SPECIAL.md).

Incremento da P3, acompanhado em [#12](https://github.com/lochesystem/sonic1-web-recomp/issues/12). Os resultados do Act 2 agora abrem o Act 3 jogável, preservando vidas, pontuação e limiar da próxima vida extra. O percurso termina na arena, batalha de oito acertos, fuga do Eggman, botão da cápsula, animais e bônus. A versão termina em **GREEN HILL CLEAR**; Marble Zone ainda não está implementada.

## Como testar

Atualize a página, confira **0.13.0** e selecione **Green Hill — testar Act 3**. Também existe seleção direta no experimento Super Sonic; Start continua começando pelo Act 1 para jogar os três atos em sequência. Teclado, toque e GameSir usam os mesmos controles já disponíveis.

Atravesse as plataformas, espinhos giratórios e caminhos altos/baixos. Nas paredes quebráveis, ganhe velocidade e solte a direção ao apertar ↓ para entrar em rolamento. Ative os checkpoints; o último fica antes da arena. Ao chegar, a câmera trava e toca a música do chefe. Use as duas plataformas para saltar em bola contra a nave. São oito acertos, separados pelo intervalo de proteção do Eggman. A bola pendular causa dano; a forma dourada continua protegida de contato, mas não de abismos/tempo.

Depois de derrotá-lo, espere a fuga e vá à direita. Pule e aterrisse no botão no topo da cápsula. Ela explode, abre e liberta os animais; os resultados aparecem depois que eles saem. Vidas/pontos são mantidos até a tela de conclusão. Reiniciar ou Start nessa tela começa novamente o cenário selecionado. O cache da ROM não guarda o progresso da partida.

## Dados qualificados REV00

| Dado | Endereço / valor |
|---|---|
| Layout Act 3 / objetos | `$68E40` / `$6BB5E` |
| Início | X=80, Y=944 |
| Início da câmera da arena | X=`$2960`, Y=`$300` |
| Limite direito após fuga | `$2AC0` |
| Cápsula / botão | X=11104, Y=930 / 893 |
| Mapa / arte Eggman | `$17D0C` / `$5CC62` |
| Âncora / arte armas | `$17DD4` / `$5D4C6` |
| Bola / arte | `$81AA` / `$2F6B6` |
| Cápsula / arte | `$1AD74` / `$5D7B0` |
| Espinhos giratórios / arte | `$7DF8` / `$2FAE4` |
| Música chefe / som de acerto | `$8C` / `$AC` |

Objetos vêm do layout original: quatro pontes, dois pêndulos, 17 plataformas, doze bordas que desabam, quatro conjuntos de espinhos giratórios, doze segmentos de parede quebrável, quatro checkpoints, monitores, molas e inimigos do ato. Arte, mapas e sons são extraídos da ROM local; nenhum asset ou ROM foi incluído no repositório.

O chefe tem estados de entrada, aproximação, espera, movimento, explosão, recuperação e fuga. Temporizadores/velocidades seguem a referência BGHZ. A nave oscila com CalcSine; os elos estendem até o raio 96 e o balanço usa aceleração ±8, velocidade limite ±512 e ângulo 16 bits. O acerto dá proteção de 32 quadros; a derrota concede 1.000 pontos. O limite da arena abre progressivamente na fuga. Morrer recria o ato/checkpoint e a batalha, sem manter dano anterior no chefe.

A cápsula conserva solidez antes da abertura, exige apoio no botão e fica bloqueada durante o combate. Após 60 quadros de explosões, abre, solta oito animais com atrasos e acrescenta animais a cada oito quadros durante a fase seguinte de 150 quadros. Os resultados aguardam a saída deles. A apresentação, trajetórias/remoção de animais e explosões são uma integração Canvas com simplificações; não equivalem ao agendador/RNG original.

## Evidências e reprodução

```sh
npm run check
npm run progress:check
node tools/verify-ghz3.mjs /caminho/sonic1.bin
python3 tools/verify-ghz3-primitives.py /caminho/sonic1.bin
node tools/verify-ghz1.mjs /caminho/sonic1.bin
node tools/verify-ghz2.mjs /caminho/sonic1.bin
node tools/verify-practice.mjs /caminho/sonic1.bin
node tools/verify-gamepad.mjs /caminho/sonic1.bin
```

- [Integração](../evidence/ghz3-integration.json): uma partida desde Act 3 e campanha contínua Acts 1 → 2 → 3 até conclusão, somente com comandos normais, sem injetar posição, velocidade, poderes ou vidas. Ambas derrotam o chefe e abrem a cápsula com três vidas. O piloto é exclusivamente ferramenta de teste; não existe assistência automática na partida publicada. Uma rota de teste não cobre todos os caminhos.
- Fixtures separadas injetam estados para conferir intervalo entre acertos, dano/anéis da bola, proteção dourada, morte/retomada no checkpoint, bloqueio da cápsula e quadros gráficos. Não confundir essas fixtures com as partidas contínuas.
- [Oráculo independente](../evidence/ghz3-primitives.json): 1.024 quadros de `GBall_Move@$7B7A` executados em Unicorn/M68000, incluindo CalcSine e posicionamento dos elos. Ângulo, velocidade, direção e 6.144 coordenadas coincidem. Cobertura limitada à bola totalmente estendida; não comprova toda a nave, combate ou agendamento.
- Regressões dos Acts 1/2, controlador, gamepad, Super Sonic, Spin Dash e poderes passam. A suíte independente de P1 mantém 1.636 casos/15.106 estados sem divergências nos campos cobertos.

Pesquisa: s1disasm `b98f6637dd691cabcd18de1126a7b13425f32219`, com correspondência binária dos arquivos e mapas com a REV00 qualificada. Gameplay continua tradução manual JavaScript; áudio executa apenas o subsistema de som original em WASM.

## Aceite restante

GHZ-03 e GHZ-04 ficam **em andamento**: comparação ampliada de rotas, limites verticais dinâmicos antes da arena, prioridade de sprites, hitboxes/simultaneidade, agendamento/respawn de objetos, coreografia de nave/cápsula/animais e sincronização exata de áudio ainda abertas. O enquadramento do laboratório mantém seu deslocamento vertical de 40 px fora da arena. Não há comparação integral de framebuffer/VDP ou jogo inteiro. Uso prolongado no celular continua precisando do aceite do usuário.

A saída desta versão é uma tela de conclusão da Green Hill, não uma transição já implementada à Marble. Fases especiais, Esmeraldas, savegame e continue permanecem futuros. Os pesos/pontos do rastreador não foram alterados. Próximo conteúdo: Marble Zone dentro de P4, preservando as pendências de fidelidade/aceite da P3.
