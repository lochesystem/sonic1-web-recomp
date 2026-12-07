# Sonic 1 Web Recomp Lab

Laboratório de port do **Sonic the Hedgehog de Mega Drive (1991)** para navegador.

## Acompanhamento

<!-- PORT_PROGRESS_START -->
**Estimativa de escopo: 21% concluído · 79% restante.** Base: marco 0.13.1, 2026-12-06. Não representa prazo, horas ou fidelidade integral. [Progresso e tarefas](docs/PROGRESS.md) · [Plano de entregas](docs/PLAN.md) · [Histórico desde o início](docs/HISTORY.md).
<!-- PORT_PROGRESS_END -->

## Green Hill Diorama — 0.15.0

[Experimente a seção 3D](https://lochesystem.github.io/sonic1-web-recomp/#diorama-lab): início do Act 1, terreno com profundidade, sprites originais e três câmeras. Teclado, toque, controle externo e tela cheia. Experimento separado da campanha, para avaliar o visual antes de continuar. [Escopo, limites e testes](docs/DIORAMA.md).

## Fases especiais — 0.14.0

Antecipadas antes de Marble Zone: os **seis labirintos originais**, física giratória própria, blocos/vidros, esmeraldas, bônus e retorno ao próximo ato. Com 50 anéis nos Acts 1/2, pule no anel gigante. Esmeraldas acompanham a partida e são mantidas após morrer. Também há seleção direta dos seis especiais nas duas seções; após o resultado de teste, pulo abre o próximo labirinto ainda não vencido. Fundo/apresentação simplificados; finais/créditos e uso de continues seguem futuros. [Escopo, regras e evidências](docs/SPECIAL.md).

## Tela cheia nos testes — 0.13.1

Clique em **Tela cheia** acima da partida original ou do experimento Super Sonic. O jogo ocupa a tela mantendo a proporção, com os controles de toque disponíveis. **Ocultar controles** libera mais espaço para teclado/GameSir; **Mostrar controles** restaura os botões. Saia por **Sair da tela cheia** ou Esc. Navegadores sem Fullscreen API usam o modo ampliado na própria página. Girar o celular para a horizontal permite aproveitar melhor a tela.

## Green Hill Acts 1–3, chefe e cápsula — 0.13.0

A sequência agora percorre os **três atos**, mantendo vidas e pontuação. O Act 3 inclui espinhos giratórios, arena, Eggman de oito acertos com bola pendular, fuga, cápsula e animais, música/efeitos do chefe e resultados. Há seleção direta de Act 2 ou Act 3 nas seções original e Super Sonic. A versão termina em **GREEN HILL CLEAR**; Marble Zone ainda não está implementada; os especiais foram acrescentados em 0.14.0. [Cobertura, testes e limites](docs/ACT3.md).

Act 2 foi acrescentado em 0.12.0, com pêndulos, paredes quebráveis, plataformas grandes, molas laterais e monitores de velocidade/vida. [Registro do incremento](docs/ACT2.md).

## Controle externo — 0.11.4

Suporte a controle na partida original e no experimento. Conecte o GameSir ao celular, toque em **Ativar controle e som** e aperte um botão no controle. Direcional/analógico movem; botão inferior pula; Start inicia/pausa; botão superior alterna a transformação no experimento. Há ajuste de zona morta e configuração de sete ações, com preferências locais. [Uso e validação](docs/GAMEPAD.md).

## Experimento Super Sonic — 0.11.3

A seção **Super Sonic — teste dourado** compara Sonic azul e dourado e permite jogar Green Hill com a aparência experimental. Inclui alternância durante a partida, três fases de brilho e partículas. Inclui Spin Dash nesta seção: segure ↓ e aperte pulo para carregar; solte ↓ para disparar. A partida original permanece azul e sem Spin Dash. Usa os 88 sprites e a física de Sonic 1; mantém as poses originais e agora dá à forma dourada a invencibilidade do item das estrelinhas. [Detalhes e validação](docs/SUPER.md).

## Green Hill Act 1 — 0.11.0

O cenário padrão agora percorre o Act 1 inteiro, do início à placa: mapa original sem o limite do laboratório, pontes/plataformas, bordas que desabam, molas, espinhos, pedras, dez monitores e as cinco famílias de inimigos. Inclui HUD reconstruído da ROM, pontuação, vidas extras, animais, dois checkpoints, morte/game over, pausa e contagem de bônus. Ao terminar, abre a apresentação do Act 2 sobre seu terreno original. **O Act 2 tornou-se jogável em 0.12.0; Special Stages continuam nas próximas entregas.**

Quatro replays contínuos com controles, sem reposicionar Sonic, chegam aos resultados e à entrada seguinte. Há regressões separadas para interações e comparações independentes de três primitivas de movimento e da tabela de bônus. Isso não demonstra equivalência integral do motor de objetos: hitboxes, agendamento, animações e rotas ainda precisam de comparação ampliada e aceite no navegador/celular. [Escopo, testes e limites da P2](docs/P2.md).

P1 foi publicada pelo [PR #2](https://github.com/lochesystem/sonic1-web-recomp/pull/2); seus cenários de loop continuam disponíveis. Os pacotes globais do rastreador não ganham pontos somente por terem um subconjunto da GHZ implementado.

## Referência histórica — marco 0.9.0

O laboratório reconstrói a tela inicial animada, o logo SEGA e agora os **primeiros 2.112 pixels da Green Hill Act 1**, usando mapas, arte e colisões da ROM. Start abre esse trecho: setas movem, Espaço/Z pulam, com botões de toque disponíveis. A primeira parede curva já permite subir, sair em arco e aterrissar no patamar seguinte; o limite agora é X=2100. [Escopo e evidências da curva](docs/CURVES.md). A câmera acompanha o Sonic pelas inclinações. A ROM é guardada localmente após a primeira seleção válida. Há ponte flexível, Motobug, ataque em forma de bola no pulo, dano, anéis perdidos recuperáveis, morte e reinício completo. O HUD de estudo mostra anéis, tempo e inimigos derrotados. O visualizador permite inspecionar 88 quadros do Sonic e baixar PNGs, spritesheet, JSON ou tudo em ZIP, sem envio ao servidor.

Os sensores de chão/parede foram comparados em **26.939 consultas** às rotinas 68000 originais, sem divergências de distância ou ângulo. A integração de movimento foi comparada em 17 sequências (3.740 ticks) ao 68000, sem divergências nos sete campos de estado testados. Os 88 sprites foram conferidos contra a carga DPLC original e um compositor independente. A ponte passou em 204 configurações (2448 posições); o Motobug em 550 ticks; quatro estados iniciais de dano/morte coincidem com as rotinas originais. Os codecs passaram em 26 casos; CalcSine em 66.560; animação do título em 512 ticks; inércia de chão em 9.219 casos. A cobertura do movimento se limita aos replays do trecho inicial; **não equivale à validação do motor inteiro**.

Título e Green Hill agora têm música e efeitos de pulo, anel, explosão, dano/perda de anéis e morte, gerados localmente da ROM. Há ativação por gesto, volume, silenciar e opções de música/efeitos. Naquele marco ainda faltavam outros objetos e inimigos, loops, vidas, checkpoints, pontuação e animais; a implementação atual do Act 1 está descrita acima. A integração de áudio do jogo inteiro continua aberta. A integração de ponte/combate é parcial e tem testes de regressão, sem oráculo de todo o motor de objetos. Foram corrigidos ordem do pulo, gravidade e aterrissagem. Física fora dos cenários testados, animação e câmera continuam parciais. **Gameplay** continua traduzido em JavaScript; **o áudio** executa os drivers 68000/Z80 originais em um módulo WASM de emulação apenas do som, com síntese FM/PSG/DAC. Não é emulação do jogo inteiro nem recompilação manual do driver. Unicorn permanece o oráculo independente offline. Veja [terreno](docs/TERRAIN.md) e [validação](docs/VALIDATION.md).

A ROM enviada corresponde à revisão USA/Europe de 512 KiB, SHA-256 `46160baa06362c711c9f1a5017cb7371026444936c8af5e93a78996cf32ff2a6`. Outras revisões são recusadas neste marco para não aplicar endereços errados.

## Validar no navegador

Abra https://lochesystem.github.io/sonic1-web-recomp/ e siga [os critérios de validação](docs/VALIDATION.md).

## Abrir sem selecionar o arquivo toda vez

Após a primeira seleção válida, a ROM é guardada em IndexedDB neste navegador. Nas próximas visitas a abertura carrega automaticamente, com a identidade revalidada. O botão **Esquecer ROM salva** remove a cópia local. Não há envio da ROM ao servidor. Em outro aparelho/perfil ou após limpar os dados do site, selecione o arquivo novamente. Se o armazenamento estiver indisponível, a seleção manual ainda permite jogar naquela sessão.

## Executar

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory web
```

Abra http://localhost:8080 e selecione a ROM ou o **ZIP original** (.zip/.md/.bin/.gen). O arquivo permanece no navegador; não há upload, CDN ou backend. ZIP armazenado ou deflate é descompactado localmente com DecompressionStream; a ROM resultante passa pela mesma verificação SHA-256. O logo é um quadro estático reconstruído de 123 tiles e 1.312 entradas de mapa; não reproduz ainda a animação, timing ou som da abertura. A bolinha demonstra a rotina matemática; não é gameplay.

## Verificar contra o 68000 original

Requer Python 3.10+, Node 22+ e as dependências de `tools/requirements.txt`.

```sh
python3 -m pip install -r tools/requirements.txt
python3 tools/verify.py /caminho/Sonic.md
python3 tools/verify-assets.py /caminho/Sonic.md
python3 tools/verify-title.py /caminho/Sonic.md
python3 tools/verify-ground.py /caminho/Sonic.md
# Também aceita o ZIP original.
```

O teste executa as seis instruções anteriores ao RTS em Unicorn/M68000 e compara D0 e D1 completos com a implementação JavaScript. Cobre todos os 65.536 valores de entrada de palavra e casos adicionais com as metades superiores dos registradores preenchidas. Não verifica CCR, RTS, timing, física ou o jogo inteiro.

## REA

```sh
npm ci
npm run rea:doctor
npm run rea -- providers
```

O REA 7.0.0 foi instalado e seu transporte MCP foi testado neste ambiente. Ghidra 12.2 e JDK Temurin 25 foram instalados e o Ghidra conseguiu importar e analisar a ROM. **A integração REA → Ghidra não está operacional neste host:** a criação do socket Unix local da ponte falhou com `Operation not permitted`. Não alteramos a ponte ou as restrições do host. Como alternativa, `tools/ghidra/ExportSonic.java` permite inspecionar três entradas conhecidas via Ghidra headless diretamente; isso não é execução via REA. Consulte [a configuração](docs/GHIDRA.md).

As traduções web foram escritas a partir das instruções/formato observados e validadas com Unicorn. Não foram geradas automaticamente pelo REA.
Para registrar no seu agente, execute `npx rea-agents@7.0.0 setup` de um diretório confiável fora da pasta que será analisada. Reinicie o agente após configurar. Veja [o plano](docs/PLAN.md) e [a evidência da rotina](docs/CALCSINE.md).

## Publicação

O workflow incluído publica somente `web/` no GitHub Pages, automaticamente em mudanças web na main e por execução manual. O Pages deste repositório já está configurado. Nenhuma ROM ou asset extraído é incluído. Quem abrir o site deve selecionar sua própria ROM.

## Fontes e escopo

- REA oficial: https://github.com/morluto/rea
- Disassembly de referência: https://github.com/sonicretro/s1disasm
- Port C a estudar: https://github.com/foreverWIP/s1-port (requer REV01, diferente da ROM deste laboratório).
- Recompilador a avaliar: https://github.com/mstan/segagenesisrecomp

O disassembly é referência de pesquisa e não foi incorporado ao projeto. Não presumimos licença permissiva sobre código, arte ou áudio do jogo. Sonic pertence à SEGA. A redistribuição de dependências ou de código derivado exigirá revisão dos termos correspondentes.

Veja [extração dos sprites](docs/SPRITES.md) e [anéis/HUD](docs/RINGS.md).

Veja [ponte, inimigo e dano](docs/OBJECTS.md) para dados, evidências e limites.

Áudio: veja [arquitetura/validação](docs/AUDIO.md) e [fontes, revisões e créditos do módulo](tools/audio/THIRD_PARTY.md). Para reconstruir sem ROM: instale `tools/audio/requirements-build.txt`, tenha GCC disponível e execute `npm run audio:build`.
