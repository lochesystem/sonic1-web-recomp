# Acompanhamento do port

Base: **0.13.1**, atualizada em **2026-12-06**. Runtime de referência: [`cfe806a`](https://github.com/lochesystem/sonic1-web-recomp/commit/cfe806ad69ff4cdc72e9177dcbb1f1d092159fb1).

**21% do escopo concluído · 79% restante · 16/53 pacotes concluídos.**

## Como interpretar o percentual

É uma estimativa inicial de planejamento baseada em **100 pontos de escopo**, escolhidos editorialmente por complexidade/abrangência. Não é medição de horas, linhas de código, tamanho do mapa, quantidade de testes ou probabilidade de terminar. Os pesos ainda não foram calibrados com histórico de esforço. Não há previsão de data nesta métrica.

Cada pacote recebe todos os seus pontos apenas em `done`, com o critério atendido e evidência vinculada. `pending`, `in_progress` e `blocked` recebem zero; não se inventa crédito por “quase pronto”. Alguns pacotes concluídos são **protótipos com limites explícitos**: isso não conclui o sistema inteiro. A quantidade de pacotes não determina o percentual, pois os pesos são diferentes.

A soma dos pesos deve continuar em 100. Alterações de peso/escopo precisam de justificativa no commit e no histórico; podem reduzir o percentual mesmo sem regressão. Novos trabalhos dentro de um pacote não devem ganhar pontos duplicados em outra categoria. A pontuação de uma zona exige o ato completo; os protótipos de motor são contados em suas categorias próprias.

A base de 20% em 0.7.0 foi estabelecida após a implementação: **não existem percentuais retroativos medidos para 0.1–0.6**. Os testes são evidência dos limites descritos, não prova de equivalência do jogo completo.

## Visão por área

| Área | Peso no total | Pontos concluídos | Conclusão da área | Estado |
|---|---:|---:|---:|---|
| Fundação e análise | 10 | 8 | 80.0% | Parcial |
| Renderização, câmera e animação | 10 | 3 | 30.0% | Parcial |
| Movimento e física | 15 | 4 | 26.7% | Parcial |
| Objetos e mecanismos | 10 | 2 | 20.0% | Parcial |
| Inimigos e combate | 10 | 2 | 20.0% | Parcial |
| Progressão e interface | 8 | 0 | 0.0% | Pendente |
| Green Hill completa | 7 | 0 | 0.0% | Pendente |
| Demais zonas | 15 | 0 | 0.0% | Pendente |
| Fases especiais e final | 5 | 0 | 0.0% | Pendente |
| Áudio | 5 | 1 | 20.0% | Parcial |
| Experiência no navegador | 3 | 1 | 33.3% | Parcial |
| Validação da versão completa | 2 | 0 | 0.0% | Pendente |

**Cálculo:** 8 + 3 + 4 + 2 + 2 + 0 + 0 + 0 + 0 + 1 + 1 + 0 = **21/100 pontos**. Restante: **79/100**.

## Pacotes, dependências e aceite

Os IDs servem para commits e issues. Dependências são pré-requisitos mínimos, não uma ordem rígida entre todos os pacotes. Trabalho pode começar antes para pesquisa; a conclusão depende do aceite. `done` é representado por `[x]`.

### BASE — Fundação e análise

- [x] **BASE-01 — Identidade e leitura local da ROM** (2 pontos; Concluído).
  - **Aceite:** Aceitar a revisão qualificada e ZIP suportado; rejeitar identidade inválida sem enviar a ROM ao servidor.
  - **Depende de:** —.
  - **Evidência/contexto:** [web/core.js](../web/core.js), [web/rom.js](../web/rom.js).
- [x] **BASE-02 — Descompactadores de base** (3 pontos; Concluído).
  - **Aceite:** Nemesis, Enigma e Kosinski disponíveis, com saídas completas comparadas ao 68000 nos blocos cobertos. Novos blocos exigem novas verificações.
  - **Depende de:** BASE-01.
  - **Evidência/contexto:** [evidence/asset-verification.json](../evidence/asset-verification.json).
- [x] **BASE-03 — Oráculo de rotinas originais** (2 pontos; Concluído).
  - **Aceite:** Executar testes independentes em Unicorn/M68000 e registrar campos, casos, exceções e limites de cada comparação.
  - **Depende de:** BASE-01.
  - **Evidência/contexto:** [tools/verify-movement.py](../tools/verify-movement.py), [tools/verify-objects.py](../tools/verify-objects.py), [evidence/movement-verification.json](../evidence/movement-verification.json).
- [x] **BASE-04 — Separação do runtime e simulação** (1 pontos; Concluído).
  - **Aceite:** Controles/composição separados da simulação sem DOM; jogo e testes usam a mesma integração candidata.
  - **Depende de:** —.
  - **Evidência/contexto:** [web/player.js](../web/player.js), [web/game.js](../web/game.js), [web/play.js](../web/play.js).
- [ ] **BASE-05 — Fechar arquitetura, reprodução e dependências** (2 pontos; Pendente).
  - **Aceite:** Registrar decisão sobre tradução manual/port/recompilador, proveniência e condições de reutilização; reproduzir instalação/análise em ambiente limpo e documentar alternativa à ponte REA bloqueada.
  - **Depende de:** BASE-03.
  - **Evidência/contexto:** [docs/GHIDRA.md](../docs/GHIDRA.md).

### VIS — Renderização, câmera e animação

- [x] **VIS-01 — Primeiro quadro SEGA** (1 pontos; Concluído).
  - **Aceite:** Reconstruir o quadro estático da ROM e conferir pixels com compositor independente; este ponto não inclui fade, timing ou áudio.
  - **Depende de:** BASE-02.
  - **Evidência/contexto:** [evidence/asset-verification.json](../evidence/asset-verification.json).
- [x] **VIS-02 — Protótipo da tela inicial** (1 pontos; Concluído).
  - **Aceite:** Sonic/emblema/cenário da ROM, animação do objeto Sonic e Start funcionando. Fundo parado permanece uma limitação explícita.
  - **Depende de:** BASE-02.
  - **Evidência/contexto:** [evidence/title-verification.json](../evidence/title-verification.json), [docs/TITLE.md](../docs/TITLE.md).
- [x] **VIS-03 — Terreno e extração dos sprites** (1 pontos; Concluído).
  - **Aceite:** Desenhar o trecho GHZ e reconstruir/exportar os 88 quadros de Sonic com dimensões, origem e transparência conferidas.
  - **Depende de:** BASE-02.
  - **Evidência/contexto:** [evidence/sprite-verification.json](../evidence/sprite-verification.json), [docs/SPRITES.md](../docs/SPRITES.md).
- [ ] **VIS-04 — Composição e abertura completas** (4 pontos; Pendente).
  - **Aceite:** Cobrir prioridades/oclusão, máscaras de loops, flips/paletas, fades e transições, scrolling do título e arte animada; comparar cenas de referência, sem alegar VDP completo sem evidência.
  - **Depende de:** VIS-03.
- [ ] **VIS-05 — Câmera e animação de Sonic completas** (3 pontos; Em andamento).
  - **Aceite:** Traduzir seleção/tempo dos quadros e orientação em rampas/paredes/teto; câmera, parallax, limites regionais e olhar acima/abaixo conferidos em replays.
  - **Depende de:** FIS-05, FIS-06.
  - **Evidência/contexto:** [docs/P1.md](../docs/P1.md), [evidence/p1-verification.json](../evidence/p1-verification.json), [evidence/practice-verification.json](../evidence/practice-verification.json), [evidence/camera-verification.json](../evidence/camera-verification.json).

### FIS — Movimento e física

- [x] **FIS-01 — Inércia de chão isolada** (1 pontos; Concluído).
  - **Aceite:** Conferir aceleração, frenagem e atrito nos 9219 casos registrados; não contar como motor completo.
  - **Depende de:** BASE-03.
  - **Evidência/contexto:** [evidence/ground-verification.json](../evidence/ground-verification.json).
- [x] **FIS-02 — Sensores isolados de terreno** (1 pontos; Concluído).
  - **Aceite:** Conferir distância/ângulo de chão e parede em 26939 consultas normais e invertidas; limites de cobertura registrados.
  - **Depende de:** BASE-03.
  - **Evidência/contexto:** [evidence/terrain-verification.json](../evidence/terrain-verification.json).
- [x] **FIS-03 — Integração do trecho inicial** (2 pontos; Concluído).
  - **Aceite:** 17 replays, 3740 estados sem divergências nos sete campos de movimento, para caminhada/freada e pulos cobertos; sem equivalência geral implícita.
  - **Depende de:** FIS-01, FIS-02.
  - **Evidência/contexto:** [evidence/movement-verification.json](../evidence/movement-verification.json).
- [ ] **FIS-04 — Aderência a curvas e loops** (4 pontos; Em andamento).
  - **Aceite:** Correr por chão, paredes e teto; transitar entre quadrantes, perder aderência/escorregar sem velocidade e tratar caminho diante/atrás dos loops. Validar rápido/devagar em ambos os sentidos.
  - **Depende de:** FIS-03.
  - **Evidência/contexto:** [docs/CURVES.md](../docs/CURVES.md), [evidence/surface-verification.json](../evidence/surface-verification.json), [evidence/curve-verification.json](../evidence/curve-verification.json), [docs/P1.md](../docs/P1.md), [evidence/p1-verification.json](../evidence/p1-verification.json), [evidence/practice-verification.json](../evidence/practice-verification.json).
- [ ] **FIS-05 — Rolamento e controles de postura** (2 pontos; Em andamento).
  - **Aceite:** Rolar no chão, reduzir/restaurar hitbox, abaixar, olhar para cima, empurrar e equilibrar nas bordas; validar entrada/saída e transições.
  - **Depende de:** FIS-03.
  - **Evidência/contexto:** [docs/P1.md](../docs/P1.md), [evidence/p1-verification.json](../evidence/p1-verification.json), [evidence/practice-verification.json](../evidence/practice-verification.json).
- [ ] **FIS-06 — Pulo e aterrissagem em todas as orientações** (2 pontos; Em andamento).
  - **Aceite:** Pular de rampas, paredes e teto; colisões aéreas por direção, quique e transferência de velocidade ao pousar conferidos em novas sequências.
  - **Depende de:** FIS-04.
  - **Evidência/contexto:** [docs/P1.md](../docs/P1.md), [evidence/p1-verification.json](../evidence/p1-verification.json), [evidence/practice-verification.json](../evidence/practice-verification.json).
- [ ] **FIS-07 — Ambientes e forças especiais** (3 pontos; Pendente).
  - **Aceite:** Movimento submerso, saída da água, afogamento e alterações de velocidade/força por mecanismos da fase conferidos, incluindo estados limites.
  - **Depende de:** FIS-06.

### OBJ — Objetos e mecanismos

- [x] **OBJ-01 — Protótipo de anéis coletáveis** (1 pontos; Concluído).
  - **Aceite:** Posições da ROM, coleta única, brilho, contador e reinício do trecho funcionando; ainda sem motor completo de objetos.
  - **Depende de:** VIS-03.
  - **Evidência/contexto:** [evidence/ring-verification.json](../evidence/ring-verification.json), [docs/RINGS.md](../docs/RINGS.md).
- [x] **OBJ-02 — Primeira ponte flexível** (1 pontos; Concluído).
  - **Aceite:** Arte/mapas/tabelas da ROM, 204 configurações de deformação comparadas e regressões de travessia/parada/pulo/retorno. Integração explicitamente parcial.
  - **Depende de:** FIS-03.
  - **Evidência/contexto:** [evidence/object-verification.json](../evidence/object-verification.json), [evidence/game-verification.json](../evidence/game-verification.json).
- [ ] **OBJ-03 — Plataformas e mecanismos restantes** (3 pontos; Em andamento).
  - **Aceite:** Plataformas móveis, oscilantes, que desmoronam e mecanismos específicos de cada zona, com pouso, transporte e saída corretos.
  - **Depende de:** OBJ-02, FIS-06.
  - **Evidência/contexto:** [docs/P2.md](../docs/P2.md), [evidence/ghz1-integration.json](../evidence/ghz1-integration.json), [evidence/ghz-kinematics.json](../evidence/ghz-kinematics.json).
- [ ] **OBJ-04 — Monitores, molas, perigos e efeitos** (3 pontos; Em andamento).
  - **Aceite:** Monitores/power-ups, molas, espinhos e demais perigos com duração, velocidades, efeitos e colisões conferidos; inventariar os tipos encontrados por ato.
  - **Depende de:** COM-04.
  - **Evidência/contexto:** [docs/P2.md](../docs/P2.md), [evidence/ghz1-integration.json](../evidence/ghz1-integration.json), [evidence/ghz-kinematics.json](../evidence/ghz-kinematics.json).
- [ ] **OBJ-05 — Checkpoint e carregamento de objetos** (2 pontos; Em andamento).
  - **Aceite:** Ativação/desativação por câmera, persistência de objetos coletados/destruídos e gatilho de checkpoint corretos; não duplicar objetos ao voltar.
  - **Depende de:** OBJ-01, OBJ-03.
  - **Evidência/contexto:** [docs/P2.md](../docs/P2.md), [evidence/ghz1-integration.json](../evidence/ghz1-integration.json), [evidence/ghz-kinematics.json](../evidence/ghz-kinematics.json).

### COM — Inimigos e combate

- [x] **COM-01 — Primeiro Motobug** (1 pontos; Concluído).
  - **Aceite:** Arte, patrulha e ataque na bola; 550 ticks isolados do inimigo comparados e derrota exercitada na integração.
  - **Depende de:** FIS-03.
  - **Evidência/contexto:** [evidence/object-verification.json](../evidence/object-verification.json), [evidence/game-verification.json](../evidence/game-verification.json).
- [x] **COM-02 — Protótipo de dano, anéis perdidos e morte** (1 pontos; Concluído).
  - **Aceite:** Recuo/proteção, perda e recuperação de anéis, morte sem anéis e reinício; quatro estados iniciais comparados. Regressões subsequentes não são oráculo de combate inteiro.
  - **Depende de:** COM-01, OBJ-01.
  - **Evidência/contexto:** [evidence/damage-verification.json](../evidence/damage-verification.json), [evidence/game-verification.json](../evidence/game-verification.json).
- [ ] **COM-03 — Outros inimigos e projéteis** (4 pontos; Em andamento).
  - **Aceite:** Inventário por zona, movimentos, ataques, projéteis, animações e colisões dos demais tipos; validar encontros e retorno da câmera.
  - **Depende de:** COM-01.
  - **Evidência/contexto:** [docs/P2.md](../docs/P2.md), [evidence/ghz1-integration.json](../evidence/ghz1-integration.json), [evidence/ghz-kinematics.json](../evidence/ghz-kinematics.json).
- [ ] **COM-04 — Integração completa de combate** (2 pontos; Pendente).
  - **Aceite:** Comparar hitboxes, ordem de objetos, rolamento/pulo, dano, proteções e toda a evolução dos anéis espalhados; cobrir contatos simultâneos e limites.
  - **Depende de:** COM-02, FIS-05, FIS-06.
- [ ] **COM-05 — Animais e recompensas** (2 pontos; Em andamento).
  - **Aceite:** Libertar animais, mostrar pontos, aplicar cadeia de recompensas e integrar às contagens; preservar comportamento por zona.
  - **Depende de:** COM-04, SIS-01.
  - **Evidência/contexto:** [docs/P2.md](../docs/P2.md), [evidence/ghz1-integration.json](../evidence/ghz1-integration.json), [evidence/ghz-kinematics.json](../evidence/ghz-kinematics.json).

### SIS — Progressão e interface

- [ ] **SIS-01 — Vidas, pontuação e vidas extras** (2 pontos; Em andamento).
  - **Aceite:** Pontuação, bônus, vidas iniciais/ganhas/perdidas e regras de game over funcionam sem depender de reinício artificial do laboratório.
  - **Depende de:** COM-02.
  - **Evidência/contexto:** [docs/P2.md](../docs/P2.md), [evidence/ghz1-integration.json](../evidence/ghz1-integration.json), [evidence/ghz-kinematics.json](../evidence/ghz-kinematics.json).
- [ ] **SIS-02 — Tempo, bônus e resultados** (2 pontos; Em andamento).
  - **Aceite:** Tempo limite, fim do ato, contagem de bônus, congelamento/liberação de controles e transição preservam estado correto.
  - **Depende de:** SIS-01.
  - **Evidência/contexto:** [docs/P2.md](../docs/P2.md), [evidence/ghz1-integration.json](../evidence/ghz1-integration.json), [evidence/ghz-kinematics.json](../evidence/ghz-kinematics.json).
- [ ] **SIS-03 — HUD, pausa e apresentações originais** (2 pontos; Em andamento).
  - **Aceite:** HUD original, apresentação de atos, pausa e telas de resultado substituem os componentes de estudo com dados e transições verificados.
  - **Depende de:** SIS-01, VIS-04.
  - **Evidência/contexto:** [docs/P2.md](../docs/P2.md), [evidence/ghz1-integration.json](../evidence/ghz1-integration.json), [evidence/ghz-kinematics.json](../evidence/ghz-kinematics.json).
- [ ] **SIS-04 — Retomada, checkpoint e continue** (2 pontos; Em andamento).
  - **Aceite:** Morrer retoma o checkpoint ou início conforme regra, mantendo/restaurando os estados corretos; game over e continue completos. ROM em cache não é savegame.
  - **Depende de:** OBJ-05, SIS-01.
  - **Evidência/contexto:** [docs/P2.md](../docs/P2.md), [evidence/ghz1-integration.json](../evidence/ghz1-integration.json), [evidence/ghz-kinematics.json](../evidence/ghz-kinematics.json).

### GHZ — Green Hill completa

- [ ] **GHZ-01 — Act 1 do início ao fim** (3 pontos; Em andamento).
  - **Aceite:** Remover limites artificiais; completar rotas, inimigos e objetos necessários, chegar à placa e entrar no próximo ato em uma partida normal.
  - **Depende de:** FIS-04, FIS-06, OBJ-03, OBJ-04, COM-03, COM-04, SIS-02.
  - **Evidência/contexto:** [docs/P2.md](../docs/P2.md), [evidence/ghz1-integration.json](../evidence/ghz1-integration.json), [evidence/ghz-kinematics.json](../evidence/ghz-kinematics.json).
- [ ] **GHZ-02 — Act 2** (1 pontos; Em andamento).
  - **Aceite:** Completar o ato, suas rotas e eventos, incluindo passagem de estado ao Act 3 e regressão dos mecanismos usados.
  - **Depende de:** GHZ-01.
  - **Evidência/contexto:** [docs/ACT2.md](../docs/ACT2.md), [evidence/ghz2-integration.json](../evidence/ghz2-integration.json), [evidence/ghz2-primitives.json](../evidence/ghz2-primitives.json).
- [ ] **GHZ-03 — Act 3** (1 pontos; Em andamento).
  - **Aceite:** Completar o percurso do ato, limites de câmera e transição para arena, sem barreiras artificiais.
  - **Depende de:** GHZ-02.
  - **Evidência/contexto:** [docs/ACT3.md](../docs/ACT3.md), [evidence/ghz3-integration.json](../evidence/ghz3-integration.json), [evidence/ghz3-primitives.json](../evidence/ghz3-primitives.json).
- [ ] **GHZ-04 — Chefe, cápsula e saída da zona** (2 pontos; Em andamento).
  - **Aceite:** Arena, padrões do chefe, dano/derrota, cápsula, animais e passagem à próxima zona funcionam em sequência.
  - **Depende de:** GHZ-03, COM-05, SIS-03.
  - **Evidência/contexto:** [docs/ACT3.md](../docs/ACT3.md), [evidence/ghz3-integration.json](../evidence/ghz3-integration.json), [evidence/ghz3-primitives.json](../evidence/ghz3-primitives.json).

### ZON — Demais zonas

- [ ] **ZON-01 — Marble Zone** (2 pontos; Pendente).
  - **Aceite:** Todos os atos, lava, blocos/mecanismos, inimigos, chefe e saída completos com testes por sistema.
  - **Depende de:** GHZ-04.
- [ ] **ZON-02 — Spring Yard Zone** (2 pontos; Pendente).
  - **Aceite:** Todos os atos, molas/bumpers/plataformas, inimigos e chefe completos, preservando progressão.
  - **Depende de:** GHZ-04.
- [ ] **ZON-03 — Labyrinth Zone** (3 pontos; Pendente).
  - **Aceite:** Todos os atos, água, bolhas, afogamento, interruptores, perigos e perseguição final completos.
  - **Depende de:** GHZ-04, FIS-07.
- [ ] **ZON-04 — Star Light Zone** (2 pontos; Pendente).
  - **Aceite:** Todos os atos, gangorras, ventiladores, plataformas, inimigos e chefe completos.
  - **Depende de:** GHZ-04.
- [ ] **ZON-05 — Scrap Brain Zone** (3 pontos; Pendente).
  - **Aceite:** Todos os atos, esteiras/engrenagens/plataformas/perigos e transições específicas completos.
  - **Depende de:** GHZ-04, FIS-07.
- [ ] **ZON-06 — Final Zone** (3 pontos; Pendente).
  - **Aceite:** Arena e chefe final completos, com derrota/morte, reinício e gatilho de final corretos.
  - **Depende de:** ZON-05.

### ESP — Fases especiais e final

- [ ] **ESP-01 — Entrada por Giant Ring** (1 pontos; Em andamento).
  - **Aceite:** Elegibilidade, coleta/entrada e retorno ao fluxo principal preservam anéis, vidas e progressão conforme regras.
  - **Depende de:** SIS-02.
  - **Evidência/contexto:** [docs/SPECIAL.md](../docs/SPECIAL.md), [evidence/special-integration.json](../evidence/special-integration.json), [evidence/special-primitives.json](../evidence/special-primitives.json).
- [ ] **ESP-02 — Special Stages** (2 pontos; Em andamento).
  - **Aceite:** Geometria giratória, física, colisões, objetos e conclusão/saída das fases especiais completos.
  - **Depende de:** ESP-01.
  - **Evidência/contexto:** [docs/SPECIAL.md](../docs/SPECIAL.md), [evidence/special-integration.json](../evidence/special-integration.json), [evidence/special-primitives.json](../evidence/special-primitives.json).
- [ ] **ESP-03 — Esmeraldas, finais e créditos** (2 pontos; Em andamento).
  - **Aceite:** Persistir Esmeraldas ao longo da partida, selecionar final correto e executar sequência final/créditos.
  - **Depende de:** ESP-02, ZON-06.
  - **Evidência/contexto:** [docs/SPECIAL.md](../docs/SPECIAL.md), [evidence/special-integration.json](../evidence/special-integration.json), [evidence/special-primitives.json](../evidence/special-primitives.json).

### AUD — Áudio

- [x] **AUD-00 — Áudio original no laboratório** (1 pontos; Concluído).
  - **Aceite:** Título/GHZ e efeitos das ações atuais reproduzidos localmente da ROM em módulo de áudio separado; controles/ativação e fonte de reconstrução disponíveis; driver comparado com CPU independente e limites do PCM explícitos.
  - **Depende de:** BASE-01, BASE-03.
  - **Evidência/contexto:** [docs/AUDIO.md](../docs/AUDIO.md), [evidence/audio-verification.json](../evidence/audio-verification.json), [tools/audio/THIRD_PARTY.md](../tools/audio/THIRD_PARTY.md).
- [ ] **AUD-01 — Base de reprodução de áudio** (2 pontos; Pendente).
  - **Aceite:** Completar e validar a base original de áudio para o jogo inteiro, ampliar comparação do PCM/PSG e da temporização/pausa/transições, registrar decisões e limitações; o protótipo do laboratório não fecha este pacote.
  - **Depende de:** BASE-05, AUD-00.
- [ ] **AUD-02 — Músicas e transições** (1 pontos; Pendente).
  - **Aceite:** Músicas das telas, fases, chefes e especiais com troca/fade/interrupção corretos e comparação de referência.
  - **Depende de:** AUD-01.
- [ ] **AUD-03 — Efeitos sonoros e mistura** (1 pontos; Pendente).
  - **Aceite:** Efeitos de ações/objetos, prioridade de efeitos, pausa e mistura com música conferidos; controle de volume disponível.
  - **Depende de:** AUD-01, COM-04.

### WEB — Experiência no navegador

- [x] **WEB-01 — Laboratório acessível e deploy** (1 pontos; Concluído).
  - **Aceite:** GitHub Pages, teclado/toque, ROM local validada e restauração em IndexedDB; scripts por versão e exportação local funcionam.
  - **Depende de:** BASE-01.
  - **Evidência/contexto:** [web/rom-cache.js](../web/rom-cache.js), [.github/workflows/pages.yml](../.github/workflows/pages.yml), [docs/VALIDATION.md](../docs/VALIDATION.md).
- [ ] **WEB-02 — Controle e opções** (1 pontos; Em andamento).
  - **Aceite:** Gamepad, remapeamento/controles de toque refinados, tela cheia, escala e opções relevantes testados em desktop e celular.
  - **Depende de:** WEB-01.
  - **Evidência/contexto:** [docs/GAMEPAD.md](../docs/GAMEPAD.md), [evidence/gamepad-verification.json](../evidence/gamepad-verification.json).
- [ ] **WEB-03 — Desempenho e compatibilidade** (1 pontos; Pendente).
  - **Aceite:** Medir estabilidade de frames, memória e áudio em matriz definida de navegadores/aparelhos; tratar foco, suspensão e retomada sem entradas presas.
  - **Depende de:** WEB-02, AUD-01.

### QA — Validação da versão completa

- [ ] **QA-01 — Regressão integrada e cobertura** (1 pontos; Pendente).
  - **Aceite:** Matriz de rotinas, objetos, atos e cenários com evidências reproduzíveis; todos os sistemas do escopo com comparação/limites explícitos. Não contar número de testes como % de conclusão.
  - **Depende de:** GHZ-04, ZON-01, ZON-02, ZON-03, ZON-04, ZON-05, ZON-06, ESP-03, AUD-03.
- [ ] **QA-02 — Partida completa e entrega** (1 pontos; Pendente).
  - **Aceite:** Partidas completas com/sem especiais e com mortes/continues, sem bloqueios; bugs críticos resolvidos, uso/limitações documentados e versão de entrega revisada.
  - **Depende de:** QA-01, WEB-03, SIS-04.

## Como atualizar

1. Abra uma issue com os IDs e o critério de aceite do pacote; registre o cenário que o usuário poderá testar.
2. Atualize `docs/progress.json`: use `in_progress` ao iniciar e `blocked` quando houver um impedimento concreto.
3. Implemente e registre evidências, distinguindo comparação independente de regressão/inspeção visual.
4. Marque `done` somente no escopo explicitamente definido. Para trabalho parcial, mantenha o estado ou divida o pacote preservando seus pontos, com justificativa.
5. Atualize a versão/data/commit de referência quando houver nova entrega de runtime e acrescente o marco em HISTORY.md.
6. Execute `npm run progress` e `npm run progress:check`. Inclua JSON, documentos gerados e histórico no mesmo commit.

Este documento e o resumo do README são gerados por `tools/update-progress.py`. A fonte de tarefas/pontos é [progress.json](progress.json); não edite os números aqui manualmente. A CI verifica consistência e arquivos gerados. Os testes do jogo continuam separados e exigem a ROM local qualificada.
