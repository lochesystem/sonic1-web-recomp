> Experimento 0.15.0: abra a seção **Green Hill Diorama**, inicie o trecho e compare as três câmeras. Confira ponte, anéis, Motobug, pulo, pausa e tela cheia. No controle externo, selecione a terceira seção e teste Start/pulo/direcional. O botão de transformação não deve mudar este Sonic. Compare também a partida 2D original. [Limites e evidências](DIORAMA.md).

> Candidato P1 0.10.0: veja [P1.md](P1.md) para os quatro cenários de loop, os novos controles e o aceite ainda pendente na interface publicada. Os critérios abaixo preservam a referência 0.9.0.

# Validar o marco 0.9.0

1. Abra https://lochesystem.github.io/sonic1-web-recomp/ . Confira **MARCO 0.9.0**.
2. Selecione o mesmo ZIP original ou a ROM .md/.bin/.gen. Ela permanece no navegador.
3. Na tela inicial, Sonic deve aparecer após meio segundo, subir e mover o dedo. A água muda de cor; o cenário permanece parado.
4. Teste **Pausar**, **Continuar** e **Reiniciar abertura**.
5. Clique em **Start / Enter**: a abertura deve pausar e abrir o trecho de teste. Use ←/→ e Espaço/Z ou os botões de toque para andar e pular. Teste frear invertendo a direção e compare um toque curto no pulo com segurar o botão. Para Enter, clique primeiro no quadro para dar foco.
6. O logo SEGA do marco anterior e a CalcSine continuam abaixo. Em ângulo 0: seno 0/cosseno 256; em 64: seno 256/cosseno 0.
7. Selecione um arquivo inválido: os dois quadros devem ser limpos e os controles desativados.

O teste agora usa o terreno original da GHZ, limitado aos primeiros 2112 pixels. Ande até o fim: a câmera deve acompanhar e o Sonic deve subir as pequenas inclinações. Confira X=2100 e a mensagem de fim do trecho; reinicie e teste pulos curtos e longos. Música do título/GHZ e efeitos atuais estão disponíveis desde 0.8.0. Ainda faltam loops, os demais inimigos/objetos, transição original de Start para GHZ ou scrolling do título. O texto gráfico PRESS START está ausente como na revisão original 00, sem aplicar o bugfix da comunidade.

## Evidências

- `verify.py`: 66.560 comparações de D0/D1 de CalcSine com o 68000 original.
- `verify-assets.py`: saídas completas de NemDecToRAM (0x1452), EniDec (0x171e) e KosDec (0x189c) em 26 casos: quatorze blocos SEGA/título/GHZ e bases de tile alternativas. Sem divergências. A composição estática SEGA é conferida com um compositor independente em Python, não um VDP completo.
- `verify-title.py`: 512 ticks de TitleSonic (0xA61C) e AnimateSprite na ROM original, comparando visibilidade, posição Y e quadro. DisplaySprite (0xD604), que submete à fila de desenho, é isolado como RTS no núcleo de teste; sua chamada é registrada. Sem divergências.

Hashes de quadros do título são snapshots de regressão do candidato, **não** uma comparação independente com framebuffer do Mega Drive. A composição teve inspeção visual; não afirmamos precisão integral do VDP, áudio ou temporização de toda a abertura. Cores usam escala digital linear de 3 bits por canal.

- `verify-ground.py`: 9.219 saídas de inércia de chão iguais às rotinas originais; detalhes e limites em PLAY.md.


## Carregamento automático (0.6.0)

- Na primeira visita, selecione o ZIP/ROM validado. Aguarde a mensagem de ROM guardada neste navegador.
- Recarregue: a abertura deve aparecer automaticamente, com a mensagem de ROM carregada automaticamente, sem selecionar arquivo.
- Selecionar um arquivo inválido não deve substituir a cópia válida guardada. Ao recarregar, a cópia anterior continua funcionando.
- Clique em Esquecer ROM salva: a cópia local é removida e os controles são desativados. Recarregar não deve restaurar o jogo até uma nova seleção válida.
- Se o navegador não permitir guardar a ROM, o jogo ainda deve funcionar naquela sessão e informar que a seleção será necessária novamente.

