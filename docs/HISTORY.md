# Histórico — do zero ao marco 0.9.0

Este é o histórico de entregas verificáveis do laboratório, não uma declaração de que o jogo foi automaticamente recompilado. O gameplay atual traduz lógica manualmente para JavaScript e lê dados da ROM local. O áudio de 0.8.0 executa separadamente o subsistema de som original em WASM. Datas abaixo são as registradas nos commits; correções posteriores continuam preservadas no Git.

## Entregas

| Marco | Entrega e evidência | Limite naquele momento | Commit |
|---|---|---|---|
| 0 — definição do estudo | Objetivo: Sonic 1 de Mega Drive no navegador; ROM REV00 qualificada, abordagem por rotinas e repositório. O commit inicial já contém o primeiro laboratório; “0” é uma etapa lógica de concepção, não uma release 0.0 publicada. | Sem promessa de recompilação automática ou jogo completo. | [8e23fad](https://github.com/lochesystem/sonic1-web-recomp/commit/8e23fad) |
| 0.1 — primeira rotina | Identidade SHA-256, leitura local e CalcSine traduzida com tabela da ROM. 66.560 comparações de D0/D1. Configuração REA/MCP e pesquisa de ferramentas. | Visualização matemática; sem gameplay. | [d17b64b](https://github.com/lochesystem/sonic1-web-recomp/commit/d17b64b) |
| Infraestrutura de publicação | GitHub Pages com build/deploy separados e artefatos por tentativa. | Publicação do laboratório; não uma feature do jogo. | [0b6cfb1](https://github.com/lochesystem/sonic1-web-recomp/commit/0b6cfb1) |
| 0.2 — primeiro SEGA | Imagem SEGA reconstruída dos tiles/mapas comprimidos da ROM; Nemesis/Enigma comparados ao original e pixels conferidos por compositor independente. | Quadro estático, sem fade/timing/som completos. | [b3d7653](https://github.com/lochesystem/sonic1-web-recomp/commit/b3d7653) |
| 0.3 — tela inicial | Sonic, emblema e cenário originais, água animada e Start; Kosinski incorporado. 512 ticks do objeto Sonic comparados ao original. | Fundo do título parado; sem áudio e sem gameplay da fase. | [d722df2](https://github.com/lochesystem/sonic1-web-recomp/commit/d722df2) |
| 0.4 — movimento controlável | Sonic com mapas/DPLC/arte originais, teclado/toque, aceleração/frenagem/atrito e pulo de estudo. 9.219 saídas de inércia de chão comparadas. | Piso artificial; integração do pulo e animações parciais. | [05c5e60](https://github.com/lochesystem/sonic1-web-recomp/commit/05c5e60) |
| 0.4.1 — ROM guardada | IndexedDB guarda a ROM validada e restaura nas visitas seguintes; opção de esquecer a cópia. | Local ao aparelho/perfil; não é savegame nem ROM embutida no site. | [188758d](https://github.com/lochesystem/sonic1-web-recomp/commit/188758d) |
| 0.5 — terreno original | Primeiros 1.024 pixels de GHZ, mapas/arte/colisão da ROM, pequenas inclinações e câmera. 26.939 consultas de sensores comparadas. | Limite em X=1012, sem plataformas/objetos completos ou loops. | [59867e0](https://github.com/lochesystem/sonic1-web-recomp/commit/59867e0) |
| 0.5.1 — enquadramento | Centro de Sonic no chão passa de 96 para 136 pixels do topo; chão 40 pixels mais abaixo, com ajuste do acompanhamento aéreo. | Câmera ainda parcial, sem equivalência integral com a original. | [bc21b0d](https://github.com/lochesystem/sonic1-web-recomp/commit/bc21b0d) |
| 0.6 — física, anéis e sprites | Correções na ordem do salto, gravidade e aterrissagem; 17 replays/3.740 estados comparados. Anéis coletáveis, HUD de estudo e reinício. Visualizador/exportação dos 88 quadros em PNG, spritesheet, JSON e ZIP. | Cobertura de física restrita aos cenários testados; sem pontes/inimigos naquele marco. Prévias de sprites usam tempo fixo. | [46c223b](https://github.com/lochesystem/sonic1-web-recomp/commit/46c223b) |
| Correção do cache de módulos | URLs de scripts/estilos versionadas para evitar página nova com JavaScript antigo. | Tratamento de atualização do navegador. | [bf827aa](https://github.com/lochesystem/sonic1-web-recomp/commit/bf827aa) |
| 0.7 — ponte e Motobug | Trecho de 1.856 pixels; ponte flexível, Motobug, ataque no pulo, recuo/proteção, anéis perdidos recuperáveis, morte/reinício. 204 configurações/2.448 posições de ponte, 550 ticks do Motobug e quatro estados iniciais de dano/morte comparados. | Limite em X=1844 antes da parede curva. Integração de objetos/combate parcial; sem vidas, demais inimigos, loops ou áudio. | [bf441bb](https://github.com/lochesystem/sonic1-web-recomp/commit/bf441bb) |
| Ajuste do HUD | Contador de Motobugs alinhado no HUD de estudo. | Não substitui o HUD original. | [7387a13](https://github.com/lochesystem/sonic1-web-recomp/commit/7387a13) |

A entrega [0.8.0 (5ced2f2)](https://github.com/lochesystem/sonic1-web-recomp/commit/5ced2f2ab412f808d0d68ebe486dc7bde5355150) acrescenta música do título/GHZ e efeitos de pulo, anéis, explosão, dano/perda e morte. Usa os drivers de som originais em emulação restrita de áudio, com volume/silêncio/opções e fontes completas de reconstrução. Gameplay continua JavaScript. Evidência e limites do PCM: [AUDIO.md](AUDIO.md), [audio-verification.json](../evidence/audio-verification.json). Áudio de futuras zonas e validação final não estão concluídos.

A entrega [**0.9.0**](https://github.com/lochesystem/sonic1-web-recomp/commit/19f970c6392a4ada5475edd0d31fce22001031a0) inicia P1: apoio por ângulo nos quatro quadrantes, obstáculo previsto pela velocidade, desprendimento abaixo de 2,5 px/quadro e manutenção da altura normal ao cair sem pular. Trecho ampliado de 1.856 para 2.112 pixels: primeira parede curva, saída em arco e patamar seguinte. Famílias de sprites acompanham o ângulo, com cadência ainda aproximada. São 18.984 casos isolados e quatro replays/360 estados da curva comparados com o 68000 original. [Escopo, reprodução e pendências](CURVES.md). FIS-04 permanece em andamento: **21% concluído / 79% restante**, sem mudar pesos ou conceder pontos ao pacote incompleto.

Os marcos 0.1–0.5.1 constam em commits de 2026-12-04; os marcos 0.6–0.7 e suas correções, em 2026-12-05.

## Candidato P1 — 0.10.0 em revisão (2026-12-05)

Implementados os cinco itens da P1 na branch `feat/p1-complete`: caminhos de loop, física/rolamento/posturas, espaço/impulso orientado e colisão aérea geral, scripts de animação da ROM, câmera e parallax GHZ. O loop original pode ser testado por cenários isolados; o percurso inicial com objetos conserva seu limite. São 1.636 cenários/15.106 estados de movimento/animação e 2.400 casos de câmera/14.560 linhas de parallax comparados sem divergências, mais regressões de jogo/controlador.

A revisão automática recusou publicação direta em `main`; a implementação é proposta por PR e não foi publicada. Inspeção real de navegador/toque/áudio e aceite conjunto ainda pendentes. FIS-04, FIS-05, FIS-06 e VIS-05 ficam em andamento. Sem alteração de pesos/pontos: **21% / 79%**. [Detalhes e reprodução](P1.md).

## Pesquisa REA/Ghidra

Na pesquisa inicial foram instalados REA 7.0.0, Ghidra 12.2 e JDK 25. O transporte MCP genérico do REA passou no doctor. A ponte REA→Ghidra falhou na criação de socket Unix por restrição do host; **não se considera a conexão nativa concluída**. A análise de três entradas conhecidas foi feita diretamente no Ghidra headless. A correção do código traduzido foi verificada pela execução das rotinas originais em Unicorn, não por confiar no pseudocódigo. Instalações naquele host não garantem disponibilidade em um novo ambiente. Detalhes: [GHIDRA.md](GHIDRA.md), [rea-status.json](../evidence/rea-status.json).

## Evidências atuais

| Sistema | Verificação registrada | Onde conferir |
|---|---|---|
| CalcSine | 66.560 comparações de registradores | [calcsine-verification.json](../evidence/calcsine-verification.json) |
| Codecs | 26 casos completos nos blocos cobertos | [asset-verification.json](../evidence/asset-verification.json) |
| Título | 512 ticks do objeto Sonic | [title-verification.json](../evidence/title-verification.json) |
| Inércia de chão | 9.219 saídas isoladas | [ground-verification.json](../evidence/ground-verification.json) |
| Sensores | 26.939 consultas de distância/ângulo | [terrain-verification.json](../evidence/terrain-verification.json) |
| Apoio, obstáculo e desprendimento | 18.984 casos isolados | [surface-verification.json](../evidence/surface-verification.json) |
| Primeira curva | Quatro replays, 360 estados de sete campos | [curve-verification.json](../evidence/curve-verification.json) |
| Movimento integrado inicial | 17 replays, 3.740 estados de sete campos | [movement-verification.json](../evidence/movement-verification.json) |
| Sprites Sonic | 88 quadros, dimensões/origens/pixels | [sprite-verification.json](../evidence/sprite-verification.json) |
| Ponte/Motobug | 204 configurações de ponte e 550 ticks de inimigo | [object-verification.json](../evidence/object-verification.json) |
| Dano/morte | Quatro estados iniciais de referência | [damage-verification.json](../evidence/damage-verification.json) |
| Integração do jogo | Regressões candidatas de percurso, ponte, combate, recuperação e reinício | [game-verification.json](../evidence/game-verification.json) |

Comparações de rotinas isoladas, regressões candidatas e inspeção visual são evidências diferentes. Nenhuma linha desta tabela, sozinha ou somada, demonstra equivalência do jogo completo, de todo o VDP ou do áudio. Os detalhes de exclusões estão nos JSONs e documentos de cada sistema.

## Histórico da estimativa de escopo

| Data | Base | Concluído / restante | Motivo |
|---|---|---|---|
| 2026-12-05 | 0.7.0 | 20 / 80 pontos (20% / 80%) | Primeira divisão editorial em 100 pontos, 52 pacotes e 12 áreas. 15 pacotes de base/protótipos concluídos. Não representa esforço medido ou prazo. |

| 2026-12-05 | 0.8.0 | 21 / 79 pontos (21% / 79%) | Áudio original do laboratório antecipado por pedido do usuário. AUD-01 (3 pontos) dividido em AUD-00, protótipo concluído (1), e AUD-01 restante (2); total continua 100. Agora 53 pacotes, 16 concluídos. Motor para jogo novo permanece isolado. |

| 2026-12-05 | 0.9.0 | 21 / 79 pontos (21% / 79%) | Primeira curva entregue; FIS-04 em andamento. Sem alteração de pesos e sem crédito parcial. |

Não foram calculados percentuais retroativos para versões anteriores. Futuras mudanças de peso, escopo, aceite ou pontuação devem receber uma nova linha com justificativa; não sobrescrever esta base para aparentar evolução.

Próximos trabalhos: [plano de entregas](PLAN.md). Estado atual e aceite por pacote: [PROGRESS.md](PROGRESS.md).

## 0.11.0 — percurso completo de Green Hill Act 1

P1 0.10.0 foi publicada pelo PR #2 (`7f21f81`). P2 remove o limite de laboratório do cenário padrão e implementa o Act 1 do início à placa, objetos/inimigos do ato, HUD, pontuação/vidas, checkpoints, proteções, game over, pausa, bônus e apresentação do Act 2. Quatro replays contínuos com controles chegam ao fim sem teleporte; interações separadas e três primitivas/tabela de bônus têm evidências reproduzíveis. [Cobertura e limites](P2.md).

A equivalência integral dos objetos, todas as rotas, interface real/mobile e áudio integrado permanecem abertas. Act 2 jogável e Special Stages continuam nas entregas seguintes. Atualiza o baseline documental para 0.10.0 e os pacotes envolvidos para em andamento; preserva **21% / 79%**, sem mudar pesos ou declarar concluídos pacotes globais que só têm subconjuntos implementados.


## 0.11.1 — experimento separado de Super Sonic

Nova seção com comparação animada e Green Hill jogável com paleta dourada, reflexos creme/branco, transição e partículas. Recolore somente os quatro azuis dos 88 sprites de Sonic 1; preserva os demais pixels e a física. Controle exclusivo entre seções, pausa e foco de teclado conferidos em integração. A referência de Super Sonic 2 não é distribuída nem apresentada como sprites originais portados. [Escopo e evidência](SUPER.md). O experimento não concede pontos ao port original.


## 0.11.2 — invencibilidade da forma dourada

A transformação experimental agora mantém o poder do monitor de invencibilidade: estrelas, proteção de contato/projéteis/espinhos e derrota de inimigos ao encostar. A proteção fica separada do temporizador do monitor e sai ao voltar ao azul. Abismos e limite de tempo continuam fatais. Partida original preservada. Testes de cinco famílias, perigos, reversão, duração, estrelas e temporizador independente em `evidence/super-power-verification.json`.


## 0.11.3 — Spin Dash na seção experimental

Carregar parado com ↓ + novos toques no pulo; soltar ↓ lança rolando nos dois sentidos. Carga/cap/decaimento, animação em bola, status e som de rolamento de Sonic 1. Teclado/toque, cancelamento por pausa/perda de foco e partida original sem mudança. Mecânica inspirada, sem alegação de equivalência ao Sonic 2. [Escopo e testes](SUPER.md).


## 0.11.4 — controle externo nas duas partidas

Gamepad API com polling por quadro, direcional/analógico, zona morta, pulo, Start e transformação. Roteamento exclusivo por seção, configuração de sete ações, preferências locais e tratamento de perda de foco/desconexão com cancelamento de carga. Base conceitual de polling/edges consultada em `lochesystem/neve-brava/src/input/InputManager.ts`, sem restrição de marca DualSense neste port. Testes simulados; GameSir físico/mobile pendem de validação. WEB-02 fica em andamento; percentual preservado. [Detalhes](GAMEPAD.md).


## 0.12.0 — Green Hill Act 2 jogável

Primeiro incremento da P3: Act 2 do início à placa, continuidade desde Act 1 com vidas/pontuação, seleção direta, mecanismos específicos e apresentação do Act 3. Três replays de Act 2 e uma campanha contínua passaram sem injetar posição/poderes. Comparação independente de 645 estados de pêndulo/plataforma; fixtures de checkpoint, paredes, molas e monitores. Corrige queda durante dano abaixo do mapa e mantém gravidade na corrida após a placa. [Cobertura e limitações](ACT2.md).

Plano histórico de P1 esclarecido; próximo conteúdo é Act 3/chefe. Registra confirmação de GameSir no celular. Baseline documental 0.11.4; GHZ-02 em andamento por aceite ampliado/dependências, sem alterar pesos nem inflar os 21%.


## Green Hill Act 3, chefe e cápsula — 0.13.0 (2026-12-06)

Act 2 passa ao Act 3 jogável com vidas/pontos preservados. Inclui quatro hélices de espinhos, arena, nave de oito acertos com bola pendular, proteção entre acertos, explosão/recuperação/fuga, câmera bloqueada/desbloqueio, cápsula acionada pelo apoio no botão, animais e resultados. Música de chefe e som de acerto vêm do driver da ROM. Seletores original e experimental permitem iniciar diretamente no Act 3. A tela GREEN HILL CLEAR encerra o incremento; Marble ainda não está implementada.

Partida desde Act 3 e campanha contínua Acts 1/2/3 chegam à conclusão com comandos normais e três vidas. Fixtures de combate/dano/checkpoint ficam identificadas à parte. O oráculo M68000 de GBall_Move compara 1.024 quadros/6.144 posições de elos, sem divergências de ângulo, velocidade, direção e coordenadas. Regressões de Acts 1/2, P1, controlador/gamepad e experimentos passam. [Escopo, reprodução e limites](ACT3.md), [#12](https://github.com/lochesystem/sonic1-web-recomp/issues/12).

GHZ-03/GHZ-04 iniciados, permanecendo em andamento: rotas e câmera ampliadas, agendamento/hitboxes/prioridades, coreografia/animais/RNG e áudio exato precisam de aceite/comparação. Saída para Marble depende de P4. Sem alteração de pesos/pontos: 21%/79%. Não se declara equivalência integral ao Mega Drive.


## Tela cheia — 0.13.1 (2026-12-06)

Botões nas partidas original e Super Sonic ampliam o canvas com proporção preservada e controles de toque acessíveis. Ocultar/mostrar controles permite aproveitar o espaço com GameSir/teclado. Fullscreen API quando disponível, modo fixo no viewport como fallback; saída por botão/Esc e restauração ao sair pelo navegador. Entrar/sair/ocultar limpa comandos pressionados, sem reiniciar o jogo. Sem mudança nos pontos de escopo. Sintaxe e regressão do controlador verificadas; aceite físico no celular continua com o usuário.


## Fases especiais antes de Marble — 0.14.0 (2026-12-06)

Prioridade alterada por Adriano: ESP-01/02 e coleção de ESP-03 antecipados. Seis mapas REV00, entrada por Giant Ring com 50 anéis, física 16.16/gravidade giratória, blocos/vidro/GOAL, esmeraldas/bônus/continues contados e retorno ao próximo ato. Seleção direta e sessão isolada permitem testar as seis sem completar novas zonas. Esmeraldas persistem em transição/morte dentro da partida; não há savegame.

Seis vitórias individuais e sessão contínua de seis esmeraldas por comandos normais; campanha natural Act 1 → entrada → especial 1 → Act 2. Comparação independente de 768 casos de movimento/gravidade/salto no 68000 sem divergências nos campos cobertos. Fixtures de itens separadas, regressões Acts 1/2/3, controlador/gamepad/experimentos passando. [Escopo, reprodução e limites](SPECIAL.md).

Fundo/ciclo de paleta e coreografia gráfica simplificados. Finais/créditos dependem das zonas finais; uso do continue permanece futuro. ESP-01/02/03 em andamento, sem pontos ou pesos alterados (21%/79%). Marble permanece o próximo conteúdo após este incremento.

## 0.15.0 — Green Hill Diorama

Experimento isolado de apresentação 3D do trecho inicial, com terreno extrudado a partir de dados da ROM, sprites planos, três câmeras, física existente, toque/Gamepad e tela cheia. Sem WebGL retorna a 2D. Não amplia o escopo concluído da campanha. [Detalhes e evidências](DIORAMA.md).
