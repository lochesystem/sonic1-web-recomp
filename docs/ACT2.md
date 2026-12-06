# Green Hill Act 2 — 0.12.0

> Registro do incremento 0.12.0. Desde 0.13.0, Act 3, chefe e cápsula são jogáveis: [estado atual](ACT3.md). As referências abaixo à apresentação do Act 3 descrevem o limite daquela versão.

Primeiro incremento da P3: Act 2 jogável do início à placa, resultados e apresentação do Act 3. O resultado do Act 1 agora continua nessa partida, conservando vidas, pontuação e limiar da próxima vida extra. Anéis, tempo, checkpoint e poderes temporários reiniciam para o novo ato. Act 3 jogável, chefe e cápsula continuam nos próximos incrementos.

## Como testar

Selecione **Green Hill — começar pelo Act 1** para a sequência ou **Green Hill — testar Act 2** para começar diretamente no segundo ato. Ambas as seções, original e experimental, têm seleção de Act 2. Teclado, toque e controle externo continuam disponíveis. O experimento conserva as opções de forma dourada/invencibilidade e Spin Dash; o percurso original não recebe esses poderes extras.

Atravesse pontes, acompanhe o movimento dos pêndulos antes de saltar e ajuste a altura/duração dos pulos entre as plataformas grandes. Paredes quebráveis exigem contato lateral em bola com velocidade suficiente (pelo menos $480 em 8.8, ou 4,5 px/quadro); caminhar contra elas não basta. Experimente molas laterais e os monitores de velocidade e vida. Ative o checkpoint, perca uma vida e confira a retomada no Act 2. Passe pela placa e confira bônus/vidas/pontos antes da apresentação do Act 3.

## Dados e mecanismos

Todos os mapas, posições, sprites e sons continuam vindo da ROM REV00 local qualificada. Nenhum asset extraído é incluído no repositório.

| Dado REV00 | Endereço / valor |
|---|---|
| Layout do Act 2 | $68D74 |
| Posições de objetos | $6B5A0 |
| Início | X=80, Y=252 |
| Placa | X=8032 |
| Limite direito de câmera | $1EBF |
| Limite do jogador | X=8179 |
| Layout da apresentação do Act 3 | $68E40; início X=80, Y=944 |
| Mapa/arte dos pêndulos | $7C48 / $2F468 |
| Mapa/arte das paredes quebráveis | $D2B6 / $2FD3E |
| Arte de mola lateral | $3A462, usando quadros 3–5 do mapa $DD1A |

O inventário contém quatro pontes, três pêndulos, nove plataformas (quatro grandes do subtipo $A), quatro bordas que desabam, seis segmentos de parede quebrável, seis molas, 33 conjuntos de espinhos, onze pedras, 22 paredes laterais e um checkpoint. Os inimigos são seis Motobugs, doze Buzz Bombers, nove Choppers, quatro Crabmeats e onze Newtrons. Há dez monitores (incluindo velocidade e vida extra), 74 descritores de grupos de anéis, cinco bônus escondidos, placa e Giant Ring visual; entrada nos especiais continua em P5.

O runtime compartilha a implementação de GHZ por descritor de ato. Morte reinicia o ato atual; transição cria os objetos/anéis corretos do ato seguinte, sem reaproveitar posições de Act 1 no Act 2. Pêndulos usam o oscilador de frequência 8, CalcSine e os raios dos elos; plataformas grandes usam metade do deslocamento e a amostra anterior do oscilador. Paredes fragmentam nas oito peças do mapa, com velocidades da tabela da ROM. Molas laterais aplicam impulso horizontal e bloqueio breve de direção. Tênis rápidos dobram aceleração e velocidade máxima enquanto seu temporizador está ativo.

Também foram corrigidos dois problemas de integração: queda durante recuo de dano agora causa morte ao sair do mapa, em vez de permitir colisão com terreno após wrap vertical; a corrida depois da placa continua aplicando gravidade/aterrissagem. Trocar de Act 2 para os cenários isolados de loop restaura o terreno do Act 1.

## Evidências reproduzíveis

```sh
npm run check
npm run progress:check
node tools/verify-ghz1.mjs /caminho/sonic1.bin
node tools/verify-ghz2.mjs /caminho/sonic1.bin
python3 tools/verify-ghz2-primitives.py /caminho/sonic1.bin
python3 tools/verify-p1.py /caminho/sonic1.bin
node tools/verify-practice.mjs /caminho/sonic1.bin
node tools/verify-gamepad.mjs /caminho/sonic1.bin
node tools/verify-super.mjs /caminho/sonic1.bin
```

- [Integração de Act 2](../evidence/ghz2-integration.json): três execuções desde o início, com parâmetros diferentes de aproximação ao pêndulo. Usam somente comandos normais, sem injetar posição, velocidade, invencibilidade ou vidas. Chegam à placa/resultados e à apresentação do Act 3; uma ativa o checkpoint. Não representam enumeração de todas as rotas. Uma campanha contínua também completa Act 1 → Act 2, conferindo a passagem de vidas/pontuação e reset de anéis/tempo/checkpoint.
- Fixtures separadas verificam morte/retomada no checkpoint do Act 2, limiar de quebra e oito fragmentos da parede, mola lateral, monitores de tênis/vida, aceleração com tênis, morte ao cair ferido e novos quadros gráficos. Esses cenários injetam estados iniciais e não se confundem com as partidas contínuas.
- [Primitivas independentes](../evidence/ghz2-primitives.json): 516 posições de pêndulo (129 ângulos, dois raios e ambos os flips) contra `Swing_Move@$7B64`; 129 estados de posição vertical/atualização do oscilador contra `Plat_DownUp_LargeGHZ2@$80BA`. Rotinas executadas em Unicorn/M68000: zero divergências nos campos comparados. Não comprovam transporte do jogador, colisão ou agendamento.
- [Act 1](../evidence/ghz1-integration.json) mantém quatro replays até a entrada do Act 2 agora jogável. Regressões de P1, controlador, gamepad, Spin Dash e poderes acompanham as mudanças compartilhadas, conforme seus escopos próprios.

Referência de pesquisa: s1disasm `b98f6637dd691cabcd18de1126a7b13425f32219`; layout/posições e arte usados foram localizados por correspondência binária com a ROM qualificada. O runtime continua tradução manual em JavaScript, não recompilação automática de todo o jogo.

## Limites e aceite restante

Act 3 é somente apresentação. Special Stages, savegame, continue e chefe ainda não estão implementados. A sequência de apresentação/resultados usa texto Canvas; não reproduz toda a coreografia original de sprites.

Os replays e fixtures comprovam os cenários cobertos no candidato. Agendamento/respawn de objetos ao retornar, contatos simultâneos, hitboxes completas, animações/fragmentação/transporte exatos, câmera com limites verticais dinâmicos, composição de prioridades e sincronização completa do áudio continuam precisando de comparação ampliada. Não há equivalência integral de framebuffer/VDP ou de motor de objetos. Outros caminhos e o uso prolongado no celular precisam de aceite; a confirmação anterior do GameSir é uso básico relatado pelo usuário.

GHZ-02 permanece em andamento no rastreador pelo aceite ampliado e pelas dependências globais, com evidências vinculadas. Não foram mudados pesos nem concedidos pontos por tamanho de mapa. Próximo conteúdo: Act 3 jogável, depois chefe/cápsula e saída da zona, ainda dentro de P3.