O IndexedDB guarda somente a ROM qualificada, após validação de identidade e carregamento. O armazenamento é local ao aparelho/perfil/origem e pode ser limpo pelo usuário ou navegador. Não há envio da ROM para GitHub ou outro servidor. Não confundir este armazenamento de ROM com savegame: progresso do jogo não é persistido por esta mudança.

## Terreno (0.6.0)

- `python3 tools/verify-terrain.py CAMINHO_ROM`: 26.939 consultas de chão/parede normais e invertidas, comparando distância e ângulo com o 68000 original. Zero divergências; detalhes em TERRAIN.md.
- `node tools/verify-section.mjs CAMINHO_ROM_BIN`: percurso de 600 ticks, aterrissagem, contato dos pés, limite do trecho, pulos de altura variável e repetibilidade. É regressão da integração candidata, não prova independente da física completa.
- Evidências: `evidence/terrain-verification.json` e `evidence/section-verification.json`.

## Anéis, reinício e extração (0.6.0)

1. Inicie o trecho e corra para a direita. Os três primeiros anéis ficam acima do caminho: pule em movimento para coletá-los. O contador deve subir uma vez por anel e o brilho deve desaparecer.
2. Reinicie: tempo/contagem voltam a zero, Sonic retorna a X=80 e os anéis reaparecem.
3. Na seção Sprites do Sonic, escolha quadros 0–87 e prévias; pause para inspecionar. Quadro 0 é vazio.
4. Baixe PNG individual, spritesheet, JSON e Extrair tudo (.zip). O ZIP deve conter 90 arquivos: 88 quadros, spritesheet e JSON. Confirme transparência e alinhamento pelas origens do JSON.
5. Confira `evidence/movement-verification.json`: 17 replays, 3.740 estados sem divergências contra os modos originais. `evidence/sprite-verification.json`: 88 quadros sem divergências contra DPLC original + compositor independente. `evidence/ring-verification.json`: posições e regressões de coleta/reinício.

As prévias usam tempo fixo, o HUD é de estudo e não há áudio de coleta. Downloads são gerados localmente. Estes testes não demonstram equivalência de toda a fase ou do motor completo.

## Ponte, Motobug e combate (0.7.0)

1. Inicie sem pegar anéis e encoste no Motobug: Sonic deve morrer e o trecho deve reiniciar com anéis, ponte, inimigo, tempo e contador restaurados.
2. Reinicie, pegue os três primeiros anéis pulando em movimento e encoste no Motobug sem atacar: deve haver recuo, anéis espalhados e proteção temporária piscando. Recupere um anel após a breve restrição inicial de coleta.
3. Reinicie e ataque o Motobug durante o pulo: ele deve desaparecer em uma explosão, Sonic deve reagir ao impacto e o contador de Motobugs deve subir uma vez.
4. Atravesse a ponte perto de X=1192. Pare no centro: os troncos devem ceder. Pule: a ponte deve subir; aterrisse de novo e volte pelos dois lados, sem cair através dela. Passar por baixo não deve prender Sonic no topo.
5. Continue até X=2100 e confira a mensagem de fim do trecho. O limite fica depois da primeira parede curva. Chegando com velocidade, Sonic sobe, sai em arco e aterrissa no patamar seguinte. Confira também frenagem e retorno, conforme [CURVES.md](CURVES.md).
6. As prévias/exportações dos 88 sprites devem continuar disponíveis. O enquadramento permanece mais baixo e a ROM guardada deve carregar automaticamente.

Evidências novas: `object-verification.json`, `damage-verification.json` e `game-verification.json`. Comparações de rotinas isoladas não equivalem a uma comparação completa do motor de objetos/combate. Sem áudio, sistema de vidas, pontuação ou animais libertados.

## Áudio original (0.8.0)

1. Com a ROM carregada, clique em Ativar som: a trilha do título deve tocar. Sem esse gesto o navegador pode manter silêncio.
2. Aperte Start: a música deve trocar para GHZ. Teste pulo, coleta, explosão do Motobug, dano/perda de anéis e morte. Reiniciar o trecho deve recomeçar a trilha.
3. Ajuste volume, Silenciar/Ouvir e as opções Música/Efeitos. Desligar música deve permitir novos efeitos; desligar efeitos não deve parar a música. Um efeito já iniciado pode terminar.
4. Reinicie a abertura e pause/continue: o som dessa cena deve acompanhar. Troque de aba e volte: não deve continuar tocando em segundo plano; se a retomada for bloqueada, use Ativar som.
5. Esquecer a ROM ou selecionar arquivo inválido deve encerrar o áudio e desabilitar seus controles. Uma nova ROM válida deve habilitar nova ativação sem duplicar fontes.
6. Confira que o visualizador de sprites, ponte, combate e limite atual continuam disponíveis.

O áudio executa apenas o subsistema original de som em WASM. Comparação de registradores/RAM não prova PCM idêntico ao console. Detalhes, reprodução e fontes em AUDIO.md e tools/audio/THIRD_PARTY.md.

## P2 — Act 1 inteiro (0.11.0)

O cenário padrão agora é **Green Hill Act 1 — partida completa**. Siga [controles, roteiro de aceite, evidências e limites](P2.md): percorra até a placa, use objetos, confira os dois checkpoints e o consumo de vidas, pause/retome, veja os resultados e a apresentação do Act 2. Os cenários de estudo anteriores permanecem no seletor. As quatro partidas automáticas em Node não substituem o aceite no navegador/celular.


## Controle externo (0.11.4)

Siga [o roteiro de controle físico](GAMEPAD.md), nas duas seções, incluindo desconectar durante Spin Dash, retornar à página com analógico pressionado, pausar/retomar e remapear/restaurar. A evidência automática usa amostras simuladas, sem substituir GameSir real no celular.


## Act 2 (0.12.0)

Teste a passagem desde o Act 1 e o seletor direto de Act 2 nas duas seções, inclusive com controle externo. Confira pêndulos/transporte, paredes quebráveis em bola, plataformas grandes, molas laterais, monitores de velocidade/vida, checkpoint e resultados. O resultado abre apenas a apresentação do Act 3. [Evidências e limites](ACT2.md).


## Green Hill completa nesta versão — 0.13.0

Confira 0.13.0 e selecione **Green Hill — testar Act 3**, disponível também no experimento. Percorra o ato, ative o checkpoint anterior à arena e confira a retomada ao morrer. Na arena, a câmera trava e muda a música; salte das plataformas em bola para acertar oito vezes o Eggman, respeitando o intervalo de proteção e evitando a bola. Confira dano/anéis, fuga e abertura dos limites à direita. Aterrisse no botão da cápsula: explosões, abertura, animais e resultados devem aparecer em sequência.

Jogue também desde Act 1 e confira a passagem automática de vidas/pontos para os outros dois atos. A versão termina em GREEN HILL CLEAR; Marble Zone ainda não inicia. Verifique toque/GameSir, pausa/retomada, som de acerto e música original retornando após a batalha. [Evidências automatizadas e limites](ACT3.md). O oráculo da bola é uma comparação isolada em M68000; as partidas contínuas e fixtures são testes do candidato, sem afirmar equivalência de todo o motor.


## Tela cheia — 0.13.1

Nas seções original e Super Sonic, inicie a partida e clique em **Tela cheia**. Confira o jogo inteiro sem distorção/corte, pausa/pulo/direções acessíveis e retorno à página por botão/Esc. Use **Ocultar controles** com GameSir ou teclado; **Mostrar controles** deve restaurá-los. Gire o celular e confira a adaptação em retrato/paisagem. A partida conserva estado; comandos pressionados são limpos ao mudar de modo. Em navegador sem Fullscreen API, o modo ampliado ocupa o viewport, podendo manter as barras do navegador.


## Fases especiais — 0.14.0

Confira a versão e selecione **Fase especial 1–6 — teste direto** na seção original ou experimental. Teste direção/pulo apoiado, giros e ações dos blocos, esmeralda versus saída GOAL, bônus e pulo para continuar a sessão de teste. Jogue também desde Act 1, chegue com 50 anéis e pule no anel gigante: confirme entrada, especial, resultado e Act 2 com esmeralda preservada. Morrendo no ato seguinte, a esmeralda deve continuar no contador. Confira som, pausa, GameSir/toque e tela cheia nas duas superfícies. Esmeraldas ficam na sessão, não são savegame. [Regras, evidências e limites](SPECIAL.md).
